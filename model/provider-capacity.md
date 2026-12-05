# Provider capacity

[Back to the chapter](../README.md#the-model)

## Compute the bound over the real quota scopes

Let `Q_j` be the available allowance in dimension and pool `j` over window `W_j`, after accounting for other consumers. Let `D_j > 0` be the provider-counted demand per run for that dimension, including attempts that consume it. Use complete runs from a stated traffic mix and count work over a common horizon. A sustained admission rate `λ` requires `λ D_j ≤ Q_j / W_j` for each enforced dimension. The smallest `Q_j / (W_j D_j)` bounds runs per unit time. Tied minima bind together.

This is a necessary average bound. Admission can still fail within a shorter interval or during a ramp, and accepted work can miss its deadline. Count requests, input and output units, and billed usage independently when the contract accounts for them differently. Treat unverified accounting as an estimate.

### Shared tokens and separate requests

Suppose every run visits endpoints `A` and `B`, with token demand `t_A` and `t_B` per visit and one visit to each. If the two names debit one token allowance `Q` per window `W`, their token bound is `Q / [W(t_A + t_B)]`. Their separate request quotas remain separate inequalities. Compare this with two independently configured token pools that each have the same per-pool allowance. The token bound is then `min(Q / [Wt_A], Q / [Wt_B])`. Hold the workload and request quotas fixed. Only the token pool assignment changes. Check all dimensions again because a request bucket can still bind.

### Attribute demand before changing placement

If cache or failure accounting is unclear, compare equal inputs with verified cache hits and misses while holding the outcome class fixed. In a separate comparison, hold cache state fixed and compare equivalent successful and failed attempts, separating failures before admission from those that reach a chargeable phase. Record attempted requests, metered usage, available quota balances, resets, and status or retry details. Adjust for replenishment and background load when attributing a debit. If the observations cannot distinguish the rules, keep attribution unresolved. These are proposed tests.

Pace the actual charged pools and bound queue age and retry budgets. Verify throttles per offered attempt and deadline-qualified verified runs per unit time under the same workload. A different placement earns its cost when it improves that measured capacity or latency without losing the required quality and data controls. Compare actual spend per verified run, including retries and idle reserved capacity. For a self-hosted route, measure the serving resource that limits work under the same latency target.

## Which serving resource binds?

Use a fixed mix of prompt and output lengths, a fixed per-replica model and scheduler, and an explicit deadline `D`. The operator offers generation requests, the replica scheduler admits work within its allocation and scheduling limits, and an independent acceptance check records which responses meet the required outcome by `D`. This measures a serving request. Multi-call run capacity requires a separate demand and acceptance calculation.

| Choice | What to inspect |
| --- | --- |
| Admission | Offered, waiting, running, rejected and timed-out requests. Record the admission or delay reason. |
| Prefill and decode | Prompt and generated tokens per second within their respective phases, active execution, and scheduler waits. |
| Memory | Allocated physical attention-cache blocks and headroom, reusable prefixes, context expansion, and preemptions. |
| Batch and replica count | Changes in work per replica, batch composition, routable headroom, and shared dependency capacity. |
| Deadline throughput | Verified on-time completions per unit time, with attainment over all offered requests. |

### Hold the request mix fixed

Vary offered arrival rate with the same replicas, warm state, and length mix. Let `N_o` be requests offered in a window of `W` seconds and `N_D` the subset verified within their deadline. Follow each offered request through its deadline. Compute `N_o/W` as offered requests per second, `N_D/W` as deadline-constrained goodput, and `N_D/N_o` as attainment. Separate rejected, late, failed, and unresolved outcomes so a policy that rejects more work cannot silently improve its measured coverage.

If the scheduler records allocation waits while compute has headroom, inspect per-replica attention-cache capacity. A replica with `K` free allocatable bytes cannot admit work needing `Δ > K` bytes at that step. Raising caller concurrency cannot supply those bytes. An additional warm replica can admit the request if it fits and routing can reach the new capacity. Separately test whether limiting active context reduces costly preemption. A limit can move wait upstream without raising goodput.

### Locate first-output delay

```text
server ingress → first prefill dispatch → prefill finish → first output emitted
       wait          prefill slices and gaps         transfer or later wait
```

A later first output can reflect extra queue wait or slower phase service. Aggregate utilization leaves those explanations open. Correlate stage timestamps, active execution slices, batch occupancy, and allocation reasons for the same requests. Keep first emit and client receipt separate. Compare matched length and traffic mixes before changing capacity.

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

- [PagedAttention, arXiv v1](https://arxiv.org/pdf/2309.06180v1), §§4.3–4.5. Describes physical cache allocation, sharing, and preemption in a serving implementation.
- [DistServe, arXiv v3](https://arxiv.org/html/2401.09670v3), §2.3 and §6.3, Figure 10. Defines serving objectives and illustrates how queue, execution, and transfer delay can be measured separately.

- Request, input and output meter dimensions, cache accounting, shared scopes, ramp limits and headers for one managed endpoint. [Claude API rate limits](https://platform.claude.com/docs/en/api/rate-limits), retrieved 5 December 2026.
- Throttling status and optional retry delay. [RFC 6585 §4](https://www.rfc-editor.org/rfc/rfc6585.html#section-4).
- An example of provisioned input and output throughput with an hourly capacity charge. [Amazon Bedrock Provisioned Throughput](https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html), retrieved 5 December 2026.
