# Latency and usage

[Back to the chapter](../README.md#the-model)

## Decision map

Choose sustained load by counting verified outcomes that meet the run deadline. Define the offered cohort, time origin, deadline, and verifier first. Use service timings and token counters to locate lost capacity.

- **Measurement boundary.** Choose **Offer to verified result** or **Service-only timing**. The first measures delivery to the workflow. The second diagnoses serving work.
- **Useful capacity.** Choose **Verified on-time runs** or **Raw token throughput**. Verified goodput credits outcomes per unit time. Token throughput counts service work.
- **Timeout accounting.** Choose **Follow through the deadline** for the final deadline verdict or **Report at an early cutoff** for a provisional view. Keep deadline misses in the offered cohort. At an early cutoff, mark a run unresolved when its deadline is still open and its verdict is unknown.

If ten offered runs yield eight verified results before an early cutoff, the remaining two can still earn credit until their deadlines. At the deadline a run without a verified result earns zero on-time credit. For completed-run percentiles, state that the population consists of runs with completion timestamps. On the same offered cohort and window, higher token throughput with fewer verified on-time runs means lower goodput.

![Decision map for latency and goodput, showing the immediate choices and their options.](../assets/decision-maps/latency-and-goodput.png)

## Measure the rate of verified work

Choose a serving configuration at the offered load by counting how many eligible runs reach the required outcome by their deadlines. A latency percentile describes a timed population. It can improve while fewer of the original offers finish on time.

### Compare the same offered cohort

The caller records an eligible offer with a stable run ID and offer time `a_i` before admission. The runtime admits or rejects it and records attempts against that ID. The verifier records the first valid acceptance and its event time `v_i`. Join by run ID and use comparable clocks for `a_i` and `v_i`. Follow each offer until its own deadline, including offers made near the end of the arrival window.

Let `W` be the arrival window length in minutes and `N` the number of eligible offers made in it. Let `L` be the relative run deadline in seconds, so the deadline for run `i` is `a_i + L`. An offer earns one credit when the required outcome is verified with `v_i ≤ a_i + L`. Retries and duplicate receipts carry the original ID and earn at most one credit for the run.

| Quantity | Calculation when every offer is resolved |
| --- | --- |
| Offered load | `N/W` eligible runs per minute. |
| Deadline miss fraction | `(N − K)/N` for `N > 0`, where `K` is the number of credited runs. |
| Verified goodput | `K/W` on-time verified runs per minute of arrivals. |
| Verified completion latency | `v_i − a_i` seconds per verified run, including late verifications when measured. Report p50 and p95 with the timed count and eligible count. |

**Derived comparison.** Offer the same `N` eligible runs together within `W`. Each needs `s` seconds at full serving capacity and then `c` seconds for independent verification. The serving resource divides capacity equally among admitted runs. Assume all admitted outputs pass verification and `Ns + c ≤ L`. Change only the admission limit to `m`, with `0 < m < N`, and terminally reject excess offers.

| Observation | Admit all | Admit up to `m` |
| --- | --- | --- |
| Runtime records at admission | `N` admitted | `m` admitted, `N − m` terminal rejects |
| Time to verified completion for each measured run | `Ns + c` seconds | `ms + c` seconds |
| Measured population for p95 | `N` verified out of `N` offered | `m` verified out of `N` offered |
| Miss fraction and verified goodput | `0` and `N/W` | `(N − m)/N` and `m/W` |

The first difference is the admission record. Restricting admission lowers contention for the measured runs and removes credit for the rejected offers. Choose the tighter limit only if it meets the miss target and serves the operating objective at that workload. To compare sustainable load, repeat under matched arrival patterns and request mix over sustained windows. Watch queue age and backlog as load changes.

### Keep timeouts in view

The offer ledger starts each run as unresolved. Joined evidence can establish a credit or a miss for each deadline. A terminal rejection, cancellation, or drop that prevents on-time verification establishes a miss. A run first verified after its deadline also misses. If a failure or timeout leaves time for a retry, the original offer can still earn credit. A produced output that is dropped before verification still belongs to its offered run.

After deadline follow-up, keep the partition `N = K + M + U`, where `K` is credited, `M` is known missed, and `U` is unresolved because evidence is incomplete. A missing acceptance establishes a miss when the acceptance record is known complete through the deadline, or when proof is itself an acceptance requirement and the deciding component records its absence. Otherwise report the miss fraction as `M/N` through `(M + U)/N` for `N > 0` and goodput as `K/W` through `(K + U)/W`. Use verifier event times for deadline checks. Collector arrival times measure observability delay.

### Locate the time and work

| Observation | Boundary and units | What to inspect |
| --- | --- | --- |
| Queue wait and age | Seconds from enqueue to service start for executed attempts, or enqueue to observation for waiting attempts. | Track waiting and running counts separately. Rising queue age indicates where deadlines are being consumed. |
| Time to first token (TTFT) | At the client, seconds from attempt dispatch to the first observed output token. Label the metric time to first content chunk when only chunks are observable. | Compare against service-side queue and prefill observations to isolate waiting from prompt computation. |
| Time per output token (TPOT) | First-to-last output time divided by `n − 1` token intervals, in seconds per token, for `n ≥ 2` with observed token times. | Compare decode timing and output length. |
| Attempt completion | Seconds from dispatch to observed attempt termination, with its outcome. | Compare attempts using the same start and terminal events. Link retries to the original run to compute whole-run latency. |
| Aggregate work and throughput | Count prompt and generated tokens at the serving pool, including observed work on retry and failed attempts. Divide each counter increase by the same `H`-second observation window to get tokens per second. | Check newly computed prompt tokens separately when exposed. Token counts measure work volume. Token rates describe activity across the pool during `H`. |
| Verified completion throughput | Count verified completion events in a stated observation interval and divide by its duration. Include and disclose completions from offers made before that interval. | Use the arrival cohort for deadline goodput. It credits timely outcomes to their offers even when verification lands in a later interval. |

Client timings include the waiting, processing, and transfer between their recorded endpoints. Attribute provider-side stages only where the service exposes matching evidence. Compute run-level percentile values from complete offer-to-verification durations and label their coverage. Separate phase percentiles may come from different runs.

## References

- Serving counters and the boundaries for queue, prefill, decode, and per-request latency. [vLLM v0.11.0 Metrics](https://docs.vllm.ai/en/v0.11.0/design/metrics.html) · [vLLM production metrics](https://docs.vllm.ai/en/latest/usage/metrics/)
- DistServe evaluates colocated versus separate prefill and decode across model sizes and prompt/output workloads with generated Poisson arrivals. Its serving metric is the maximum request rate per GPU at a target fraction meeting TTFT and TPOT constraints. The application-level calculation above defines credit using verified run outcomes. [DistServe, arXiv v3, §§1–2 and 6.1–6.2](https://arxiv.org/html/2401.09670v3) · [OSDI '24 proceedings](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)
