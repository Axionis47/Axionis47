# Latency and critical paths

[Back to Optimization](../README.md#optimization)

Find the delay that governs verified delivery. A run can perform the same work in a different elapsed time when an independent step can overlap.

## Separate work, span, and elapsed time

- **Task DAG.** The graph of unit executions and their prerequisite edges for one accepted outcome.
- **Service duration.** Time spent doing a node’s work, in seconds under a fixed service model.
- **Work.** The sum of node service durations, in worker-seconds under the stated model.
- **Span.** The maximum summed service duration along any dependency path, in seconds.
- **Queue wait.** Time between readiness and actual service start under admission and capacity constraints.

Let A and B be independent nodes with service durations a and b in seconds. Join J takes j seconds and requires both completion receipts. Ignoring scheduling overhead and using equally capable workers, the work is a + b + j worker-seconds. The span is max(a,b) + j seconds. One worker needs a + b + j seconds in the uninterrupted serial schedule. Two available workers can attain the span in this model.

A node becomes ready when its prerequisites are satisfied. The scheduler starts a ready node only when capacity is available. The worker records service completion and its result. The join accepts once both prerequisite receipts and the validation rule hold. If only one shared service slot is available, one independent branch waits despite being ready. The task DAG span stays fixed while that wait changes elapsed time.

![Independent A and B have the same work in both schedules. With two workers their join can start after max(a,b).](../assets/entry-replays/latency-and-critical-paths/01.gif)

<details>
<summary>Still frame</summary>

![Independent A and B have the same work in both schedules. With two workers their join can start after max(a,b).](../assets/entry-replays/latency-and-critical-paths/01-still.png)

</details>

## Locate the controlling wait

### Controlled measurements

Record readiness, admission, service start, completion, and join acceptance for each branch. A readiness delay traces back to prerequisites. A ready-to-start delay belongs to admission or capacity. Record the applicable resource and clocks. Use elapsed time to verified delivery over a named population, and report separately which offered runs miss the deadline.

In the overlapping schedule with a > b, B has slack a − b seconds. Shortening B within that slack does not improve this join's completion time. If both branches share a resource that changes their service durations, report the changed service demand before attributing any difference to overlap.

**Next question.** Which resource limits the overlap when both branches visit several shared pools?

![When B is ready but cannot start, the ready-to-start interval is capacity wait rather than an extra dependency.](../assets/entry-replays/latency-and-critical-paths/02.gif)

<details>
<summary>Still frame</summary>

![When B is ready but cannot start, the ready-to-start interval is capacity wait rather than an extra dependency.](../assets/entry-replays/latency-and-critical-paths/02-still.png)

</details>

## References

- Work and span on a computation DAG, and processor-dependent lower bounds under the stated model. [Blumofe and Leiserson, JACM 1999, §2](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf)
- Trace links and timestamped events provide representations for recorded causal relationships and timing. [OpenTelemetry Tracing API v1.49.0](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links)
