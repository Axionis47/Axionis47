# Evaluation

One run can produce a correct state change and an unsupported answer, or a good answer with an unverifiable outcome. An eval specifies the question behind a verdict and which evidence can answer it.

## Evaluation units

- **Unit.** The outcome being judged, such as one response, one transition, or the end state of one run.
- **Evidence.** Versioned observations about that unit, including final response, receipts, and authoritative state when available.
- **Criterion.** A predeclared statement of acceptable behavior with a reference when required.
- **Grader.** An assertion, human, or calibrated model implementing the criterion over recorded evidence.
- **Verdict.** The graded disposition of one unit and criterion, with a reason and evidence status.
- **Rollup.** A summary over a declared population, slice, and denominator used for a decision such as rollout.

Before running the case, declare the initial condition, task, allowed actions, intended terminal state, and rules for unavailable evidence. Record a cohort identifier and versions for the criterion and grader. For a run with final state S_f and response R, send each grader the evidence that its own criterion requires.

| Evaluated unit | Evidence and reference | How to grade |
| --- | --- | --- |
| End state of a run | Read S_f from the resource owner, with its revision. Compare to a target state or execute the declared predicate over that observed state. | An executable assertion yields pass or fail when the required observation is present. |
| Supported claims in response R | Record R and the relevant observed results. The rubric says which claims must be grounded in those results and how to treat ambiguity. | A human reviewer or calibrated model returns a verdict with evidence and a reason. |

If S_f matches the target, the state assertion can pass even when R adds an unsupported claim. Specify the workflow's acceptance rule explicitly if it requires both grades. For a held-out replay keep R unchanged and remove the authoritative state observation. The effect grade is inconclusive or fails the declared evidence-coverage criterion. The response can still be judged on properties independent of the missing state. A claim of completion is an observation about R and does not fill an absent state receipt. [Effect records](../production-and-ops/observability.md)

![For a run with observed final state and response R, the state assertion can pass while the rubric rejects unsupported claims. If state evidence is removed, the effect criterion becomes inconclusive or fails its coverage rule while independently observable response criteria remain gradeable.](../assets/entry-replays/evals/01.gif)

<details>
<summary>Still frame</summary>

![For a run with observed final state and response R, the state assertion can pass while the rubric rejects unsupported claims. If state evidence is removed, the effect criterion becomes inconclusive or fails its coverage rule while independently observable response criteria remain gradeable.](../assets/entry-replays/evals/01-still.png)

</details>

## Regression and rollout

A semantic grader that drives rollout needs an independent reference. Use a fixed set that includes hard and ambiguous cases from each prespecified slice. Conceal candidate identity where feasible, vary order for comparative judging, and ask independent reviewers to adjudicate disagreements. Keep versions for the grader and criteria. Measure grade agreement by slice and report where it is uncertain or where the reference also disagrees. An order swap diagnoses sensitivity. It does not establish the right judgment by itself.

For each slice report total eligible cases N, grades available G, and passing grades P for each criterion. Coverage is G/N. Pass among graded cases is P/G when G > 0. An acceptance decision over all eligible runs must specify which uncovered cases fail acceptance and which remain inconclusive. Do not remove an unavailable state observation from the planned coverage population. A small hard slice can fail its threshold even when the aggregate looks strong.

Release only when the declared criteria and coverage thresholds hold, otherwise record whether to adjudicate, rerun missing observations at the relevant boundary, or collect new evidence. Pin the reference and calibration process before comparing two implementations on matched cases. [Harness measurement](../production-and-ops/harness-measurement.md)

**Next question.** For a hard slice, compare calibrated and uncalibrated graders against independently adjudicated responses under controlled ordering. Count disputed and ungradeable cases before using the winner for rollout.

![Start with N eligible cases. Record G graded and P passing for the named criterion. Report coverage G/N and pass among graded P/G when defined. Uncovered cases stay visible in rollout.](../assets/entry-replays/evals/02.gif)

<details>
<summary>Still frame</summary>

![Start with N eligible cases. Record G graded and P passing for the named criterion. Report coverage G/N and pass among graded P/G when defined. Uncovered cases stay visible in rollout.](../assets/entry-replays/evals/02-still.png)

</details>

## References

- The framework includes checking the final database state against an annotated goal alongside its task-specific response criteria. [Yao et al., τ-bench, §3](https://arxiv.org/html/2406.12045)
- The authors report position sensitivity under tested pairwise conditions and evaluate a mitigation that swaps ordering. [Zheng et al., Judging LLM-as-a-Judge v4, §§3.3–3.4 and Appendix D.1](https://arxiv.org/html/2306.05685v4)
