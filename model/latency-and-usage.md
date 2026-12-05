# Latency and usage

[Back to the chapter](../README.md#the-model)

| Metric | What it tells you | Decision it informs |
| --- | --- | --- |
| **Queue wait and in-flight requests** | How much demand sits ahead of execution. | Whether to cap concurrency, smooth bursts, or add capacity. |
| **Time to first token (TTFT)** | How long the caller waits for the first streamed token. Server timings can separate queue wait from prompt processing, also called prefill. | Whether to examine waiting time, prompt length, prefix reuse, or serving capacity. |
| **Time per output token (TPOT)** | How fast one request generates tokens after it starts responding. | Whether generation length, batching, or model and hardware choices are driving latency. |
| **Input and output throughput** | How many prompt and generated tokens the service handles per second across requests. | How much aggregate work the serving pool can handle for this workload. |
| **End-to-end latency and successful throughput** | How long a call and a complete run take, and how many verified runs finish within the target. | Whether the configuration actually serves the application well at the offered load. |

Correlate run IDs with individual model requests. Compare p50 and p95 latency at normal and peak traffic, with realistic prompt sizes and output lengths. Measure both per-request generation speed and throughput across requests. A server can produce a high aggregate token rate while individual requests wait too long. [vLLM production metrics](https://docs.vllm.ai/en/latest/usage/metrics/) · [DistServe on serving within latency targets](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)
