# Tools

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](README.md) · [Profile section](../README.md#the-wrapping-layer)

<details>
<summary>On this page</summary>

- [Read, compute or write?](#read-compute-or-write)
- [What can the agent see?](#what-can-the-agent-see)
- [Which paths lead to the goal?](#which-paths-lead-to-the-goal)
- [How does the model find and call a tool?](#how-does-the-model-find-and-call-a-tool)
- [Which way of showing the facts works better?](#which-way-of-showing-the-facts-works-better)

</details>

A parcel needs to reach Bay 7. It sits at a fork with two chutes. One leads to Bay 4, the other to Bay 7. Once the parcel drops, there is no way back. Should the agent send it left or right?

**Read the route board first.** Both answers are possible until the agent knows which chute serves which bay. Reading the board leaves the parcel exactly where it was, yet it changes what the agent can do with confidence.

## Read, compute or write?

Consider an order with two items at $12 each. Looking up the current price **reads** a record. Multiplying two supplied numbers **computes** a total of $24. Saving that total **writes** a change. The lookup needs access to the record. The calculation needs the right units. The write needs current permission and confirmation from the store.

If the price changes after the lookup, the multiplication still describes the earlier inputs. Check the price revision before saving. When the revision has changed, fetch the new price and recalculate.

**Operations** · [Read and write permissions](read-and-write-tools.md) · [Read tools](read-tools.md) · [Compute tools](compute-tools.md) · [Write tools](write-tools.md)

**Tool design** · [Tools and workflow contracts](agency-tools.md) · [Tool inputs](tool-input-shapes.md) · [Tool reachability](reachability.md)

**Discovery** · [Tool exposure](tool-exposure.md) · [MCP tool exposure](mcp-tool-exposure.md) · [Tool ergonomics](tool-ergonomics.md)

**Execution** · [Tool controls](tool-controls.md) · [JSON](json-in-workflows.md) · [Measuring tools](tool-measurement.md)

## What can the agent see?

- **One turn of the loop** starts when the model asks to use a tool and ends with its next response, after the software has handled the request. If that response never comes, the turn is incomplete.
- **A state** describes how things stand. Here we need just two facts about the sorter, the parcel’s location and which bay each chute serves. The set of possible combinations is the **state space**.

The board stays fixed for this delivery. In the actual layout, left leads to 4 and right leads to 7. The sorter knows this. The model’s first input tells it that parcel P is at the fork, that the target is 7, and that it may read the board or send the parcel. It gets **two tool calls**. The layout is missing.

The software running the agent keeps the goal, the parcel ID, the calls left and any results. It stops on arrival, a refusal, an uncertain send or the call limit. It counts success only when it receives an arrival scan for **P at Bay 7**.

Now swap the two destinations before the task begins. The model gets exactly the same first input. Any fixed choice of side must fail in one layout. More time spent thinking over that input cannot reveal which layout is in use.

Suppose the software reads the board but tells the model only “Bays 4 and 7 are open.” Both layouts still fit. Return “Left goes to 4. Right goes to 7.” Now only one fits. **What mattered was the pairing.** A fact can be on the board, in the software’s records, and still missing from the model’s next input.

<details>
<summary>Why the same input puts a limit on guessing</summary>

There are two layouts and three locations (fork, Bay 4, Bay 7), so this small model has six physical states. Before reading, two of them fit what the agent sees. A reliable reading narrows those possibilities to one without changing the physical state.

If the model picks right with probability <em>p</em> and otherwise picks left, its chance of success is <em>p</em> in one layout and <em>1 − p</em> in the other. At least one of those chances is at most half. This bound applies to an immediate send with identical inputs. Asking for information changes the choice.

</details>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/tools-guide/01-still.svg">
  <img src="../assets/tools-guide/01.svg" alt="Both forks have a route to Bay 7. Only the layout on the left matches the labeled board. Reading rules out the other layout while parcel P stays at the fork.">
</picture>

## Which paths lead to the goal?

A path to Bay 7 exists in both layouts. The hard part is picking the right path **before** the parcel moves.

The model can reason from what is missing. Sending now risks an irreversible mistake. Reading costs one call and leaves one to act. It asks to read. The software puts the labeled routes in the next model input. The model matches 7 to right and asks to send right. The sorter moves P and returns the scan. The next response can report delivery.

That is the repeating pattern called **ReAct**. The agent reasons about what to do, acts, then uses what it observes to decide again. One response can close the turn that began with the read and start the turn that sends the parcel.

What if we allow only **one call**? Keep the same starting information, permissions and sorter. Change how much work a tool can do for the agent.

| Available tools | Who chooses the side? | Can one call reliably deliver P? |
| --- | --- | --- |
| Read the board or send to a side | The model, after seeing the board | No. Reading uses the last call. |
| Route to Bay 7 | The tool reads, matches and sends | Yes, in either layout. |
| Run a small program with access to the same operations | The model writes the rule. The program applies it to the live reading. | Yes, if the rule handles both layouts correctly. |

Grouping steps saves a trip back to the model. It still takes a read, a comparison and a send. Use the fixed tool when the rule is settled. Keep the steps separate when the result could change what the user wants to do. A program can express more rules, so its access to the sorter must still be limited.

Change just the starting information instead. If the first input already contains the current pairing, a single send is enough. And if the sorter refuses to move P, none of these tools can deliver it.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/tools-guide/02-still.svg">
  <img src="../assets/tools-guide/02.svg" alt="The board shows right leads to Bay 7. With separate tools, two calls deliver P but a single read leaves P at the fork. A grouped tool can read and send right in one call.">
</picture>

## How does the model find and call a tool?

A model can learn how to ask for tools during training. How does it find out which ones are connected **today**?

The application around the model, often called the **harness**, can keep its own list. It can also ask a tool server what it offers. One shared way to ask is the **Model Context Protocol (MCP)**. The server’s answer goes to the application. The application decides which descriptions reach the model.

For this task, showing both tools up front is enough. With a large collection, the application might pick a smaller list or offer a search tool. Suppose only Send and Search are visible. If a search costs one of our two calls, finding Read and then reading the board leaves no call to send. The same tools exist, but the reliable path no longer fits. A list the application fetches before the task costs no calls under this rule.

### Tool controls

Follow the request to send P. The developer names the tool and defines its **parameter**, the blank the caller must fill in. Here the blank is called `side`. The allowed values are `left` and `right`. The read tool needs no such choice because there is only one board.

1. **The model asks.** Its response names the send tool and supplies the **argument**, the value `right`. The parcel is still at the fork.
2. **The harness checks.** It checks the tool name, the value, the remaining calls and permission. It supplies P from the task and uses the signed-in identity. If the model says `up`, the harness stops before contacting the sorter. A valid `left` would pass the shape check even though it leads to the wrong bay.
3. **The tool runs.** The harness sends the approved request. The sorter checks permission again and confirms P is still at the fork as it applies the move. Permission could have changed since the board was read.
4. **The result comes back.** The harness matches the reply to the request, checks the scan and includes the outcome in the next model input.

A refused request and a lost reply need different answers. If the harness blocked the request, it knows it sent nothing. If the reply vanished after dispatch, P could still be at the fork or already at Bay 7. Stop with the outcome unknown. Before considering another send, check the sorter’s record for that same operation. Without a reliable answer, leave it unresolved.

<details>
<summary>What crosses the software boundary?</summary>

The application can use `tools/list` to get names, descriptions and input rules. It can translate these into the format its model accepts. For example, the model might return this proposal, simplified to the two fields that describe the action.

```json
{"name":"send","arguments":{"side":"right"}}
```

After validation, an MCP client can send a separate message to the server. This example shows the request body with a parcel ID supplied by the application.

```json
{
  "jsonrpc": "2.0",
  "id": 12,
  "method": "tools/call",
  "params": {
    "name": "send",
    "arguments": {"parcel": "P", "side": "right"}
  }
}
```

Here the server expects both fields even though the model supplies only one. The message ID pairs a reply with this request. For later checks the sorter needs a lasting operation record. Reusing a message ID alone gives no protection against moving something twice.

</details>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/tools-guide/03-still.svg">
  <img src="../assets/tools-guide/03.svg" alt="The model asks to send right while P is at the fork. A harness block leaves P there. If the sorter moves P and the harness verifies the scan, P is at Bay 7. If the reply is lost after dispatch, P could be at the fork or Bay 7. Stop and check the same operation.">
</picture>

## Which way of showing the facts works better?

“Left goes to 4. Right goes to 7.” and `left=4, right=7` carry the same pairing. A model might use one more reliably. Telling it “Send right” is a different test. Someone else has already matched the goal to a chute.

**Test the choice before scoring the delivery.** Give the same model both layouts in each format, in separate runs. Keep the goal, tools, instructions and call limit fixed. Swap the destinations and check that the chosen side changes. Then change only the order of the two statements. The correct side should stay the same.

For each format, count correct send requests and verified deliveries separately, each out of all trials. A missing request earns neither. A correct request with a lost scan earns only the first. Record input length, extra calls and elapsed time too. This is a proposed model comparison. The routing checks below test the rules without measuring a model.

What matters changes with the task. In each case, ask which missing detail could change the next action.

| Task | What the model sees | What could change the choice? |
| --- | --- | --- |
| Browse a page | Two buttons labeled “Download” | Which file each button belongs to |
| Fix a failing test | A failure message | Whether it came from a run before or after the edit |
| Check a claim | Three reports agree | Whether they all repeat one original report |

A useful test of a summary is to try to break it. **Can two situations look identical in the summary and still require different actions?** If so, keep the missing distinction or give the agent a way to recover it while there is still time to act.

<details>
<summary>What a correct answer tells us about the model</summary>

Getting the original layout right once is consistent with always picking right. Passing the swap test rules out that simple explanation. It still leaves open how the model arrived at the answer.

In experiments with long inputs, moving a relevant passage changed accuracy on some tasks. That gives a reason to test order, without predicting which short route description will win. To study what happens inside a model, researchers have also trained a separate reader to recover a board position from a network’s internal activity. A stronger test changes that activity and checks whether a predicted move changes with it. Evidence from one trained game model has limits when applied to a different model or task.

</details>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/tools-guide/04-still.svg">
  <img src="../assets/tools-guide/04.svg" alt="With left equal to 4 and right equal to 7, right is correct in both statement orders. With left equal to 7 and right equal to 4, left is correct in both orders. These are expected choices for the test.">
</picture>

## References

- [Routing example and six checks](check_routes.py) reproduce both layouts, the one-call limit, discovery cost, permission checks and lost replies. Run `python3 check_routes.py` with Python 3.10 or later.
- [ReAct, section 2](https://arxiv.org/html/2210.03629v3#S2) explains how reasoning and actions work together. The turn boundary and call limit here are local counting rules.
- [Function calling](https://developers.openai.com/api/docs/guides/function-calling/) covers definitions, model arguments, application execution and result delivery. [Tool search](https://developers.openai.com/api/docs/guides/tools-tool-search/) shows how an application can load definitions on demand.
- [MCP tools, July 2026](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) specifies listing and calling tools. [JSON in workflows](json-in-workflows.md) explains what checking a message can establish.
- [HTTP semantics, section 9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) explains when repeating a request after a lost response is safe.
- [Lost in the Middle](https://aclanthology.org/2024.tacl-1.9/) tests how the position of information affects performance on long inputs.
- [Emergent World Representations](https://arxiv.org/abs/2210.13382) tests whether changing a network’s internal activity changes move predictions. [Amnesic Probing](https://aclanthology.org/2021.tacl-1.10/) explains why recovering information from a model and showing it uses that information are different tests.

---

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer)
