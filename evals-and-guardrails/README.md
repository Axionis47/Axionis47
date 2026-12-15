# Evals and guardrails

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails)

A customer wants to return the kettlebell from order 23. The policy allows returns within 30 days of delivery. The same request can lead to different correct outcomes. At seven days, an eligible return should create one record. At 31 days, the store should deny it and create none.

The order service can still prevent a late return when it applies the write. An evaluation can then compare the customer’s request, the decision, the stored result and the reply. Check both dates. A guardrail that blocks every return would pass the late case and fail the eligible one.

## Decisions

| Topic | Question |
| --- | --- |
| [Evals](evaluation.md) | What would count as success and which check can establish it? |
| [Guardrails](guardrails.md) | Which component can still stop an invalid action? |

## Further reading

**Checks and enforcement** · [Testing domain rules](ontology-evaluation.md) · [Checks around a model call](model-call-guardrails.md) · [Runtime gates](runtime-gate.md) · [Read and write authority](state-access.md) · [Network boundaries](vm-network-boundaries.md) · [Scaling enforcement](scaling-enforcement.md)

[Follow the return request](../README.md#put-the-guardrail-where-the-write-happens)
