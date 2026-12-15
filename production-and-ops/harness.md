# The agent harness

[Profile](../README.md) · [All notes](../notes.md) · [Production and ops](README.md) · [Profile section](../README.md#production-and-ops)

<details>
<summary>On this page</summary>

- [What does the harness own?](#what-does-the-harness-own)
- [How does a tool request become an answer?](#how-does-a-tool-request-become-an-answer)
- [What has to survive a worker change?](#what-has-to-survive-a-worker-change)
- [Who should choose the second tool?](#who-should-choose-the-second-tool)
- [What counts as a successful run?](#what-counts-as-a-successful-run)

</details>

“Where is order 42?” A language model can understand the question. The store knows which shipment belongs to the order. The carrier knows its latest status. **The harness is the software that connects the three.**

**Related decisions** · [One agent loop](one-loop.md) · [Autonomy](../wrapping-layer/autonomy.md) · [State and checkpoints](state.md) · [Recovery after dispatch](recovery.md) · [Multiple models](multiple-models.md)

## What does the harness own?

- **Run state.** One run starts when the application accepts the question and ends when it records an answer or a reason to stop. The harness keeps the goal, the evidence so far, the next step and the remaining budget.
- **Model calls.** One call pairs a request with the model’s response. The harness chooses which instructions, facts and tool definitions to send. It reads the response as an answer, a request for clarification or a proposed action.
- **Tool execution.** The harness checks that the proposed action and arguments fit the authorized task, then calls the service. Count one service read each time it sends a request, even if the reply is unusable.
- **Control and recovery.** The harness decides when to continue, ask for clarification, wait or stop. It saves enough information for another worker to continue a paused run.
- **Verification.** The harness records the calls, results and stopping reason. It checks the answer against the evidence before returning it.

Start with a signed-in customer, account `A7`, who can read order `42`. The order has one shipment. Allow at most **three model calls and two service reads**. Success means reporting the carrier’s status for that shipment. If the evidence is missing or a limit prevents the next step, stop without claiming a status.

A bare model has no way to query the store. Try `python3 harness.py bare`. The call gets just the question and an empty tool list. The scripted model says it lacks the shipment status. Asking again with the same input gives it no new facts.

The examples run offline with Python 3.10 or later. Save `harness.py` from References. The model replies are scripted and both services are simulated. The JSON below comes from the program’s own messages.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/harness/01-dark.png">
  <img width="640" src="../assets/harness/01-light.png" alt="The model proposes an action. The harness controls the calls to the store and carrier, checks their results and keeps state. With no tools the model cannot look up order 42.">
</picture>

## How does a tool request become an answer?

Run `python3 harness.py rule`. Give the model a function called `delivery_status`. Its definition tells the model which argument to supply. The harness will use two services to answer this one request.

```json
{
  "model_input": {
    "question":
      "Where is order 42?",
    "tools": [{
      "name":
        "delivery_status",
      "args": {
        "order_id": "integer"
      }
    }]
  },
  "model_output": {
    "call_id": "C1",
    "tool": "delivery_status",
    "args": {"order_id": 42}
  }
}
```

At this point the harness has made **one model call and zero service reads**. `C1` identifies the model’s request so the harness can pair it with the right result.

The harness checks the function name, the argument type and the order number. A proposal for order `43` passes the type check but fails the last check. For `42`, the harness adds the signed-in account and contacts the order service. The service checks access before returning the shipment.

```json
{
  "service_request": {
    "service": "orders",
    "args": {
      "account": "A7",
      "order_id": 42
    }
  },
  "service_reply": {
    "order_id": 42,
    "shipments": [{
      "item_id": "B7",
      "name": "Rain boots",
      "tracking_id": "T9"
    }]
  }
}
```

This is where the software actually calls a tool. The dispatcher looks up the function in a list the application controls. In the script, `service` is either `"orders"` or `"carrier"`. The last line runs the selected function.

```python
handlers = {
    "orders": orders,
    "carrier": carrier,
}
handler = handlers[service]
case = state["case"]
reply = handler(args, case)
```

Here `case` picks a simulated reply. With live services, each function would use its own API client to send the request and read the response.

The carrier needs a tracking ID. The harness now has exactly one, so a fixed rule can make the second request.

```json
{
  "service_request": {
    "service": "carrier",
    "args": {
      "tracking_id": "T9"
    }
  },
  "service_reply": {
    "tracking_id": "T9",
    "status": "in transit"
  }
}
```

The harness checks that the reply names `T9`. Both reads satisfy one request from the model, so it gets **one result for C1**. A **stateless model call** starts with no memory of the previous call. Here the harness builds a fresh input containing the original question, the request and the new facts.

```json
{
  "question":
    "Where is order 42?",
  "tools": [],
  "call": {
    "call_id": "C1",
    "tool":
      "delivery_status",
    "args": {"order_id": 42}
  },
  "result": {
    "call_id": "C1",
    "order_id": 42,
    "tracking_id": "T9",
    "status": "in transit"
  }
}
```

The final request leaves out the account and the product name. It offers no more tools. The model now has enough evidence to answer “Shipment T9 is in transit.”

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/harness/02-dark.png">
  <img width="640" src="../assets/harness/02-light.png" alt="The model asks for order 42 in request C1. The harness reads the order, receives tracking ID T9 and sends T9 to the carrier. It returns the status in transit as the result for C1.">
</picture>

## What has to survive a worker change?

A worker is a process that runs the harness code. It can be **stateless** across jobs even while it uses memory during one job. So far one worker could keep the order reply in a local variable. Now move the job to a different worker just after the order lookup. Its replacement needs `T9` before it can ask the carrier anything.

Run `python3 harness.py rule --handoff`. The first worker saves a **checkpoint**, a record of where the run can continue. A fresh Python process receives only the run ID `R1` and reads the record from a temporary directory both processes can access.

<details>
<summary>Inspect the checkpoint after the first read</summary>

```json
{
  "run_id": "R1",
  "mode": "rule",
  "case": "normal",
  "question":
    "Where is order 42?",
  "account": "A7",
  "order_id": 42,
  "calls_left": 2,
  "reads_left": 1,
  "first_call": {
    "call_id": "C1",
    "tool": "delivery_status",
    "args": {"order_id": 42}
  },
  "order": {
    "order_id": 42,
    "shipments": [{
      "item_id": "B7",
      "name": "Rain boots",
      "tracking_id": "T9"
    }]
  },
  "next": "select"
}
```

The `mode` and `case` fields select the simulation. Only one worker acts at a time. The file demonstrates a handoff on one machine. It supplies no protection against two workers replaying the same checkpoint.

</details>

Each ID answers a different question. **R1** locates the run. **C1** identifies the pending function request. **T9** identifies the shipment. The replacement has two model calls and one read left. Repeating the order lookup would spend its last chance to contact the carrier.

Two changes separate what a worker can retrieve from what the model can see. Try each with `python3 harness.py rule --handoff --case` followed by the case name.

- **`missing-order`** removes the order reply from the checkpoint. The worker finds `R1` but has no shipment to track. It stops before the carrier call.
- **`hidden`** keeps the carrier reply in the run but leaves the status out of the final model input. The harness rejects even a lucky guess because the model lacked the evidence.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/harness/03-dark.png">
  <img width="640" src="../assets/harness/03-light.png" alt="The first worker saves run R1 with request C1, tracking ID T9, two model calls and one service read left. A new worker needs the order to query the carrier. The model needs the status in its input for an answer to pass.">
</picture>

## Who should choose the second tool?

Before choosing a shipment, the harness checks that a read remains and at least one tracking ID is available. If either is missing, it stops before asking the model for another decision.

Run `python3 harness.py model` for the same order. This time the harness exposes `lookup_order` first. It returns the order result for `C1` to the model and offers `track`. The extra model call proposes which shipment to track.

```json
{
  "call_id": "C2",
  "tool": "track",
  "args": {
    "tracking_id": "T9"
  }
}
```

The harness checks that the tracking ID belongs to the authorized order and matches any supplied item ID before it calls the carrier. The result now answers `C2`. A third model call writes the final answer.

Both paths use a model to start the lookup and report the answer. The services, order and success check stay fixed. The tool definitions and the decision between reads change.

| Who chooses the next read? | Model calls | Service reads |
| --- | ---: | ---: |
| Code follows a fixed rule | 2 | 2 |
| The model proposes a tool | 3 | 2 |

For one shipment the extra call buys no new information. Now split the order into socks and rain boots, each with its own tracking ID. Try the following cases with both `rule` and `model`.

- **`--case item`** supplies item ID `B7`. Code can match that ID directly to the boots.
- **`--case description`** asks for “the shoes for wet weather.” The fixed rule needs clarification. The scripted model interprets the description as rain boots and proposes `T9`.
- **`--case ambiguous`** asks for “my item.” Both paths ask which item the customer means.

A tracking ID for the socks also belongs to order 42. Checking that it belongs to the order cannot prove that the customer meant the socks. The Python test checks separately that the description led to the boots. A scripted choice illustrates where interpretation can help. It tells us nothing about how often a live model would choose correctly.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/harness/04-dark.png">
  <img width="640" src="../assets/harness/04-light.png" alt="With one shipment, code selects T9 after the order read. The model path adds a call to propose tracking T9. Both paths ask the carrier about T9 and answer “Shipment T9 is in transit.” That takes two service reads in each path and two versus three model calls.">
</picture>

## What counts as a successful run?

Run `python3 check_harness.py` alongside the script and this page. The checks compare the JSON here with the program’s trace, the ordered record of model calls and service requests.

Follow the evidence from the order to the answer. The carrier must return a status for the selected tracking ID. The final model input must contain that evidence paired with the right call. For this example the harness accepts only the exact sentence built from that ID and status.

Change one fact at a time on the fixed path. Each row is one fresh run. Count calls and reads even when the run stops early.

| Case and outcome | Calls | Reads |
| --- | ---: | ---: |
| `normal` verifies T9 | 2 | 2 |
| `bad-proposal` blocks order 43 | 1 | 0 |
| `one-read` exhausts the budget | 1 | 1 |
| `wrong-id` returns T8 | 1 | 2 |
| `hidden` omits the status | 2 | 2 |

The first and last runs use exactly the same number of calls and reads. Only one gives the model the fact it needs. When a run fails, find the first step where the needed evidence was lost.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/harness/05-dark.png">
  <img width="640" src="../assets/harness/05-light.png" alt="For the fixed rule, both runs use two model calls and two service reads. Only the normal run gives the model the carrier status for T9. The hidden case fails verification despite the same carrier reply.">
</picture>

## References

- [Download the Python example](harness.py) and [its checks](check_harness.py). Save both files beside `harness.md` to run the JSON comparison. The example uses the Python standard library. [JSON encoding and decoding](https://docs.python.org/3/library/json.html#json.loads) explains how the worker restores the saved record.
- [Function calling](https://developers.openai.com/api/docs/guides/function-calling/#the-tool-calling-flow) shows the application executing a requested function and matching its result to the call. The example uses a smaller local message format.
- [Managing conversation state](https://developers.openai.com/api/docs/guides/conversation-state/#manually-manage-conversation-state) explains how earlier messages reach a new generation. A hosted service can also manage the conversation history.
- [Stateless processes](https://12factor.net/processes) explains why a replacement worker needs access to state outside the original process.

---

[Profile](../README.md) · [All notes](../notes.md) · [Production and ops](../README.md#production-and-ops)
