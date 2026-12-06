# Context assembly and reconstruction

[Back to the wrapping layer](../README.md#the-wrapping-layer)

## Decision map

Choose which evidence reaches the deciding model call and keep enough provenance to reconstruct its ordered request. The assembler selects eligible blocks, applies the budget, and records what it actually delivers.

- **Evidence selection.** Choose **Eligible and ranked blocks** or **Broader retrieval followed by filtering**. A candidate hit may be removed before the request. Measure each boundary separately.
- **Representation.** Choose **Full source blocks** or **Verified projections**. Preserve the dependencies the next decision needs, even when the evidence is compacted.
- **Continuity.** Choose **Retain in context** or **Offload with versioned reload**. Reopening a finding requires the actual source revision or a projection that preserves the required inference.

If retriever output stays fixed and assembly trims the only source for a retained conclusion, the lost dependency is an assembly failure. Inspect the delivered manifest and recover the required revision before relying on that conclusion.

![Decision map for context, showing the immediate choices and their options.](../assets/decision-maps/context.png)

## Which evidence reaches the deciding call?

Dispatch a deciding call only when its ordered request contains the instructions and evidence required to make that decision. The retrieval system returns eligible candidates. The assembler selects and transforms those candidates into request blocks. The runtime checks the assembled request against the decision's requirements and records what it sends. The model proposes a next step from the delivered blocks. The service that owns an effect applies the live checks that govern it. [Guardrail opportunities](../evals-and-guardrails/guardrails.md#guardrail-opportunities)

For one decision `q`, let `C` be the ordered list of candidate identities and revisions returned by retrieval, and let `P` be the request proposed for dispatch. `P` contains scoped instructions, the task, tool definitions, and observations in their declared roles and order. Let `D(q)` contain the evidence requirements and their dependencies, including any exception or conflict that can change the permitted outcome. An entry names the needed content, the applicable revision rule, and the source or resolver. `B` is the allowed input size in tokens under the request's tokenizer.

**Dispatch condition.** The request is ready when its roles and order satisfy the instruction contract, its serialized input fits `B`, and every entry in `D(q)` has a permitted representation in `P` that preserves the required content and identifies its applicable revision. For a requirement with unresolved applicability, record what can establish it and keep the decision waiting. If the contract permits an explicit unknown, represent that state and limit the available next steps accordingly. Apply the condition to the requirements with their dependencies, since a supported conclusion can still depend on an omitted exception.

### A missing dependency

Let observation `x_v` support action `a` under a default rule. The decision must also evaluate exception `d_v` at revision `v`. If the exception applies, action `b` is supported. Retrieval returns `C = [x_v, d_v]`. Both policies keep `s_v`, a summary with the default and a reference to the exception. Hold the task, candidates and their revisions, role order, input budget, access and freshness rules, schemas, and acceptance test fixed. Both drafts fit `B`. Compaction changes only whether the clause from `d_v` stays in the request.

The evidence schema accepts a reference with required `source_id` and `revision` fields and an optional `clause` field. This lets the same schema represent a dependency while it awaits a read. The runtime checks that the fields conform, the reference resolves to the authorized revision, and the clause in the serialized request matches the required source passage at that revision. The first two checks can pass in both drafts. The third determines readiness for this decision.

| Deciding boundary | Retain the exception | Retain its reference only |
| --- | --- | --- |
| Draft after compaction | `s_v` and the clause from `d_v` are present. | `s_v` identifies `d_v`. The clause is absent. |
| Input validation | Shape passes. The reference resolves to `v`, and the retained clause matches the required passage. The runtime can dispatch. | Shape passes, and the same reference resolves to `v`. The clause check is unresolved because there is no delivered clause to compare. The runtime defers dispatch. |
| Next step | The model sees that the exception applies and can propose `b`. The application checks the proposal against the clause. | The runtime requests an authorized reload of `d_v` and reassembles if the read succeeds. If no eligible read completes in time, it pauses this decision or splits out work that can proceed without the clause. |

```mermaid
---
config:
  flowchart:
    htmlLabels: false
---
flowchart TD
    C["Same candidates and evidence schema"] --> V{"Runtime checks the serialized request"}
    V -->|Required clause verified| D["Ready · dispatch"]
    V -->|Reference only| U["Unresolved · defer"]
    U -->|Read permitted within budget| R["Reload required revision and reassemble"]
    R -->|Check new draft| V
    U -->|Read denied or deadline reached| P["Pause decision"]
    classDef information fill:#d5f2ed,stroke:#18776a,color:#142a27
    classDef control fill:#e9def7,stroke:#7950a3,color:#2c193e
    classDef blocked fill:#fff0d0,stroke:#9b640a,color:#3a270d,stroke-dasharray: 4 3
    classDef work fill:#deefff,stroke:#32669d,color:#132c49
    class C information
    class V,D control
    class U,P blocked
    class R work
```

The first difference is the clause field in the serialized request. On either dispatch path, an identical proposal contract requires an action from `{a, b}` and an evidence reference. The proposal schema verifies the shape and allowed values. The application resolves the reference against the delivered evidence and checks whether the clause supports the proposed action. A proposal for `a` can pass the shape check and fail the support check when the exception applies.

### Locate the first loss

Record the required identity and revision rule, retrieval rank, selected transform, delivered role and position, and reason for an unresolved entry. An absent candidate points to eligibility, query, or candidate generation. A candidate with missing content after serialization points to assembly. If the content reached the call and the resulting proposal fails the evidence check, inspect how the model interpreted the delivered blocks and how the application graded the proposal.

In a proposed comparison, reuse the same candidate lists, budget, role order, model, and acceptance test across the same attempted deciding turns. Vary only whether compaction retains the required clause. Count complete bundles and verified proposals per attempted deciding turn, including turns that defer. Also record unresolved entries by reason, input tokens per dispatched request, reloads per attempt, and elapsed time in seconds from draft to dispatch or pause. A placement test uses a different comparison. Move a required block with its content and revision fixed, then measure verified proposals. Liu et al. report position effects in controlled tasks for their tested models and inputs. The result motivates the separate measurement. [Retrieval results and coverage](#result-and-coverage)

## Evidence selection

The decision policy declares what `D(q)` must cover. The ontology supplies the meaning and identity of a dependency such as `requires(x, d)`, along with the authority and applicability rules used to interpret it. Retrieval supplies candidate content and the source revisions available under those rules. The assembler checks whether the representations it sends preserve the dependency. This gives every unresolved entry a concrete point to inspect. [Ontology](#ontology) · [Retrieval](#retrieval)

Resolve known identities, version rules, required fields, and dependency edges in code when the workflow already defines them. Assemble their required representations in the declared order and check the result against the request. A model may propose a missing relationship or identify an applicable clause when the task or evidence leaves the requirement open to interpretation. Give that proposal typed fields for the requirement and its source, and have the runtime resolve access and revisions. Verify the proposed relationship against the source with a task-specific check or review before treating it as established. Compare model-assisted selection with a deterministic baseline on verified decisions and the additional calls, tokens, and elapsed time it takes to resolve ambiguous cases.

## Ontology

The ontology gives the decision stable identities and relationships to expand. In the trace, the edge from `x_v` to `d_v` makes the exception a requirement of the deciding call. The assembler needs the edge, its applicable version, and the passage that establishes which action the exception supports.

### Domain meaning

Start from the questions the system must answer and the decisions that depend on the answer. Define which entities need stable identity, which relationships have meaning, and which facts are qualified by time, scope, or source. A knowledge graph stores assertions about entities and their relationships. An ontology defines the shared vocabulary and what can follow from those assertions. Record which source is authoritative for each fact and what to do when eligible sources conflict. [OWL 2 Primer](https://www.w3.org/TR/owl2-primer/) · [PROV-O](https://www.w3.org/TR/prov-o/)

### Requirements across boundaries

Models can consume a compact vocabulary in instructions, typed facts and allowed values in context, or an authorized lookup tool that returns a versioned graph projection. Prefer the smallest projection that supports the decision while retaining identity, applicable time, provenance, and material relationships. Make unresolved, contradicted, and unknown facts distinguishable in the contract. For the traced decision, the projection has to expose the dependency edge and identify the source of the applicable clause.

Supply stable identifiers and meanings for terms the model can emit. Resolve references and validate proposed facts or actions against the relevant vocabulary and graph before accepting them. If the model proposes an identifier missing from the projection, retrieve or clarify through an eligible channel. Test whether downstream constraints survive context selection and handoff by grading the accepted result against source evidence. [Context assembly](#assembly-and-dependencies) · [SPARQL query language](https://www.w3.org/TR/sparql11-query/)

### Structural and semantic contracts

First check presence, type, and permitted vocabulary. Then check identity, time, and relationships against the authoritative facts or graph constraints. Finally verify whether a claim is entailed or supported under the stated decision policy. Keep these outcomes individually observable. The trace uses the same evidence schema for the two representations. Source and graph checks establish the applicable relation and verify its support when the representation includes the required content. [JSON in workflows](json-in-workflows.md) · [Read and write checks](../evals-and-guardrails/guardrails.md#state-access)

### Versions and change

Version the vocabulary, shapes, graph snapshot, model-visible projection, and action policy independently. Record the versions used to resolve the dependency and build the deciding request. Preserve the versions that explain historical decisions and rerun the relevant checks before a new effect. Pin the model and case set to compare graph projection or vocabulary variants. Measure entity resolution accuracy, supported relation output, constraint violations among checked facts, and reasoning and validation latency. For any conformance rate, name the shapes, graph revision, and entailment setup used.

### OWL and SHACL

| Layer | Decision it supports | Result consumed elsewhere |
| --- | --- | --- |
| OWL axioms and inference | What follows from the asserted facts and the vocabulary? | Entailed assertions, consistency checks, and the graph and ontology versions used. |
| SHACL data validation | Does the supplied graph conform to the explicitly selected shapes? | Conformance report with focus nodes, paths, and violations. |
| Live policy and effect checks | May this identity use the fact or perform an action at the current revision? | Authorization result, required approval, and any execution preconditions. |

OWL uses an open-world interpretation. A missing assertion can leave a fact unknown. SHACL evaluates selected constraints against a data graph under the configured validation and entailment setup. Decide whether the validator sees asserted data, materialized entailments, or another declared projection. Choose OWL profiles and SHACL shapes based on the actual queries, validation constraints, and measured reasoning cost. Live execution authorization remains a decision for the enforcing service. [OWL 2 profiles](https://www.w3.org/TR/owl2-profiles/) · [SHACL validation](https://www.w3.org/TR/shacl/#validation)

## Retrieval

Retrieval takes the evidence needs and applicable source rules from the decision and returns `C` with eligible candidate identities and revisions. In the trace, it returns both `x_v` and `d_v`. The runtime later uses those identities and source passages to verify what survives assembly.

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

Use versioned references or graph relationships to include dependencies necessary to interpret selected evidence. An expansion from `x_v` to `d_v` gives the assembler a source-qualified clause and records the edge that made it necessary. Preserve which item required the expansion and what was fetched. Bound traversal, check eligibility on every fetched item, and track whether the context builder actually delivered the required bundle. [Context assembly and dependencies](#assembly-and-dependencies)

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

Track each draft by its decision, requirement revision, and ordered request. A new draft starts pending. The assembler may load, shorten, and replace blocks while it is pending. The runtime alone marks it ready after checking the serialized request. It records the requirement revision, dependency results, token count, and request digest. Changes to the checked bytes or requirements and invalidation of revision or access evidence return the draft to pending. Dispatch sends the bytes bound to the ready record while its checks remain valid. If serialization truncates a required block after a metadata check, the payload differs from the one the check described. Check the final serialization before releasing it.

| Context operation | Trigger | What to retain |
| --- | --- | --- |
| Load up front | The first decision depends on known instructions, facts, and capabilities. | The current constraints, required evidence, applicable versions, and tool definitions. |
| Load on demand | A subsequent decision needs additional detail, a prerequisite, or current facts. | The resolver, source and revision, eligibility result, and relationship to the decision. |
| Offload | Material can stay outside the prompt or leave the input after an earlier read. | A usable reference, location, version, provenance, and reload condition. |
| Compact | Repeated history exceeds the viable budget or obscures active work. | Required constraints, unfinished obligations and owners, unresolved effects, evidence conflicts, and exact source references. |

When a required bundle exceeds `B`, reduce optional context, choose a verified projection, or split the decision into stages with their own evidence requirements. Keep pending obligations and effect receipts addressable in durable state. [Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

## Freshness and compression

A historical replay requests the revision recorded for the original decision. A live decision resolves the revision applicable to the decision's time and scope, according to the source's version rule. Record which rule was used and the snapshot revision or validity evidence on which readiness depends. If the contract accepts evidence as of a source snapshot, bind the check to that snapshot and record its time. If revision or access must hold at release and can change after validation, couple the release to the authority check through a guarantee such as a validity lease that covers dispatch. A later effect may need its own revision check at commit. If a handle resolves only to an older revision for a current decision, record the freshness failure. An authorized reload of the applicable revision returns the draft to the dispatch check. [State and representations](../production-and-ops/artifacts.md) · [Caching](../optimization/caching.md)

### Reconstruction

At dispatch, retain the exact application request under the applicable retention policy or capture a manifest that can reproduce it. Record the ordered role-tagged blocks, model and request settings, instruction and tool revisions, immutable evidence references, and transform and serialization versions. Include the delivered outputs of any transform that cannot be reproduced from versions and inputs alone. Record redactions, truncation, unresolved slots, and the digest of the bytes sent. A reviewer reopens it through the authorized path, rebuilds in the recorded order if needed, and compares the digest. A digest mismatch or an inaccessible input needed for rebuilding leaves the reconstruction incomplete. This establishes what the application sent. Model output reproducibility and provider-side processing have their own evidence. [Instrumenting the harness](../production-and-ops/observability.md#instrumenting-the-harness)

## Access and injection

Check whether the reader, destination, and purpose are covered by the access rules when loading evidence, sending a derived summary, or reopening an archive. Record lineage so the runtime can identify material affected by a scope change, revocation, or deletion. Keep trusted instructions and external observations in their declared roles. Test those boundaries on the serialized request, and verify outcomes at the component that authorizes effects. [Guardrail Opportunities](../evals-and-guardrails/guardrails.md#guardrail-opportunities)

## References

- Liu et al. vary the position of answer-bearing evidence among a fixed number of documents and measure QA accuracy for the tested models. Sections 2.1 to 2.3 and Figure 5 support measuring position sensitivity for a specific request policy and workload. [Lost in the Middle, arXiv v3](https://arxiv.org/html/2307.03172v3)
- Ru et al. define a claim-level retrieval coverage measure and a separate generation faithfulness measure based on entailment against retrieved chunks. The measures diagnose distinct boundaries and depend on the entailment check. [RAGChecker, arXiv v2, Sections 3.1 to 3.3](https://arxiv.org/html/2408.08067v2)
- PROV-DM distinguishes general derivation from revision. Its provenance relations can describe what produced a projection and how versions relate. [W3C PROV-DM, Recommendation of 30 April 2013, Sections 5.2.1 to 5.2.2](https://www.w3.org/TR/2013/REC-prov-dm-20130430/#term-Revision)
- Lamport describes how to establish an initial assertion and check preservation by individual transitions. That proof structure applies to the runtime's pending and ready states. [Proving the Correctness of Multiprocess Programs, 1977, Section II](https://lamport.azurewebsites.net/pubs/proving.pdf)
