# Evaluation

## Decision map

Which verdict can support the decision to release a system? Define the unit being judged, the evidence it produces, and the criterion for calling it successful. A run can supply evidence for several verdicts.

**Evaluation unit.** Compare **Run-level effect** with **Response-level claim**. Judge an effect with the evidence that establishes the resource state. Judge a response by whether its claims follow from the recorded observations.

**Grading rule.** Compare **Executable assertion** with **Calibrated rubric**. Use an assertion for a criterion that can be evaluated against recorded state. Use a rubric for judgments that need semantic interpretation and check the grader on a relevant reference cohort.

**Reporting scope.** Compare **Overall cohort** with **Prespecified slice**. Keep the denominator visible in each result, especially where grader disagreement or missing evidence can change a release decision.

If the only evidence is a completion message, the effect verdict stays inconclusive or fails under the prespecified missing-evidence rule. The quality of the response can still be assessed on its own criterion.

![Decision map for evals, showing the immediate choices and their options.](../assets/decision-maps/evals.png)

## What can an evaluation establish?

An evaluation computes a verdict about a unit from its captured observations and a declared criterion. The evaluator chooses the unit and evidence contract, the recorder captures observations, and the grader applies the criterion to those observations and any required reference. The evaluation then aggregates the verdicts over a declared population. The decision owner uses the aggregate and any mandatory verdicts to decide whether to accept, review, or withhold the result.

For unit `u`, let `O(u)` be the captured observations admissible under criterion `C`, `L(u)` the reference if `C` requires one, and `G` the versioned grading procedure. The recorded verdict is `G(O(u), C, L(u)) ∈ {pass, fail, unknown}`. The criterion names which observations establish each outcome. Record the unit and subject revision, criterion and grader revisions, evidence references with source revisions and capture times, and the reason for the verdict. Use `unknown` when required evidence or a required grade is unavailable and the criterion cannot be resolved.

## Evaluation units

Choose the unit that matches the decision. A complete run can establish task completion. An eligible transition can locate a failed contract. For retrieval, let `e` be a required, eligible observation, `E` the retrieved set, and `E′` the evidence passed to the next decision. If `e ∉ E`, retrieval fails its coverage check. A proposal `a` can still pass a local check `C_local(a, E′)` if the check requires support for the proposal from `E′` and the evidence present supports it. A run contract that also requires `e` still fails. Record the first failed boundary and the run verdict with their respective units. [Guardrail measurement](guardrails.md#guardrail-measurement)

Grades support a comparison when the unit definition, acceptance criterion, evidence and reference rules, grading protocol, cutoff, and aggregation rules agree across variants. Compare versions on matched cases and equivalent starting conditions, or draw both samples from the same target population under a common sampling rule. Keep failures and missing observations in the eligible population. If the grading procedure changes, dual-grade the same frozen records and use independent labels to measure agreement on the intended slice. If the criterion changes, rescore both variants under a common criterion to compare their performance.

### Two verdicts from one run

A run produces response `R`, evidence `E`, and final state `S_f`. Let `Q(S_f)` be the required state predicate and `c` a claim in `R`. The state owner can supply an observation of `S_f` or a receipt that establishes `Q` for the run's operation, target, and revision. The response rubric requires an evidence reference that supports `c`. For a mixed criterion requiring both, the table derives the unit verdict from each component verdict.

| Evidence available by cutoff | Deterministic state assertion | Semantic support rubric | Mixed verdict |
| --- | --- | --- | --- |
| Authoritative evidence establishes `Q`. An admissible observation supports `c`. | Pass | Pass | Pass |
| Authoritative evidence establishes `Q`. A complete record lacks the support required for `c`. | Pass | Fail | Fail |
| The state record is missing. Independently captured, admissible evidence supports `c`. | Unknown | Pass | Unknown |
| Authoritative evidence establishes `¬Q`. The evidence needed to grade `c` was lost. | Fail | Unknown | Fail |

The third row applies when `c` is a claim the other observations can establish. If `c` merely asserts the effect and the record is incomplete, the rubric can also return `unknown`. A separate contract that requires delivery of admissible proof of `Q` by cutoff can return `fail` for that obligation while `Q` is still `unknown`. Record both outcomes.

## Rubrics and multimodal evidence

For input `I`, grade exact extraction of `x` against reference `x*` under declared normalization. Grade a semantic claim `y` with a rubric that identifies which evidence region or interval in `I` can support it and when the evidence leaves it unresolved. Store the input revision, region or interval, reference label, and grader revision with each grade. A passing extraction gives the value of `x`. The rubric still needs evidence for `y`.

### When two graders disagree

For a proposed calibration, fix the slice and evidence rules before grading. Give graders `A` and `B` the same evidence and criterion. An independent reference reviewer applies that criterion without seeing the graders' outputs. For `N` eligible units, report disagreement as the fraction of jointly graded units on which `A` and `B` disagree. Report the jointly graded count over `N` alongside it. For each grader, report agreement among units with both its grade and an independent resolved label, and report independent label coverage over `N`. A rate is undefined when its denominator is zero. If only disputes receive independent labels, the resulting agreement applies to disputed units. Check the target slice before qualifying a grader for it.

Qualification estimates suitability for a class of cases. Binding a verdict on a particular case requires the actor named in the release policy. The system under evaluation supplies outputs. The evaluator controls the criteria and admissible evidence, and the authorized grader or adjudicator issues the binding grade. The release owner checks the case, subject and evidence revisions, criterion, issuer, and cutoff against the release policy before acting. An adjudicator can bind a result only within the authority that policy grants.

## Regression and rollout

For a fixed sample of `N > 0` eligible runs observed through cutoff `t`, let `P`, `F`, and `U` count pass, fail, and unknown. `P + F + U = N`. The verified pass fraction is `P/N`, and resolved coverage is `(P + F)/N`. An increase in `P/N` can coexist with a failing mandatory case. For a candidate revision `v`, let `M` be its prespecified set of mandatory cases and `B_p(v, m, t)` the binding verdict for case `m` by time `t` under policy `p`. Use `unknown` if no admissible verdict has bound. The release invariant is `release(v, t) ⇒ ∀m ∈ M, B_p(v, m, t) = pass`. A separate aggregate threshold can also apply.

In this symbolic trace, the aggregate meets its threshold and all mandatory cases except semantic case `m ∈ M` have a binding pass. For `m`, graders `A` and `B` propose `pass` and `fail` from the same evidence and criterion. By decision cutoff `t_c`, the independent adjudicator has recorded no admissible verdict. The release owner reads the same paired grades, evidence and criterion revisions, and unresolved adjudication status under either policy.

| Policy declared before grading | Binding verdict at `t_c` | Decision at `t_c` |
| --- | --- | --- |
| The preferred grader may bind on the specified slice if independent review is unresolved. The policy has designated qualified grader `A` for that role. | `B_p(v, m, t_c) = pass` on the authority of `A`. | The release owner can release because the common checks and `m` all pass. |
| Only an independent adjudicator may bind a disputed grade. | `B_p(v, m, t_c) = unknown` because the adjudicator has supplied no verdict. | Withhold release because `m` lacks a binding pass. |

The mandatory set, criterion, observations, proposed grades, aggregate, and cutoff are fixed in this comparison. The policy controls whose grade binds for `m`. A qualified grader can bind a result only when the policy grants that authority before the grades arrive.

When the independent-reference policy leaves `m` unresolved, the release owner applies its declared rule for closing the attempt or holding it for review.

```mermaid
flowchart TD
    S["At cutoff t_c, mandatory case m has no binding pass"]
    S -->|"Policy closes at cutoff"| C["Release owner closes attempt as blocked"]
    S -->|"Policy holds for review"| H["Release owner holds attempt pending to t_1"]
    H -->|"Binding pass by t_1 and all checks still pass"| E["Candidate is eligible for release"]
    H -->|"Binding fail or still unresolved at t_1"| C
    H -->|"Binding pass by t_1, another check lacks a pass"| W["Release owner withholds release"]
```

When independent adjudication is required and `m` is unresolved at `t_c`, the release owner withholds release whether the attempt closes or stays pending. Closing makes the attempt terminal. Holding permits a later release in the same attempt if review binds a pass by the second cutoff `t_1 > t_c` and all release checks still pass. If review binds a pass by `t_1`, any other release check without a pass still blocks release. Record the revision, mandatory set, grade and evidence references, adjudicator status, policy revision, cutoff, decision time, and transition. A later grade updates a later decision. Preserve the snapshot at `t_c` for verified-by-cutoff reporting.

Preserve the failing case and assertion for regression checks. During staged rollout, record exposure, workload, outcomes and missing evidence by critical slice, and the rollback decision. Apply the same access and retention rules to diagnostic traces.

## References

- In revision 3, §4.1 defines task weighting from a reference cohort, Appendix B.1 and B.2 document a completion action that triggers an environment check for applicable tasks, and Appendix C.1 distinguishes answer comparisons from state comparisons. These are benchmark design choices. [AgentBench, arXiv v3](https://arxiv.org/html/2308.03688v3)
- In revision 4, §3.3 Table 2 reports 65.0% consistency for the GPT-4 judge with the default prompt when swapping the order of the same two answers on the 80 first-turn MT-Bench questions. The answers were sampled twice per question from GPT-3.5 at temperature 0.7, so the result describes order stability on that similar-answer slice. §3.4 specifies a swap-based rule. Appendix D.3 defines the populations for agreement and how alternative treatments of ties affect them. [Judging LLM-as-a-Judge, arXiv v4](https://arxiv.org/html/2306.05685v4)
- [Judging LLM-as-a-Judge, arXiv v4, December 2023](https://arxiv.org/html/2306.05685v4#S3.SS3), §3.3 and Appendix D. Describes order sensitivity and agreement variation in the tested judge populations.
