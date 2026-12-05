# Recovery after dispatch

[Back to the chapter](../README.md#production-and-ops)

## Resolve the original operation before moving on

Persist pending intent `k` before dispatch. Bind it to its exact action and arguments, target, authorized scope, expected target revision `v`, current run revision, and obligations that depend on its outcome. The executor owns evidence of external effects. The runtime owns the recorded workflow transition.

```text
pending k → dispatch k → executor may commit → local result may be lost
     resolve k → committed / final no-effect / still uncertain
```

### A receipt settles the past

After restart, verify that an authoritative success receipt matches `k`, the scoped intention and target, and the required committed effect. Record it conditional on the current run record still containing that pending operation. Keep each unresolved obligation visible. A receipt can establish that the original action committed at target revision `v′`. A follow-up can still be stale if its precondition requires `v′` and the target has moved on. Check current authority and preconditions before advancing that obligation. The original effect stays recorded.

### A timeout leaves more than one history

The caller can lose its response after an executor commits. Query the effect owner using the original scope and operation identity. A bound committed receipt supports reconciliation. A definitive rejection or a state-owned guarantee that the original can no longer apply supports a new admission decision. A missing key in a delayed or expired record supplies no such guarantee.

Replay the same intention only while the executor's repeat-safe contract, retention, route, and authorization remain applicable. A changed intention or key is a new proposal. If some effects are already confirmed, reconcile them individually. A compensation is a separate effect with its own identity, guards, and receipt.

| Choice | What changes the decision |
| --- | --- |
| Interruption | A crash point determines which local records can be incomplete. |
| Reconciliation | Require an authoritative effect record or independently distinguishing observation. |
| Identity | Match stable scoped intent on each attempt. Verify duplicate-prevention limits before relying on them. |
| Follow-up | Record historical commitment and separately recheck live obligations. |

If the executor offers neither reliable lookup nor duplicate prevention, hold the effect as unresolved until authorized evidence can distinguish the histories. An independent observation must establish the original effect rather than merely a compatible current value. An authorized owner can stop or route the unresolved work under policy. Keep that disposition separate from verified completion.

```text
Persist intent → Dispatch → Crash before outcome is recorded
                                      ↓
                         Reconcile original operation
                            ├─ Commit proven → Record receipt and continue
                            ├─ Absence proven → Retry if still authorized
                            └─ Effect uncertain → Wait or escalate
```

A checkpoint can preserve workflow position while leaving an external effect uncertain. Look up the operation through the original identity or receipt mechanism. If the provider guarantees safe repeat semantics for the same key and intent, replay can be a reconciliation path. Preserve and reconcile any partial effects independently. When a receipt proves commitment, record it before continuing. When evidence remains incomplete, keep the operation unresolved. [Safe retry contracts](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)

## Rollback

Keep model, instructions, tool contracts, and policy versions attached to each release and run. Route new work to a compatible release when needed. Decide separately whether in-flight runs can finish on their pinned versions or need a migration and renewed checks. Reconcile external writes from their effect records and confirm each pending obligation still has an owner. [Regression and rollout](../evals-and-guardrails/evaluation.md#regression-and-rollout)

## References

- [Implementing Linearizability at Large Scale and Low Latency](https://web.stanford.edu/~ouster/cgi-bin/papers/rifl.pdf), SOSP 2015, §3. Describes one design for durable operation-bound completion records and retry rendezvous.
- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2), June 2022, §§9.2.2 and 13.1.1. Distinguishes repeat safety and precondition checks.
- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/), Late arriving requests and Same client request ID, different intent. Explains one service family's retention and intent checks.
