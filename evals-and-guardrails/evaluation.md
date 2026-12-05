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

A fluent answer can conceal an early contract failure. The following traces specify cases and checks for evaluation.

Use an exact assertion when the outcome is observable and the criterion can be computed. For semantic claims, use a rubric that defines what evidence supports the conclusion and how to handle ambiguity. Both kinds of checks need an explicit acceptance criterion. For checks specific to runtime enforcement, see [Guardrails](guardrails.md#guardrail-measurement).

## Evaluation units

```text
s₀ → retrieve E → assemble E′ → propose a → check C(a, E′)
      required evidence e ∉ E        ↓
                              acceptance still passes
```

The retrieval check asks whether the eligible evidence contains `e`. The acceptance check asks whether `a` is supported by the evidence it received. Record both verdicts and the first failed boundary. A single stage can retain internal spans. Separate stages earn their cost when they need distinct acceptance evidence, ownership, or retry behavior.

Evaluate stage-level localization and end-to-end acceptance on the same versioned cases. Record the denominator for missing observations and failed runs, and check critical invariants over the whole path.

## Rubrics and multimodal evidence

For an input `I`, independently grade exact extraction of `x` and support for a semantic claim `y`. A deterministic check can compare `x` to the reference value under a declared normalization. A rubric can ask whether the relevant region or interval in `I` supports `y`, with an explicit uncertainty outcome. A verdict on `y` requires its own support evidence.

Record the evidence region, reference labels, grader version, and disagreement over labeled cases. Check judge and human agreement by slice before using an aggregate to make a release decision.

## Regression and rollout

```text
R₀ → R₁
aggregate acceptance increases
required invariant P fails on a critical case
```

An aggregate rate tracks performance over its declared population. A required invariant can independently determine release eligibility. Preserve the failing trace and its assertion for regression checks. During staged rollout, record exposure, observed workload, critical-slice outcomes, missing evidence, and the rollback decision. Apply the same access and retention rules to diagnostic traces.

## References

- [AgentBench, arXiv v3](https://arxiv.org/html/2308.03688v3), §4.1 and Appendices B.1–B.2 and C.1. Describes interaction records, environment-specific checks, and aggregation over benchmark tasks.
- [Judging LLM-as-a-Judge, arXiv v4](https://arxiv.org/html/2306.05685v4), §§3.3–3.4 and Appendix D.3. Reports order controls and population-specific agreement analysis.
