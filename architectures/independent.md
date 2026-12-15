# Independent agents

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

Each worker selects actions and finishes from its assigned inputs and local observations. The first task decision that depends on multiple branch results belongs to the merge.

A checks the total while B checks the spelling of the headings. Changing the verified total from 100 to 80 leaves B’s verdict intact. If B must certify that 20 items represent 25% of the total, it needs A’s result. Give that calculation to the merge or make B wait for A.

[Task characteristics](#task-characteristics) · [Loop ownership](#loop-ownership) · [Communication](#communication) · [Synthesis and stopping](#synthesis-and-stopping) · [What to measure](#what-to-measure) · [Five layers](#applying-the-five-layers)

![Four workers prepare reports in parallel, then the merge verifies the complete manifest.](../assets/architecture/matched-independent.gif)

The diagram uses a separate task with four parts. Its `k` marks an iteration limit. Four observations complete four iterations. Each part also needs a final report, giving eight worker replies in total.

## Task characteristics

Hold a worker’s brief, upstream input revisions, and exogenous inputs fixed. Vary another branch’s progress and outputs. The worker can finish independently if its task decisions and local acceptance criteria hold without consuming that change. A read of mutable state written by a peer can introduce the same dependency as a peer message. Shared compute capacity can serialize independent branches through queueing without changing their task semantics.

Partition work for scope coverage or run overlapping branches for distinct judgments. Branch isolation describes execution. Errors can still correlate across separate models, and repeated findings can derive from one source. Preserve provenance so the merge can identify how much evidence is shared.
## Loop ownership

Each worker owns its next action, what evidence to inspect, and whether its brief is complete. The harness owns dispatch, budgets, and retrying the same assignment. The merge owns final inclusion, reconciliation, and acceptance. It can inspect submitted evidence and adjudicate conflicts using its own rules. If it uses a finding to redirect another branch, it has taken on a coordinator's decision. [Centralized agents](centralized.md)

## Communication

Dispatch a bounded subgoal, input references and revisions, eligible tools, and branch acceptance criteria. Return a branch identifier, completion and coverage status, findings with source references, and unresolved items. Give the merge access to the eligible artifact revisions and the coverage metadata required to validate the result.

```text
Input snapshot → fork work items
Work item[i] → local agent loop[i] → result[i] + coverage[i] + status[i]
Required results ready or join deadline → merge → validate acceptance
```

## Synthesis and stopping

Derive the merge interface from the final acceptance criteria. For an admissible state `s`, let `O(s)` be everything the merge can observe, including evidence it can reopen. Let `V(s)` be the set of results the contract accepts in that state. At observed input `o`, a sound merge needs a result in `⋂ { V(s) | O(s) = o }`. If that intersection is empty, expose more evidence or report an unresolved result. This condition describes the information the interface must preserve. The MapReduce specification defines partition outputs and reducer inputs together. One experiment used concatenation alone at the end, isolating parallel exploration from verification.
Apply the declared merge operator, whether it combines disjoint results, deduplicates evidence by lineage, or enforces a joint constraint. The join policy identifies required scopes, eligible partial outcomes, and a deadline. Distinguish completed coverage with an empty result from missing or partial coverage. Accept when the required coverage and joint checks pass. Preserve completed branches for scoped retries and report unresolved obligations when the join closes incomplete. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

## What to measure

Trace branch queue and service time, the last required arrival, and the remaining merge work. Count requests and tokens across workers and merge against shared quotas. Compare the critical path and cost per verified result with one loop under the same acceptance rules. Track duplicate evidence, unresolved conflicts, and partial results at the deadline. [Latency and critical paths](../optimization/latency-and-critical-paths.md)

## Applying the five layers

[The model](../model/README.md) · [The wrapping layer](../wrapping-layer/README.md) · [Evals and guardrails](../evals-and-guardrails/README.md) · [Production and ops](../production-and-ops/README.md) · [Optimization](../optimization/README.md)

### The model

Each branch makes its own model calls. Branches that share a quota draw from the same capacity, even on different workers. Count requests, input tokens, and output tokens across every branch and the merge. Limit fan-out against that shared budget.

### The wrapping layer

Give each worker a self-contained brief, scoped tools, and its own context. The result contract carries the finding, source references, and any unresolved items the merge needs to handle.

### Evals and guardrails

Check the branches for evidence quality and the merged result for coverage. Include a case where a required branch times out and check how the merge reports the gap. Enforce permissions on each branch and check what its output can disclose.

### Production and ops

Track child runs under a parent run ID. Record queue time and completion for each branch, then record when the merge could start. Reuse completed work when its inputs are still valid. Before retrying a timed-out write, reconcile its outcome with the service.

### Optimization

Measure whether the overlap offsets the extra work. The last required branch controls when merging can begin. Count total tokens across every branch and the merge.

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

## References

- [Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2) compares the five coordination patterns.
- [Blumofe and Leiserson on work and critical-path length](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf) separates total work from dependencies that limit parallel speedup.
- [Anthropic on parallelization](https://www.anthropic.com/research/building-effective-agents#workflow-parallelization) explains partitioned work and voting.
- [Correlated errors across language models](https://proceedings.mlr.press/v267/kim25e.html) examines when distinct models make the same mistakes.
- [Dean and Ghemawat, *MapReduce*, section 2](https://storage.googleapis.com/gweb-research2023-media/pubtools/4449.pdf#page=2) defines the interface between partitions and the reducer.
- [Kim et al., *Towards a Science of Scaling Agent Systems*, section 3.1](https://arxiv.org/html/2512.08296v3#S3.SS1) specifies the fixed concatenation step in the parallel comparison.
