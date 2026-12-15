# Multimodal RAG

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer) · [Retrieval and RAG](retrieval.md)

Separate three design choices. The query can be text, a reference, a visual input, or a combination. The index can represent text, visual content, layout, or aligned modalities. The evidence delivered to the model can be extracted content, native media, or both. A retrieved visual item and a textual projection of it can expose different evidence to the model.

Choose a retrievable unit and a citation unit that preserve the relevant information. Retain source version, modality, and region or time location for verification. Compare representations with the query author, evidence judgments, corpus, and final model policy held fixed. Report recall at the chosen unit and cutoff, evidence actually delivered, grounded acceptance, and per-stage latency and cost by modality.

## References

- [MuRAG](https://arxiv.org/abs/2210.02928) describes retrieval across text and images.
- [ColPali](https://arxiv.org/html/2407.01449v6) explains how visual page representations support retrieval.
