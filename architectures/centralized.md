# Centralized agents

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

One coordinator owns the decisions that span worker loops. A worker can adapt inside its assignment. Its findings return to the coordinator, which can change the shared plan or accept the result.

A corrects a total from 100 to 80. The coordinator finds that B’s 20% used the old total. It reopens B’s check, keeps an unrelated spelling check and verifies 20 out of 80 as 25% before accepting the report. If B returns the earlier revision, the check remains open.

[Task characteristics](#task-characteristics) · [Loop ownership](#loop-ownership) · [Communication](#communication) · [Synthesis and stopping](#synthesis-and-stopping) · [What to measure](#what-to-measure) · [Five layers](#applying-the-five-layers)

![Four workers report to the coordinator, whose recorded review advances the round counter.](../assets/architecture/matched-centralized.gif)

The diagram uses a separate task with four parts. Its `k` marks an iteration limit. Four observations complete four iterations. Each part also needs a final report, giving eight worker replies in total.

## Task characteristics

Divide the task where a worker can make progress from a bounded assignment and its own observations. A central decision is useful when locally valid proposals compete for a shared resource, conflict under a joint constraint, or change the downstream task graph. The coordinator needs authorized access to the state and evidence required to distinguish those proposals. Reconstructing worker context on each handoff can consume the savings from parallel execution.

Hold the coordinator’s next decision pending. A worker can proceed while its prerequisites remain valid. If it needs a new binding allocation, scope, or precedence decision from the coordinator, that decision lies on its dependency path. The runtime can release work with known prerequisites when their inputs arrive. [Independent agents](independent.md)
## Loop ownership

The worker loop chooses local actions and stops when it satisfies its assignment or reaches a limit. The coordinator loop uses returned observations to set scope and priority across assignments, authorize rework within policy, and decide when the run can finish. The runtime enforces each assignment's permissions and records the plan revision, outstanding assignments, and pending requirements so a resumed coordinator can identify which results still apply. One logical owner can resume on a different process.

## Communication

The coordinator sends an objective, scope, authorized tools, input references, and a completion test. The worker returns its assignment revision, status, findings, versioned evidence references, and assumptions that affect those findings. Shared storage carries artifacts. The coordinator can reopen them and bind a new assignment to the applicable plan revision. On arrival, validate a result against the current plan before it satisfies any obligation.

```text
Plan revision → dispatch versioned assignments → worker results
Worker result → coordinator checks downstream dependencies → retain or revise plan
Eligible results + current requirements → coordinator checks acceptance
```

## Synthesis and stopping

The coordinator maps findings to requirements, checks cross-branch compatibility, and requests targeted work when it could close a material gap. The acceptance predicate determines what must arrive. An existence claim can close on a verified witness. A coverage claim requires evidence for every required scope. An optimality claim needs the remaining candidates or a bound showing they cannot improve the result. A worker can produce the final artifact. The coordinator accepts it against the applicable plan and evidence revisions. A stop due to budget or deadline records unresolved requirements. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

Mark which obligations block a given decision. Release it when its predicate holds, and use the deadline to bound waits for still-required evidence.

## What to measure

Trace worker execution, coordinator queue and decision time, waits for required results, and rework. A required join waits for its last input. Track the coordinator's share of tokens and which decision-relevant facts survive handoffs. Count demand per quota group and compare verified outcomes, elapsed time, and cost against a fixed split or one loop on matched tasks. [Coordination costs by architecture](../optimization/multi-agent-coordination.md#coordination-costs-by-architecture)

## Applying the five layers

[The model](../model/README.md) · [The wrapping layer](../wrapping-layer/README.md) · [Evals and guardrails](../evals-and-guardrails/README.md) · [Production and ops](../production-and-ops/README.md) · [Optimization](../optimization/README.md)

### The model

Track planning, worker execution, and synthesis separately. The coordinator can have longer prompts or generations than a worker, so a low call count can still consume much of the token budget. If the roles use different quota groups, calculate the load for each group separately.

### The wrapping layer

Worker briefs specify the task, evidence, authorized tools, and completion criteria. Workers return structured findings and artifact references. The coordinator can inspect the original artifact when a summary omits a detail needed for the decision.

### Evals and guardrails

Check the coordinator’s assignments, the workers’ results, and the coordinator’s acceptance decision. A useful test gives the coordinator a plausible result with missing evidence and checks whether it asks for a correction. Workers inherit only the authority granted to their assignment.

### Production and ops

Persist the coordinator’s plan, outstanding assignments, and join state. Trace dispatch, branch execution, verification, and rework separately so slow coordination can be distinguished from slow workers.

### Optimization

Keep worker outputs focused and reopen the underlying artifacts when needed. Measure coordinator tokens and wait time before adding workers or review rounds.

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

## References

- [Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2) compares the five coordination patterns.
- [Decker and Lesser on task interrelationships](https://cdn.aaai.org/AAAI/1993/AAAI93-033.pdf) describes dependencies that change other tasks.
- [Anthropic's orchestrator-worker pattern](https://www.anthropic.com/research/building-effective-agents#workflow-orchestrator-workers) describes how a coordinator chooses and revises subtasks.
- [Coordination policy in *Towards a Science of Scaling Agent Systems*](https://arxiv.org/html/2512.08296v3#S3.SS1) distinguishes routing from control over the next decision.
- [Anthropic's production handoff and artifact design](https://www.anthropic.com/research/multi-agent-research-system) illustrates what a worker returns to the lead agent.
- [Smith, *The Contract Net Protocol*, §IV-A.4 on selection and deadlines](https://reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf#page=4) describes how a manager selects a response under a deadline.
- [Anthropic's production reliability report](https://www.anthropic.com/research/multi-agent-research-system) discusses recovery and failure handling across workers.
