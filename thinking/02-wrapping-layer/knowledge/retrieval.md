# Retrieval and RAG

[Back to the wrapping layer](../../../README.md#the-wrapping-layer)

## Lookup target

Specify what the decision needs to find before designing a query. The target can be an exact record, evidence passages, linked facts, or a set of dependencies that must arrive together. Identify the evidence unit, relevant time, and acceptance criterion. In retrieval-augmented generation, retrieved evidence becomes an explicit input to the generation step. Retain the evidence IDs that actually reached that step. [Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401)

## Query origin

Keep the original task, lookup target, and issued query as separate records. The task comes from an authorized request or workflow event. The target describes what evidence would satisfy the current decision. The issued query is what the caller, a deterministic transform, a model rewrite, or a later tool loop actually sends. A model-generated follow-up also depends on the observations available on that turn.

Record query actor or producing step, parent query, rewrite version, filters, receiving index, and index snapshot. Hold the issued query fixed to compare retrieval and ranking. Hold the corpus, eligibility, and retrieval stack fixed to compare query authors or rewrite policies. Report each experiment against the same evidence requirements. [Locating a retrieval failure](../../04-production-and-ops/observability.md#locating-a-retrieval-failure)

## Eligibility

Determine which records this caller can receive and which versions apply. Resolve tenant, permissions, applicability, and freshness independently of similarity. Enforce access before releasing evidence and check any scope that changes when evidence is reused. Record which filters selected or excluded each evidence class and preserve distinctions between absence, access denial, and a lookup failure within the approved disclosure policy. [State access](../../03-evals-and-guardrails/guardrails.md#state-access)

## Candidate generation

| Method | When the shape fits |
| --- | --- |
| Exact lookup | Stable identifiers or version keys specify the target. |
| Keyword search | Exact terms and surface forms are part of the relevance signal. |
| Embedding search | Semantic similarity can recall evidence across different formulations. |
| Relationship lookup | An eligible relationship is part of the target or is necessary to reach it. |
| Hybrid search | Candidate methods offer complementary coverage and can be combined under a declared policy. |

Measure each method on the same judged targets and eligibility. Keep candidate identities stable across generation and reranking. [Dense Passage Retrieval](https://aclanthology.org/2020.emnlp-main.550/) · [SPARQL property paths](https://www.w3.org/TR/sparql11-query/#propertypaths)

## Ranking

Order the eligible candidates for the decision. A reranker can rescore a first-pass shortlist using more information per candidate. Measure candidate coverage before reranking, rank quality after reranking, and actual evidence delivery after context assembly. A required item missing from the shortlist needs investigation at query, eligibility, or candidate generation. [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)

## Evidence expansion

Use versioned references or graph relationships to include dependencies necessary to interpret selected evidence. Preserve which item required the expansion and what was fetched. Bound traversal, check eligibility on every fetched item, and track whether the context builder actually delivered the required bundle. [Context assembly and dependencies](context-management.md#assembly-and-dependencies)

## Multimodal RAG

Separate three design choices. The query can be text, a reference, a visual input, or a combination. The index can represent text, visual content, layout, or aligned modalities. The evidence delivered to the model can be extracted content, native media, or both. A retrieved visual item and a textual projection of it can expose different evidence to the model.

Choose a retrievable unit and a citation unit that preserve the relevant information. Retain source version, modality, and region or time location for verification. Compare representations with the query author, evidence judgments, corpus, and final model policy held fixed. Report recall at the chosen unit and cutoff, evidence actually delivered, grounded acceptance, and per-stage latency and cost by modality. [MuRAG](https://arxiv.org/abs/2210.02928) · [ColPali](https://arxiv.org/html/2407.01449v6)

## Result and coverage

| Boundary | What to measure |
| --- | --- |
| Candidates | Required eligible items retrieved at depth `k` divided by judged required eligible items. Report queries with no eligible target separately. |
| Ranking | Rank-sensitive relevance or required evidence in the final selection at a declared cutoff and evidence unit. |
| Delivery | Required eligible evidence actually sent to the model divided by the required eligible evidence, and the fraction of decisions that received every required item. |
| Answer | Verified, grounded outcomes divided by eligible attempted cases. Track unsupported claims and explicit uncertainty separately. |
| Performance | Query, retrieval, rerank, context assembly, and generation times. Track delivered text or media budget and cost over all attempts. |

Return usable evidence references and distinguish incomplete bundles from complete ones. Track query, candidate, selected, and delivered IDs to locate the first boundary that lost the needed evidence. [RAGChecker](https://arxiv.org/abs/2408.08067) · [Retrieval observability](../../04-production-and-ops/observability.md#locating-a-retrieval-failure)
