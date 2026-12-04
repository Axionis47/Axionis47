# Model inference

[Back to the model section](../../README.md#the-model)

An agent loop assembles context, calls a model, and acts on the response. An inference service handles the model calls. A planner, worker, and verifier can all use the same endpoint. That endpoint can serve requests with one model replica or distribute them over several. Count calls at the endpoint and group them by the quota or serving pool they actually share. [vLLM on serving replicas](https://docs.vllm.ai/en/stable/serving/data_parallel_deployment/)

## Request contract

Record the model or deployment, context and tool schema versions, input tokens, output cap, and deadline. Include instructions, tool definitions, history, and tool results in the input count on every call that sends them. Track total input, provider-counted input, and billed input separately when cache accounting differs. Measure both per-call size and total demand per run, including worker calls, synthesis, and retries. Per-call size determines whether the request fits the context window. Per-run demand determines how much shared capacity one run needs. [Claude Messages API](https://platform.claude.com/docs/en/api/messages/create) · [Cache-aware rate limits](https://platform.claude.com/docs/en/api/rate-limits)

## Response contract

Record actual output tokens and the stop reason. Distinguish a final answer, a tool proposal, and a response cut short by an output limit. Validate expected fields and tool arguments before use. Count attempts separately so latency or token usage from a retry remains visible. Raising the output cap can help when valid responses are truncated. A repeated argument error gives you a reason to inspect the tool schema or the model's behavior. [Claude response fields](https://platform.claude.com/docs/en/api/messages/create)

## Latency and usage

| Metric | What it tells you | Decision it informs |
| --- | --- | --- |
| **Queue wait and in-flight requests** | How much demand sits ahead of execution. | Whether to cap concurrency, smooth bursts, or add capacity. |
| **Time to first token (TTFT)** | How long the caller waits for the first streamed token. Server timings can separate queue wait from prompt processing, also called prefill. | Whether to examine waiting time, prompt length, prefix reuse, or serving capacity. |
| **Time per output token (TPOT)** | How fast one request generates tokens after it starts responding. | Whether generation length, batching, or model and hardware choices are driving latency. |
| **Input and output throughput** | How many prompt and generated tokens the service handles per second across requests. | How much aggregate work the serving pool can handle for this workload. |
| **End-to-end latency and successful throughput** | How long a call and a complete run take, and how many verified runs finish within the target. | Whether the configuration actually serves the application well at the offered load. |

Correlate run IDs with individual model requests. Compare p50 and p95 latency at normal and peak traffic, with realistic prompt sizes and output lengths. Measure both per-request generation speed and throughput across requests. A server can produce a high aggregate token rate while individual requests wait too long. [vLLM production metrics](https://docs.vllm.ai/en/latest/usage/metrics/) · [DistServe on serving within latency targets](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)

## Provider capacity

Measure request attempts per minute, input tokens per minute, and output tokens per minute. For an API with separate quotas, use the provider's accounting for each, including how cached tokens and failed attempts count. A first estimate for a workload using one shared quota is the smallest of these ratios.

```text
requests/minute quota     ÷ counted requests/run
input tokens/minute quota ÷ counted input tokens/run
output tokens/minute quota ÷ counted output tokens/run
```

For example, with illustrative limits of 120 requests, 120,000 input tokens, and 10,000 output tokens per minute, a single-agent run using 3 calls, 6,000 input tokens, and 300 output tokens is capped at **20 runs/minute by input tokens**. A run with four workers and a merge using 13 calls, 28,000 input tokens, and 2,400 output tokens is capped at **about 4.17 runs/minute by output tokens**. The endpoint and quotas are the same. The workload per run changed. [Worked architecture comparison](../architectures/single-agent.md#provider-capacity) · [Claude rate limits](https://platform.claude.com/docs/en/api/rate-limits)

Load-test the quota estimate. Agent fan-out can produce spikes when several workers become ready at once. Track throttling, timeouts, retries, and queue growth. Set per-call and run deadlines, bound retries, and honor the provider's retry delay when supplied. [Claude throttling and ramp limits](https://platform.claude.com/docs/en/api/rate-limits)

## Self-hosted capacity

Measure sustainable throughput under the latency target using the real traffic mix. Watch waiting and running requests, GPU memory used by model weights and the KV cache, and saturation as context length or concurrency rises. The KV cache stores attention state used during generation. Budget space for it alongside the model weights when sizing a replica. Use the load test to decide how much concurrent work each replica can serve and whether you need more GPU memory per replica or more replicas behind the endpoint. [vLLM production metrics](https://docs.vllm.ai/en/latest/usage/metrics/) · [vLLM on memory and concurrency](https://docs.vllm.ai/en/stable/serving/parallelism_scaling/)

## Hosting decision

| Option | What to compare |
| --- | --- |
| **Managed on-demand API** | Check available models, shared quotas, cost at actual input and output usage, and performance under peaks. |
| **Managed provisioned capacity** | Check whether available reserved capacity for the model covers sustained traffic and whether the commitment is justified by actual utilization. [Bedrock Provisioned Throughput](https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html) |
| **Self-hosted inference** | Check which model meets the task quality bar, whether it fits in available GPU memory, and how many replicas sustain the traffic target. Include GPU time during idle periods, serving infrastructure, and operations in the cost. One replica can span GPUs to fit a model. Multiple replicas can serve independent requests. [vLLM on scaling a replica](https://docs.vllm.ai/en/stable/serving/parallelism_scaling/) · [vLLM on replica deployments](https://docs.vllm.ai/en/stable/serving/data_parallel_deployment/) |

Compare the options on the same tasks and traffic pattern. Check tool-call validity, verified outcome quality, p95 run latency, and verified runs per minute. Then compare inference cost per verified run, including retries and provisioned idle capacity, and apply any data or deployment requirements. If the hosting change also changes the model, run the same task evaluations so the quality difference is visible.
