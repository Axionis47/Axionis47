# The model

[Profile](../README.md) · [All notes](../notes.md) · [The model](../README.md#the-model)

One request can trigger several model calls. Start with the information that crosses a single call, then count how often each call happens, including retries. A shared endpoint sees the total across all workers. Estimate that demand before deciding how much traffic the service can handle.

If a provider limits input tokens per minute, shorter requests may free capacity even when call counts stay fixed. If a queue grows on an internal server, check which resource is saturated. In either case, count how many tasks finish correctly before the deadline.

## From one call to a minute of traffic

Suppose 20 users each start one run in a fixed minute. Each run needs one planning call and one verification call. The application sends the planner a versioned request, checks the response and passes the result to the verifier. With no retries, that is 40 calls. If the first response is incomplete, the application must decide whether another attempt is safe and count it separately.

Assume all 40 planned calls reach the same fixed-window quota in that minute. Each submission costs one unit against a limit of 50, with no other traffic or token limit. Ten extra attempts use all remaining capacity. An eleventh needs a later window or a rejection. An internal service facing the same demand might have idle capacity or a growing queue. Measure its queue and processing times before adding replicas.

Follow all 20 offers through their own deadlines. A run that starts at 59 seconds and finishes at 61 seconds can still meet a five-second deadline. Suppose 17 runs have verified results on time and three miss their deadlines. That gives 17 verified runs per minute of offered traffic and 85% deadline attainment. Counting calls alone would hide the three misses.

## Decisions

| Topic | Question |
| --- | --- |
| [Demand per run](demand-per-run.md) | How much model work does user traffic create? |
| [External endpoint](provider-capacity.md) | Which provider quota limits dispatch? |
| [Internal inference](self-hosted-capacity.md) | Which resource limits a self-hosted service? |
| [Latency and goodput](latency-and-usage.md) | How many verified tasks finish on time? |

## Further reading

**One call** · [Request contract](request-contract.md) · [Response contract](response-contract.md) · [Channels](channels.md)

**Serving choices** · [Model inference overview](model-inference.md) · [Inference bottlenecks](inference-bottlenecks.md) · [Hosting decision](hosting-decision.md)
