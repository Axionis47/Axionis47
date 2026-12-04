# Single agent

[Back to the architecture comparison](../../README.md#agent-architectures)

```text
Client → API → agent harness → model client → external inference API
                  ├── run state and artifacts
                  └── tool dispatcher → local function or external service

Model response → validate content and stop reason → return answer or dispatch tool
```

One loop owns the run. The model proposes a result or action, and the application decides how to handle it. This is the baseline for measuring what extra workers buy in verified outcomes, latency, and provider demand. [Building effective agents](https://www.anthropic.com/research/building-effective-agents) · [Architecture and coordination](../05-optimization/optimization.md#architecture-and-coordination)

## Time and space complexity

For elapsed time, trace the dependent model calls, tool calls, joins, and waits inside those rounds. Stored history and tokens transmitted are different quantities. If each turn adds a fixed amount of history and every request resends it, retained history grows as `O(k)` while cumulative input tokens grow as `O(k²)`. [Counting assumptions](../05-optimization/optimization.md#architecture-and-coordination) · [Latency and critical paths](../05-optimization/optimization.md#latency-and-critical-paths)

## Provider capacity

![Illustrative provider ceilings across the five architectures. Single agent 20 runs per minute, independent 4.17, decentralized 2.31, centralized 1.67, and hybrid 1.59.](../../assets/architecture/agent-complexity.png)

This comparison assumes one shared quota and a fixed schedule. An agent turn uses 2,000 input and 100 output tokens. A coordination or synthesis call uses 4,000 input and 1,200 output tokens. An extra peer turn uses 3,000 input and 300 output tokens. The multi-agent schedules use four workers with three calls each per round. The independent design adds one merge call. The decentralized design uses two rounds and a final synthesis. The centralized design uses two rounds and three coordinator calls. The hybrid adds one peer turn to the centralized design.

With the illustrative quota in the figure, the single-agent run uses 3 requests, 6,000 input tokens, and 300 output tokens. Dividing each per-minute limit by its per-run demand gives 40, 20, and 33.3 runs/min, respectively. The smallest value is **20 runs/min, limited by input tokens**. The centralized schedule is **output-token limited**. It uses 6,000 output tokens per run against a budget of 10,000 per minute. [Provider rate-limit accounting](https://platform.claude.com/docs/en/api/rate-limits)
