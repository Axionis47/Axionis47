# Ontology and knowledge contracts

[Back to the wrapping layer](../../../README.md#the-wrapping-layer)

## Domain meaning

Start from the questions the system must answer and the decisions that depend on the answer. Define which entities need stable identity, which relationships have meaning, and which facts are qualified by time, scope, or source. A knowledge graph stores assertions about entities and their relationships. An ontology defines the shared vocabulary and what can follow from those assertions. Record which source is authoritative for each fact and what to do when eligible sources conflict. [OWL 2 Primer](https://www.w3.org/TR/owl2-primer/) · [PROV-O](https://www.w3.org/TR/prov-o/)

## OWL and SHACL

| Layer | Decision it supports | Result consumed elsewhere |
| --- | --- | --- |
| OWL axioms and inference | What follows from the asserted facts and the vocabulary? | Entailed assertions, consistency checks, and the graph and ontology versions used. |
| SHACL data validation | Does the supplied graph conform to the explicitly selected shapes? | Conformance report with focus nodes, paths, and violations. |
| Live policy and effect checks | May this identity use the fact or perform an action at the current revision? | Authorization result, required approval, and any execution preconditions. |

OWL uses an open-world interpretation. A missing assertion can leave a fact unknown. SHACL evaluates selected constraints against a data graph under the configured validation and entailment setup. Decide whether the validator sees asserted data, materialized entailments, or another declared projection. Choose OWL profiles and SHACL shapes based on the actual queries, validation constraints, and measured reasoning cost. Live execution authorization remains a decision for the enforcing service. [OWL 2 profiles](https://www.w3.org/TR/owl2-profiles/) · [SHACL validation](https://www.w3.org/TR/shacl/#validation)

## Requirements across boundaries

Models can consume a compact vocabulary in instructions, typed facts and allowed values in context, or an authorized lookup tool that returns a versioned graph projection. Prefer the smallest projection that supports the decision while retaining identity, applicable time, provenance, and material relationships. Make unresolved, contradicted, and unknown facts distinguishable in the contract.

Supply stable identifiers and meanings for terms the model can emit. Resolve references and validate proposed facts or actions against the relevant vocabulary and graph before accepting them. If the model proposes an identifier missing from the projection, retrieve or clarify through an eligible channel. Test whether downstream constraints survive context selection and handoff by grading the accepted result against source evidence. [Context assembly](context-management.md#assembly-and-dependencies) · [SPARQL query language](https://www.w3.org/TR/sparql11-query/)

## Structural and semantic contracts

First check presence, type, and permitted vocabulary. Then check identity, time, and relationships against the authoritative facts or graph constraints. Finally verify whether a claim is entailed or supported under the stated decision policy. Keep these outcomes individually observable. A schema can require evidence references. Source and graph checks determine whether a reference supports the claim. [JSON in workflows](../agency-tools.md#json-in-workflows) · [Read and write checks](../../03-evals-and-guardrails/guardrails.md#state-access)

## Versions and change

Version the vocabulary, shapes, graph snapshot, model-visible projection, and action policy independently. Preserve the versions that explain historical decisions and rerun the relevant checks before a new effect. Pin the model and case set to compare graph projection or vocabulary variants. Measure entity resolution accuracy, supported relation output, constraint violations among checked facts, and reasoning and validation latency. For any conformance rate, name the shapes, graph revision, and entailment setup used.
