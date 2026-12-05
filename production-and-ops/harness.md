# Harness

[Back to the chapter](../README.md#production-and-ops)

## Make control explicit at each transition

Choose the smallest execution shape that can express the required decisions. For one run, record its phase, revision, owner, budget, accepted evidence, and outstanding obligations. Give every binding transition an actor, a condition it can check, and resulting evidence.

| Decision | What changes the choice |
| --- | --- |
| Execution shape | A later observation requires interpretation that the initial call or a runtime branch cannot supply. |
| Transition ownership | The deciding actor needs current authority and budget at the effect boundary. |
| Handoff | The successor explicitly accepts the predecessor result and its unresolved obligations. |
| Waiting | The runtime records the awaited event, its identity, and the timeout route. |
| Resumption | The current owner verifies the wake against the durable state and conditionally advances it. |

### Introduce a new decision boundary

Hold the legal operations and acceptance predicate fixed. With one call, the model can produce a result or a plan the runtime can execute. Suppose operation `Q` then yields observation `O` and the next choice depends on it. If the runtime has a complete rule for interpreting `O`, the runtime can continue without a model turn. Otherwise a bounded loop or a later stage can make a new proposal after seeing `O`. The runtime admits the proposal under the same constraints and verifies its effect. This derived trace shows which choice becomes expressible.

### Route a partial result

Let a stage return accepted output and outstanding obligation `o`. In one entry contract, its successor requires evidence for `o`, so the runtime waits for the named result or timeout. In another, the successor can work independently of `o`, so the runtime admits it while preserving `o` and its owner. Keep terminal acceptance fixed across both arms. Once a successor depends on the missing result, that stage must wait.

### Verify the authority to resume

A wake event for `o` can arrive after the previous worker's lease expires. The event offers evidence for routing. It does not grant ownership. Before committing a resume, the run state owner checks the current stage and revision, the active ownership generation, and the awaited transition identity. Conditionally record consumption of the event with the state change. A worker with an expired claim cannot advance it. The current owner can advance if the event still matches the obligation and the legal conditions hold.

When a previous attempt may already have dispatched an effect, resolve its operation identity and outcome before repeating it. Apply ownership checks at the resources they protect. A state-store check alone cannot stop an executor that accepts stale requests.

The harness assembles requests, handles model results, and advances the run. Its execution shape determines which decisions belong to application code and which belong to a model loop.

## Execution shapes

| Shape | Who selects the next step | What changes in the runtime |
| --- | --- | --- |
| One call | The application defines the task and handles the output. | Assemble inputs, decode the one response, verify it, and decide whether to return or stop. |
| One tool loop | One model-driven loop proposes actions within an allowed surface. | Route validated observations back to the same loop. Track step, token, and time consumption. Define stop and wait conditions. |
| Stage-based harness | The application owns stage transitions. A stage can run code, a model call, or a bounded loop. | Give each stage an entry condition, result contract, state owner, permitted tools, and continuation rule. Persist the handoff if it must survive interruption. |
| Multiple loops | Each loop selects actions for an assigned goal. The coordination protocol governs handoffs and stopping. | Attribute ownership, state writes, budgets, and failures per loop. Define merge readiness, adjudication, and what happens when a required result is missing. |

Introduce a stage when a transition needs an independently verifiable result, a new authority scope, or a durable wait. Add a loop when a bounded branch needs to decide its own actions from new observations. Keep execution that can follow a known plan in runtime code. Compare staged or distributed designs against the smallest shape that meets the same acceptance and control requirements. [Building effective agents](https://www.anthropic.com/research/building-effective-agents) · [Architecture and coordination](../optimization/multi-agent-coordination.md)

## Runtime responsibilities

### Request, proposal, and execution

The harness assembles the model request and interprets its response. The model can propose an action or a result. The harness gates dispatch under the applicable policy, and the executor returns evidence of what ran. The next request receives the observations the model needs to decide. [One agent loop](one-loop.md) · [Guardrails](../evals-and-guardrails/guardrails.md#guardrail-opportunities)

### Verify, continue, or stop

A verifier checks the result against the acceptance condition. The harness decides whether to continue, stop, or wait for a pending obligation. Record the decision, its evidence, and the event or limit that can advance or end the run. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

### Hand off, wait, and resume

Pass the next owner the state, result references, and scope it needs. Record the wait condition and which preconditions must be rechecked on resume. If an execution result is missing, reconcile the original operation before marking the effect complete. [State and checkpoints](state.md) · [Recovery after dispatch](recovery.md)

## References

- Observation-conditioned action selection. [ReAct, arXiv v3 §2](https://arxiv.org/html/2210.03629v3).
- Event-triggered transition selection with conditions. [SCXML Recommendation §3.13 and Appendix D](https://www.w3.org/TR/2015/REC-scxml-20150901/).
- Generation evidence checked by the resource receiving a protected operation. [The Chubby lock service, OSDI 2006 §2.4](https://static.usenix.org/events/osdi06/tech/full_papers/burrows/burrows_html/).
