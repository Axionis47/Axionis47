# When to add another agent

[Back to the chapter](../README.md#optimization)

## Separate dependency, elapsed time, and total work

Compare another loop with the strongest single-loop harness that meets the same task, authority, and acceptance requirements. The single loop may already dispatch known independent operations concurrently. A second loop is a design option when a branch needs its own bounded decisions after new observations.

### Check whether overlap survives the join

Let independent branches `A` and `B` take `t_A` and `t_B` seconds, with the same durations and no queueing across the compared schedules. Final verification takes `j` seconds and requires both results. In a serial one-loop schedule, elapsed time is `t_A + t_B + j`. If both branches start together and the split adds `h` seconds on the critical path outside branch service and common verification, elapsed time is `max(t_A, t_B) + j + h`. Under these assumptions, splitting lowers elapsed time when `h < min(t_A, t_B)`.

This is a derived schedule comparison. Sum model work, tool work, and coordination work separately in their applicable units. Elapsed time can fall even as total work grows. If the single-loop harness can overlap the work already, substitute its actual schedule before attributing any gain to added control.

### Trace the dependency that still binds

If `B` needs verified output from `A`, the required portion of `B` starts only after `A` arrives and passes verification. Changing owners retains that edge and can add a transfer, release decision, or wait. A split can still earn its handoff if a worker improves verified quality, lowers branch work or service time, or handles a genuinely independent part. For the handoff, record the operation or artifact identity, source revision, authorized receiver, and proof of release. Check that stale or unverified results cannot start dependent effects.

### Decide within a shared budget

Match task inputs, arrival load, authority, acceptance rules, and ceilings for calls, tokens, tool work and time. Charge all work within each run, including planning, deliveries, retries, conflict resolution, and verification. Pair outcomes on the same offered tasks. Report verified results per offered task, total cost per verified result where any exist, and elapsed time to verified delivery. Keep unresolved joins and rejected or conflicting effects visible.

The join owner checks required result coverage, provenance, and conflicts before accepting. Compare that evidence with the same checks on the single-loop arm. Adopt the split when its measured quality or latency gain survives the shared constraints and verified join. A shorter schedule only predicts a gain under its stated assumptions.

## When to split an agent loop

Keep one loop when each observation changes the next question or when decisions depend on the same changing state. Move known independent steps into parallel harness execution. Give a branch its own loop when it can own a bounded subgoal and must select its next actions from observations. Define the brief, permissions, budget, evidence contract, merge owner, and stopping rule before comparing it with the baseline.

Compare task outcomes under matched acceptance, tool authority, arrival load, and budget. Report extra model and tool work, coordination deliveries, context carried between workers, and time on the actual critical path. Count coordinator and verification work and measure how many failures or conflicting effects survive the merge. [Multi-agent performance by task structure](https://arxiv.org/abs/2512.08296v3)

## Counting coordination work

The [architecture table in the profile](../README.md#agent-architectures) adapts the calls, depth, exchange, and memory entries from Table 2. Its depth counts iterations for the single-agent and independent rows and coordination rounds for the other rows. A worker can still have a serial model and tool loop inside a round. Queue delay, shared tool capacity, and required joins determine how much overlap occurs in a run. [Table 2 and its notation](https://arxiv.org/html/2512.08296v3#S3.T2)

The exchange counts model each protocol at a chosen level. A coordinator round with one dispatch and one reply per worker has `2N` deliveries for `N` workers. `N(N−1)` counts one directed delivery from each of `N` peers to every other peer in a full exchange. A broadcast may be one send and many deliveries. Count retries, aggregation, and peer traffic explicitly so the meaning stays clear.

Using mean reasoning turns for the multi-agent variant and single-agent baseline, the study defines **turn overhead (%)** as `100 × (T_multi − T_single) / T_single` and **coordination efficiency** as success rate divided by `T_multi / T_single`. **Message density** is inter-agent messages divided by reasoning turns. The study estimates trace-level error amplification from execution traces and defines task-level amplification as the ratio of multi-agent to single-agent task error rates. Each ratio requires a nonzero denominator. The reported values describe 260 configurations across six benchmarks. [Metric definitions](https://arxiv.org/pdf/2512.08296#page=13) · [Reported comparison](https://arxiv.org/pdf/2512.08296#page=20)

## Coordination costs by architecture

| Architecture | Where work or wait can grow | What to measure |
| --- | --- | --- |
| Single agent | Observations and decisions are ordered within one loop. | Serial model and tool work, context growth, verification, and retries. |
| Independent | Required branches can run concurrently before a join. | Branch service times and queue delays, last required arrival, merge work, and duplicate findings. |
| Centralized | A coordinator may share state and handle several dependent rounds. | Coordinator versus worker calls, join delay per round, checking, and reassignment. |
| Decentralized | Peers pay for delivery, reconciliation, and termination. | Deliveries per round, token traffic, unresolved conflicts, and waits for required peers. |
| Hybrid | Direct dependencies coexist with centralized decisions. | Peer time on the critical path, coordinator overhead, and what peer exchanges change in the accepted result. |

## What to record in a run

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

## References

- Work and longest-path model for dependency graphs. [Scheduling Multithreaded Computations by Work Stealing, September 1999 §2](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf).
- Matched agent evaluation and coordination measurements in tested workloads. [Towards a Science of Scaling Agent Systems, arXiv v3 §§3 and 4.4](https://arxiv.org/html/2512.08296v3).
