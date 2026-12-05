# Provider capacity

[Back to the chapter](../README.md#the-model)

## Translate arrivals into work at each pool

Start at the offered-run boundary. Let `λ` count offered runs per minute and let `D_p = (A_p, I_p, O_p)` describe one run's offered work at pool `p` under a stated dispatch and retry policy. Its units are attempts per run, input tokens per run, and output tokens per run. Sum each dimension across the run's attempts, including worker, synthesis, and retry calls where applicable. For demand projections, name the output estimate or reservation used for work that never generates a completion. Track actual generated output separately.

For a workload whose mix and policy stay stable, the mean offered vector rate is `λ E[D_p]`. The units are attempts per minute and input and output tokens per minute, in separate columns. The computation first totals work within each run, then averages over the same offered-run population as `λ`, including runs with zero work at this pool. A cohort total divided by elapsed time is distinct from a timestamped pool-window total when some cohort attempts fall outside the window.

| Peer decision | What the estimate needs |
| --- | --- |
| Offered and admitted work | Count upstream arrivals, admitted runs, attempted dispatches, pool admissions, and completions at their own boundaries. |
| Calls and tokens | Use whole-run attempt and token sums under one accounting rule. Preserve provider-counted, cached, and billed quantities where these differ. |
| Retries and fan-out | Join each attempt to its run, destination pool, and parent or retry cause. Re-estimate demand if policy or load changes the attempt pattern. |
| Average and concurrency | Forecast mean rates and separately observe release times, queueing, and completion times. |
| Pool and quota scope | Use the actual shared budget for each limit. One attempt can count toward more than one budget. |

### Compare equal totals under different schedules

After the same prerequisite, dispatch the same `k` calls serially or release them together. Hold inputs, work, and service durations fixed. With capacity to admit them all and no competition, the serial schedule has one call outstanding at its peak. The simultaneous release can have `k` outstanding. Both perform the same total work. An admission cap can keep active service below the offered peak. Measure departures, starts, and waiting at their respective boundaries before estimating a latency-constrained capacity.

### Check what completion data can establish

The same completed runs can coexist with different counts of rejected arrivals, throttled attempts, or abandoned runs. Join arrival, admission, dispatch, and outcome records to estimate offered runs per minute, attempted calls per minute, and throttled attempts per eligible attempt over a common window. Report coverage. A completed-run mean describes the recorded completed population.

## Hosting decision

| Option | What to compare |
| --- | --- |
| **Managed on-demand API** | Check available models, shared quotas, cost at actual input and output usage, and performance under peaks. |
| **Managed provisioned capacity** | Check whether available reserved capacity for the model covers sustained traffic and whether the commitment is justified by actual utilization. [Bedrock Provisioned Throughput](https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html) |
| **Self-hosted inference** | Check which model meets the task quality bar, whether it fits in available GPU memory, and how many replicas sustain the traffic target. Include GPU time during idle periods, serving infrastructure, and operations in the cost. One replica can span GPUs to fit a model. Multiple replicas can serve independent requests. [vLLM on scaling a replica](https://docs.vllm.ai/en/stable/serving/parallelism_scaling/) · [vLLM on replica deployments](https://docs.vllm.ai/en/stable/serving/data_parallel_deployment/) |

Compare the options on the same tasks and traffic pattern. Check tool-call validity, verified outcome quality, p95 run latency, and verified runs per minute. Then compare inference cost per verified run, including retries and provisioned idle capacity, and apply any data or deployment requirements. If the hosting change also changes the model, run the same task evaluations so the quality difference is visible.

## Managed endpoint quotas

Measure request attempts per minute, input tokens per minute, and output tokens per minute. For an API with separate quotas, use the provider's accounting for each, including how cached tokens and failed attempts count. A first estimate for a workload using one shared quota is the smallest of these ratios.

```text
requests/minute quota     ÷ counted requests/run
input tokens/minute quota ÷ counted input tokens/run
output tokens/minute quota ÷ counted output tokens/run
```

For example, with illustrative limits of 120 requests, 120,000 input tokens, and 10,000 output tokens per minute, a single-agent run using 3 calls, 6,000 input tokens, and 300 output tokens is capped at **20 runs/minute by input tokens**. A run with four workers and a merge using 13 calls, 28,000 input tokens, and 2,400 output tokens is capped at **about 4.17 runs/minute by output tokens**. The endpoint and quotas are the same. The workload per run changed. · [Claude rate limits](https://platform.claude.com/docs/en/api/rate-limits)

Load-test the quota estimate. Agent fan-out can produce spikes when several workers become ready at once. Track throttling, timeouts, retries, and queue growth. Set per-call and run deadlines, bound retries, and honor the provider's retry delay when supplied. [Claude throttling and ramp limits](https://platform.claude.com/docs/en/api/rate-limits)

## Self-hosted capacity

Measure sustainable throughput under the latency target using the real traffic mix. Watch waiting and running requests, GPU memory used by model weights and the KV cache, and saturation as context length or concurrency rises. The KV cache stores attention state used during generation. Budget space for it alongside the model weights when sizing a replica. Use the load test to decide how much concurrent work each replica can serve and whether you need more GPU memory per replica or more replicas behind the endpoint. [vLLM production metrics](https://docs.vllm.ai/en/latest/usage/metrics/) · [vLLM on memory and concurrency](https://docs.vllm.ai/en/stable/serving/parallelism_scaling/)

## References

- Throttling status and limits of request-count semantics. [RFC 6585 §4](https://www.rfc-editor.org/rfc/rfc6585.html#section-4)
- An inference study distinguishing throughput from request rate under latency targets and modeling arrival and size distributions. [DistServe, arXiv v3, §§1, 4.1 and 6.1](https://arxiv.org/html/2401.09670v3)
