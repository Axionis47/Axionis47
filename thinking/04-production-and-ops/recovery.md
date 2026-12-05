# Recovery after dispatch

[Back to the chapter](README.md)

```text
Persist intent → Dispatch → Crash before outcome is recorded
                                      ↓
                         Reconcile original operation
                            ├─ Commit proven → Record receipt and continue
                            ├─ Absence proven → Retry if still authorized
                            └─ Effect uncertain → Wait or escalate
```

A checkpoint can preserve workflow position while leaving an external effect uncertain. Look up the operation through the original identity or receipt mechanism. If the provider guarantees safe repeat semantics for the same key and intent, replay can be a reconciliation path. Preserve and reconcile any partial effects independently. When a receipt proves commitment, record it before continuing. When evidence remains incomplete, keep the operation unresolved. [Safe retry contracts](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
