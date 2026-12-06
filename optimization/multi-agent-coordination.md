# When to add another agent

[Back to Optimization](../README.md#optimization)

Add a loop only when it improves verified outcomes or delivery enough to earn the handoff and join work. Compare against one loop on the same task dependencies.

## Follow the obligations across the join

- **Work graph.** The obligations and prerequisite edges of one run.
- **Loop.** A bounded controller that can request evidence, propose changes, and return a result.
- **Handoff.** A versioned result record with its obligation, evidence and disposition.
- **Join.** The accepting controller’s check for all required compatible handoffs.
- **Coordination work.** Calls, messages, checks and waiting introduced by dividing the work among loops.

### When to split an agent loop

At admission the parent assigns obligations A and B under the same shared budget and verification rule. In the one-loop baseline it executes A and B in sequence. A split can overlap independent obligations if both loops can get service concurrently. Each worker finishes its local obligation by producing a versioned candidate with the relevant evidence. The handoff receipt records which exact result reaches the parent.

The join checks all required obligation IDs, versions and evidence before accepting. A missing or incompatible handoff keeps the run incomplete unless the policy can reconcile it within the remaining shared budget. If B needs A's verified result, its dependent step waits in both configurations.

![Matched A and B obligations can overlap in split loops only when their prerequisites permit it. The same join needs both verified results.](../assets/entry-replays/multi-agent-coordination/01.gif)

<details>
<summary>Still frame</summary>

![Matched A and B obligations can overlap in split loops only when their prerequisites permit it. The same join needs both verified results.](../assets/entry-replays/multi-agent-coordination/01-still.png)

</details>

## Compare verified outcomes at matched budgets

### Coordination costs by architecture

Let a and b be service times in seconds, let j be ordinary end verification, and let h be split-only handoff and join delay on the critical path in the simplified schedule. With independent work and available capacity, compare a + b + j against max(a,b) + j + h. The split is faster under these assumptions when h < min(a,b). The elapsed improvement can coexist with extra total calls and messages.

### What to record in a run

Fix the task arrivals, initial revisions, authority, acceptance tests, model and tool versions, shared budget, and deadlines. Record branch-ready events, actually issued calls, transferred evidence, join rejection reasons, and final disposition. Count accepted runs over offered tasks and charge failed attempts when reporting cost per verified result. A high count of local successes cannot replace the join's evidence.

**Next question.** How should the join resolve conflicting evidence without amplifying repeated errors?

![The modeled split reduces elapsed time only if extra critical-path handoff and join delay is less than the shorter branch.](../assets/entry-replays/multi-agent-coordination/02.gif)

<details>
<summary>Still frame</summary>

![The modeled split reduces elapsed time only if extra critical-path handoff and join delay is less than the shorter branch.](../assets/entry-replays/multi-agent-coordination/02-still.png)

</details>

## References

- Work and span for dependency-constrained parallel execution. [Blumofe and Leiserson, JACM 1999, §2](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf)
- Matched architecture comparisons and coordination accounting on the studied workload and model configurations. [Kim et al., Towards a Science of Scaling Agent Systems, arXiv v3, §§3–4 and Table 2](https://arxiv.org/html/2512.08296v3)
