# Serving and scaling

[Back to the chapter](../README.md#production-and-ops)

## Locate the wait before adding capacity

Compare placements using the same work, authority, verification rule, and absolute deadline. The ingress controller owns admission. The scheduler owns service start after admission. The accepting component verifies the outcome against its evidence.

```text
request  ingress → admit → wait → execute → dependency → verify → reply
worker   ingress → admit → persist job → ack
                                  ↳ wait → execute → dependency → verify → result
```

A queued acknowledgment confirms admission for processing. The terminal result still needs verification. Measure both paths from original ingress, including worker wait and handoff overhead. A disconnect can cancel delivery while work remains in flight. Record what cancellation authorizes and what the effect owner actually confirms.

| Boundary | What to observe |
| --- | --- |
| Ingress | Offered and admitted runs, rejection reason, deadline and scope. |
| Scheduler | Queue entry and age, worker start, active service and dependency blocking. |
| Dependency | Offered attempts, admission or throttles, wait, service and receipt. |
| Verification | Accepted outcome by deadline, failure, or evidence still unresolved. |

### Keep the shared dependency fixed

Let `d_B` be counted calls to dependency `B` per run, including retries under the fixed intended workload, and `μ_B` be its sustainable calls per second. A sustained rate of `λ` runs per second completing the prescribed work requires `λ d_B ≤ μ_B`. When extra workers issue calls faster than `B` can serve, work can wait at `B`, block its caller, or be shed. More worker slots can reduce worker queue age while adding no verified completions. Apply backpressure at an owned boundary and deny work that cannot meet the remaining deadline. Report the rejected and expired cases in the offered cohort.

### Separate backlog from service

Busy workers can be executing or waiting on a dependency. Join ingress, enqueue, start, dependency, and verification events for the same attempts. Growing wait before worker start with downstream headroom supports an upstream constraint. Rising downstream wait or throttles and workers blocked on those attempts support pressure at the dependency. Compare the same eligible workload, deadlines, and traffic mix. Report verified on-time completions per observation time and their share of offered eligible runs followed through the deadline.

Keep work in the request when it can reliably finish within the response deadline. Queue work that needs an approval, unpredictable tool waits, or recovery beyond the request lifetime. Assign run and task identities before dispatch. Define whether a user disconnect cancels work or only delivery. Measure time to first usable result and verified completion separately.

## Scaling under load

Increase concurrent runs with task mix, tools, and acceptance fixed. Attribute queue age, service time, retries, cancellations, and resource saturation to each dependency. Report offered load and verified completions before deadline per unit time. Measure placement effects by comparing cold start, warm capacity, and saturation at each worker or tool boundary. [Provider capacity](../model/provider-capacity.md)

Compare latency percentiles under matched arrival rate, task mix, and deadlines. Include retried attempts in load and keep incomplete or timed-out runs visible. [Observability](observability.md#metrics-and-alerts) records the telemetry needed for those comparisons.

## References

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3), June 2022, §15.3.3. Specifies acceptance for processing before completion.
- [A Proof for the Queuing Formula](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/05/ContentServer.pdf), Operations Research, 1961, definitions and Theorem 1. Relates population, arrival rate and time under stated queueing assumptions.
- [OpenTelemetry Tracing API](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links), specification v1.49.0, Specifying links and Add Events. Defines primitives for joining boundaries and recording timestamped observations.
