# Harness Measurement

[Back to the chapter](../README.md#production-and-ops)

The completion rate can improve on paper when an earlier attempt's receipt is credited to the current attempt or unresolved cases disappear from the denominator.

## Count what the harness verified

- **Offer and run.** A stable offered-case ID with a separate admission disposition and at most one admitted run identity.
- **Attempt and operation.** An attempt identifies one execution. An operation binds the logical intent across attempts and any effect commits.
- **Acceptance receipt.** A verifier record tied to run, attempt, result, policy version, and checked evidence.
- **Consumption receipt.** A downstream record of the verified transition that admitted the required artifact version under scope.
- **Report cohort.** Eligible offers selected by intake time, followed for the same evidence window with unresolved rows retained.

Record an eligible offer once at intake. Its admission disposition is admitted, definitively rejected, or unresolved. Fix the offer interval, the per-offer follow-up horizon, and the evidence cutoff. At that cutoff every admitted run belongs to exactly one of three groups: verified success V, established failure F, or unresolved U. With A admitted and E eligible offers, report both |V|/|E| and |V|/|A|. Each denominator comes from its stable cohort. A rate with an empty denominator is undefined.

Join the outcome to the run, selected attempt, evaluated result, and acceptance policy. Suppose run r selects attempt a and requires use of artifact revision x. Replay with the same producer, delivery receipt, x, and terminal label. In the first trace, the use record binds x to a, so verification may credit the run. In the second trace, the use record binds x to older attempt b. Required use in a remains unresolved and the denominator stays fixed. A later receipt can resolve that run in a later snapshot.

![The offered run is admitted and attempt a selected in both paths. At the cutoff, use by attempt a verifies the handoff. Use by older b leaves a unresolved without shrinking the denominator.](../assets/entry-replays/harness-measurement/01.gif)

<details>
<summary>Still frame</summary>

![The offered run is admitted and attempt a selected in both paths. At the cutoff, use by attempt a verifies the handoff. Use by older b leaves a unresolved without shrinking the denominator.](../assets/entry-replays/harness-measurement/01-still.png)

</details>

## Measure handoffs and recovery separately

For handoffs, count each required instance and look for its consumption receipt in the selected consumer attempt. Report correct use per required handoff, alongside missing evidence and delivery attempts.

For recovery, count distinct interrupted logical operations. A dispatch retry refers to the original operation identity. The effect owner can return the same commit receipt twice. Count that single commit once. If operation k permits one effect and the authoritative history contains two distinct commits, record a duplicate effect even when the run has already received verified completion. Report how many interrupted operations have enough evidence to classify.

When comparing execution shapes, use the same offered cases, acceptance rule, scope, budget and horizon. Measure admission to acceptance in seconds among verified runs and report the population size and unresolved fraction. Divide recorded cohort cost, including unsuccessful work and retries, by verified completions. If none verified, report the total cost and leave the ratio undefined.

[Evaluation](../evals-and-guardrails/evaluation.md) · [Observability](observability.md#instrumenting-the-harness)

![One interrupted operation k is retried in both lanes. Receipt replay returns the original commit again and counts once. A second distinct commit counts as a duplicate even if the run had already verified.](../assets/entry-replays/harness-measurement/02.gif)

<details>
<summary>Still frame</summary>

![One interrupted operation k is retried in both lanes. Receipt replay returns the original commit again and counts once. A second distinct commit counts as a duplicate even if the run had already verified.](../assets/entry-replays/harness-measurement/02-still.png)

</details>

## References

- [Google SRE Workbook, Implementing SLOs, 2018](https://sre.google/workbook/implementing-slos/#measuring-slis). An example of expressing reliability as good events over eligible events.
- [OpenTelemetry tracing API, Specifying Links and Add Events](https://opentelemetry.io/docs/specs/otel/trace/api/#specifying-links). Cross-span links and timestamped observations provide evidence inputs.
- [Lee et al., RIFL, SOSP 2015, §3](https://web.stanford.edu/~ouster/cgi-bin/papers/rifl.pdf). Operation identity and an atomic completion record let a retry find a previously committed result.
