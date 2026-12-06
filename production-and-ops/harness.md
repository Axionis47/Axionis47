# Harness

[Back to the chapter](../README.md#production-and-ops)

## Decision map

What should own the transitions between a run’s start and its accepted outcome? Start with the required evidence and terminal predicate. Use the smallest execution shape that can obtain the evidence and make the necessary decisions.

**Execution shape.** Compare **Single bounded call** with **Loop or staged handoff**. One call can propose a result from available inputs. Use a loop or stage transition when a later decision depends on a new observation.

**Partial result.** Compare **Admit the next stage** with **Wait for predecessor evidence**. The next stage can start if its entry predicate already holds. Otherwise record the required result that is still pending.

**Resume authority.** Compare **Resume with the current owner** with **Transfer to a fenced owner**. A wake event makes waiting work eligible for reconsideration. On transfer, the commit boundary checks the new owner generation so the previous owner cannot advance the same state.

If a stage returns a valid partial result but leaves obligation o open, the controller checks the next stage’s entry predicate before advancing. Required evidence remains pending until an authorized actor records its disposition.

![Decision map for harness, showing the immediate choices and their options.](../assets/decision-maps/harness.png)

## Make control explicit at each transition

Choose the smallest execution shape that can make the decisions a run needs. Start with a goal, a versioned acceptance rule, allowed operations, and a budget. The harness keeps the phase, status, revision, current owner and ownership generation, remaining budget, evidence references, and pending obligations in the durable run record. An obligation identifies a required result or effect, who resolves it, and what evidence can close it. The model sees an authorized projection and can propose an action or result. The effect owner observes its resource and supplies evidence of what happened there.

**Invariant.** Every committed run transition follows a legal edge, has a requesting actor authorized for that edge at commit, and records evidence that satisfies its conditions. If a run is `succeeded`, its record contains a verifier pass bound to the accepted output and evidence, and no required obligation is pending.

| Transition | Who can commit it through the run store | What the transition records |
| --- | --- | --- |
| Start → `active` | Scheduler with admission authority. | The entry condition, assigned owner, initial obligations, and budget. |
| `active` → `active` | Current run worker. | The chosen step, evidence for its preconditions, and any change to budget, phase, or obligations. |
| `active` → `waiting` | Current run worker. | The pending obligation, the event that can wake the run, and the timeout route. |
| `active` → `active` or `waiting` → `waiting` | Scheduler with reassignment authority. | The reassignment condition, such as lease expiry, and the successor and new ownership generation. The phase, any wait, and obligations carry forward. |
| `waiting` → `active` | Current run worker. | A matching wake event with its consumption recorded, or the timeout evidence for an allowed recovery route. |
| `active` → `succeeded` | Current run worker. | The verifier pass for the current acceptance inputs and evidence that every required obligation is resolved. |
| `active` or `waiting` → `stopped` | Runtime component with stop authority for this run. | The stop evidence, such as authorized cancellation or budget exhaustion, and the unresolved work with its disposition and owner. |

The run starts with an authorized entry and no success claim. Each accepted step accounts for obligations it creates before dispatch and closes them only against the evidence their contracts require. A wait, handoff, or reassignment carries unresolved obligations forward. The success edge checks the verifier verdict and obligation set together. The stop edge records its own terminal disposition.

The run store atomically checks the expected revision, the authenticated requesting actor, its current authority for the requested edge, and the edge's evidence conditions, then commits the new state and evidence together. For a worker edge governed by a lease, the store checks the holder and generation and requires the lease to be live at the commit point. In this design the run store owns the lease record and uses its authoritative clock to evaluate expiry. The scheduler and the component that stops the run are each checked against the authority for their own edge. A failed check leaves the durable state unchanged. These rules constrain what a run can claim even if a dependency never returns.

### Introduce a new decision boundary

Fix the graph `Q → O → {A, B} → V`. Operation `Q` supplies observation `O`, `A` and `B` are the candidate next actions, and verifier `V` checks the resulting evidence. Give both selectors the same permitted fields of `O` and hold the actions, dispatch gates, and acceptance rule fixed.

| Implementation | Who selects the candidate after `O` | Who makes the choice binding |
| --- | --- | --- |
| Code selects the branch | A runtime rule maps `O` to a candidate. | The runtime checks the edge against current state and commits admission. |
| One model decision selects the branch | A model call receives `O` and proposes `A` or `B`. | The runtime validates the proposal and applies the same edge checks before admission. |

Use code when a rule can make the required choice from the supported observations. Evaluate a model decision when interpreting `O` is the missing capability. The initial model call can supply a plan when the runtime can apply it after `Q`. If the model needs `O` to make the choice, call it after `Q`. Both implementations have the same legal paths by construction. In a matched test, measure verified completion across the same admitted cases and record wrong branches, invalid proposals, and the added call's latency. The invariant alone gives no completion rate.

### Route a partial result

Suppose a stage returns an accepted output with required obligation `o` still pending. A successor that needs `o` waits for its evidence or timeout. A successor whose entry conditions are already met can proceed after its owner accepts the handoff, and the record retains `o` with a named resolution owner. The run can succeed only once `o` is closed and the final result passes verification. Record a handoff with the predecessor result reference, required revision, and disposition of each pending obligation.

### Verify the authority to resume

A wake event offers evidence for a transition. Suppose worker `a` holds generation `g` at revision `v` and receives the event recorded for this wait. With a live lease and satisfied edge conditions, the store can record event consumption with the transition to `active`. If `a` submits the same request after its lease expires but before reassignment, the phase, revision, generation, actor, and event can all still match. The lease check at commit fails, so the run remains `waiting` and the event stays available. The scheduler may commit reassignment, after which a worker with a current lease can try the wake against the new revision.

If a delayed worker can still reach the resource, the protected executor also needs an applicable authority check. Reconcile any operation that might already have executed before considering another dispatch.

## Execution shapes

| Shape | Who selects the next step | When it earns its place |
| --- | --- | --- |
| One call | Application code routes the model's one result. | The model can produce a candidate from the initial inputs, and later handling follows a known rule. |
| One tool loop | The model proposes the next action after each relevant observation. The runtime admits it and controls the stop and wait conditions. | Multiple observations can change the next proposal within one authority scope. |
| Stage-based harness | Application code owns stage transitions. A stage may run code, one model call, or a bounded loop. | A boundary needs a separate result check, authority scope, or durable wait. |
| Multiple loops | Loop owners propose within assigned scopes. The coordination rule determines who admits shared transitions and who can release the join. | Separate bounded loops can advance independently or need distinct decision ownership. The join has a rule for missing and conflicting results. |

Compare each added boundary against the smallest shape that can meet the same acceptance and control conditions. [Architecture and coordination](../optimization/multi-agent-coordination.md)

## Runtime responsibilities

### Request, proposal, and execution

The harness assembles the request and checks proposals before dispatch. An effectful operation receives a stable identity linked to its intended effect and target in the durable record. The executor applies the checks for its resource and returns an authoritative receipt or another observable disposition. The harness projects only the evidence the next decision needs and can access. [One agent loop](one-loop.md) · [Guardrails](../evals-and-guardrails/guardrails.md#guardrail-opportunities)

### Verify, continue, or stop

Assume `o` requires proof that operation `k` committed. Its receipt identifies the operation, target, scope, committed outcome, and resulting revision when relevant. In both traces, the run is waiting for the result of `k`, a wake event matches that wait, and the other acceptance inputs are ready. The verifier checks the resulting evidence before the runtime can commit success.

| Trace | First differing field | Legal next state |
| --- | --- | --- |
| Receipt from the effect owner binds the required outcome to `k`. | `receipt.operation = k` | Resume, record the receipt and close `o`, then commit success if the verifier passes. |
| The receipt reports the same outcome and target for a different operation `j`. | `receipt.operation = j`, with `j ≠ k` | The receipt cannot close `o`. Keep the obligation pending and reconcile `k`, or stop with an unresolved disposition if the budget or policy requires it. |

A verifier verdict must refer to the exact acceptance inputs, including any evidence revisions that matter to the rule. Budget exhaustion permits a stop. A model's completion proposal goes through verification like any other candidate result. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

### Hand off, wait, and resume

Pass the successor the accepted result references, scope, and pending obligations it needs to route. Persist the position and expected wake before releasing the current worker. If the result of a prior dispatch is unavailable, ask the effect owner about the original operation identity. Keep an uncertain outcome pending until authoritative evidence resolves it or an authorized stop records who owns follow-up. [State and checkpoints](state.md) · [Recovery after dispatch](recovery.md)

## References

- Inductive assertions require a valid initial state and preservation by each step. [Lamport, Proving the Correctness of Multiprocess Programs, 1977, §II](https://lamport.azurewebsites.net/pubs/proving.pdf).
- Event matching and conditions determine enabled state transitions. [W3C SCXML Recommendation, September 2015, §3.13 and Appendix D](https://www.w3.org/TR/2015/REC-scxml-20150901/).
- Observation-conditioned action selection appears in the model interaction pattern. [Yao et al., ReAct, arXiv v3, §2](https://arxiv.org/html/2210.03629v3).
- Predetermined code paths and model-directed tool use describe distinct forms of orchestration. [Building effective agents, December 2024](https://www.anthropic.com/research/building-effective-agents).
- A recipient can check generation evidence for a protected operation. [Burrows, The Chubby lock service, OSDI 2006, §2.4](https://static.usenix.org/events/osdi06/tech/full_papers/burrows/burrows_html/).
- In RIFL, durable operation-bound completion records are stored atomically with the mutations and retained for eligible retries. [Lee et al., Implementing Linearizability at Large Scale and Low Latency, SOSP 2015, §§3–4](https://www.sigops.org/s/conferences/sosp/2015/current/2015-Monterey/126-lee-online.pdf).
- [Temporal Event History](https://docs.temporal.io/encyclopedia/event-history). Durable events let a recovering worker reconstruct workflow progress.
