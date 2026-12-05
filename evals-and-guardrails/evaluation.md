# Evaluation

## What can an evaluation establish?

Define the unit, evidence, criterion, and downstream decision before choosing a grader. A model can report an effect. A state record or a receipt issued by the state owner can support a separate judgment about whether it occurred.

| Choice | What fixes the comparison |
| --- | --- |
| Unit and sample | Name the action, response, or complete run. Define the eligible population and any diagnostic slices. |
| Evidence | Preserve the observation, source or executor, scope, operation identity, and revision the criterion needs. |
| Criterion | Define the property and what supplies evidence for it. Decide whether proof is an obligation in its own right. |
| Grader | Use an assertion for a computable predicate and a rubric when the evidence requires interpretation. Validate the procedure on the intended slice. |
| Decision rule | Specify which verdicts count, which cases require independent review, and which obligations can block acceptance. |

### Two verdicts from one run

Let a run produce final state `S_f`, response `R`, and recorded observations `E`. If authoritative state evidence is available, an assertion can check whether `Q(S_f)` holds. A rubric can separately ask whether each required factual claim in `R` has support in `E`. A run can pass the state assertion and fail the response rubric if `R` adds an unsupported claim. Hold the run and records fixed. The target property changes.

```text
S_f + state criterion      → assertion → effect verdict
R + E + support criterion  → rubric    → response verdict
```

If the state is unavailable and `R` only says the work completed, the state predicate is inconclusive. If the contract separately requires authoritative proof by a deadline, that obligation can fail at the cutoff while the effect remains unknown. Keep both verdicts visible to the acceptance owner.

### When two graders disagree

Prespecify the slice, admissible evidence, and an independent reference process. Have an authorized adjudicator label units under the same criterion without seeing the candidate graders' decisions. Report disagreement among jointly graded units and their coverage among all eligible units. For agreement with the reference, report the independently labeled denominator and any missing labels. If only disputes are independently labeled, the resulting agreement applies to disputes. If a mandatory case cannot be adjudicated by the cutoff, apply the declared unresolved policy. An offline calibration result can qualify a grader for a slice. The release rule determines who can bind a particular verdict.

A fluent answer can conceal an early contract failure. The revenue and multimodal cases below are constructed illustrations, not model outputs, evaluator scores, or measured runs.

Use an exact assertion when the outcome is observable and the criterion can be computed. For semantic claims, use a rubric that defines what evidence supports the conclusion and how to handle ambiguity. Both kinds of checks need an explicit acceptance criterion. For checks specific to runtime enforcement, see [Guardrails](guardrails.md#guardrail-measurement).

## Evaluation units

```text
Task REV-42: Q3 requested; selected source S-Q2-v1
One node: retrieve + assemble + answer + validate
```

Retrieval eligibility fails first in this fixture; acceptance later fails to catch it. Those are distinct contracts even when one final score says “wrong.” One LangGraph node could own all four operations; separate nodes could expose meaningful contracts at each transition. A single node with internal tool spans can preserve operational detail without turning every function into a workflow boundary. The choice depends on independent retries, ownership, and the failure question.

Node-level success can hide a bad retrieval; excessive splitting can add state and coordination overhead. Versioned datasets and cases need entity, quarter, source eligibility, and critical slices. Fault-localization accuracy, missing observations, retry behavior, and end-to-end acceptance would show whether finer granularity helps. Good local checks cannot establish that the entire path respected permissions.

## Rubrics and multimodal evidence

```text
Image INV-42: total legible; vendor stamp ambiguous
Audio A42: words clear; speaker identity disputed
```

An image invoice has a legible total but an ambiguous vendor stamp. Exact amount matching can check extraction; a human-calibrated rubric can assess whether vendor identity is supported. In audio, correct words do not guarantee correct speaker attribution. A model judge may favor a plausible description while humans mark the identity uncertain.

[Google's evaluation overview describes managed evaluation mechanisms](https://cloud.google.com/vertex-ai/generative-ai/docs/models/evaluation-overview), not validation of a task-specific rubric. Human review and model judging can complement each other, but shared bias or unclear criteria can make both wrong. Source-region references, calibration labels, disagreement by slice, and grader versions would indicate whether to revise the rubric before trusting aggregate scores.

## Regression and rollout

```text
Release R8: aggregate acceptance rises
Critical slice: tenant A answer cites tenant B source
```

A new release improves most revenue cases but exposes another tenant's source in one answer. An overall acceptance threshold can track broad change; a separate access invariant should block that release regardless of the average. CI can preserve the leaking case and contract check. Staged rollout can reveal workload and operational failures absent from the dataset.

CI success is bounded by coverage; a quiet rollout can reflect limited exposure. Versioned critical-slice results, access-denial evidence, observed workload, rollback readiness, and reported missing or inconclusive cells would change confidence. Trace redaction, access, retention, and deletion also need checks, since diagnostic evidence can itself leak sensitive information.

## References

- [AgentBench, arXiv v3](https://arxiv.org/html/2308.03688v3), §4.1 and Appendices B.1–B.2 and C.1. Describes interaction records, environment-specific checks, and aggregation over benchmark tasks.
- [Judging LLM-as-a-Judge, arXiv v4](https://arxiv.org/html/2306.05685v4), §§3.3–3.4 and Appendix D.3. Reports order controls and population-specific agreement analysis.
