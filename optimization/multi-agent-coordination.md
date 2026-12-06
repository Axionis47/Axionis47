# When to add another agent

[Back to the chapter](../README.md#optimization)

## Decision map

When does an added agent improve verified outcomes or delivery time? Compare one loop and a split under the same budget, task dependencies, and rule for accepting the combined result.

- **Partition of work.** Split independent branches or Keep dependent work ordered. An added loop can overlap ready work. A required result still gates its successor.
- **Authority at a handoff.** Use coordinator release or Delegate release under checks. Specify who can authorize the next action and which evidence must be current at that boundary.
- **Response to conflict.** Reopen the conflicting branch or Stop with the join pending. Both choices keep the same final acceptance rule. Reopen when the run has authority and budget to reconcile the conflict.

Two workers can finish early and still leave the run pending if their findings refer to incompatible revisions. Measure elapsed time through the verified outcome.

![Decision map for multi-agent coordination, showing the immediate choices and their options.](../assets/decision-maps/multi-agent-coordination.png)

## Separate dependency, elapsed time, and total work

Add a loop when a branch can choose its next actions within its own scope and the split improves verified outcomes or delivery time within the run budget. Compare with one loop that already overlaps every operation it can legally dispatch. Both designs finish at the same join, where the final owner checks the required findings together.

### Check whether overlap survives the join

The run records the required findings `R`, the exact input versions `V`, and who may produce, read, and release each finding. A worker can submit a report for a finding in `R`. The report identifies the run and requirement, the input revisions the worker used, the finding and its revision, the authenticated producer, and the evidence the verifier must check. A worker's `done` status records that it returned a report.

**Join invariant.** Every recorded acceptance names a finding for every requirement in `R`. Each selected finding uses the exact versions of its dependencies in `V`, and shared inputs and dependencies agree across the selection. The producer had the required scope, the release is authorized at commitment, each finding passes its evidence check, and the set passes the rule for resolving conflicts. The join owner can inspect the contract, report revisions, and verification records before deciding.

The run starts pending with no acceptance. While pending, recording a report, retrying it, or recording a failed check leaves the run pending. Only the join owner can commit acceptance. The commit checks the active contract, applicable authority, selected report and evidence revisions, and relevant conflict records together. Use one transaction or an equivalent conditional commit. A change to the required revision or to the applicable scope invalidates an earlier check before commitment. The acceptance record pins the checked revisions, the selected findings, and the authority and verification decisions. A downstream action that requires current evidence still checks at its own effect boundary. [Dispatch and commit](../evals-and-guardrails/guardrails.md#dispatch-and-commit)

Take required findings `A` and `B` with a shared input fixed at revision `v`. In both traces `A` has already returned at `v`. The authority, evidence rules, and deadlines are the same. Both reports pass their local evidence checks against the versions they actually used.

| Second report | Apparent progress | First deciding observation | Join owner's next step |
| --- | --- | --- | --- |
| `B` used `v` | Both branches report `done`. | Both reports cite the required shared revision and satisfy the remaining join checks. | Record acceptance using these two report revisions. |
| `B` used `v′`, where `v′ ≠ v` | Both branches report `done`. | `B` cites a different shared revision when its report is checked. | Keep the join pending. Rerun `B` at `v` if it is available and the budget permits. Otherwise end unresolved or start a new run with a new contract. |

### Trace the dependency that still binds

Independent branches can decide from their own initial inputs and observations. If `B` needs a verified output from `A`, only the parts of `B` that can proceed without that output can overlap `A`. The authorized release owner must check `A`'s evidence, record which finding revision makes `B` runnable, and give `B` access within its scope. After execution, `B` returns its finding, evidence, and the revision of `A` it used. The join owner verifies `B`'s evidence and checks that `B` cites the selected revision of `A` before accepting both findings. Moving ownership can change the release delay while preserving the dependency.

For a derived schedule comparison, consider one run with two independent, equally scoped branches. Both arms use the same capacity and verifier. Assume enough capacity for all legal overlap, no queueing or retries, and equal service times for corresponding work. Each duration below is in seconds. `j` is common final verification, and `h` is the split's added time on the critical path outside the shared work, such as dispatch before either branch or collection before verification.

| What becomes runnable | Strongest legal one-loop schedule | Two isolated loops |
| --- | --- | --- |
| Both operations are known and can dispatch together. The operations take `t_A` and `t_B`. | `max(t_A, t_B) + j` | `max(t_A, t_B) + j + h` |
| After a common prefix of `p`, each branch needs its own model decision, taking `d_A` and `d_B`. Scoping requires separate requests. One loop can have only one decision active, and the same pool can serve both isolated loops concurrently. | `p + d_A + d_B + j` | `p + max(d_A, d_B) + j + h` |

In the first row there is no additional overlap to buy. In the second row the split is faster when `h < min(d_A, d_B)`. If the baseline can combine the decisions within the same scope or perform more of the work in code, use that legal schedule. If queueing, quota limits, or new dependencies change either arm's attainable overlap, use the observed timings and trace.

### Decide within a shared budget

In a proposed paired comparison, offer both arms the same tasks and initial input revisions, arrival schedule, model and tool versions, hardware and concurrency limits, authority and allowed effects, and acceptance tests. Use the same arrival window and follow each offered task to the same relative deadline. Set equal per-run ceilings for calls, tokens, and tool work. For each offered task, count verified delivery by the deadline, including unresolved joins and timeouts in the denominator. Compare deadline coverage, elapsed time to verified delivery with its sampled population, and total cost per verified result, charging unsuccessful attempts as well. Probe the join with an incompatible version, an unauthorized result, and missing or conflicting evidence.

A faster split earns its cost when the verified time gain meets the latency target and the verified outcome and resource limits still pass. A split that reaches more verified outcomes can earn extra work when it still meets the latency and cost targets. Treat access violations and conflicting or unsupported accepted findings as failures under the same acceptance rules in both arms.

## When to split an agent loop

Give one branch its own loop if it can act on new observations within a bounded subgoal and its required findings can cross the join as verifiable records. Give it an input and authority scope, a budget, an evidence contract, and a stopping rule. Start with one decision owner for a chain that shares changing state. In that chain, an extra loop needs a separately runnable portion or a measurable improvement in verified findings to earn the handoff.

## Counting coordination work

The [architecture table in the profile](../README.md#agent-architectures) adapts the calls, depth, exchange, and memory entries from Kim et al. Their depth counts iterations for the single-agent and independent rows and rounds for the other rows. A worker can have a serial model and tool loop inside a round. Count every call and delivery and use the actual dependency graph for timing.

One dispatch and one reply for each of `N` workers yields `2N` deliveries. One directed delivery from each of `N` peers to every other peer yields `N(N−1)`. A broadcast can be one send and many deliveries. Count retries, aggregation, and peer traffic at the stated boundary.

Kim et al. define turn overhead as `100 × (T_multi − T_single) / T_single` percent, where `T` is mean reasoning turns per trial. Coordination efficiency divides task success rate by `T_multi / T_single`. Message density divides inter-agent messages by reasoning turns. The trace-level error measure estimates propagation from execution traces. Task-level amplification divides the multi-agent task error rate by its one-loop counterpart. These ratios require positive denominators. The reported comparison covers 260 configurations across six benchmarks, with matched reasoning-token budgets and tool access. Measure wall-clock savings separately against the one-loop baseline with legal concurrent dispatch.

## Coordination costs by architecture

| Architecture | Where work or wait can grow | What to measure |
| --- | --- | --- |
| Single agent | One loop owns the next decision and the harness can dispatch known independent operations. | Serialized decisions, overlap from concurrent dispatch, verification, and retries. |
| Independent | Branches can finish concurrently before a join. | Time of the last usable required arrival, join work, and duplicate effort. |
| Centralized | A coordinator handles dispatch, release, and verification across dependent rounds. | Coordinator and worker calls, delay per release, and reassignment. |
| Decentralized | Peers handle delivery, reconciliation, and termination. | Deliveries per round, unresolved conflicts, and waits for required peers. |
| Hybrid | A delegated peer can release certain dependencies while the coordinator owns final acceptance. | Peer time on the critical path, coordinator work, and the findings that change acceptance. |

## What to record in a run

| Measure | Counting rule |
| --- | --- |
| Wall-clock latency | Measure seconds from offered request receipt to verified delivery. Record deadline failures separately. |
| Critical path | Sum durations along the longest required dependency chain in the realized run. Attribute waits for runnable work, required handoffs, and blocking retries to their observed causes. Parallel intervals contribute once to elapsed seconds. |
| Queue and coordination time | Record seconds from queue admission to service start at each resource. Mark planning, release, reconciliation, and aggregation spans that delay delivery. |
| Total work | Count model calls, input and output tokens, tool operations, and service seconds by resource across all branches and retries. Report each unit separately. |
| Coordinator share and duplicate work | Divide coordinator model tokens by total model tokens when positive. Count repeated operations and their resource use when they yield no new required evidence or independent check. |
| Communication and handoff fidelity | Count deliveries by type and repeat tokens at each model input. Divide required facts and constraints preserved at a handoff by the number tested, including evidence references and input revisions. |
| Quality and cost | Record accepted runs and join failures by cause. Divide total cost for the offered tasks by verified results if any exist. Report the offered and accepted counts. |

Concurrent branches draw from the resources needed to serve other runs. Hold arrival load fixed for the architecture comparison. Vary it explicitly to measure changes in throughput, queue age, and contention. [Latency and critical paths](latency-and-critical-paths.md)

## References

- Inductive assertions for concurrent transitions and the distinction between proving safety and proving termination. [Lamport, Proving the Correctness of Multiprocess Programs, March 1977 §II](https://lamport.azurewebsites.net/pubs/proving.pdf)
- The work and longest-path definitions for dependency graphs. [Blumofe and Leiserson, Scheduling Multithreaded Computations by Work Stealing, September 1999 §2](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf)
- Architecture counts, evaluation controls, and coordination measures for the tested workloads. [Kim et al., Towards a Science of Scaling Agent Systems, arXiv v3 §§3 and 4.4](https://arxiv.org/html/2512.08296v3) · [Study record](https://arxiv.org/abs/2512.08296v3) · [Table 2 and its notation](https://arxiv.org/html/2512.08296v3#S3.T2) · [Metric definitions](https://arxiv.org/pdf/2512.08296v3#page=13) · [Reported comparison](https://arxiv.org/pdf/2512.08296v3#page=20)
- A serving implementation with separate request concurrency, execution capacity, and a queue. [Agent Server scaling, Request vs. run concurrency](https://docs.langchain.com/langsmith/agent-server-scale#request-vs-run-concurrency)
- [Kim et al., Towards a Science of Scaling Agent Systems, §3.1](https://arxiv.org/html/2512.08296v3#S3.SS1)
- [Blumofe, The Cilk language and work-stealing scheduler](https://www.usenix.org/legacy/publications/library/proceedings/ana97/full_papers/blumofe/blumofe_html/node2.html)
