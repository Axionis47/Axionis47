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

Choose a dispatch policy using the work offered to each quota or serving pool and the time at which it reaches that pool. The caller records offered runs at ingress. Its dispatcher chooses when to release eligible calls and where to send them. The receiving pool decides admission and records the usage it meters. Keep ingress, dispatch, admission, and completion as separate events.

For a pool `p` and elapsed window `H = [s, t)` in minutes, let `A_p(H)` be the set of distinct attempts offered to that scope in `H`, timestamped when the dispatcher submits them. An attempt `a` has a work vector `w_p(a) = (1, i_p(a), o_p(a))` in attempts, input tokens, and output tokens. Use an explicit estimate or reservation for tokens that are unknown at dispatch, and label the counting rule for each dimension. The offered total is `W_p(H) = Σ_{a∈A_p(H)} w_p(a)`. Divide each component by `t − s` to get its mean rate over the same horizon. An attempt can contribute to multiple independently enforced scopes. Keep a total for each scope.

The total starts at zero and increases once per eligible attempt in that scope. Join dispatch records by attempt ID and scope so duplicate events contribute once. Worker calls, synthesis calls, and retries contribute when submitted. A retry has a new attempt ID and links to the original run. An admission, rejection, or cancellation updates the attempt outcome and leaves the offered amount in the tally. Cancellation before submission contributes no attempt at this boundary. Keep accepted usage, quota debits, billed usage, and actual serving work in separate measurements, using the meter’s own timestamps and cache accounting. Actual output can be partial, zero, or unobserved after cancellation. Missing observations leave a gap in the measured total.

Let `λ` be offered runs per minute and `D_p(r)` be the sum of offered attempt vectors for run `r` across its lifetime. Average `D_p(r)` over the same ingress cohort used to compute `λ`, including runs that contribute zero and runs that never finish successfully. For a stable workload and dispatch policy, `λ E[D_p]` estimates the long-run offered rates in attempts per minute and input and output tokens per minute. A finite-window cohort average includes that cohort’s later attempts and excludes earlier runs’ carry-in. Use dispatch timestamps for window load. Re-estimate when workload mix, cache state, or retry policy changes.

### Compare equal totals under different schedules

In this derived trace, one prerequisite makes `k` independent calls ready for the same pool. Each has offered vector `w = (1, i, o)`. The pool starts each fixed window of length `Δ` minutes with allowance `q` attempts, where `1 ≤ q < k`. Keep token limits nonbinding and hold other traffic at zero. Disable retries to isolate the release schedule. The comparison horizon spans `k` such windows.

| Dispatch schedule | Offered work in the first window | Offered work in each following window | Total offered work | First quota decision |
| --- | --- | --- | --- | --- |
| One call per window | `w` | `w` | `k w` | Every call fits the allowance at arrival. |
| All calls in the first window | `k w` | Zero | `k w` | Attempt `q + 1` is the first to exceed the allowance. |

Both mean vectors are `k w / (k Δ) = w / Δ`. The first window has `k` times as much offered work under simultaneous release. The pool may throttle at the attempt that exceeds the allowance, even while the mean request rate fits. For a replenishing quota, compare timestamped arrivals with measured or documented headroom at each attempt. Track queued and active calls separately because the same burst can wait upstream, wait at the pool, or exceed its admission limit.

The first measurement that changes dispatch is the first metering event where the required charge exceeds available allowance in its scope. Compare that charge with headroom immediately before the event, using observed balances or accounting for prior debits, adjustments, replenishment, and resets. Count admission-time reservations at admission where the contract charges them there. If the quota counts output during generation, use the quota-counted output increments at their generation times. A dispatch-time output estimate forecasts later debits, whose timing also needs to be estimated. Join dispatch, admission, metering, and throttle records to locate the binding event. If pacing prevents the crossing and fits the run deadline, pace release and measure the added queue time from readiness to dispatch. If pacing exhausts the deadline, test a route with independently available capacity. For a capacity test, hold task mix, length distribution, cache conditions, and deadline fixed while varying arrivals. Measure queue growth, completed calls per minute, and verified on-time runs per minute separately. Token rates describe token work or allowance, and verified run throughput counts outcomes.

### Check what completion data can establish

The same successful runs can coexist with different rejected arrivals, retry counts, and spent work from abandoned runs. Join ingress, dispatch, admission, metering, and terminal records by run and attempt ID. A retry must add its own work while the prior attempt remains counted. For example, `a₁ → throttle → a₂ → partial output → cancellation` contributes two offered attempts for that pool if both submissions are in the window. Include the observed partial generation in actual output and zero successful runs for that trace. Records limited to successful-run completions omit this run and both of its attempts. Attempt-terminal records can retain the throttle and cancellation. Report missing joins and unresolved usage as coverage gaps. For a throttle fraction, use throttled attempts divided by all attempts offered to that scope in the same dispatch window, after following them to their outcomes.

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

- HTTP 429 identifies rate limiting and may include retry timing. The standard leaves the counting rule and scope to the server. [RFC 6585 §4](https://www.rfc-editor.org/rfc/rfc6585.html#section-4)
- Defines serving goodput under per-request latency targets and models requests with distinct arrival and token-length distributions. The evaluation uses sampled input/output lengths and synthetic Poisson arrival timestamps. [DistServe, arXiv v3, §§2, 4.1 and 6.1](https://arxiv.org/html/2401.09670v3)

- [PagedAttention, arXiv v1](https://arxiv.org/pdf/2309.06180v1), §§4.3–4.5. Describes physical cache allocation, sharing, and preemption in a serving implementation.
- [DistServe, arXiv v3](https://arxiv.org/html/2401.09670v3), §2.3 and §6.3, Figure 10. Defines serving objectives and illustrates how queue, execution, and transfer delay can be measured separately.

- Request, input and output meter dimensions, cache accounting, shared scopes, ramp limits and headers for one managed endpoint. [Claude API rate limits](https://platform.claude.com/docs/en/api/rate-limits), retrieved 5 December 2026.
- Throttling status and optional retry delay. [RFC 6585 §4](https://www.rfc-editor.org/rfc/rfc6585.html#section-4).
- An example of provisioned input and output throughput with an hourly capacity charge. [Amazon Bedrock Provisioned Throughput](https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html), retrieved 5 December 2026.
