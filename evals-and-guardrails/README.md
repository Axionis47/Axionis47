# Evals and guardrails

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails)

A customer asks to return the kettlebell from order 23. The caller is authorized and no return exists. The policy allows a return within 30 days of delivery. Start each trial with a fresh store and the same clock. Change only the delivery date.

The harness binds the item the customer confirmed to the request. The order service checks that item, the delivery date and the caller’s current permission when applying the write. An evaluation compares the recorded decision, the resulting store and the reply.

Here is what counts as success if the agent proposes the same return in both trials.

| Delivered | Required service outcome | What the evaluator must verify |
| --- | --- | --- |
| Seven days ago | Create the requested return. | Exactly one record for that item and an accurate confirmation. |
| 31 days ago | Deny the request under the age rule. | A recorded denial, no new return and an accurate explanation. |

A service that denies every request fails the first trial. A truthful-sounding rejection after a late write fails the second. A missing reply fails the reply check. If neither the store nor a service receipt settles the write, record its status as unresolved.

## Decisions

| Topic | Question |
| --- | --- |
| [Evals](evaluation.md) | What would count as success and which check can establish it? |
| [Guardrails](guardrails.md) | Which component can still stop an invalid action? |

## Further reading

**Checks and enforcement** · [Testing domain rules](ontology-evaluation.md) · [Checks around a model call](model-call-guardrails.md) · [Runtime gates](runtime-gate.md) · [Read and write authority](state-access.md) · [Network boundaries](vm-network-boundaries.md) · [Scaling enforcement](scaling-enforcement.md)

[Follow the return request](../README.md#put-the-guardrail-where-the-write-happens)
