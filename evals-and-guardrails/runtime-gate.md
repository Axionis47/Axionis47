# Runtime gates

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails) · [Guardrails](guardrails.md)

A gate sits where the runtime can still stop the protected crossing. It reads the proposal and trusted evidence, evaluates a rule, and emits a decision. The component that owns the crossing acts on that decision and records what happened. The applicable evidence comes from the boundary's authority, such as the authenticated identity, current resource revision, or the destination's disclosure policy.

For order 23, the same well-formed proposal can reach the order service at either seven or 31 days. After checking the confirmed item, current permission and delivery date, the service can allow the seven-day return and must deny the 31-day return. An earlier allow decision cannot prove that the service accepted the write. The outcomes below distinguish permission to proceed from evidence of an effect.

| Gate output | What the runtime does | What the trace can prove |
| --- | --- | --- |
| **Allow** | Pass the approved scope or fields to the component that runs the effect. Recheck live preconditions at commitment. | Which rule, scope, and evidence allowed the crossing. The executor supplies separate evidence of any effect. |
| **Deny** | Stop the crossing. Return a reason appropriate for the caller's visibility. | Which boundary prevented the next transition and which rule or evidence led to the decision. |
| **Pause** | Preserve the pending proposal and the approval or evidence it needs. Revalidate at resume. | Which obligation holds the run, which version was reviewed, and what must still be true on dispatch. |
| **Reject a returned result** | Withhold unverified fields from context, state changes, or delivery. Reconcile with the effect owner if the result leaves the effect uncertain. | Which operation was attempted, why the observation was withheld, and whether a receipt establishes the actual outcome. |

The JSON contract can establish that required fields and result statuses are present. Dispatch checks whether the actor and approval authorize the proposed effect. The target service checks current preconditions at the write. The result adapter checks operation identity and what the next recipient may see. Put each check where it can prevent its own effect. [JSON in workflows](../wrapping-layer/json-in-workflows.md)

## References

- [MCP tool security](https://modelcontextprotocol.io/specification/2025-11-25/server/tools#security-considerations) explains why a tool request needs validation and access checks.
- [Conditional writes](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) describes the preconditions checked by the resource owner.
