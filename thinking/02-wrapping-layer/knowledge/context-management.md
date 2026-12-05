# Context assembly and reconstruction

[Back to the wrapping layer](../../../README.md#the-wrapping-layer)

## Evidence selection

Select what this decision needs. Name the active goal, trusted instructions, the facts or obligations that can change the next action, and the tool definitions that apply. Preserve dependencies, including exceptions, conflicting evidence, and source versions. If required evidence is missing, keep the gap visible to the decision owner. [Retrieval results and coverage](retrieval.md#result-and-coverage)

## Assembly and dependencies

| Context operation | Trigger | What to retain |
| --- | --- | --- |
| Load up front | The first decision depends on known instructions, facts, and capabilities. | The current constraints, required evidence, applicable versions, and tool definitions. |
| Load on demand | A decision needs additional detail, a prerequisite, or current facts. | The resolver, source and revision, eligibility check, and relationship to the decision. |
| Offload | Large material can stay outside the prompt until a later decision needs it. | A usable reference, location, version, provenance, and reload condition. |
| Compact | Repeated history exceeds the viable budget or obscures active work. | Required constraints, unfinished obligations and owners, unresolved effects, evidence conflicts, and exact source references. |

Keep ordered instructions, observations, and tool definitions in the application request manifest. Record original and delivered evidence IDs, versions, retrieval or transformation steps, and any redaction or truncation. Reconstruct the request from the original ordering, model settings, and reproducible references. Verify that referenced content can still be recovered under the reader's permissions. [Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) · [Instrumenting the harness](../../04-production-and-ops/observability.md#instrumenting-the-harness)

## Freshness and compression

Rehydrate references when detail is needed and revalidate live evidence when the original facts could have changed. Pin historical evidence to explain prior decisions. Keep durable run state and pending effects addressable through the runtime. Compare compaction by whether the next turn retains the obligations and evidence required to continue. Measure evidence retained and delivered, incorrect continuations, input tokens, reloads, and elapsed time at the deciding turn. [State and representations](../../04-production-and-ops/artifacts.md) · [Caching](../../05-optimization/caching.md)

## Access and injection

Track where evidence came from and where it can be reused. Apply the relevant access rules when loading or sending a derived summary, and retain lineage for revocation or deletion. External observations can provide facts. The authority to change goals, permissions, or state comes through the appropriate trusted channel. Test access and instruction boundaries using the actual assembled request and resulting effects. [Guardrail Opportunities](../../03-evals-and-guardrails/guardrails.md#guardrail-opportunities)

## Related decisions

- [Ontology](knowledge-contracts.md). Define the facts the model needs to interpret.
- [OWL and SHACL](owl-and-shacl.md). Identify which facts follow and which constraints the data must satisfy.
- [Retrieval](retrieval.md). Select and rank evidence for the deciding turn.
- [Multimodal RAG](multimodal-rag.md). Preserve evidence across representations.
