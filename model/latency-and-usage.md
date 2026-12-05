# Latency and usage

[Back to the chapter](../README.md#the-model)

## Measure the rate of verified work

Choose the deadline and verified outcome before changing capacity. Token counters quantify serving work. The run acceptance rule determines how much of that work becomes a timely, verified result.

Track an offer timestamp `a_i` and the timestamp `v_i` when the verifier establishes the required outcome, if observed. A verified run takes `v_i − a_i` seconds. Correlate its model attempts with the same run ID. Client time to first token is the interval from dispatch to the first observed output token, including any upstream delay. With observable token timestamps, mean time per output token after the first is the first-to-last time divided by `n − 1` token intervals for `n ≥ 2`. Attribute queue, prefill, decode, or transport separately only with evidence from the corresponding boundary. Read run-level percentiles from whole-run durations rather than adding individual phase percentiles.

### Compare the same offered cohort

Let `W` be an arrival interval in minutes, `N` the number of eligible offers during it, and `L` the relative run deadline in seconds. Determine eligibility before admission, so a reject can count according to the same contract as an admitted run. Follow the cohort through its deadlines. When all outcomes are known, let `K` count runs whose required result was verified by `a_i + L`.

| Quantity | Calculation |
| --- | --- |
| Offered load | `N/W` eligible runs per minute. |
| Deadline miss fraction | `(N − K)/N` when `N > 0`. |
| Verified goodput | `K/W` on-time verified runs per minute of arrivals. |

This goodput assigns results to their arrival cohort. To measure output flow instead, count verified completion events in the observation window and disclose carry-in work. At fixed `N` and `W`, a configuration with higher token throughput and more known misses produces fewer credited runs per minute. If its miss fraction exceeds the target, reject it at that offered load. Test lower or higher sustained loads with the same workload and examine queue growth before concluding which configuration has higher sustainable capacity.

### Keep timeouts in view

If a confirmed terminal timeout rules out on-time verification, retain it as a deadline miss. If observation loss leaves the outcome unresolved, report that separately. With `M` known misses and `U` unresolved eligible runs after follow-up, report a miss fraction from `M/N` through `(M + U)/N` unless the acceptance rule itself counts missing proof as a miss. Label completion percentiles with their observed set and coverage. A p95 over measured verified completions says nothing about the missing completion timestamps of excluded runs.

| Metric | What it tells you | Decision it informs |
| --- | --- | --- |
| **Queue wait and in-flight requests** | How much demand sits ahead of execution. | Whether to cap concurrency, smooth bursts, or add capacity. |
| **Time to first token (TTFT)** | How long the caller waits for the first streamed token. Server timings can separate queue wait from prompt processing, also called prefill. | Whether to examine waiting time, prompt length, prefix reuse, or serving capacity. |
| **Time per output token (TPOT)** | How fast one request generates tokens after it starts responding. | Whether generation length, batching, or model and hardware choices are driving latency. |
| **Input and output throughput** | How many prompt and generated tokens the service handles per second across requests. | How much aggregate work the serving pool can handle for this workload. |
| **End-to-end latency and successful throughput** | How long a call and a complete run take, and how many verified runs finish within the target. | Whether the configuration actually serves the application well at the offered load. |

Correlate run IDs with individual model requests. Compare p50 and p95 latency at normal and peak traffic, with realistic prompt sizes and output lengths. Measure both per-request generation speed and throughput across requests. A server can produce a high aggregate token rate while individual requests wait too long. [vLLM production metrics](https://docs.vllm.ai/en/latest/usage/metrics/) · [DistServe on serving within latency targets](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)

## References

- Serving metrics at distinct queue, inference, and token boundaries. [vLLM v0.11.0 Metrics](https://docs.vllm.ai/en/v0.11.0/design/metrics.html)
- Evaluating serving throughput under request-level latency and attainment targets. [DistServe, arXiv v3, §§1–2 and 6.1](https://arxiv.org/html/2401.09670v3)
