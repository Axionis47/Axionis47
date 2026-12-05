# Single agent

[Back to the architecture comparison](../../README.md#agent-architectures)

[Agent loop trace](../04-production-and-ops/one-loop.md)

One loop owns the run. The model proposes a result or action, and the application decides how to handle it. This is the baseline for measuring what extra workers buy in verified outcomes, latency, and provider demand. [Building effective agents](https://www.anthropic.com/research/building-effective-agents) · [Architecture and coordination](../05-optimization/multi-agent-coordination.md)

## Time and space complexity

For elapsed time, trace the dependent model calls, tool calls, joins, and waits inside those rounds. Stored history and tokens transmitted are different quantities. If each turn adds a fixed amount of history and every request resends it, retained history grows as `O(k)` while cumulative input tokens grow as `O(k²)`. [Counting assumptions](../05-optimization/multi-agent-coordination.md) · [Latency and critical paths](../05-optimization/latency-and-critical-paths.md)

## Provider capacity

Use the single-loop request and token counts as the baseline. The provider-capacity calculation makes the shared quota and workload assumptions explicit. [Provider capacity](../01-model/provider-capacity.md)
