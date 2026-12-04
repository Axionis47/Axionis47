# Optimization

[Back to optimization](../../README.md#optimization)

## Feasible trade-offs

Set the quality, authority, and reliability requirements before ranking eligible designs by latency, cost, or review burden. Hold these requirements fixed across variants. Unsupported acceptances, unauthorized effects, and unresolved obligations affect whether an option qualifies. Compare available trade-offs with the same definition of verified completion. [Evaluation units](../03-evals-and-guardrails/evaluation.md#evaluation-units)

## Model routing

Define the capabilities and data policy an eligible model needs for a decision. Compare a fixed assignment with a routing policy using the same acceptance criteria. Measure wrong routes, recoveries that required escalation, unnecessary escalation, and latency and cost per verified result. Count fallback calls and human review. [Multiple models](../04-production-and-ops/state-recovery.md#multiple-models)

## Caching

Identify the artifact that is reused and the computation it saves. A model-prefix cache can avoid repeating eligible prefill work. Retrieval and tool caches reuse a result under a key that preserves scope, freshness, and semantics. Verify access on reuse, and keep effectful operations on their own idempotency and receipt contract. A warm cache entry can expire or become ineligible across model, source, authority, or request-version changes.

Measure hit rate among eligible lookups, reused tokens or work, miss and revalidation time, stale or improperly scoped reuse, and end-to-end latency and cost per verified result. Compare warm, cold, and mixed traffic under the same workload. [Safe retry contracts](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) · [Context freshness](../02-wrapping-layer/knowledge/context-management.md#freshness-and-compression)

## Latency and critical paths

Trace request receipt through verified delivery as a dependency graph. Include dependent model and tool calls, retries, required joins, and approval waits. The elapsed critical path is the longest causal chain under the observed schedule. Record work across concurrently occupied resources separately.

For a model with `p` identical interchangeable execution slots, let `W` be the sum of occupied service time and `S` the longest dependency path of required service time. With fixed task dependencies, elapsed time is at least `max(S, W/p)`. This bound does not model heterogeneous pools, queue delays, network transfers, rate limits, or human waits. Attribute those separately in real traces. Count reasoning turns, model calls, delivery events, and retained history with declared units. [Work and span analysis](https://doi.org/10.1145/324133.324234) · [Architecture costs in Table 2](https://arxiv.org/html/2512.08296v3#S3.T2)

Measure run-level latency percentiles on comparable workloads. Keep time to first usable result and time to verified delivery separate. At joins, record when all required inputs were ready and when merge execution began. This separates a slow dependency from waiting for merge capacity. [SLO guidance](https://sre.google/workbook/implementing-slos/) · [Harness measurement](../04-production-and-ops/state-recovery.md#harness-measurement)

## Architecture and coordination

The [architecture table in the profile](../../README.md#agent-architectures) adapts the calls, depth, exchange, and memory entries from Table 2. Its depth counts iterations for the single-agent and independent rows and coordination rounds for the other rows. A worker can still have a serial model and tool loop inside a round. Queue delay, shared tool capacity, and required joins determine how much overlap occurs in a run. [Table 2 and its notation](https://arxiv.org/html/2512.08296v3#S3.T2)

The exchange counts model each protocol at a chosen level. A coordinator round with one dispatch and one reply per worker has `2N` deliveries for `N` workers. `N(N−1)` counts one directed delivery from each of `N` peers to every other peer in a full exchange. A broadcast may be one send and many deliveries. Count retries, aggregation, and peer traffic explicitly so the meaning stays clear.

Using mean reasoning turns for the multi-agent variant and single-agent baseline, the study defines **turn overhead (%)** as `100 × (T_multi − T_single) / T_single` and **coordination efficiency** as success rate divided by `T_multi / T_single`. **Message density** is inter-agent messages divided by reasoning turns. The study estimates trace-level error amplification from execution traces and defines task-level amplification as the ratio of multi-agent to single-agent task error rates. Each ratio requires a nonzero denominator. The reported values describe 260 configurations across six benchmarks. [Metric definitions](https://arxiv.org/pdf/2512.08296#page=13) · [Reported comparison](https://arxiv.org/pdf/2512.08296#page=20)

### When to split an agent loop

Keep one loop when each observation changes the next question or when decisions depend on the same changing state. Move known independent steps into parallel harness execution. Give a branch its own loop when it can own a bounded subgoal and must select its next actions from observations. Define the brief, permissions, budget, evidence contract, merge owner, and stopping rule before comparing it with the baseline.

Compare task outcomes under matched acceptance, tool authority, arrival load, and budget. Report extra model and tool work, coordination deliveries, context carried between workers, and time on the actual critical path. Count coordinator and verification work and measure how many failures or conflicting effects survive the merge. [Multi-agent performance by task structure](https://arxiv.org/abs/2512.08296v3)

### Coordination costs by architecture

| Architecture | Where work or wait can grow | What to measure |
| --- | --- | --- |
| Single agent | Observations and decisions are ordered within one loop. | Serial model and tool work, context growth, verification, and retries. |
| Independent | Required branches can run concurrently before a join. | Branch service times and queue delays, last required arrival, merge work, and duplicate findings. |
| Centralized | A coordinator may share state and handle several dependent rounds. | Coordinator versus worker calls, join delay per round, checking, and reassignment. |
| Decentralized | Peers pay for delivery, reconciliation, and termination. | Deliveries per round, token traffic, unresolved conflicts, and waits for required peers. |
| Hybrid | Direct dependencies coexist with centralized decisions. | Peer time on the critical path, coordinator overhead, and what peer exchanges change in the accepted result. |

### What to record in a run

| Measure | Counting rule |
| --- | --- |
| Wall-clock latency | Record request receipt, first usable result, and verified delivery. Follow the actual dependencies, including waits and blocking retries. |
| Queue delay | Time from a job entering its runnable queue to execution start. Record request and worker queues separately when they both exist. |
| Coordination time | Time planning, dispatching, or aggregating on the critical path. Track overlapping work once in elapsed time. |
| Communication | Count delivered task, result, progress, and retry messages by type. Count their tokens each time they appear in an actual model input. Use the same tokenizer and attribution rule across configurations. |
| Coordinator share and duplicate work | Divide coordinator model tokens by total model tokens. Record repeated retrievals or investigations when they add no useful evidence. |
| Handoff fidelity | Required facts and constraints preserved divided by those tested. Check evidence references as well as text. Report this where handoffs occur. |
| Quality and cost | Count checked successes, unsupported claims, missed constraints, and timeouts. Divide total cost across all attempts by accepted tasks. Show counts and denominators with the rates. |

Agents working on one request consume its shared budget. Serving many requests adds a separate question about throughput, queue age, and contention. Hold arrival load fixed in an architecture comparison and vary it explicitly when testing service capacity. [Agent Server scaling](https://docs.langchain.com/langsmith/agent-server-scale)

## Cost per successful task

Divide total cost over all attempted runs by the number of independently accepted tasks. Include model and tool work, retries, failed runs, verification, and infrastructure attributable to the workload. Record human review in minutes unless the report defines a conversion to cost. If zero tasks qualify, report the count and total cost and leave cost per accepted task undefined.

## Controlled measurements

Declare the variable under comparison and hold the cases, model, evidence, tools, authority, acceptance, and budget constant where they are compatible with the question. Use serial execution to measure isolated performance. Use a declared arrival profile for capacity measurements. Record workload, warm state, versions, trace provenance, sample counts, and which runs were incomplete or inconclusive. Keep replays separate from live model latency, cost, and quality results.

## Proposed 20-case comparison

Use a versioned fixture with suppliers, components, products, recall records, and effective dates. Write the expected answer and supporting facts before testing. Start with one dated recall and one missing recall status. Those two cases make it possible to check both following the rule and handling missing evidence.

| Operation | Cases | What the check expects |
| --- | ---: | --- |
| Lookup | 3 | Correct entity ID |
| Traversal | 3 | Correct product IDs and supporting relationships |
| Deduction | 3 | Correct review decision, rule ID, and facts used |
| Time | 3 | Fact valid as of the requested date |
| Missing information | 3 | Explicit unknown result and the fact needed to resolve it |
| Synthesis | 3 | Supported claims and coverage of the requested evidence |
| Planning | 2 | A valid sequence that satisfies the required checks before a recommendation |

Compare the same cases in four configurations. First run one agent with the baseline context. Then give one agent selective context. Then add a skill to that setup. Finally give the same setup one bounded worker who returns evidence IDs and findings to the coordinator. Each adjacent comparison changes one feature. Use the same graph, domain tools, model settings, acceptance rules, per-request budget, and one admitted request at a time. Share the budget across the coordinator and worker. Run three interleaved passes and retain every outcome.

Use code checks for exact answers, paths, and rule outcomes. Use a rubric checked against human ratings for explanation coverage. Report results by operation with sample counts, timeouts, and inconclusive runs. Compare success, handoff fidelity where applicable, communication tokens, elapsed time, and cost per accepted task. Treat the latency distribution as exploratory at this sample size.

Use separate harness cases for skill and deferred tool discovery, schema rejection, compaction that preserves a correction and open question, worker handoff fidelity, duplicate event delivery, and completed versus partial work. Inspect recorded state and effect receipts. One event delivered twice should produce one intended effect. [Evaluation design](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) · [Idempotent retries](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
