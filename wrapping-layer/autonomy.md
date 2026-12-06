# Autonomy

[Back to the chapter](../README.md#the-wrapping-layer)

## Decision map

Who can choose the next action, bind its arguments, and stop an agent loop? The model receives observations and may propose a transition. The runtime admits that transition under the run’s authority and budget.

**Action selection.** Compare **Fixed transition rule** with **Observation-based proposal**. Use a fixed rule when the evidence already determines the next operation. Delegate the choice when a new observation can make a different operation appropriate.

**Argument binding.** Compare **Runtime-bound fields** with **Model-supplied fields**. Bind identities and scope from trusted runtime state. Check model-supplied values against the selected operation’s contract.

**Stopping rule.** Compare **Budget stop** with **Verified acceptance**. A budget stop ends further work. A verifier records completion when the required evidence satisfies the acceptance rule.

If a valid continuation proposal arrives after budget expiry, the runtime declines another dispatch. If required evidence is still missing, it records an unresolved outcome even when the model says the task is complete.

![Decision map for autonomy, showing the immediate choices and their options.](../assets/decision-maps/autonomy.png)

## Who can advance the loop?

Every dispatch requires a runtime admission for that operation. Every transition to `accepted` requires the runtime to verify the outcome predicate `V(E)` against current evidence and resolve any outstanding effect. The next-action selector proposes an operation. The runtime makes the proposal binding, and the executor carries it out under its live authority checks.

The run starts in `ready` at revision `r`, with evidence `E`, `b` remaining logical attempts, and no pending operation. The selector sees `O`, a snapshot at `r` containing the goal, relevant observations, and permitted operations. It proposes an action `a` or abstains. The runtime binds the target and arguments and checks that the operation is permitted. In one conditional atomic update, it checks that the run is still `ready` at `r`, no operation is pending, and `b > 0`. On success, it consumes one attempt, records the admission with a fresh ID bound to that exact operation and target, enters `pending`, and advances the revision. Dispatch follows the update.

One logical attempt is the admitted operation with that ID. The target must reject deliveries past the attempt deadline and deduplicate that ID across every delivery it will honor. Concurrent or repeated delivery can produce at most one effect, and the target preserves any final disposition it already recorded. The runtime settles a receipt in one guarded, durable update. It verifies that the executor's receipt gives a final disposition for the exact ID in the live `pending` phase. On success, it records the receipt and disposition, incorporates the verified evidence into `E`, consumes that pending ID, and advances the revision and phase together. It enters `accepted` only if `V(E)` holds for the evidence in that update, or returns to `ready` if the run will continue. [Harness shapes](../production-and-ops/harness.md) · [Guardrails](../evals-and-guardrails/guardrails.md)

A crash before the update commits leaves operation `J` pending, so recovery reconciles `J` with the target. After commit, recovery sees the new phase together with the durable receipt and evidence for `J`. If a later operation `K` is pending, a delayed receipt for `J` fails the ID check.

The initial state has no dispatch and no acceptance. A proposal leaves both properties intact. Dispatch requires the recorded reservation, and only the verification transition can enter `accepted`. The first successful admission advances the revision, so a second proposal at that revision fails the update. If a selector can call the executor directly, the first such dispatch lacks an admission record and breaks the invariant.

### Hold the effect boundary fixed

Compare a programmed selector `f(O)` with a ReAct selector that reasons over observations and proposes the next action. Use the same `O` in both versions, with the same permitted actions, argument binding, authority, budget, verification, and fallback. The only delegated choice is which action to propose from `O`. In the trace, `V(E)` requires evidence `D`, `a` is admissible, and no fallback event is available.

| Observation | Programmed selector | ReAct selector | Runtime evidence and transition |
| --- | --- | --- | --- |
| `O_k` contains a status the programmed rule maps to `a`. | Proposes `a`. | Can propose `a`. | For the same proposal, admission and execution follow the same path. If the validated receipt resolves the pending operation, supplies `D`, and makes `V(E ∪ {D})` true, the runtime accepts. |
| `O_u` gives the same cue for obtaining `D` in text that the programmed rule leaves unmatched. | Abstains. | Can interpret the text and propose `a`. | On abstention, the fallback stops unresolved. On proposal, the runtime applies the same admission and verification checks. The model's interpretation supplies the choice, and the receipt supplies outcome evidence. |

The trace establishes a path for the ReAct selector on `O_u`. A programmed rule that covers `O_u` reaches the same path. To choose between them, test both on the same set of eligible starting observations and compare verified completions over all trials, logical attempts per verified completion, and elapsed time. Include unmatched inputs and incorrect proposals in the comparison.

### Check budget and evidence separately

Replay the ReAct proposal for `O_u` with `b = 0`. The first difference is admission. The runtime records budget exhaustion and authorizes no new logical attempt. An earlier admitted operation can still return evidence. If its receipt is missing, the runtime can query the executor or redeliver the exact operation to the same target under the original ID while the attempt deadline and deduplication guarantee hold. An unknown result stays pending. If its disposition is still unknown at the deadline, the runtime stops unresolved and records the pending ID for reconciliation.

The runtime owns the stop contract. A verified final receipt establishing no effect can lead to another attempt with a new ID through admission. A stale proposal requires a fresh observation. If an abstention, invalid proposal, or selection timeout leaves `V(E)` unsatisfied, the fallback can wait for a named event from an authorized source with a deadline. On wake, the runtime rechecks live conditions. With no such event or on expiry, it stops unresolved and records the reason.

## References

- Lamport, 1977, §II. Describes the initial and preservation obligations for a safety property. [Proving the Correctness of Multiprocess Programs](https://lamport.azurewebsites.net/pubs/proving.pdf)
- Yao et al., arXiv v3, §2. Defines observation-conditioned action selection with interleaved reasoning and actions. [ReAct](https://arxiv.org/html/2210.03629v3#S2)
- W3C Recommendation, 1 September 2015, §3.7 and Appendix D. Specifies final states and event-driven transition selection. Admission, budget, and acceptance in this note are application contracts. [State Chart XML](https://www.w3.org/TR/2015/REC-scxml-20150901/)
