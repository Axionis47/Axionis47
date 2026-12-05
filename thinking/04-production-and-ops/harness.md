# Harness

[Back to the chapter](README.md)

The harness assembles requests, handles model results, and advances the run. Its execution shape determines which decisions belong to application code and which belong to a model loop.

## Execution shapes

| Shape | Who selects the next step | What changes in the runtime |
| --- | --- | --- |
| One call | The application defines the task and handles the output. | Assemble inputs, decode the one response, verify it, and decide whether to return or stop. |
| One tool loop | One model-driven loop proposes actions within an allowed surface. | Route validated observations back to the same loop. Track step, token, and time consumption. Define stop and wait conditions. |
| Stage-based harness | The application owns stage transitions. A stage can run code, a model call, or a bounded loop. | Give each stage an entry condition, result contract, state owner, permitted tools, and continuation rule. Persist the handoff if it must survive interruption. |
| Multiple loops | Each loop selects actions for an assigned goal. The coordination protocol governs handoffs and stopping. | Attribute ownership, state writes, budgets, and failures per loop. Define merge readiness, adjudication, and what happens when a required result is missing. |

Introduce a stage when a transition needs an independently verifiable result, a new authority scope, or a durable wait. Add a loop when a bounded branch needs to decide its own actions from new observations. Keep execution that can follow a known plan in runtime code. Compare staged or distributed designs against the smallest shape that meets the same acceptance and control requirements. [Building effective agents](https://www.anthropic.com/research/building-effective-agents) · [Architecture and coordination](../05-optimization/multi-agent-coordination.md)

## Runtime responsibilities

### Request, proposal, and execution

The harness assembles the model request and interprets its response. The model can propose an action or a result. The harness gates dispatch under the applicable policy, and the executor returns evidence of what ran. The next request receives the observations the model needs to decide. [One agent loop](one-loop.md) · [Guardrails](../03-evals-and-guardrails/guardrails.md#checkpoints)

### Verify, continue, or stop

A verifier checks the result against the acceptance condition. The harness decides whether to continue, stop, or wait for a pending obligation. Record the decision, its evidence, and the event or limit that can advance or end the run. [Evaluation units](../03-evals-and-guardrails/evaluation.md#evaluation-units)

### Hand off, wait, and resume

Pass the next owner the state, result references, and scope it needs. Record the wait condition and which preconditions must be rechecked on resume. If an execution result is missing, reconcile the original operation before marking the effect complete. [State and checkpoints](state.md) · [Recovery after dispatch](recovery.md)

<a name="harness-measurement"></a>

[Harness Measurement](harness-measurement.md) covers how to evaluate a run.
