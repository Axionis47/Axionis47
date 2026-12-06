# Self-hosted capacity

[Back to the chapter](../README.md#the-model)

## Which serving resource binds?

Identify the resource that blocks the next step and the rate the service can sustain under its deadline.

- **Workload mix.** Offered arrivals with a declared model, input and output length distributions, cache behavior, and deadline target.
- **Prefill and decode.** Execution phases that process prompt tokens and produce output tokens, sharing compute or operating in separate pools.
- **KV block pool.** Physical capacity assigned to live attention state. Shared blocks stay pinned while required by active references.
- **Eligible dispatch.** A scheduler decision requiring a usable execution slot and enough compatible blocks for the requested step.
- **Phase timestamps.** Engine events that locate arrival, scheduling, token production, preemption and completion.

The engine records a request when it enters the replica queue. The scheduler tests the slot and block requirements of the pending step. When both pass, the engine can run the step and records tokens as they are generated. A later decode step can need more allocation. Completion, cancellation, or preemption releases the request's reference under the serving policy, while shared physical blocks can remain pinned.

Assume an available slot and a next step needing two additional compatible blocks. Hold the model, input mix, batching policy, and step fixed.

| Replica state | Scheduling decision |
| --- | --- |
| 1 compatible block is allocatable. | Wait or reclaim under policy even if compute is below its observed limit. |
| 2 compatible blocks are allocatable. | The block check permits the step. A different scheduling check can still bind. |
| One old sequence completes, but another still pins the same shared block. | A logical release leaves physical headroom unchanged. |

Changing batch size addresses compute or dispatch constraints. More allocatable memory, shorter retained sequences, or another capable replica can relieve this memory constraint if the placement can actually use that capacity.

![An identical decode step needs two blocks. One allocatable block keeps it queued. Two let it pass the block check. Dropping one reference to a still-pinned shared block does not increase physical headroom.](../assets/entry-replays/self-hosted-capacity/01.gif)

<details>
<summary>Still frame</summary>

![An identical decode step needs two blocks. One allocatable block keeps it queued. Two let it pass the block check. Dropping one reference to a still-pinned shared block does not increase physical headroom.](../assets/entry-replays/self-hosted-capacity/01-still.png)

</details>

## Locate first-output delay

Compare two controlled traces with the same client time to first output and the same transport and delivery intervals. In A, engine queue time is 80 ms and scheduling to first token is 20 ms. In B, the intervals are 20 ms and 80 ms. The total of the two engine intervals is 100 ms in both traces.

Measure queue entry, schedule start, and first token on the engine clock before choosing which stage to change. Mark requeue and preemption explicitly if present. Hold the offered mix and verified outcome target fixed when comparing configurations. Colocated prefill and decode compete for resources, so separate isolated throughput peaks cannot establish their joint capacity. If they are deployed separately, include the state transfer work and observe where waiting moves.

**Next question.** Which block-pressure or preemption policy raises [deadline goodput](latency-and-usage.md) on the same replayed workload?

![The first trace spends 80 ms in queue and 20 ms from scheduling to token, while the second spends 20 ms then 80 ms. Both total 100 ms of measured engine intervals.](../assets/entry-replays/self-hosted-capacity/02.gif)

<details>
<summary>Still frame</summary>

![The first trace spends 80 ms in queue and 20 ms from scheduling to token, while the second spends 20 ms then 80 ms. Both total 100 ms of measured engine intervals.](../assets/entry-replays/self-hosted-capacity/02-still.png)

</details>

## References

- [PagedAttention, arXiv v1](https://arxiv.org/pdf/2309.06180v1), §§4.2–4.5. Describes block allocation, sharing and scheduling.
- [DistServe, arXiv v3](https://arxiv.org/html/2401.09670v3), §§2.1–2.3, 3.3 and 6.3. Measures colocated phase interference and the tradeoff with KV transfer.
- [vLLM v0.11.0 metrics design](https://docs.vllm.ai/en/v0.11.0/design/metrics.html). Defines core-engine events and metric boundaries.
