# OWL and SHACL

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer) · [Ontology](knowledge-contracts.md)

| Layer | Decision it supports | Result consumed elsewhere |
| --- | --- | --- |
| OWL axioms and inference | What follows from the asserted facts and the vocabulary? | Entailed assertions, consistency checks, and the graph and ontology versions used. |
| SHACL data validation | Does the supplied graph conform to the explicitly selected shapes? | Conformance report with focus nodes, paths, and violations. |

OWL uses an open-world interpretation. A missing assertion can leave a fact unknown. SHACL evaluates selected constraints against a data graph under the configured validation and entailment setup. Decide whether the validator sees asserted data, materialized entailments, or another declared projection. Choose OWL profiles and SHACL shapes based on the actual queries, validation constraints, and measured reasoning cost. Live execution authorization remains a decision for the enforcing service.

For a relation `R` with declared domain `C` and range `D`, the assertion `R(x, y)` entails `C(x)` and `D(y)` under RDFS. To reject an assertion that lacks independently established types, validate against a view and constraint that require that evidence. If validation sees the inferred types alone, they can satisfy a type constraint. Under OWL 2, a functional object property `R` with assertions `R(x, y₁)` and `R(x, y₂)` entails that the two fillers denote the same individual in a consistent ontology. Use a data constraint when the requirement is to flag multiple supplied values for review.

When facts from two sources can disagree, give each assertion record its own source and revision. Record `R(x, y)` together with its assertion identifier and provenance. Attach metadata to the property definition when it describes the shared meaning of `R`. A reviewer who needs to resolve a fact should be able to follow the evaluated assertion back to its source.

## References

- [OWL 2 profiles](https://www.w3.org/TR/owl2-profiles/) compares the reasoning supported by different profiles.
- [SHACL validation](https://www.w3.org/TR/shacl/#validation) defines the validation report and the constraints that flag multiple values.
- [RDF Schema 1.1 domain and range](https://www.w3.org/TR/rdf-schema/#ch_range) explains how domain and range imply types.
- [OWL 2 Direct Semantics, §2.3.2](https://www.w3.org/TR/owl2-direct-semantics/#Object_Property_Expression_Axioms) defines identity and cardinality semantics.
- [PROV-O](https://www.w3.org/TR/prov-o/) gives a vocabulary for assertion provenance.
