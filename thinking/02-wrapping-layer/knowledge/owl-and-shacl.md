# OWL and SHACL

[Back to the chapter](../README.md)

| Layer | Decision it supports | Result consumed elsewhere |
| --- | --- | --- |
| OWL axioms and inference | What follows from the asserted facts and the vocabulary? | Entailed assertions, consistency checks, and the graph and ontology versions used. |
| SHACL data validation | Does the supplied graph conform to the explicitly selected shapes? | Conformance report with focus nodes, paths, and violations. |
| Live policy and effect checks | May this identity use the fact or perform an action at the current revision? | Authorization result, required approval, and any execution preconditions. |

OWL uses an open-world interpretation. A missing assertion can leave a fact unknown. SHACL evaluates selected constraints against a data graph under the configured validation and entailment setup. Decide whether the validator sees asserted data, materialized entailments, or another declared projection. Choose OWL profiles and SHACL shapes based on the actual queries, validation constraints, and measured reasoning cost. Live execution authorization remains a decision for the enforcing service. [OWL 2 profiles](https://www.w3.org/TR/owl2-profiles/) · [SHACL validation](https://www.w3.org/TR/shacl/#validation)
