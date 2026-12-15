# Model consumption

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer) · [Ontology](knowledge-contracts.md)

The model sees a representation chosen for the turn. It can receive definitions directly, receive a projection of the graph in the request, or call a scoped tool and see the returned projection on a later turn. Record which representation and evidence actually reached the deciding request.

For a missing supplier mapping, give the model the vendor ID, the fact that the supplier is unresolved and an authorized way to look it up. A clearance for a different identifier cannot fill that gap.

| Model-visible surface | What to deliver | When it helps |
| --- | --- | --- |
| **Vocabulary in instructions** | The classes, relations, and action types relevant now. Include their meanings, target types, and scope where these change the decision. | The model must interpret terms and candidate actions consistently. |
| **Typed facts in context** | Stable entity and relation IDs, values, source references, effective time, and relevant graph revision. Include entailed facts when the decision requires them. | The required evidence is known before the call and fits in the context budget. |
| **Scoped lookup tool** | The eligible query or traversal surface, then typed results with version, provenance, and an explicit unknown or incomplete status when appropriate. | The model needs a fact that changes or can only be identified from earlier observations. |

Use a reasoner when a decision requires a formal entailment. Give the model the derived fact, its evidence reference, and enough vocabulary to interpret it. JSON can preserve identifiers, typed fields, and status. The receiver checks that the referenced fact exists and supports the claim or proposal. [JSON in workflows](../json-in-workflows.md) · [Context assembly](../context.md#assembly-and-dependencies)

Supply stable identifiers and meanings for terms the model can emit. If a proposed reference cannot be resolved, retrieve or clarify through an eligible channel. On the next turn, include the confirmed observation or the reason the proposal could not advance. Keep the check record even when the prompt uses a compact summary. [Ontology evaluation](../../evals-and-guardrails/ontology-evaluation.md)

## References

- [SPARQL query language](https://www.w3.org/TR/sparql11-query/) documents the queries used to select explicit facts and relationships.
