# Serving and scaling

[Back to the chapter](../README.md#production-and-ops)

## Decision map

What must finish before the caller gets a response, and which stage limits verified completions as load rises? Separate admission, waiting, service, and the evidence that the work finished.

- **Response boundary.** Return the verified result or Acknowledge and track. A synchronous response carries the finished result. A worker path can acknowledge admission earlier and expose status until verification completes.
- **Admission under load.** Queue within the deadline or Reject excess work. Admit work against a budget that includes waiting and service. Queue length alone cannot establish that a deadline is attainable.
- **Capacity decision.** Add worker capacity or Protect shared dependency capacity. Choose based on where ready work waits. More workers can offer more load to an already constrained dependency.

If worker utilization falls as latency rises, inspect downstream waiting and service before deciding where to add capacity.

![Decision map for serving and scaling, showing the immediate choices and their options.](../assets/decision-maps/serving-and-scaling.png)

Choose in-request execution when it can meet the response and outcome deadlines. When it would miss either deadline, use a durable handoff if the caller permits it and the worker path can meet both deadlines. To increase sustained throughput, identify which resource first runs out of capacity for the work each run sends to it.

## Locate the wait before adding capacity

The ingress controller receives a run, its authority, an absolute response deadline `R`, and an absolute outcome deadline `D`. It observes queue age, available capacity, and the remaining time. The scheduler decides when admitted work starts. Each dependency owns admission and service at its boundary. A verifier records the outcome against the original acceptance rule and deadline.

```text
request  ingress → admit → wait → execute → check result → reply → [confirm delivery]
worker   ingress → admit → persist job → acknowledge
                                ↳ wait → execute → check result → publish → [confirm delivery]
```

Both paths include dependency work during execution. The verifier checks the result before the request sends its reply or the worker publishes the result. Brackets mark the delivery confirmation required by some acceptance rules. The verifier can accept a passing result at the result check when that check supplies all required evidence. If the rule also requires a delivery receipt, the verifier accepts only after validating that receipt.

The worker can claim the run once the job is durable, independently of acknowledgment delivery. Persist the run identity, deadline, scope, and input reference before acknowledging the handoff. The persistence receipt establishes that the worker can recover the job. A disconnect can end delivery while work remains in flight. Record the cancellation request and the effect owner's confirmation of release or terminal effects.

At time `t`, the remaining response and outcome budgets are `R − t` and `D − t` seconds. Estimate completion from the remaining critical path, including queue delay, dependencies, verification, and any delivery required by acceptance. Include persistence in the worker path. A known lower bound above a budget rules out meeting that deadline. Estimates within budget support admission under a stated latency target and need calibration against outcomes.

Let `r` and `a` be the estimated absolute times of the request reply and handoff acknowledgment. Let `f_r` and `f_w` be the estimated absolute times when the verifier has all evidence required for acceptance on the request and worker paths. That evidence can include a delivery receipt that arrives after the response. Ingress chooses the request path when `r ≤ R` and `f_r ≤ D`, including cases where both placements meet their timing checks. If either request check fails, ingress chooses handoff when `a ≤ R`, `f_w ≤ D`, and the caller permits deferred delivery. For other cases, ingress rejects the run and records the reason. The scheduler checks the outcome budget again before dispatch and records expiry when the budget is exhausted.

Assume the caller permits deferred delivery and the estimates satisfy `a < r`, `f_r ≤ D`, and `f_w ≤ D`. Vary only `R`.

| Response deadline | Controller observation | Transition and evidence |
| --- | --- | --- |
| `r ≤ R` | The request reply and verified outcome fit. The acknowledgment would also fit. | Choose the request path. Record when the reply is sent and when the acceptance rule is satisfied. |
| `a ≤ R < r` | The request reply misses `R`. The acknowledgment fits `R` and the worker outcome fits `D`. | Choose durable handoff. Record the persistence receipt, then verify the outcome separately. |
| `R < a` | Both the request reply and the acknowledgment miss `R`. | Reject the run and record the response budget as the constraint. |

For a separate trace, fix `r ≤ R`, `a ≤ R`, and the same permission to defer. At `f_w < f_r ≤ D`, both placements fit and ingress chooses the request path. Move only the outcome deadline to `D′` with `f_w ≤ D′ < f_r`. Both responses still fit `R`. The first differing check is the request outcome deadline, so ingress chooses durable handoff.

### Keep the shared dependency fixed

Count the resources that work actually shares. If two routes both visit `B`, let `v_{1,B}` and `v_{2,B}` be their mean visits per run over the same run population. The demand at `B` is `v_B = v_{1,B} + v_{2,B}` visits per run. More workers can start work earlier while the same dependency limits throughput. A worker can hold a slot while blocked on `B`. Record that interval as worker occupancy and attribute the wait to `B` when the dependency evidence establishes where the attempt stalled.

### Separate backlog from service

For one boundary over a window of length `T` seconds, count attempts in the same queue. `Q₀` and `Q₁` are waiting attempts at the window endpoints. `A` counts entries, `S` counts starts that leave the queue, and `X` counts removals before service, such as expiry or cancellation. The scheduler records the transition with the attempt ID. A retry or requeue that enters again is a new visit. Use endpoint snapshots and events with the same cutoffs.

`Q₁ − Q₀ = A − S − X`.

This holds for an empty or populated starting queue. Each entry adds one waiting attempt. A start or confirmed removal subtracts one. Service completion changes the in-service count. If `I₀` and `I₁` count attempts in service and `F` counts departures from service, then `I₁ − I₀ = S − F`. Count a cancellation in `F` when the service slot is actually released. Adding the two balances gives the change in total attempts at the boundary, `(Q₁ + I₁) − (Q₀ + I₀) = A − X − F`.

If `A = S + X`, the window ends with its starting backlog. If one more attempt enters before any other transition, backlog first increases at that enqueue. If the buffer is already full, the admission owner defers or rejects that attempt and `A` does not increase there. A bounded or flat queue can coexist with overload. Check blocked sends, rejected offers, expiry, and cancellations alongside depth.

Over a finite window, `A/T − (S + X)/T` is exactly the backlog change per second. Equal endpoint counts establish flow balance for that window. Sustained rate balance requires backlog change divided by `T` to tend to zero as `T` grows. Under stationary conditions with finite means and an ergodic arrival process of positive rate, Little's law gives `L_q = λ_q W_q`. Here `L_q` is mean waiting occupancy in attempts, `λ_q` is the admitted queue-entry rate in attempts per second, and `W_q` is mean time waiting in seconds across those entries, including entries later removed. In a short trace, compute average queue occupancy from the time attempts actually spend waiting inside the window, including carry-in and carry-out. A mean over completed waits can omit both.

| Boundary | What to observe |
| --- | --- |
| Ingress | Original run ID and time, offered and admitted runs, deadline, rejection and cancellation dispositions. |
| Scheduler | Enqueue, service start, removal before service, slot release, and time blocked on a dependency. |
| Dependency | Attempt and run IDs, offered and admitted attempts, throttle reason, queue wait, active service, and receipt. |
| Verification | Time to first usable result, acceptance evidence and time, and outcome at the deadline. |

Queue wait runs from enqueue to service start or removal. Track active service separately from time blocked on a dependency. For parallel work, the elapsed time through the joined work follows the longest path with its observed waits. Occupancy adds time across every slot held, including overlapping holds. Correlate events for attribution and use complete counters when estimating load. [Observability](observability.md#metrics-and-alerts)

## Scaling under load

### Derive capacity in runs per second

For the prescribed workload mix and retry policy, let `x` be the sustained rate at which admitted runs can carry out their prescribed work, in runs per second. For each resource `i`, let `v_i` be the mean counted visits required per run, including repeats and retries that consume that resource, and counting zero for runs that skip it. Let `μ_i` be sustainable capacity in those same visits per second for the workload's visit mix, after accounting for other users of the resource. Measure offered attempts separately from admitted visits to account for unmet demand after throttling or early abandonment.

Over a horizon of `T` seconds, `xT` runs require about `xT v_i` visits, up to boundary work. The resource can serve about `μ_i T` visits. With fixed mean demand and negligible boundary work per second, the visit rate required at `i` is `x v_i`, so `x ≤ μ_i/v_i` for every used resource. The pipeline bound is `min_i(μ_i/v_i)`, with all terms in runs per second. For a slot pool with `c_i` slots and mean demand `s_i` in slot-seconds per run, the corresponding bound is `c_i/s_i`. Include all time the pool holds a slot. A zero-demand resource contributes no bound to that mix. Ties can make several constraints bind together.

This is a necessary capacity bound for sustaining the specified work. Burst timing, dependency ordering, retries, and deadlines can reduce the observed on-time rate. If overload changes the work a run gets to do, record the realized visit mix separately. Recompute the bound for a different prescribed mix or retry policy. [Provider capacity](../model/provider-capacity.md)

### Identify the first saturated dependency

Let `C_A = μ_A/v_A` and `C_B = μ_B/v_B` be the normalized bounds for the worker stage `A` and shared dependency `B`, with `C_B < C_A`. In this comparison, `A` releases its slots during waits at `B`, so its service budget is independent of those waits. All other bounds exceed `C_A`. Compare the same offered rate `λ` with `C_B < λ < C_A`, the same visits, deadlines, and initial queue states. Change only `B`'s service capacity.

| Capacity of `B` | First constraint as sustained load rises | Evidence to check at the tested rate |
| --- | --- | --- |
| Raised to `μ′_B` with `C_A < μ′_B/v_B` | `A` is now the lowest bound. The tested rate is below both bounds. | Both resources have average capacity for the offered work. Confirm the on-time outcome rate and check queue delay under bursts. |
| Original `μ_B` | `B` reaches its capacity first. At the tested rate, its required visits per second exceed `μ_B`. | Excess work can queue, expire, or be rejected at `B` or upstream. Locate the resource that withholds service or admission using dependency telemetry. |

The first difference is the service capacity available at `B`. Under the original limit, work can queue before `A` even when the constraint is at `B`. Adding workers can reduce the wait to start at `A` while leaving the lowest rate bound at `B`.

**Proposed test.** Replay the same offered arrival times and mix, with the same deadlines, retry policy, placement, acceptance evidence, and initial queue and warm-capacity conditions. Change only `μ_B`. Compare queue age, service time, slot occupancy, offered and admitted attempts, retries, throttles, and cancellations by boundary. For the `N` eligible runs first offered during a `T`-second arrival window, follow each through its deadline. If `V` are verified by their deadlines, report cohort on-time goodput `V/T` in runs per second and on-time acceptance `V/N`. Also report rejection, expiry, cancellation, and unverified cases within `N`. Name the population for latency percentiles. A percentile for verified runs describes that subset. Check whether the predicted constraint moves and whether the resulting wait reduction improves verified outcomes.

For a placement comparison, match the request and worker traces within each cold-start or warm-capacity condition. Compare time to acknowledgment where applicable, time to first usable result, and verified outcomes from original ingress.

## References

- June 2022, §15.3.3. Defines HTTP acceptance for processing before completion. [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3)
- Denning and Buzen, 1978, §§3–4 and Table I. Derive operational rate relationships using a defined observation window and explain when job flow is balanced. [The Operational Analysis of Queueing Network Models](https://www.columbia.edu/~ww2040/8100S12/DenningBuzen1978.pdf#page=12)
- Little, 1961, Theorems 1 and 2 and discussion. Gives conditions for the mean occupancy relationship and describes the choice of queue boundary. [A Proof for the Queuing Formula](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/05/ContentServer.pdf)
- Specification v1.49.0, Specifying links and Add Events. Defines cross-trace links and timestamped span events. [OpenTelemetry Tracing API](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links)
- [Blumofe, The Cilk language and work-stealing scheduler](https://www.usenix.org/legacy/publications/library/proceedings/ana97/full_papers/blumofe/blumofe_html/node2.html)
