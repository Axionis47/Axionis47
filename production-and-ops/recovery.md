# Recovery after dispatch

[Back to the chapter](../README.md#production-and-ops)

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
