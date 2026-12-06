# Harness Measurement

[Back to the chapter](../README.md#production-and-ops)

## Decision map

What evidence shows that a harness completed work correctly? Fix the run cohort, cutoff, and acceptance rule. Count verified outcomes from receipts bound to the run, then count handoffs and recovery effects with their own denominators.

**Cohort.** Compare **Eligible offers** with **Admitted runs**. Offered-run results show coverage through admission. Admitted-run results show what happened after a run started.

**Outcome evidence.** Compare **Terminal label** with **Verified acceptance receipt**. Credit an accepted outcome when the receipt binds the evaluated attempt and result to the run. Report unresolved runs at the cutoff.

**Handoff evidence.** Compare **Emitted handoffs** with **Consumed handoffs**. Count a handoff as consumed when the downstream stage admits the intended version for use. Use all required handoffs eligible for delivery in the same cohort and window as the denominator.

**Recovery measurement.** Compare **Retry attempts** with **Distinct committed effects**. Use an operation identity to separate attempts from effects. A retry may recover the recorded result without repeating the operation.

Two harnesses can report the same verified success count while one repeats a committed effect after a lost reply. Compare duplicate effects among eligible resumed operations to make that difference visible.

![Decision map for harness measurement, showing the immediate choices and their options.](../assets/decision-maps/harness-measurement.png)

## Count what the harness verified

Compare execution shapes on verified completion across eligible offers and among the runs they admit. Fix eligibility, workload, authority, acceptance rule version, and budget before collecting outcomes. The intake component records one stable ID per eligible offered run before the admission decision. The admission ledger records the disposition for that ID. The harness records attempts and transitions. The accepting component binds each verdict to the run, the attempt and result it evaluated, and the evidence it used. The state owner supplies evidence of committed effects.

Let `E` be the eligible offered cohort. Each offer is counted once in the admitted subset `A`, definitively non-admitted `J`, or admission unresolved `P`. An explicit rejection belongs to `J`. A pending admission or missing or conflicting admission evidence belongs to `P`. Each admitted run is counted once in verified success `V`, established failure `F`, or unresolved outcome `U`. Membership in `V` requires an acceptance record bound to the run, its evaluated attempt, and its result. The disjoint partitions give two conservation equations in units of runs:

```text
|E| = |A| + |J| + |P|
|A| = |V| + |F| + |U|
```

Start with empty cohorts. Intake adds one row to `E` with unresolved admission. An authoritative rejection moves that row to `J`. Committed admission moves it to `A` with outcome `U`. A matching authoritative terminal verdict moves the outcome to `V` or `F`. The report joins evidence to the offered IDs, retaining rows with missing evidence. A unique run ID and atomic disposition changes preserve the counts when the report reads a consistent snapshot. Retries add distinct attempts under the existing run ID, and replayed events leave the counts unchanged.

### Inspect consumption and effects

This symbolic trace tests the evidence join. Run `r` requires handoff `h` to use artifact revision `x` under scope `s` in the selected consumer attempt `a`. Attempt `b` is an earlier attempt of the same run. Both columns have the same admission, producer record, delivery receipt, and terminal status. The consumer attempt on the use record is the only changed input.

| Observation or decision | Use bound to selected attempt | Use bound to earlier attempt |
| --- | --- | --- |
| Harness records admission and selected attempt | `(r, a)` | `(r, a)` |
| Producer publishes `x` for `h` under `s` and transport records delivery | `(r, h, x, s)` | `(r, h, x, s)` |
| Consumer records the transition that used the artifact | `(r, a, h, x, s)` | `(r, b, h, x, s)` |
| Harness reports completion of `a` | `complete(r, a)` | `complete(r, a)` |
| Accepting component checks required use | Matching evidence supports acceptance | Required use in `a` remains unverified |
| Report classifies `r` by cutoff | `V` | `U` |

The first differing field is the consumer attempt ID. With all other runs fixed, the second column moves one run from `V` to `U` at the same `|A|`. A count of completion statuses gives both variants the same numerator. Retain the unresolved row while its evidence is reconciled.

### Preserve the admitted cohort

Choose an offer interval `[t₀, t₁)`, follow-up duration `H`, and report cutoff `W ≥ t₁`. For each eligible run offered at `tₑ` within that interval, use admission and outcome evidence recorded by `min(tₑ + H, W)`. Use a common clock for offer, admission, and durable verification timestamps, and record durations in seconds. At `W ≥ t₁ + H`, every offer has the full interval. At an earlier cutoff, mark unresolved admissions and outcomes whose interval has yet to elapse as right-censored. Record missing or conflicting evidence within the relevant unresolved disposition. A deadline miss belongs in `F` when the acceptance rule defines it as terminal and authoritative evidence establishes it. Keep earlier snapshots when evidence resolves a run. Evidence recorded after `tₑ + H` belongs in a report with longer follow-up.

Use the same verified count `|V|` at this endpoint for each fraction.

- The fraction of eligible offers verified is `|V| / |E|`. The denominator includes definitive non-admissions `J` and unresolved admissions `P`.
- The fraction of admitted runs verified is `|V| / |A|`. The denominator includes unresolved outcomes `U`.
- The conditional fraction among resolved admitted runs is `|V| / (|V| + |F|)`.

When `|A| > 0`, the offered fraction equals the admission fraction times the admitted verified fraction, `(|A| / |E|) × (|V| / |A|) = |V| / |E|`. A fraction with an empty denominator is undefined. If there are eligible offers and no admissions, the offered fraction is zero and the other two fractions are undefined.

To test denominator handling, let the same admitted ledger contain `v > 0` verified runs, `f` established failures, and `u > 0` unresolved runs. Reporting from admission records gives `v / (v + f + u)`. Starting from only terminal verdicts gives `v / (v + f)`. The verified count is `v` in both reports. The first differing step is whether the report retains the `u` rows. The second ratio is larger and describes resolved admissions. Reporting it as the admitted fraction breaks the reconciliation to `A`.

Report the counts in both partitions alongside the fractions. For verification latency percentiles, measure admission to recorded acceptance among `V` and report the sample count and unresolved fraction among admitted runs.

## Run outcomes and control

| Decision | Measure | Evidence and denominator |
| --- | --- | --- |
| Admit and finish | Admission, terminal failure, verified completion, and unresolved counts. | Reconcile each eligible offer to an admission disposition and each admitted run to an outcome disposition. |
| Transition or stop | Invalid transitions, incorrect waits, and premature or late stops. | Use transition attempts at the named boundary for invalid transitions. Use recorded wait and stop decisions with independently established conditions for timing or correctness, and report how many decisions were assessable. |

See the evaluation contract for how acceptance evidence is defined. [Evaluation](../evals-and-guardrails/evaluation.md)

## Handoffs and recovery

| Decision | Measure | Evidence and denominator |
| --- | --- | --- |
| Hand off | Correct consumption, missing evidence, and rework. | Count required handoff instances under the same scope and matching rule, including instances with no delivery. A correct instance links the producer's artifact revision to the authorized consumer transition that used it. Count delivery and retry attempts separately. |
| Recover | Correct reconciliations, unresolved intents, duplicate effects, and time to reconciliation. | Count distinct interrupted logical operations, grouped by interruption boundary. Measure time from detection to recorded reconciliation among operations with a verified disposition. Report the number with sufficient effect evidence over the interrupted population. |

For an interrupted logical operation `k`, map dispatch attempts to `k` and count distinct commits in the authoritative effect history. Replayed copies of the same commit receipt count once. Two distinct commits for a single-effect intent establish a duplicate under that contract. A response timeout leaves the effect unresolved until the state owner can establish the committed result or determine that no effect occurred. A count of dispatches measures retry work.

## Comparing execution shapes

Use the same case mix, authority, acceptance rule, budget, admission policy, and observation interval for each shape. Report cohort calls, work, and cost through each run's observation endpoint, including checks, coordination, retries, unsuccessful runs, and unresolved work. Divide total recorded cohort cost by `|V|` for cost per verified completion. When `|V| = 0`, give the cohort total and mark the ratio undefined. If cost records are incomplete, state their coverage.

[Run measurements](../optimization/multi-agent-coordination.md#what-to-record-in-a-run) · [Instrumenting the harness](observability.md#instrumenting-the-harness)

Queue delay, service time, and throughput explain where capacity constrains a run. [Serving and scaling](serving.md#scaling-under-load)

Gate measurements compare allowed and blocked effects with the intended policy. [Guardrails](../evals-and-guardrails/guardrails.md#guardrail-measurement)

## References

- Leslie Lamport, 1977, §II. The inductive assertion method establishes a state predicate from the initial state and the steps that preserve it. [Proving the Correctness of Multiprocess Programs](https://lamport.azurewebsites.net/pubs/proving.pdf)
- OpenTelemetry Tracing API v1.49.0, Specifying links and Add Events. Trace links correlate spans and events record timestamped observations. [Tracing API](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links)
- Lee et al., SOSP 2015, §3. RIFL uses stable operation IDs and completion records written atomically with the operation's mutations, with a lookup path for retries. [Implementing Linearizability at Large Scale and Low Latency](https://web.stanford.edu/~ouster/cgi-bin/papers/rifl.pdf)
- [Implementing Linearizability at Large Scale and Low Latency](https://www.sigops.org/s/conferences/sosp/2015/current/2015-Monterey/126-lee-online.pdf), SOSP 2015, §3. RIFL binds completion to an operation identity and stores its record atomically with the operation.
