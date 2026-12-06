# Serving and scaling

[Back to the chapter](../README.md#production-and-ops)

Decide what must finish before the caller gets a response. Then locate the resource that limits verified completions.

## Choose the response boundary

- **Response deadline.** Absolute time R at which a caller needs a synchronous result or a permitted acknowledgement.
- **Outcome deadline.** Absolute time D by which the same acceptance rule must verify the work.
- **Queue and worker.** A durable admission record, its pending wait, and a lease that begins service at an eligible ownership boundary.
- **Service center.** A named shared resource j with sustainable service capacity μj and mean workload demand per admitted run bj.
- **Goodput.** Verified outcomes meeting D divided by the offered cohort's arrival window, with unresolved and rejected cases reported separately.

Ingress binds authority, R and D, then chooses inline work, a permitted durable handoff, or rejection. The scheduler starts inline service when an eligible slot opens. The verifier checks the result under the same acceptance rule before a verified inline response.

In queued execution, the queue owner commits a job before acknowledging admission. A worker claims it when service is admitted. The verifier records and publishes the eventual outcome separately. An acknowledgment means the job is accepted for processing. It gives the caller a status reference when processing continues. For both paths the verifier classifies work at D as a verified result, established deadline miss, or unresolved outcome as applicable. Cancellation may remove pending work. An effect already sent retains its own outcome obligations.

![Both lanes bind the same response and outcome deadlines. Inline verifies before response. Worker service may acknowledge the durable queued job before the eventual verified result.](../assets/entry-replays/serving-and-scaling/01.gif)

<details>
<summary>Still frame</summary>

![Both lanes bind the same response and outcome deadlines. Inline verifies before response. Worker service may acknowledge the durable queued job before the eventual verified result.](../assets/entry-replays/serving-and-scaling/01-still.png)

</details>

## Scaling under load

Both paths can wait at the same downstream service B. Suppose a fixed mix uses bⱼ mean visits per admitted run at resource j, and sustainable service rate μⱼ is measured in visits per second for that mix. Under these assumptions the sustainable run rate has upper bound minⱼ(μⱼ/bⱼ) for resources with bⱼ > 0. This bound has units of runs per second. Variable service and deadlines can reduce verified goodput further.

Hold arrival cadence, task mix, deadlines, acceptance and the shared rate at B fixed. Increase worker capacity alone. Before B binds, more worker slots can raise arrivals that the pipeline completes. Once B binds, ready work can accumulate at B despite earlier worker starts. Admission can bound waiting or refuse work that cannot meet its deadlines. Compare queue age, active service, retries and cancellations at each resource to locate the bottleneck.

For N eligible offers arriving in T seconds, let V be the verified outcomes established by their individual deadlines. Report V/T in verified runs per arrival-window second and V/N as the on-time verified fraction. Include admits, rejects and unresolved cases in the cohort, and name the population for latency percentiles.

[Capacity demand](../model/demand-per-run.md) · [Harness measurement](harness-measurement.md)

![The offered mix and downstream service rate stay fixed. Additional worker capacity can increase upstream departures until B binds. At the bound extra ready work waits at B and the accepted rate is still constrained.](../assets/entry-replays/serving-and-scaling/02.gif)

<details>
<summary>Still frame</summary>

![The offered mix and downstream service rate stay fixed. Additional worker capacity can increase upstream departures until B binds. At the bound extra ready work waits at B and the accepted rate is still constrained.](../assets/entry-replays/serving-and-scaling/02-still.png)

</details>

## References

- [RFC 9110 §15.3.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3). Acceptance for processing can precede completion.
- [Denning and Buzen, The Operational Analysis of Queueing Network Models, 1978, §§3–4](https://www.columbia.edu/~ww2040/8100S12/DenningBuzen1978.pdf#page=12). Rate and visits relationships are interpreted at a defined resource boundary and horizon.
- [Google SRE, Handling Overload](https://sre.google/sre-book/handling-overload/). Practical queue bounds and load shedding help avoid unbounded wait during overload.
