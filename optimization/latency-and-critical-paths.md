# Latency and critical paths

[Back to the chapter](../README.md#optimization)

## Which delay controls verified delivery?

Start with independent branches `A` and `B`, both eligible when the timing window opens. Each occupies one slot for `a` and `b` seconds respectively. A join `J` needs both verified results and takes `j` seconds. The scheduler controls dispatch. The join owner checks prerequisites and the verifier marks delivery. Assume no other work or overhead in the comparisons below.

```text
ready → A ─┐
           ├→ J → verified delivery
ready → B ─┘
```

With separate slots and immediate dispatch, elapsed time is `max(a,b)+j` seconds. The longest required service path gives that bound. Total work `a+b+j` is measured in slot-seconds. A serial release policy produces `a+b+j` seconds with the same work and dependency graph. A single nonpreemptive shared slot imposes that serial time even when the scheduler dispatches each branch as soon as it can. Slot occupancy explains the order in the latter comparison. The branches have no new data dependency.

| Choice | What to establish |
| --- | --- |
| Dependencies | Each prerequisite, its required evidence, and its service duration. |
| Work and span | Sum occupied service separately from the longest required service path. |
| Concurrency | Check which eligible work competes for which slot. |
| Join | Record the last required receipt, when the join is ready, and when its service starts. |
| Elapsed time | Use verified delivery at the end boundary. State the sampled run population and which waits remain unattributed. |

### Check slack and ties before changing a branch

For an eager join, now let `a` and `b` be the observed verified-ready times of the two results relative to the same start. Shorten only `B`'s ready time by `δ ≥ 0`, with `δ ≤ b`, and hold join service and its admission assumptions fixed. The saving in seconds is `max(a,b)−max(a,b−δ)`. If `b≤a`, including a tie, the saving is zero. A unique later result can be shortened only until another required result determines join readiness.

A composite branch span leaves its cause open. Record predecessor evidence, readiness, eligibility and queue timestamps, slot admission reason, service start and finish, and verified result. Record join readiness and join start separately. Before readiness, check the required dependency. After readiness, inspect capacity wait. Remove an ordering edge only if the contract permits the same action and verification without it. Change capacity only when the scheduling evidence supports that diagnosis. Measure the effect on matched runs.

Trace request receipt through verified delivery as a dependency graph. Include dependent model and tool calls, retries, required joins, and approval waits. The elapsed critical path is the longest causal chain under the observed schedule. Record work across concurrently occupied resources separately.

For a model with `p` identical interchangeable execution slots, let `W` be the sum of occupied service time and `S` the longest dependency path of required service time. With fixed task dependencies, elapsed time is at least `max(S, W/p)`. This bound does not model heterogeneous pools, queue delays, network transfers, rate limits, or human waits. Attribute those separately in real traces. Count reasoning turns, model calls, delivery events, and retained history with declared units. [Work and span analysis](https://doi.org/10.1145/324133.324234) · [Architecture costs in Table 2](https://arxiv.org/html/2512.08296v3#S3.T2)

Measure run-level latency percentiles on comparable workloads. Keep time to first usable result and time to verified delivery separate. At joins, record when all required inputs were ready and when merge execution began. This separates a slow dependency from waiting for merge capacity. [SLO guidance](https://sre.google/workbook/implementing-slos/) · [Harness Measurement](../production-and-ops/harness-measurement.md)

## Cost per successful task

Divide total cost over all attempted runs by the number of independently accepted tasks. Include model and tool work, retries, failed runs, verification, and infrastructure attributable to the workload. Record human review in minutes unless the report defines a conversion to cost. If zero tasks qualify, report the count and total cost and leave cost per accepted task undefined.

## Controlled measurements

Declare the variable under comparison and hold the cases, model, evidence, tools, authority, acceptance, and budget constant where they are compatible with the question. Use serial execution to measure isolated performance. Use a declared arrival profile for capacity measurements. Record workload, warm state, versions, trace provenance, sample counts, and which runs were incomplete or inconclusive. Keep replays separate from live model latency, cost, and quality results.

## References

- [Scheduling Multithreaded Computations by Work Stealing](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf), Journal of the ACM, 1999, §2. Defines work and critical-path bounds under the processor model.
- [OpenTelemetry Tracing API](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links), specification v1.49.0, Specifying links and Add Events. Defines primitives for causal links and timestamped evidence.
