# Recovery after dispatch

[Back to the chapter](../README.md#production-and-ops)

Once an operation can reach an external owner, a lost response leaves several possible histories. A resumed run first settles which history its evidence supports.

## Resolve the original operation before moving on

- **Logical operation.** A stable identity k scoped to one exact intent, target, authority, and expected resource revision.
- **Pending checkpoint.** The run's durable pre-dispatch record of k and unresolved dependent obligations.
- **Attempt.** One physical transmission carrying k, distinct from each external commit.
- **Outcome evidence.** An operation-bound effect receipt or definitive terminal no-effect record settles the outcome for k. An applicable retry guarantee supports the retry decision while outcome remains unknown.
- **Compensation.** A new independently authorized effect linked to a confirmed prior effect.

The runtime persists a pending checkpoint with operation k before sending attempt d. The send record establishes a transmission attempt for k. If the worker crashes before saving a response, a successor reloads that same pending checkpoint. The old request might have committed, failed, or remained in flight.

| Evidence after restart | Required decision |
| --- | --- |
| Matching committed receipt for k and its intent. | Conditionally attach the receipt to the current run revision. Recheck dependent preconditions and continue without a duplicate dispatch. |
| Definitive terminal no-effect status for k. | Claim an authorized retry. If the effect owner retired k, conditionally reserve one successor identity and link it to k. |
| Still ambiguous, covered by the same-intent retry contract. | Retry under k only while the guarantee covers the scope, arguments, time window, and original in-flight attempt. |
| Still ambiguous, no applicable guarantee. | Leave k pending or stop unresolved. Hold effects requiring the unknown outcome. |

A late receipt can prove the effect at a past resource revision. It does not refresh the live preconditions of subsequent operations.

![After the same lost response, query the original k. A matching commit receipt settles k and allows a dependent check without repetition. Without conclusive evidence or a safe retry contract, keep k unresolved.](../assets/entry-replays/recovery-after-dispatch/01.gif)

<details>
<summary>Still frame</summary>

![After the same lost response, query the original k. A matching commit receipt settles k and allows a dependent check without repetition. Without conclusive evidence or a safe retry contract, keep k unresolved.](../assets/entry-replays/recovery-after-dispatch/01-still.png)

</details>

## Respond to remaining uncertainty

With task, intent and restart checkpoint fixed, compare a matching effect receipt against a missing receipt. A verified receipt establishes which effect occurred. A read of current target state alone may be compatible with another actor's change, or an old attempt that arrives after the read. Match independent evidence only if it establishes the outcome of k. Record an explicit unresolved disposition when the authority cannot provide a conclusive answer.

An authorized correction to a confirmed effect gets a new durable intent and its own authority, preconditions and receipt. That compensation is a separate effect in the transcript.

### Rollback

A release rollback changes future routing to a compatible deployment. Resolve in-flight operations from their original identities with their recorded model, tool and policy versions, then decide whether unfinished runs can continue or need migration.

[Run state](state.md) · [Guardrail measurement](../evals-and-guardrails/guardrails.md#guardrail-measurement)

![Two recovered histories have the same current resource value. A plain read leaves k unresolved. A matched receipt attributes the effect to k and may permit a separately authorized correction.](../assets/entry-replays/recovery-after-dispatch/02.gif)

<details>
<summary>Still frame</summary>

![Two recovered histories have the same current resource value. A plain read leaves k unresolved. A matched receipt attributes the effect to k and may permit a separately authorized correction.](../assets/entry-replays/recovery-after-dispatch/02-still.png)

</details>

## References

- [Lee et al., RIFL, SOSP 2015, §§3–4](https://web.stanford.edu/~ouster/cgi-bin/papers/rifl.pdf). Durable completion is linked to the effect and retrievable by stable operation identity under stated retention and retry conditions.
- [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2). HTTP distinguishes idempotent retry behavior from evidence that an original request was not applied.
- [Amazon Builders' Library, Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/). Late requests, reuse windows and intent mismatch are explicit parts of an idempotency contract.
