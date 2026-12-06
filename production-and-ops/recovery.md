# Recovery after dispatch

[Back to the chapter](../README.md#production-and-ops)

## Decision map

How can a resumed run determine what an interrupted operation did? Keep the pending operation identity until the effect owner supplies evidence or the workflow records that the outcome remains unresolved.

- **Evidence of the effect.** Validate the receipt or Query the owner. Match the evidence to the pending operation identity and intended effect. A verified success lets the workflow continue.
- **Permission to dispatch again.** Retry with owner protection or Wait or escalate. Retry when the owner guarantees replay of the same operation in the current scope and horizon, or when authoritative evidence establishes that the original cannot produce an effect.

If the response is lost and the retry guarantee expires, leave the effect unresolved. A timeout establishes that the caller lacks a response.

![Decision map for recovery after dispatch, showing the immediate choices and their options.](../assets/decision-maps/recovery-after-dispatch.png)

## Resolve the original operation before moving on

Before dispatch, the runtime records pending operation `k` with its exact action and arguments, target, authorized scope, expected target revision `v`, run revision, and dependent obligations. The executor decides whether the effect commits and owns the evidence. The runtime records the outcome and decides whether the run can advance.

Once dispatch is possible, the recorded outcome stays unknown until authoritative evidence proves commitment or proves that the attempt caused no effect and can no longer commit. The pending record preserves the intended operation across a crash. A timeout, a checkpoint, and permission to retry each leave the outcome unknown.

### A receipt settles the past

On restart, query the effect owner using the original operation identity and scope. Accept a committed receipt only if it binds `k` to the recorded intent, target, and required effect. A receipt-based design needs the executor to make the completion record durable atomically with the effect and make it available on the recovery route. An independent observation can also resolve the outcome if it distinguishes the effect of `k` from other causes of the same current state.

Record the receipt with a conditional update that checks the run revision and that `k` is still pending. A valid receipt can prove that `k` committed at target revision `v′` even if the target has since advanced. Keep each dependent obligation open until its own authority and current preconditions are checked. A follow-up that requires `v′` can fail that check.

### A timeout leaves more than one history

Hold the pending record, target, intent, and observation fixed. The first difference below is at the executor's commit boundary.

| History at the executor | What the runtime sees | What can resolve `k` |
| --- | --- | --- |
| `k` commits and the response is lost. | Pending `k` and a timeout. | A bound receipt proves commitment. |
| `k` has caused no effect and may still be in flight. | Pending `k` and a timeout. | A final disposition proves no effect and rules out a late commit. |

For an unresolved `k`, the runtime may admit a retry only under an active replay guarantee or with proof of final no effect. Apply current authorization and live preconditions at the new effect boundary. An authorized receipt lookup can still return the historical result when the current precondition would block a write.

| Evidence at retry | Runtime decision |
| --- | --- |
| The executor guarantees that replay of the same `k` and exact intent cannot duplicate the required effect. The guarantee covers the actual caller, target, route, and time of retry admission. | Replay under that guarantee. Keep `k` unresolved until evidence settles the result. |
| The effect owner proves that prior attempts caused no effect and that none can still commit. | Record the final no-effect outcome. If current checks permit another attempt, reserve one successor in the same update. |
| The guarantee has expired, the retry route falls outside its scope, or the lookup only reports a missing key. | Keep `k` unresolved unless authoritative evidence independently settles the outcome. |

With the same pending operation and timeout, change only the guarantee at retry admission. Under a valid receipt-based guarantee, the executor returns the stored result after a prior commit or applies the operation at most once if still eligible. If the guarantee expires before the retry reaches the executor, a check at resume time alone cannot justify dispatch. The executor must enforce replay protection at admission or reject a late retry before it can have an effect. A changed key or intent is a new proposal and carries no protection for the unresolved operation. [Safe retry contracts](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)

Before a fresh dispatch, the runtime verifies that the final no-effect disposition matches `k` and its scope. It records the disposition and reserves the pending successor in one atomic update conditioned on run revision `r`, `k` still pending, and the absence of a successor. The worker that wins this update can dispatch the reserved successor under current checks.

If workers `A` and `B` both read `r`, a winning update from `A` records `final_no_effect(k)` and `pending(k′)` at `r + 1`. The update from `B` fails at the revision check. It reloads `k′` and uses the recovery rules for that identity. At most one direct successor can be reserved for `k`, even when several workers act on the same evidence.

Reconciliation records what the operation did. For a partial result, record each confirmed effect and leave the others unresolved. Compensation proposes another effect and needs its own intent, authorization, preconditions, and receipt. If the evidence remains incomplete, an authorized owner can wait, escalate, or stop the run while retaining the unknown outcome.

## Rollback

Keep model, instructions, tool contracts, and policy versions attached to each release and run. Route new work to a compatible release when needed. Decide separately whether in-flight runs can finish on their pinned versions or need a migration and renewed checks. Reconcile external writes from their effect records and confirm each pending obligation still has an owner. [Regression and rollout](../evals-and-guardrails/evaluation.md#regression-and-rollout)

## References

- RIFL durably records completion with the effect, makes the record available on retry after migration, and rejects retries whose leases have expired. [Lee et al., Implementing Linearizability at Large Scale and Low Latency, SOSP 2015, §§3 and 4](https://web.stanford.edu/~ouster/cgi-bin/papers/rifl.pdf)
- HTTP defines idempotency for the intended effect of identical requests and specifies how a server evaluates a current resource precondition. A method's idempotency alone supplies no operation-bound receipt. [RFC 9110, HTTP Semantics, June 2022, §§9.2.2 and 13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)
- The service design links retries to the caller and requested intent, and describes how retention limits affect late retries. See Late arriving requests and Same client request ID, different intent. [Featonby, Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
