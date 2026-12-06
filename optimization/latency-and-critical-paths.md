# Latency and critical paths

[Back to the chapter](../README.md#optimization)

## Decision map

Which better-timed event would bring verified delivery forward? Total work describes aggregate service demand. A dependency span describes the longest chain of required work. Observed elapsed time also includes scheduling and waiting.

- **Dependency.** Hold work until the final join or Admit eligible work in stages. Stages can start when their own prerequisites are satisfied. Final verification still requires the same results in both designs.
- **Available capacity.** Overlap independent service or Account for shared-slot waiting. Branches that may run concurrently can still contend for the same slot.
- **Timing evidence.** Estimate dependency span or Measure verified delivery. Use readiness, admission and service timestamps to distinguish a prerequisite wait from a capacity wait.

Speeding an early branch leaves the join unchanged while another required result still arrives last. Measure when that last result becomes usable by the verifier.

![Decision map for latency and critical paths, showing the immediate choices and their options.](../assets/decision-maps/latency-and-critical-paths.png)

## Which delay controls verified delivery?

Optimize the event that controls when the required join can start or when its verified result can be delivered. Trace the last required receipt, the scheduler’s admission decision, and the final verification event.

Consider one run from request receipt to verified delivery. Independent branches `A` and `B` are eligible at request receipt. Initially the join `J` has neither receipt. For each branch, the verifier checks the run and result version and records acceptance in a receipt. The join owner marks `J` ready once both required receipts are available to it and refer to compatible versions. A missing or rejected receipt leaves `J` waiting. The scheduler admits ready work when an eligible slot and the scheduling policy allow it. The final verifier records delivery for the result produced from that pair of receipts.

For `i` in `{A, B}`, let `r_i` be the time the accepted receipt becomes available to the join owner. Let `r_J` be the time both prerequisites are satisfied, `s_J` the start of join service, and `T` the time of verified delivery. These are timestamps expressed in seconds since request receipt on one monotonic clock. In a distributed trace, use a common observation point or account for clock uncertainty before comparing timestamps. Write `d_A`, `d_B`, and `d_J` for occupied service durations in seconds, with each operation using one slot. In the model below, `d_J` is a contiguous interval on the join slot that ends at final verification.

**Timing bound.** Assume the accepted receipts remain valid and available through join admission, and the pair is the complete prerequisite set. Before the later receipt arrives, a required input is still missing. At its arrival, both prerequisites hold, so `r_J = max(r_A, r_B)`. Since `s_J ≥ r_J` and delivery requires the join service, `T ≥ max(r_A, r_B) + d_J`. In this model, `T = r_J + q_J + d_J`, where `q_J = s_J − r_J` is the delay between readiness and service start. The lower bound is attained with immediate join admission. If a receipt can expire or be replaced, establish when a compatible pair was available at admission before using the readiness equality.

### Check slack and ties before changing a branch

For an immediately admitted join, advance only `B`’s receipt by `δ` seconds, with `0 ≤ δ ≤ r_B`. The delivery saving is

```text
ΔT = max(r_A, r_B) − max(r_A, r_B − δ)
   = min(δ, max(0, r_B − r_A)).
```

If `r_B > r_A`, `B` controls readiness and the saving stops at the gap `r_B − r_A`. If `r_B < r_A`, `B` has `r_A − r_B` seconds of slack. At a tie both branches control readiness, so advancing either alone saves zero seconds.

Now let `r_A < r_B` and compare the same change with a join slot held by other work until `f > r_B`. Give `J` the slot as soon as it is ready and the slot is free. The table follows the same branches, receipt versions, join service, and verification rule in both schedules. Arrows show the baseline and then the result of advancing `B`’s receipt by `δ > 0`.

| Lane | Join slot immediately available | Join slot occupied until `f` |
| --- | --- | --- |
| `A` receipt | `r_A` | `r_A` |
| `B` receipt | `r_B → r_B − δ` | `r_B → r_B − δ` |
| `J` ready, requires `A` and `B` | `r_B → max(r_A, r_B − δ)` | `r_B → max(r_A, r_B − δ)` |
| `J` starts, requires readiness and a slot | `r_B → max(r_A, r_B − δ)` | `f → f` |
| Verified delivery | `r_B + d_J → max(r_A, r_B − δ) + d_J` | `f + d_J → f + d_J` |

The first join event that differs across the two schedules is service start. In the idle case, advancing `B` saves up to `r_B − r_A` seconds. With contention, the admission rule is `s_J = max(r_J, f)` and earlier readiness increases the observed wait by the amount saved at readiness. Test earlier slot availability in that case. If an intervention also changes when the slot opens, recompute from both timestamps.

### Separate dependency span from scheduled elapsed time

For the service-only version of the graph, assume verification and receipt handoff for each branch finish with its service, and both branches start on separate idle slots at request receipt. With immediate join admission, `T = S = max(d_A, d_B) + d_J`. The longer branch through `J` gives the service critical path, with two such paths if the durations tie. Total work is `W = d_A + d_B + d_J` slot-seconds. If the two branches instead share one nonpreemptive slot and each eligible operation starts as soon as it can, `T = d_A + d_B + d_J` seconds. Slot occupancy serializes the branches. Both schedules execute the same dependency graph and consume `W` slot-seconds. A serial release policy on separate idle slots can produce the same elapsed time. The admission evidence distinguishes these mechanisms.

For a fixed graph of required operations that each occupy one of `p` identical slots, with `W` in slot-seconds and `S` the longest required service path in seconds, `T ≥ max(S, W/p)`. The work bound follows from at most `p × T` available slot-seconds. Each path’s dependency order supplies the span bound. The bound gives a floor for a single run. Predicting observed elapsed time also requires the admission schedule and any additional causal delays.

### Locate the wait in a run trace

Record run and attempt IDs, the receipt versions consumed, prerequisite readiness, queue entry, slot admission and its reason, service start and finish, result acceptance, and verified delivery. Follow causal edges back from delivery, including required retries and approval waits. At each join follow the prerequisite that last became valid, or the resource or policy event that actually released waiting work. Keep both possible controlling paths when timing uncertainty prevents ordering their events. Attribute a positive `s_J − r_J` to contention only when the scheduler records that a compatible slot was unavailable. Compare causal ordering through receipts and trace links when clocks cannot resolve close events.

Measure time to first usable result and time to verified delivery separately. For latency percentiles, declare the workload, observation window, sampling unit, and treatment of incomplete runs. Count model calls, reasoning turns, and coordination events separately. Measure retained context in a declared unit. The architecture comparison in the references gives structural counts for its particular designs. Use timed run evidence to estimate elapsed time. [Harness Measurement](../production-and-ops/harness-measurement.md)

## Cost per successful task

Divide total attributable cost across all attempts by the number of distinct tasks that pass independent acceptance. Include model and tool work, retries, failed runs, verification, and infrastructure used by the measured workload. Record human review in minutes unless the report defines a cost conversion. If zero tasks qualify, report the count and total cost and leave cost per accepted task undefined.

## Controlled measurements

In a proposed comparison, vary one scheduling rule, resource limit, or branch operation. Match cases, model, evidence, tools, authority, acceptance criteria, and budget wherever the chosen intervention permits. Use serial runs to measure isolated operation durations. For capacity and latency under load, use a declared arrival profile and report workload mix, warm state, versions, trace provenance, and sample counts. Account for incomplete and inconclusive runs. Use replays to check dependency and admission rules and live runs to estimate latency, cost, and quality.

## References

- Blumofe and Leiserson, *Scheduling Multithreaded Computations by Work Stealing*, Journal of the ACM, 1999, §2. Defines work and span on an instruction DAG and derives the processor-model lower bounds. [Author-hosted paper](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf) · [DOI](https://doi.org/10.1145/324133.324234)
- OpenTelemetry Tracing API, specification v1.49.0, “Specifying links” and “Add Events.” Defines trace links and timestamped events usable for prerequisite and admission evidence. [Tracing API](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links)
- Kim et al., *Towards a Science of Scaling Agent Systems*, arXiv v3, Table 2. Gives modeled call counts, sequential depth, and coordination overhead for its architecture definitions. [Architecture costs in Table 2](https://arxiv.org/html/2512.08296v3#S3.T2)
- Thurgood and Ferguson with Hidalgo and Beyer, *The Site Reliability Workbook*, Chapter 2. Defines request latency indicators with thresholds and observation windows. [Implementing SLOs](https://sre.google/workbook/implementing-slos/)
- [Blumofe, The Cilk language and work-stealing scheduler](https://www.usenix.org/legacy/publications/library/proceedings/ana97/full_papers/blumofe/blumofe_html/node2.html)
