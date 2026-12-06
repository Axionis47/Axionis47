# Harness

[Back to the chapter](../README.md#production-and-ops)

Choose the smallest execution shape that can obtain the required evidence and make the decisions that depend on it.

## Own each transition

- **Run state.** A durable revision containing the plan position, current evidence references, budget, outstanding obligations, and status.
- **Transition.** An edge whose predicate reads the current revision and whose commit changes the run state.
- **Proposal and observation.** A model proposes an action or result. The runtime records observations with the attempt and applies the legal transition.
- **Stage contract.** A stage declares required inputs, possible results, and which next stage may consume each validated result.
- **Resume claim.** A binding ownership token and expected run revision for one wake or continuation.
- **Terminal predicate.** A verifier rule for deciding whether required evidence is sufficient for accepted completion.

At admission, the harness persists the initial revision, permitted graph, work budget and acceptance rule. One call can produce a candidate from the information already in its request. If an allowed action returns an observation that changes a later model decision, the runtime associates that observation with the pending attempt and includes it in the next request. A deterministic rule can also consume the observation directly when the next step is fixed.

### Execution shapes

| When information becomes available | Control shape | Binding owner |
| --- | --- | --- |
| Everything needed for a model decision is available at request construction. | One bounded call. | The model proposes a result. The verifier determines acceptance. |
| A later decision depends on an action's observation. | An observation-driven loop. | The runtime authorizes dispatch, records the observation, and spends the remaining budget on legal next steps. |
| Downstream work has its own input obligations and owner. | Staged execution. | The orchestrator verifies the handoff contract before releasing the downstream stage. |

The terminal verifier records accepted completion only when the evidence satisfies the pinned predicate. A deadline or exhausted budget can stop execution with obligations still unresolved.

![A single call can propose a checked answer from admitted evidence. A loop records an action result before sending a next request. Both close only when their terminal evidence qualifies.](../assets/entry-replays/harness/01.gif)

<details>
<summary>Still frame</summary>

![A single call can propose a checked answer from admitted evidence. A loop records an action result before sending a next request. Both close only when their terminal evidence qualifies.](../assets/entry-replays/harness/01-still.png)

</details>

## Hand off, wait, and resume

Stage A returns evidence e and an open obligation o. In both paths the result from A is admissible. Hold that result and its revision fixed.

| B's requirement | Runtime decision | Durable evidence |
| --- | --- | --- |
| B's contract only requires e. | Admit B and retain o with its assigned owner. | Consumption receipt binds B to the result version. |
| B's contract requires evidence that closes o. | Record the wait condition and leave B pending. | Open obligation, qualifying wake identity, and checkpoint revision. |

A matching wake is a candidate for progress. The run-state owner checks the read revision and acquires or validates the current ownership token in the transition that claims the continuation. Suppose worker W reads revision r and gets a wake after another worker takes ownership and advances to r+1. The old claim fails even though the event matches o. An effect that can outlive W's ownership needs a corresponding check at its own destination.

[State and checkpoints](state.md) · [Recovery after dispatch](recovery.md)

![Both lanes receive evidence e with open obligation o. B can start if its only input is e. Otherwise B waits and an obsolete wake claim cannot advance the run.](../assets/entry-replays/harness/02.gif)

<details>
<summary>Still frame</summary>

![Both lanes receive evidence e with open obligation o. B can start if its only input is e. Otherwise B waits and an obsolete wake claim cannot advance the run.](../assets/entry-replays/harness/02-still.png)

</details>

## References

- [ReAct, arXiv v3, §2](https://arxiv.org/html/2210.03629v3#S2). The observed action result can enter a later reasoning step.
- [Amazon States Language, November 2024, Choice State](https://states-language.net/spec.html#choice-state). The interpreter selects a declared edge from condition values.
- [Temporal Workflow Execution, Replays and Workflow Tasks](https://docs.temporal.io/workflow-execution#replays). A reference implementation of continuation from recorded history.
