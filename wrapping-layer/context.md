# Context assembly and reconstruction

[Back to the wrapping layer](../README.md#the-wrapping-layer)

## Which evidence reaches the deciding call?

The fundamental choice is which ordered, versioned representation the assembler sends to the model. The runtime owns the access rule and action check. The retriever selects eligible candidates. The assembler owns placement, representation, and retention. The model proposes an action from what it sees. The application records evidence for the decision at the boundary where it dispatches the request.

| Peer decision | What changes the choice |
| --- | --- |
| Inputs and order | Required blocks fit the token budget. Move an unchanged block to measure placement sensitivity. |
| Eligibility and retrieval | Candidate identities and versions determine which required facts the assembler can use. |
| Representation | A shorter form is sufficient when it preserves the dependencies needed to distinguish admissible actions. |
| Compaction | If the minimum required bundle exceeds the budget, split or pause the decision. |
| Offloading and reloading | Resolve absent dependencies before an affected decision, subject to access, time, and version. |
| Reconstruction | Keep exact payload bytes or enough immutable inputs and settings to reproduce and check them. |

### A missing dependency

Let `R` be the task, `I` the scoped instructions, `C` the eligible retrieved candidate list, and `B` the input token budget. A required observation has dependency `d_v` at revision `v`. The assembler sends ordered payload `P`.

```text
C has d_v → P has d_v         → runtime can test required support
C has d_v → P has summary s_v → runtime sees missing d_v → pause
                                ↳ authorized reload → reassemble and test
```

For this derived comparison, keep the candidate list, budget, role order, and acceptance rule fixed. Change whether the runtime reloads the absent dependency when needed. A retained conclusion in `s_v` leaves the action unsupported when the check needs `d_v`. An authorized reload of that version can restore the historical reasoning path. If the action needs current evidence, resolve the currently applicable version and reevaluate the action. Keep the gap visible when the dependency cannot be restored within the decision budget.

### Locate the first loss

For each required source, record eligibility, retrieved rank, source revision, selected representation, delivered position, and any omission reason. If it never appears in retrieval output, inspect eligibility, query, or candidate generation. If it appears there and loses necessary content before dispatch, inspect assembly. As a proposed test, replay the same candidates through two assemblers and check required dependency coverage and accepted decisions over the same deciding turns. Test retrieval separately with assembly fixed.

For historical replay, record the model settings, ordered role-tagged blocks, source and transform versions, and the payload digest at dispatch. A checked exact archive or a verified reconstruction restores the application request. Record an unresolved slot when authorized recovery is unavailable. Repeating the model output is a separate property.

## Evidence selection

Select what this decision needs. Name the active goal, trusted instructions, the facts or obligations that can change the next action, and the tool definitions that apply. Preserve dependencies, including exceptions, conflicting evidence, and source versions. If required evidence is missing, keep the gap visible to the decision owner. [Retrieval results and coverage](#result-and-coverage)

## Ontology

### Domain meaning

Start from the questions the system must answer and the decisions that depend on the answer. Define which entities need stable identity, which relationships have meaning, and which facts are qualified by time, scope, or source. A knowledge graph stores assertions about entities and their relationships. An ontology defines the shared vocabulary and what can follow from those assertions. Record which source is authoritative for each fact and what to do when eligible sources conflict. [OWL 2 Primer](https://www.w3.org/TR/owl2-primer/) · [PROV-O](https://www.w3.org/TR/prov-o/)

### Requirements across boundaries

Models can consume a compact vocabulary in instructions, typed facts and allowed values in context, or an authorized lookup tool that returns a versioned graph projection. Prefer the smallest projection that supports the decision while retaining identity, applicable time, provenance, and material relationships. Make unresolved, contradicted, and unknown facts distinguishable in the contract.

Supply stable identifiers and meanings for terms the model can emit. Resolve references and validate proposed facts or actions against the relevant vocabulary and graph before accepting them. If the model proposes an identifier missing from the projection, retrieve or clarify through an eligible channel. Test whether downstream constraints survive context selection and handoff by grading the accepted result against source evidence. [Context assembly](#assembly-and-dependencies) · [SPARQL query language](https://www.w3.org/TR/sparql11-query/)

### Structural and semantic contracts

First check presence, type, and permitted vocabulary. Then check identity, time, and relationships against the authoritative facts or graph constraints. Finally verify whether a claim is entailed or supported under the stated decision policy. Keep these outcomes individually observable. A schema can require evidence references. Source and graph checks determine whether a reference supports the claim. [JSON in workflows](json-in-workflows.md) · [Read and write checks](../evals-and-guardrails/guardrails.md#state-access)

### Versions and change

Version the vocabulary, shapes, graph snapshot, model-visible projection, and action policy independently. Preserve the versions that explain historical decisions and rerun the relevant checks before a new effect. Pin the model and case set to compare graph projection or vocabulary variants. Measure entity resolution accuracy, supported relation output, constraint violations among checked facts, and reasoning and validation latency. For any conformance rate, name the shapes, graph revision, and entailment setup used.

### OWL and SHACL

| Layer | Decision it supports | Result consumed elsewhere |
| --- | --- | --- |
| OWL axioms and inference | What follows from the asserted facts and the vocabulary? | Entailed assertions, consistency checks, and the graph and ontology versions used. |
| SHACL data validation | Does the supplied graph conform to the explicitly selected shapes? | Conformance report with focus nodes, paths, and violations. |
| Live policy and effect checks | May this identity use the fact or perform an action at the current revision? | Authorization result, required approval, and any execution preconditions. |

OWL uses an open-world interpretation. A missing assertion can leave a fact unknown. SHACL evaluates selected constraints against a data graph under the configured validation and entailment setup. Decide whether the validator sees asserted data, materialized entailments, or another declared projection. Choose OWL profiles and SHACL shapes based on the actual queries, validation constraints, and measured reasoning cost. Live execution authorization remains a decision for the enforcing service. [OWL 2 profiles](https://www.w3.org/TR/owl2-profiles/) · [SHACL validation](https://www.w3.org/TR/shacl/#validation)

## Retrieval

### Lookup target

Specify what the decision needs to find before designing a query. The target can be an exact record, evidence passages, linked facts, or a set of dependencies that must arrive together. Identify the evidence unit, relevant time, and acceptance criterion. In retrieval-augmented generation, retrieved evidence becomes an explicit input to the generation step. Retain the evidence IDs that actually reached that step. [Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401)

### Query origin

Keep the original task, lookup target, and issued query as separate records. The task comes from an authorized request or workflow event. The target describes what evidence would satisfy the current decision. The issued query is what the caller, a deterministic transform, a model rewrite, or a later tool loop actually sends. A model-generated follow-up also depends on the observations available on that turn.

Record query actor or producing step, parent query, rewrite version, filters, receiving index, and index snapshot. Hold the issued query fixed to compare retrieval and ranking. Hold the corpus, eligibility, and retrieval stack fixed to compare query authors or rewrite policies. Report each experiment against the same evidence requirements. [Locating a retrieval failure](../production-and-ops/observability.md#locating-a-retrieval-failure)

### Eligibility

Determine which records this caller can receive and which versions apply. Resolve tenant, permissions, applicability, and freshness independently of similarity. Enforce access before releasing evidence and check any scope that changes when evidence is reused. Record which filters selected or excluded each evidence class and preserve distinctions between absence, access denial, and a lookup failure within the approved disclosure policy. [State access](../evals-and-guardrails/guardrails.md#state-access)

### Candidate generation

| Method | When the shape fits |
| --- | --- |
| Exact lookup | Stable identifiers or version keys specify the target. |
| Keyword search | Exact terms and surface forms are part of the relevance signal. |
| Embedding search | Semantic similarity can recall evidence across different formulations. |
| Relationship lookup | An eligible relationship is part of the target or is necessary to reach it. |
| Hybrid search | Candidate methods offer complementary coverage and can be combined under a declared policy. |

Measure each method on the same judged targets and eligibility. Keep candidate identities stable across generation and reranking. [Dense Passage Retrieval](https://aclanthology.org/2020.emnlp-main.550/) · [SPARQL property paths](https://www.w3.org/TR/sparql11-query/#propertypaths)

### Ranking

Order the eligible candidates for the decision. A reranker can rescore a first-pass shortlist using more information per candidate. Measure candidate coverage before reranking, rank quality after reranking, and actual evidence delivery after context assembly. A required item missing from the shortlist needs investigation at query, eligibility, or candidate generation. [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)

### Evidence expansion

Use versioned references or graph relationships to include dependencies necessary to interpret selected evidence. Preserve which item required the expansion and what was fetched. Bound traversal, check eligibility on every fetched item, and track whether the context builder actually delivered the required bundle. [Context assembly and dependencies](#assembly-and-dependencies)

### Result and coverage

| Boundary | What to measure |
| --- | --- |
| Candidates | Required eligible items retrieved at depth `k` divided by judged required eligible items. Report queries with no eligible target separately. |
| Ranking | Rank-sensitive relevance or required evidence in the final selection at a declared cutoff and evidence unit. |
| Delivery | Required eligible evidence actually sent to the model divided by the required eligible evidence, and the fraction of decisions that received every required item. |
| Answer | Verified, grounded outcomes divided by eligible attempted cases. Track unsupported claims and explicit uncertainty separately. |
| Performance | Query, retrieval, rerank, context assembly, and generation times. Track delivered text or media budget and cost over all attempts. |

Return usable evidence references and distinguish incomplete bundles from complete ones. Track query, candidate, selected, and delivered IDs to locate the first boundary that lost the needed evidence. [RAGChecker](https://arxiv.org/abs/2408.08067) · [Retrieval observability](../production-and-ops/observability.md#locating-a-retrieval-failure)

### Multimodal RAG

Separate three design choices. The query can be text, a reference, a visual input, or a combination. The index can represent text, visual content, layout, or aligned modalities. The evidence delivered to the model can be extracted content, native media, or both. A retrieved visual item and a textual projection of it can expose different evidence to the model.

Choose a retrievable unit and a citation unit that preserve the relevant information. Retain source version, modality, and region or time location for verification. Compare representations with the query author, evidence judgments, corpus, and final model policy held fixed. Report recall at the chosen unit and cutoff, evidence actually delivered, grounded acceptance, and per-stage latency and cost by modality. [MuRAG](https://arxiv.org/abs/2210.02928) · [ColPali](https://arxiv.org/html/2407.01449v6)

## Assembly and dependencies

| Context operation | Trigger | What to retain |
| --- | --- | --- |
| Load up front | The first decision depends on known instructions, facts, and capabilities. | The current constraints, required evidence, applicable versions, and tool definitions. |
| Load on demand | A decision needs additional detail, a prerequisite, or current facts. | The resolver, source and revision, eligibility check, and relationship to the decision. |
| Offload | Large material can stay outside the prompt until a later decision needs it. | A usable reference, location, version, provenance, and reload condition. |
| Compact | Repeated history exceeds the viable budget or obscures active work. | Required constraints, unfinished obligations and owners, unresolved effects, evidence conflicts, and exact source references. |

Keep ordered instructions, observations, and tool definitions in the application request manifest. Record original and delivered evidence IDs, versions, retrieval or transformation steps, and any redaction or truncation. Reconstruct the request from the original ordering, model settings, and reproducible references. Verify that referenced content can still be recovered under the reader's permissions. [Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) · [Instrumenting the harness](../production-and-ops/observability.md#instrumenting-the-harness)

### Freshness and compression

Rehydrate references when detail is needed and revalidate live evidence when the original facts could have changed. Pin historical evidence to explain prior decisions. Keep durable run state and pending effects addressable through the runtime. Compare compaction by whether the next turn retains the obligations and evidence required to continue. Measure evidence retained and delivered, incorrect continuations, input tokens, reloads, and elapsed time at the deciding turn. [State and representations](../production-and-ops/artifacts.md) · [Caching](../optimization/caching.md)

### Access and injection

Track where evidence came from and where it can be reused. Apply the relevant access rules when loading or sending a derived summary, and retain lineage for revocation or deletion. External observations can provide facts. The authority to change goals, permissions, or state comes through the appropriate trusted channel. Test access and instruction boundaries using the actual assembled request and resulting effects. [Guardrail Opportunities](../evals-and-guardrails/guardrails.md#guardrail-opportunities)

## References

- [Lost in the Middle, arXiv v3](https://arxiv.org/html/2307.03172v3). Sections 2.1–2.3 report controlled evidence-position comparisons for tested models and multi-document QA.
- [RAGChecker, arXiv v2](https://arxiv.org/html/2408.08067v2). Sections 3.1–3.3 distinguish retrieval coverage from generation diagnostics using claim entailment against retrieved chunks.
- [PROV-DM, W3C Recommendation, 30 April 2013](https://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Revision). Sections 5.2.1–5.2.2 define derivation and revision relations.
