# Actions and permissions

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer) · [Ontology](knowledge-contracts.md)

A shared domain model can describe what exists, how it relates, and what actions can observe or change it. Give actions and permissions stable meanings so a model, a tool, and an authorization service can interpret the same proposal.

| Part | What to make explicit |
| --- | --- |
| **Action definition** | A stable action ID, eligible target types, required arguments, domain preconditions, and the intended effect. Distinguish reading state, changing state, and disclosing information to a recipient. |
| **Permission model** | The identities, resources, scopes, and relationships a policy can refer to. Represent the executing identity, the user it may act for, and the limits of any delegation as separate facts. |
| **Current authority** | The applicable grants, denials, expiration, review status, and request conditions for this actor and target. Name the authoritative source and how freshness is checked. |
| **Outcome record** | Which action, target, and revision were evaluated, the policy decision, and any evidence of the resulting effect. Keep submission, confirmation, and uncertainty distinguishable. |

The model can receive action definitions and scoped facts, then propose an action ID, a target ID, and arguments. The harness resolves the identities from trusted runtime state and checks that the action makes sense for the target. The authorizer evaluates whether this actor can perform that action on that target now. For a consequential write, the target service checks the applicable authority and state preconditions at the point of commitment. After a pause, refresh any grant, approval, or precondition that could have changed. [Read and write authority](../../evals-and-guardrails/state-access.md)

## References

- [Foundry action types](https://www.palantir.com/docs/foundry/action-types/overview) describes how operations affect specific objects.
- [Cedar authorization model](https://docs.cedarpolicy.com/auth/authorization.html) defines the principal, resource and action in an authorization decision.
- [Delegated authorization](https://docs.cedarpolicy.com/bestpractices/bp-using-the-context.html#agents-acting-on-behalf-of-a-principal) describes the distinction between acting for a caller and exercising independent authority.
