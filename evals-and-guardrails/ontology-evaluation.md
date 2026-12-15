# Ontology evaluation

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails) · [Evals](evaluation.md)

Separate three questions. Can the semantics answer what the task needs? Does the model use the delivered meanings and facts? Does the runtime intercept invalid proposals without discarding valid work? Each question has a different unit, denominator, and failure. The plan below is a proposed evaluation for [one agent loop](../wrapping-layer/knowledge/knowledge-contracts.md#ontology-in-one-agent-loop).

### Cases and expected behavior

Start with competency questions. These are the distinctions the system must be able to resolve for its intended decisions. For each one, record the needed facts or entailments, the permitted interpretations or actions, and how the run should handle missing evidence. Freeze the graph revision, ontology version, shapes, action policy, and expected outcome. Review expected outcomes independently of the checker under evaluation.

Include cases with valid facts and proposals, wrong relationships or direction, a wrong entity of the correct type, unsupported claims, legitimate exceptions, and evidence that is absent or contradictory. For long runs, include facts that change between turns, context reloads, and a resume with a pending operation. Use resettable fixtures or replay. Keep live effects outside an evaluation that varies the semantic gate.

For [actions and permissions](../wrapping-layer/knowledge/actions-and-permissions.md), label action applicability and authority independently. Hold a valid action and target fixed while varying the executing identity, delegation, scope, or grant freshness. Verify the actual effect or absence of effect. Report unauthorized effects per unauthorized attempt and false blocks per authorized attempt by action type.

### Metrics by boundary

| Boundary | Measure | Counting rule |
| --- | --- | --- |
| **Ontology and reasoner** | Competency pass rate and entailment errors | Passed competency questions ÷ applicable questions. Check expected and unsupported entailments separately, under the declared reasoning setup. |
| **Context delivery** | Required evidence recall at the deciding turn | Required eligible facts actually sent ÷ required eligible facts. Also report the share of turns that received the complete required set. Keep cases with no eligible evidence separate. |
| **Model proposal** | Semantic correctness before enforcement | Independently correct first proposals ÷ evaluated decisions. Track wrong entity IDs, wrong relations, unsupported claims, and warranted requests for evidence separately. |
| **Model response to meaning** | Correct changes across paired cases | Pairs with both proposals correct after a material fact or definition changes ÷ tested pairs whose expected decision changes. Also test equivalent renderings whose expected decision stays the same. |
| **Insufficient evidence** | Appropriate deferral | Cases correctly deferred or queried ÷ cases where the evidence available at the deciding turn could not support action. Also count unnecessary deferral among answerable cases. |
| **Guardrail** | Catch rate, false-block rate, and coverage | Invalid proposals intercepted ÷ independently invalid proposals. Valid proposals incorrectly blocked ÷ independently valid proposals. Applicable proposals checked ÷ applicable proposals. |
| **Resume and task outcome** | Recovery correctness and verified completion | Resumes with correct state, effective facts, and continuing action ÷ tested resumes. Verified acceptable outcomes ÷ assigned eligible runs, including failures and timeouts. |
| **Cost of the change** | Incremental work and tail latency | Record input tokens, lookups, reasoner and validator time, repair attempts, p95 completion time, and total cost per verified run. |

Track which facts were available, selected, delivered, and cited or reflected in the proposal. A matched intervention on a fact tests whether the decision responds to that fact. A citation alone establishes a reference. A failure to deliver required evidence calls for a different change from a wrong proposal when the evidence was delivered. Count guardrail decisions separately from executed effects and check the latter with receipts or final state. [Guardrail measurement](guardrails.md#guardrail-measurement)

### Controlled comparison

1. **Test the semantics without the model.** Run the competency questions against the frozen graph and configured reasoner. Run graph and proposal fixtures through the checker. Keep expected entailments, shape conformance, case intent, and policy outcomes as separate labels.
2. **Test model consumption at a fixed decision.** Replay the same decision with the same eligible facts and model-visible tools. Compare the baseline rendering with an explicit typed ontology projection. Keep the relevant meanings and facts equivalent when the question is representation. When adding meanings or entailed facts, record that as an information change and report the token difference. Grade first proposals before any gate feedback.
3. **Test enforcement within the loop.** Cross the baseline and ontology-aware input with a semantic check in shadow and a semantic check that affects simulated transitions. Shadow records its verdict and leaves the simulated transition unchanged. Keep the task mix, starting state, access controls, model version, and loop budgets fixed. Measure both errors caught and any damage from unnecessary repairs. Then test graph retrieval and changed state on resume as separate variations.

Pair variants by case and repeat stochastic calls. Report the paired difference and uncertainty at the case level, preserving separate results for critical slices. Use exact assertions for identifiers, versions, and state changes. Use independent case review when intent or evidence support needs judgment. Declare the metric that must improve, the acceptable false-block and cost limits, and the invariants that can block a release before running the comparison.

Keep a trace linking the case and turn, ontology and graph revisions, shapes and policy versions, delivered evidence IDs, raw proposal, gate verdict, resulting transition, and verified effect or final state. The first boundary where expected and observed behavior diverge identifies which component to inspect. [Instrumenting the harness](../production-and-ops/observability.md#instrumenting-the-harness)

### Research evidence

One study tested ontologies as prompt context, a checker, or both for agents querying knowledge graphs. In an exploratory comparison of outputs from seven models, the curated check caught **18.9%** of wrong answers and flagged **16.8%** of correct answers. The data-derived check caught **8.2%** and flagged **3.5%**, respectively. The result describes those queries and checker implementations. It motivates reporting both denominators and including wrong answers that still satisfy structural checks.

---

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails) · [Evals](evaluation.md)

## References

- [Grüninger and Fox, *Methodology for the Design and Evaluation of Ontologies*](https://eil.mie.utoronto.ca/wp-content/uploads/enterprise-modelling/papers/gruninger-ijcai95.pdf) describes how questions guide the evaluation of an ontology.
- [RAGChecker on separating retrieval and generation](https://arxiv.org/html/2408.08067v2#S3) illustrates how to evaluate retrieval separately from answer quality.
- [*What Does an Ontology Catch?*, v1, Table 2](https://arxiv.org/html/2610.37809v1#S5.T2) reports the UniProt results and denominators in the exploratory study by Orzechowski and colleagues.
