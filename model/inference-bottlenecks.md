# Inference optimization by bottleneck

[Profile](../README.md) · [All notes](../notes.md) · [The model](README.md) · [Profile section](../README.md#the-model)

For a text generation call, **prefill** processes the input and builds attention state. **Decode** generates the output tokens. Time can also accumulate before dispatch, in transport, or in the inference queue. Start with the time or capacity limit that affects verified completion. Use request timing and resource measurements to identify which part to change.

| What you observe | How to check the bottleneck | What to test first |
| --- | --- | --- |
| Queues grow or the provider throttles | Compare arrival rate with completions, inspect queue age, and identify which quota or serving pool is saturated. | Smooth bursts, limit fan-out and retries, or add capacity at that pool. |
| First token is late and prefill accounts for the delay | Compare uncached prompt tokens and prefill time at similar queue wait and output demand. | Reduce the input work while preserving evidence, or reuse an eligible stable prefix. |
| Output takes a long time after the first token | Compare actual generated length with time per output token. Separate more tokens from slower token generation. | Tighten the output contract when length drives the delay. Test scheduler or decode capacity when token generation itself slows. |
| Long or concurrent requests are preempted | Compare active sequences, context lengths, KV occupancy, and preemptions. | Reduce concurrent context demand or give the replica more memory headroom. |
| Verified completion slows while model call timings hold | Follow the run's dependency path across tools, approvals, and joins. Measure how much of the delay sits on that path. | Repair the measured dependency or reduce sequential work there. [Latency and critical paths](../optimization/latency-and-critical-paths.md) |

Hold task mix, offered arrivals, model, and acceptance checks fixed when testing a serving change. Change the named factor and record its immediate signal, verified runs/min within deadline, p95 completion, and cost per verified run. A model or output contract change also needs a quality check. If an external endpoint exposes only caller timing, record the provider-side cause as unresolved and test changes the caller controls. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

---

[Profile](../README.md) · [All notes](../notes.md) · [The model](../README.md#the-model)

## References

- [DistServe](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin) separates the work of processing a prompt and generating output.
- [vLLM timing boundaries](https://docs.vllm.ai/en/latest/design/metrics/#interval-calculations) defines the timing intervals used to separate waiting and service.
- [Prefix caching](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/) explains when cached prompt work can be reused.
