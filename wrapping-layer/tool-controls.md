# Tool controls

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

The caller allows release of purchase `PO-42` only after supplier verification. Even if the model can propose release, the purchase service must deny the write when the vendor mapping is absent or clearance has expired. A lookup can remain available.

Scope each operation by authenticated identity, action, resource, and destination. Separate authorized reads, disclosures, writes, and calls that can delegate further capability. Assess blast radius over actual identities and destinations plus state reachable across a sequence. Include changes a call can trigger downstream. Record which gate limits the effect and whether the underlying service enforces the same constraint. [Authority and effects](../evals-and-guardrails/guardrails.md#authority-and-effects) · [Egress and returning results](../evals-and-guardrails/guardrails.md#egress-and-returning-results)

**Related decisions** · [Guardrails](../evals-and-guardrails/guardrails.md) · [Recovery after dispatch](../production-and-ops/recovery.md)
