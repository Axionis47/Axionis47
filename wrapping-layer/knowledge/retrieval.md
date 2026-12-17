# Retrieval and RAG

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../README.md) · [Profile section](../../README.md#the-wrapping-layer)

[Lookup target](#lookup-target) · [Query origin](#query-origin) · [Eligibility](#eligibility) · [Candidate generation](#candidate-generation) · [Ranking](#ranking) · [Evidence expansion](#evidence-expansion) · [Multimodal RAG](#multimodal-rag)

## Lookup target

**Related decisions** · [Multimodal retrieval](multimodal-rag.md) · [Context](../context.md) · [Observability](../../production-and-ops/observability.md)

To compare Q2 marketing ROI with its target, the answer needs both figures. In FinRAG, keyword search ranked the preliminary result first and the target second. The first passage was relevant, yet it supplied only one of the two facts. Check whether every required fact reaches the model.

[FinRAG experiments](../../experiments.md#finrag) · [Locating a retrieval failure](../../production-and-ops/observability.md#locating-a-retrieval-failure)

Specify what the decision needs to find before designing a query. The target can be an exact record, evidence passages, linked facts, or a set of dependencies that must arrive together. Identify the evidence unit, relevant time, and acceptance criterion. In retrieval-augmented generation, retrieved evidence becomes an explicit input to the generation step. Retain the evidence IDs that actually reached that step.

## Query origin

Keep the original task, lookup target, and issued query as separate records. The task comes from an authorized request or workflow event. The target describes what evidence would satisfy the current decision. The issued query is what the caller, a deterministic transform, a model rewrite, or a later tool loop actually sends. A model-generated follow-up also depends on the observations available on that turn.

Record query actor or producing step, parent query, rewrite version, filters, receiving index, and index snapshot. Hold the issued query fixed to compare retrieval and ranking. Hold the corpus, eligibility, and retrieval stack fixed to compare query authors or rewrite policies. Report each experiment against the same evidence requirements. [Locating a retrieval failure](../../production-and-ops/observability.md#locating-a-retrieval-failure)

## Eligibility

Determine which records this caller can receive and which versions apply. Resolve tenant, permissions, applicability, and freshness independently of similarity. Enforce access before releasing evidence and check any scope that changes when evidence is reused. Record which filters selected or excluded each evidence class and preserve distinctions between absence, access denial, and a lookup failure within the approved disclosure policy. [State access](../../evals-and-guardrails/state-access.md)

## Candidate generation

| Method | When the shape fits |
| --- | --- |
| Exact lookup | Stable identifiers or version keys specify the target. |
| Keyword search | Exact terms and surface forms are part of the relevance signal. |
| Embedding search | Semantic similarity can recall evidence across different formulations. |
| Relationship lookup | An eligible relationship is part of the target or is necessary to reach it. |
| Hybrid search | Candidate methods offer complementary coverage and can be combined under a declared policy. |

Measure each method on the same judged targets and eligibility. Keep candidate identities stable across generation and reranking.

## Ranking

Order the eligible candidates for the decision. A reranker can rescore a first-pass shortlist using more information per candidate. Measure candidate coverage before reranking, rank quality after reranking, and actual evidence delivery after context assembly. A required item missing from the shortlist needs investigation at query, eligibility, or candidate generation.

## Evidence expansion

Use versioned references or graph relationships to include dependencies necessary to interpret selected evidence. Preserve which item required the expansion and what was fetched. Bound traversal, check eligibility on every fetched item, and track whether the context builder actually delivered the required bundle. [Context assembly and dependencies](../context.md#assembly-and-dependencies)

## Multimodal RAG

[Open Multimodal RAG](multimodal-rag.md)

## Result and coverage

| Boundary | What to measure |
| --- | --- |
| Candidates | Required eligible items retrieved at depth `k` divided by judged required eligible items. Report queries with no eligible target separately. |
| Ranking | Rank-sensitive relevance or required evidence in the final selection at a declared cutoff and evidence unit. |
| Delivery | Required eligible evidence actually sent to the model divided by the required eligible evidence, and the fraction of decisions that received every required item. |
| Answer | Verified, grounded outcomes divided by eligible attempted cases. Track unsupported claims and explicit uncertainty separately. |
| Performance | Query, retrieval, rerank, context assembly, and generation times. Track delivered text or media budget and cost over all attempts. |

Return usable evidence references and distinguish incomplete bundles from complete ones. Track query, candidate, selected, and delivered IDs to locate the first boundary that lost the needed evidence. [Retrieval observability](../../production-and-ops/observability.md#locating-a-retrieval-failure)

---

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer)

## References

- [FinRAG evidence comparison](../../experiments.md#finrag) shows how changing the number of passages sent to the model affected the answer with the ranking held fixed.
- [Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401) describes how retrieved evidence conditions generation.
- [Dense Passage Retrieval](https://aclanthology.org/2020.emnlp-main.550/) explains how a dense index finds candidate passages.
- [SPARQL property paths](https://www.w3.org/TR/sparql11-query/#propertypaths) defines how to follow relationships across a graph.
- [Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval) explains how additional context changes a searchable passage.
- [RAGChecker](https://arxiv.org/abs/2408.08067) separates evidence retrieval errors from errors in using the evidence.
