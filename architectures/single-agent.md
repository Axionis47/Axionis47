# Single agent

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

One logical loop owns the run’s adaptive decisions. It selects the next action from the current decision state, observes the result, and updates the state used for the next transition.

One reviewer can verify a total and then check a percentage. Suppose 20 items passed out of 100. If the verified total changes to 80 and the count passing stays at 20, the same loop must replace 20% with 25% before accepting the report. It can fetch both counts concurrently when neither lookup needs the other’s result.

[Task characteristics](#task-characteristics) · [Loop ownership](#loop-ownership) · [Communication](#communication) · [Synthesis and stopping](#synthesis-and-stopping) · [What to measure](#what-to-measure)

![One agent processes four shards in sequence, then verifies the complete manifest.](../assets/architecture/matched-single-agent.gif)

The diagram uses a separate task with four parts. Its `k` marks an iteration limit. Four observations complete four iterations. Each part also needs a final report, giving eight replies from the same agent in total.

## Task characteristics

Use one loop when runtime observations can change the choice of action and one decision context can hold or reopen the evidence it needs. Hold the goal and policy fixed, then vary an observation. If the selected next action can change, that observation is an input to the decision. Encode predetermined transitions in the harness and use the model where the choice remains open. The next choice depends on prior actions and observations.
Decision dependencies set the critical path. The harness can issue concurrent calls whose inputs are ready and whose effects can coexist. Their observations still feed one owner of the decision state. A branch earns another loop when it can maintain its own subgoal, use observations to select further actions, and export sufficient evidence for the combined result. [When to split an agent loop](../optimization/multi-agent-coordination.md#when-to-split-an-agent-loop)

## Loop ownership

The model selects a proposed transition. The harness owns durable run state and commits permitted transitions after checking the applicable state revision, authority, and budget. Tool results provide observations for that state update. They may refer to external state that can change independently of the run. The loop retains its scope and open obligations across process or model changes. [One loop](../production-and-ops/one-loop.md) · [Multiple models](../production-and-ops/multiple-models.md)

## Communication

Record the state revision, admissible evidence versions, and tool definitions used for each decision. Bind the action proposal to its arguments and input revision. Return an observation with the operation identity, outcome status, and applicable source reference or effect receipt. Match it to the outstanding operation before updating state. If transport fails after dispatch, retain `outcome_unknown` until reconciliation or a retry permitted by the operation contract. [Tracing and causality](../production-and-ops/observability.md#tracing-and-causality) · [Effects and recovery](../production-and-ops/recovery.md)
```text
Goal + run state → action proposal → authorize → dispatch(operation_id)
Operation result → match operation_id → update run state → select next transition
Candidate + run state → validate → accept, continue, suspend, or stop unresolved
```

## Synthesis and stopping

The loop integrates observations into a candidate result. Track which claims and proposed effects depend on each observation. A new observation that invalidates a prerequisite reopens its dependent decisions. Before acceptance, require eligible evidence for each material claim and a receipt or authoritative state check for any asserted committed effect.

The loop proposes completion against a state revision. The harness applies the acceptance rules to that revision and invokes review where required. Each surviving obligation determines whether to continue, suspend pending an event, or terminate with an unresolved status. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

## What to measure

Use the single loop as a baseline with the same evidence, authority, and acceptance criteria. Count verified outcomes, dependent steps, elapsed time, and total calls and tokens. Check where the loop repeats work, overlooks evidence, or loses an earlier obligation as context grows. A useful comparison with another loop measures whether it resolves that specific failure often enough to justify coordination. [Architecture and coordination](../optimization/multi-agent-coordination.md)

### Time and space complexity

For elapsed time, trace the dependent model calls, tool calls, joins, and waits within the run. Stored history and tokens transmitted are different quantities. If each of `k` iterations adds a fixed amount of history and every request resends it, retained history grows as `O(k)` while cumulative input tokens grow as `O(k²)`. [Counting assumptions](../optimization/multi-agent-coordination.md) · [Latency and critical paths](../optimization/latency-and-critical-paths.md)

### Provider capacity

For each quota dimension `i`, let `Q_i` be the available metered units per minute and `d_i` the mean units consumed per admitted run, counting retries and failed runs. Under steady offered load, the quota ceiling is `min(Q_i / d_i)` across dimensions with positive demand, in runs per minute. Compute admission, tool capacity, and deadline misses can lower verified throughput further. [Load planning](../model/demand-per-run.md) · [Provider capacity](../model/provider-capacity.md) · [Agent loop trace](../production-and-ops/one-loop.md)

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

## References

- [Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2) compares the five coordination patterns.
- [ReAct, section 2](https://arxiv.org/html/2210.03629v3#S2) defines action selection using prior actions and observations.
- [Anthropic on agents and workflows](https://www.anthropic.com/research/building-effective-agents) distinguishes predetermined workflows from adaptive decisions.
- [HTTP idempotency and retry semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) specifies when repeating a request is safe.
- [Anthropic on environmental feedback and stopping](https://www.anthropic.com/research/building-effective-agents#agents) describes how observations and limits end a loop.
- [Provider rate-limit accounting](https://platform.claude.com/docs/en/api/rate-limits#rate-limits) defines the request and token limits used for load planning.
