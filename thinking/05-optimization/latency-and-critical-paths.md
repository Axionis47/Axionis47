# Latency and critical paths

[Back to the chapter](README.md)

Trace request receipt through verified delivery as a dependency graph. Include dependent model and tool calls, retries, required joins, and approval waits. The elapsed critical path is the longest causal chain under the observed schedule. Record work across concurrently occupied resources separately.

For a model with `p` identical interchangeable execution slots, let `W` be the sum of occupied service time and `S` the longest dependency path of required service time. With fixed task dependencies, elapsed time is at least `max(S, W/p)`. This bound does not model heterogeneous pools, queue delays, network transfers, rate limits, or human waits. Attribute those separately in real traces. Count reasoning turns, model calls, delivery events, and retained history with declared units. [Work and span analysis](https://doi.org/10.1145/324133.324234) · [Architecture costs in Table 2](https://arxiv.org/html/2512.08296v3#S3.T2)

Measure run-level latency percentiles on comparable workloads. Keep time to first usable result and time to verified delivery separate. At joins, record when all required inputs were ready and when merge execution began. This separates a slow dependency from waiting for merge capacity. [SLO guidance](https://sre.google/workbook/implementing-slos/) · [Harness measurement](../04-production-and-ops/harness.md#harness-measurement)
