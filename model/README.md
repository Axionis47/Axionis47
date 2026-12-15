# The model

[Profile](../README.md) · [All notes](../notes.md) · [The model](../README.md#the-model)

One request can trigger several model calls. Start with the information that crosses a single call, then count how often each call happens, including retries. A shared endpoint sees the total across all workers. Estimate that demand before deciding how much traffic the service can handle.

If a provider limits input tokens per minute, shorter requests may free capacity even when call counts stay fixed. If a queue grows on an internal server, check which resource is saturated. In either case, count how many tasks finish correctly before the deadline.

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
