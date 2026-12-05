# Provider capacity

[Back to the chapter](../README.md#the-model)

## Compute the bound over the real quota scopes

Dispatch an attempt only when every quota it consumes can cover the new work on that quota's own scope and window. The application dispatcher chooses when to send a ready attempt. The provider enforces admission and any later usage charges. An attempt can debit several constraints at once, including a quota shared across routes and another for a narrower scope.

### Check and reserve before dispatch

For each applicable constraint `j`, let `H_j(t)` be the dispatcher’s estimate of free capacity at decision time `t`, after accounting for other consumers and outstanding reservations. Let `d_j` be a conservative bound on the capacity the attempt needs at that check, in the same units as `H_j(t)`. Dispatch requires `d_j ≤ H_j(t)` for every `j`. A window counts debits according to their charge times. A token bucket uses the balance after refill up to its burst capacity. A concurrency constraint uses free slots at that instant. During streaming, cover later charges in the windows that will carry them or rely on provider-side checks where usage cannot be bounded locally.

Initialize the local ledger from current scope and quota evidence, accounting for work already in flight. Serialize each check and reservation across the applicable local budgets. An admitted reservation leaves each balance nonnegative, and a rejected reservation leaves all balances unchanged. Refill, expiry, and slot release create headroom under their own rules. Replace a reservation with observed usage at the documented stage and account for the reservation only once. A timeout can leave a charge or slot outstanding. Reconcile it before treating that capacity as available. The ledger establishes this property for the work the dispatcher controls. Applying it to provider admission requires complete scope coverage, a valid debit bound, and current headroom or a conservative allowance for unobserved use.

| Same next attempt and scope | State at the shared token check | Dispatch decision |
| --- | --- | --- |
| Current budget | Free balance is `h`, and the next attempt requires `d ≤ h`. Every other check passes. | Reserve the debit and send. |
| One peer debit arrives first | The peer uses `0 < δ ≤ h` from the same pool with no intervening refill. The free balance is now `h − δ < d`. | Defer until that pool can cover the debit, or end the attempt if the queue deadline expires. |

The first difference is the shared token balance before the reservation. A dispatcher using the earlier value `h` for the second row can send an attempt that the provider throttles.

### Convert quota and occupancy to runs per unit time

Choose a stable run mix and dispatch policy. For each rate constraint `j`, let `D_j` be mean provider-counted debit per admitted run for that scope, including retries that consume it and runs with zero debit there. Let `Q_j` be the allowance per window of duration `W_j`, net of other traffic, or the equivalent refill over `W_j`. Use one time unit throughout. Over a long horizon `T`, admitted runs at rate `λ` consume about `λ T D_j` units and can use about `T Q_j/W_j` units, ignoring bounded starting balances and boundary work. Thus `λ ≤ Q_j/(W_j D_j)` when `D_j > 0`. Use the provider's metered units and replenishment rules for this calculation. An outstanding reservation can still block a dispatch under this average bound.

| Constraint | Capacity available to this workload | Work per admitted run | Rate bound |
| --- | --- | --- | --- |
| Requests | `R` counted requests/minute | `a` counted requests/run | `R/a` runs/minute |
| Input tokens | `I` quota units/minute | `i` input quota units/run | `I/i` runs/minute |
| Output tokens | `O` quota units/minute | `o` output quota units/run | `O/o` runs/minute |
| Concurrent requests | `C` slots available throughout | `s` slot-minutes/run | `C/s` runs/minute |

For a concurrency cap, sum the time each attempt holds a provider slot, including overlapping attempts and retries that occupy slots. Average these sums over the same admitted-run population to get `s` in slot-minutes per run. Over `T` minutes, the cap supplies at most `CT` slot-minutes. Mean occupancy is `λs` slots for stable work with finite mean slot duration and negligible boundary work. Client queue time contributes only if it holds a slot under the contract. An average occupancy below `C` leaves open whether a fan-out can obtain all its slots at once.

The minimum over enforced constraints with positive demand bounds sustained admission. A combined token meter uses one ratio with its counted input and output contributions summed under the provider's accounting rule. A strictly smaller ratio identifies the binding constraint in the calculation. Equal minima bind together. Short windows, bursts, quota ramp rules, and execution deadlines can lower the rate observed in a load test.

### Shared tokens and separate requests

Each run makes one attempt to route `A` and one to route `B`, using `t_A > 0` and `t_B > 0` token quota units. One shared allowance `Q` per window `W` yields the token bound `Q/[W(t_A + t_B)]`. If the same per-pool allowance applies to two independent pools, the bound is `min(Q/(Wt_A), Q/(Wt_B))`. Keep attempt counts, token demand, slot durations, and all other constraints fixed. Let `L` be the smallest unchanged bound. If `Q/[W(t_A + t_B)] < L < min(Q/(Wt_A), Q/(Wt_B))`, the minimum switches from the shared token quota to the constraint supplying `L`. Check measured headroom in the real scopes before changing placement.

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
| **Managed provisioned capacity** | Check whether available reserved capacity for the model covers sustained traffic and whether the commitment is justified by actual utilization. |
| **Self-hosted inference** | Check which model meets the task quality bar, whether it fits in available GPU memory, and how many replicas sustain the traffic target. Include GPU time during idle periods, serving infrastructure, and operations in the cost. One replica can span GPUs to fit a model. Multiple replicas can serve independent requests. |

Compare the options on the same tasks and traffic pattern. Check tool-call validity, verified outcome quality, p95 run latency, and verified runs per minute. Then compare inference cost per verified run, including retries and provisioned idle capacity, and apply any data or deployment requirements. If the hosting change also changes the model, run the same task evaluations so the quality difference is visible.

## Managed endpoint quotas

The dispatcher needs the configured limits and the scope that applies to each attempt. Read them from the provider’s configuration interface and compare runtime observations such as reported limit, remaining capacity, replenishment time, and throttle reason. Record the observation time, quota scope, and attempt ID. A response header can be rounded, report only one limiting scope, or age while other consumers dispatch. A throttle status alone leaves the quota dimension and charge rule unresolved. The provider’s admission response establishes the outcome of that attempt.

### Attribute demand before changing placement

Keep the initial provider reservation, subsequent quota adjustments, and billed usage as distinct observations. An endpoint may reserve potential output on admission, adjust the debit as generation proceeds, and return unused capacity. Another endpoint may charge the output quota when tokens are generated. A cache read can appear in billed usage while consuming no input quota on that route. Use the documented accounting and phase boundaries to interpret the records.

If a provider reserves `p + m` token units at admission, let `p` be counted input, `m` requested output allowance in the same units, and `h` the scoped balance. For two allowances satisfying `p + m₁ ≤ h < p + m₂`, only the first fits. Hold the input, scope, other checks, and intended completion fixed. Even if a completion would finish under either allowance, the first differing fact is the requested amount at admission. Billed output from previous completions cannot establish whether the larger reservation will fit.

**Proposed test.** Compare equivalent attempts with different output allowances while holding the initial balance, cache state, and generated output fixed where execution reaches completion. In separate comparisons, vary cache hit status or failure stage. Record the attempted dispatch, admitted scope, reported balances and replenishment, throttle or retry details, final metered usage, and billed usage. Account for background activity and record unresolved charges when observations cannot distinguish the rules.

Pace the charged pools, bound queue age and retry budgets, and honor a supplied retry delay before making another eligible attempt. Count throttles per dispatch attempt in the same scope over the observation window. Compare verified runs completed before their deadline per unit time under the same workload, along with spend per verified run including retries and the cost of idle provisioned capacity.

## Self-hosted capacity

Measure sustainable throughput under the latency target using the real traffic mix. Watch waiting and running requests, GPU memory used by model weights and the KV cache, and saturation as context length or concurrency rises. The KV cache stores attention state used during generation. Budget space for it alongside the model weights when sizing a replica. Use the load test to decide how much concurrent work each replica can serve and whether you need more GPU memory per replica or more replicas behind the endpoint. [vLLM production metrics](https://docs.vllm.ai/en/latest/usage/metrics/) · [vLLM on memory and concurrency](https://docs.vllm.ai/en/stable/serving/parallelism_scaling/)

## References

- Token-bucket pacing, model and workspace scopes, ramp limits, cache accounting, and the scope and precision of response headers. [Claude API rate limits](https://platform.claude.com/docs/en/api/rate-limits), retrieved 5 December 2026.
- Shared runtime quotas, initial reservations, adjustments, and billing for actual usage. [Amazon Bedrock runtime quotas](https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-runtime.html) · [How tokens are counted](https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-token-burndown.html), retrieved 5 December 2026.
- Throttling status and optional retry delay. The specification leaves counting and scope to the server. [RFC 6585 §4](https://www.rfc-editor.org/rfc/rfc6585.html#section-4).
- Steady-state relation between occupancy, arrival rate, and time in the same system. [Little, 1961, Theorem 1](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/05/ContentServer.pdf).
- Reserved model throughput and its hourly charge. [Amazon Bedrock Provisioned Throughput](https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html), retrieved 5 December 2026.
- Deadline-constrained goodput, request size and arrival distributions, and separate measurement of queueing, execution, and transfer delay. [DistServe, arXiv v3, §§1, 2.3, 4.1, 6.1, and 6.3, Figure 10](https://arxiv.org/html/2401.09670v3).
- Physical cache allocation, sharing, and preemption. [PagedAttention, arXiv v1, §§4.3–4.5](https://arxiv.org/pdf/2309.06180v1).
- Replica sizing and deployment. [vLLM on scaling a replica](https://docs.vllm.ai/en/stable/serving/parallelism_scaling/) · [vLLM on replica deployments](https://docs.vllm.ai/en/stable/serving/data_parallel_deployment/).
