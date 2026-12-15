# Ontology and knowledge contracts

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../README.md) · [Profile section](../../README.md#the-wrapping-layer)

<details>
<summary>On this page</summary>

- [Domain meaning](#domain-meaning)
- [Actions and permissions](#actions-and-permissions)
- [Ontology in one agent loop](#ontology-in-one-agent-loop)
- [OWL and SHACL](#owl-and-shacl)
- [Requirements across boundaries](#requirements-across-boundaries)
- [Structural and semantic contracts](#structural-and-semantic-contracts)
- [Versions and change](#versions-and-change)

</details>

For purchase `PO-42`, the vendor record names `V-17` and the clearance record names `S-58`. A verified mapping lets a rule connect the purchase to that supplier. Remove the mapping and the clearance still describes `S-58`. It cannot establish that this purchase qualifies. Keep the purchase pending and look up the missing relationship.

## Domain meaning

**Domain decisions** · [Actions and permissions](actions-and-permissions.md) · [OWL and SHACL](owl-and-shacl.md) · [How a model uses domain rules](model-consumption.md) · [Testing domain rules](../../evals-and-guardrails/ontology-evaluation.md)

Start from the questions the system must answer and the decisions that depend on the answer. Define which entities need stable identity, which relationships have meaning, and which facts are qualified by time, scope, or source. A knowledge graph stores assertions about entities and their relationships. An ontology defines the shared vocabulary and what can follow from those assertions. Record which source is authoritative for each fact and what to do when eligible sources conflict.

Build the vocabulary from the terms found in task evidence and the distinctions maintained by domain owners. Resolve synonyms to a canonical identifier only within the scope where their meanings agree. Review existing vocabularies as candidates for reuse. Then specify the axioms, bind source observations as graph assertions, and identify the predicates a runtime decision needs. For an ambiguous identifier, preserve the candidate meanings until an equivalence decision or additional evidence resolves them.

## Actions and permissions

[Open Actions and permissions](actions-and-permissions.md)

## Ontology in one agent loop

One loop keeps choosing a next action from its observations. The ontology enters when the harness supplies meanings and facts for that decision. It enters again when a candidate claim or action needs to be interpreted against those same meanings. The record of the loop carries references to the versions behind each decision.

```text
Ontology + versioned facts → model-visible vocabulary and evidence
                                          ↓
                                     Model call
                                          ↓
                              Proposed claim or action
                                          ↓
                       Resolve references → Check meaning → Apply policy
                                          ↓
                     Authorized execution or reason to withhold
                                          ↓
                             Recorded observation → Next turn
```

### Responsibilities

| Component | Question it owns | What it produces |
| --- | --- | --- |
| **Ontology** | What do the entities, relationships, and action types mean, and what follows from the asserted facts? | Vocabulary, axioms, and the interpretation used for inference. |
| **Knowledge graph** | Which assertions are available for these entities, at this time and scope? | Versioned facts and source references. |
| **Validator** | Does the candidate data satisfy the applicable constraints? | Shape or semantic verdict and reasons. |
| **Policy** | Which condition must hold before this transition, and what happens when it is violated or unknown? | A rule for allowing, withholding, repairing, or pausing. |
| **Guardrail** | Where can a component still prevent the transition? | A decision applied at a named boundary, with evidence of what crossed. |
| **Harness** | Who assembles the request, invokes the checks, applies the result, and records the next state? | Ordered transitions, checkpoints, and trace records. The target service can own final commitment. |

A policy can use a fact derived from an ontology. The guardrail checks that fact where it can still prevent an effect. The harness routes the result. A missing fact can remain `unknown` under open-world semantics. The action policy decides whether unknown evidence requires another lookup, review, or a stop. [Runtime gate](../../evals-and-guardrails/runtime-gate.md) · [One loop](../../production-and-ops/one-loop.md)

## OWL and SHACL

[Open OWL and SHACL](owl-and-shacl.md)

## Requirements across boundaries

### How the model consumes the ontology

[Open Model consumption](model-consumption.md)

## Structural and semantic contracts

First check presence, type, and permitted vocabulary. Then check identity, time, and relationships against the authoritative facts or graph constraints. Finally verify whether a claim is entailed or supported under the stated decision policy. Keep these outcomes individually observable. A schema can require evidence references. Source and graph checks determine whether a reference supports the claim. [JSON in workflows](../json-in-workflows.md) · [Read and write checks](../../evals-and-guardrails/state-access.md)

## Versions and change

Version the vocabulary, shapes, graph snapshot, model-visible projection, and action policy independently. Preserve the versions that explain historical decisions. Rehydrate the relevant facts on resume and check the versions allowed for the next operation. When a model proposal may have led to an effect, resolve its pending operation before replaying it. [Checkpoint boundaries](../../production-and-ops/state.md) · [Effects and recovery](../../production-and-ops/recovery.md)

For each transition that depends on semantics, record the required predicate, evidence source, version or freshness rule, and outcome for `satisfied`, `violated`, and `unknown`. Distinguish unavailable validation as an operational failure. A required check must pass before a consequential commit. The target service checks current authorization and the expected state revision. When a resumed proposal refers to incompatible semantics, apply an explicit migration and validate again, or pause. [Authority and effects](../../evals-and-guardrails/guardrails.md#authority-and-effects)

---

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer)

## References

- [OWL 2 Primer](https://www.w3.org/TR/owl2-primer/) defines classes and relationships and shows how a property chain supports an inference.
- [PROV-O](https://www.w3.org/TR/prov-o/) describes how to retain the origin of a claim.
- [Conditional writes](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) explains how to reject a write based on an outdated resource version.
