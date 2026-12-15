# Decentralized agents

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

Each peer runs an observation, decision, and action loop. A peer can use another peer’s observation to change its next action. The peers resolve their shared decisions under a common protocol.

A verifies that the report covers 80 items. B has calculated 20% using an earlier total of 100. If the two reviewers can inspect each other’s evidence, their rule can require B to recompute 20 out of 80 as 25% and both to confirm the same revision. If they cannot establish which total is authoritative, the result stays unresolved.

[Task characteristics](#task-characteristics) · [Loop ownership](#loop-ownership) · [Communication](#communication) · [Synthesis and stopping](#synthesis-and-stopping) · [What to measure](#what-to-measure) · [Five layers](#applying-the-five-layers)

![Four peers exchange twelve directed reports and record agreement on the manifest.](../assets/architecture/matched-decentralized.gif)

The diagram uses a separate task with four parts. Its `k` marks an iteration limit. Four observations complete four iterations. Each part also needs a final report, giving eight worker replies in total.

## Task characteristics

Look for a decision whose legal choices or validity depend on state owned by another loop. A locally valid assignment can violate a joint constraint. Decentralized loops fit when the affected peers can inspect sufficient evidence and the protocol authorizes them to reconcile the dependency. Edges can be known at dispatch or discovered at runtime. Distributed constraint optimization formalizes this dependency through locally controlled variables and shared constraints.

Vary a peer’s partial state before the shared decision closes. A peer edge matters when the recipient must change its next action, revise a shared decision, or wait for a required input because of that change. Route updates on those edges. Frequent revisions that invalidate decisions across the group increase delivery, recomputation, and waiting.

## Loop ownership

Each peer chooses what to inspect, what action to take, and when to yield within its scope. The protocol places authority to propose, challenge, revise, or close a shared issue with the affected peers. A peer can own a particular issue or signal completion while other peers retain their decisions. A shared bus can route messages and a shared store can enforce revision checks. Classify the system by who can decide to accept a proposal or reopen work.

## Communication

Route a request, proposal, objection, or revision to the peers whose decisions can change. Include the affected dependency, sender, recipients, issue revision, requested action, and eligible evidence references. Compare the message’s preconditions with current state before applying it. If the protocol transfers an obligation, change the assignee when the recipient accepts on the current revision. Until then, the prior obligation remains assigned.
```text
Versioned proposal → affected peer checks evidence and preconditions
Peer response → accept, reject, or submit counterproposal
Protocol commits resolution → unblock dependent actions
Required resolutions + closure checks → publish result
```

## Synthesis and stopping

Combine compatible decisions under their recorded scopes. For a shared choice, the affected owners apply the conflict rule to an identified revision. Maintain three distinct records for the accepted choice, the evidence that supports it, and the obligations still open. Agreement records the protocol’s choice. Corroboration depends on evidence lineage, and repeated claims with one source retain that source lineage. A renderer can assemble the accepted records into one output.

If incompatible effects can race, serialize acceptance for the affected scope. At the effect boundary, check the accepted decision revision and use a stable operation ID to deduplicate retries. The runtime can enforce these preconditions while leaving the choice to the peers.
Close successfully when required decisions and effects pass acceptance on the committed revisions. Account for in-flight work that could still change the outcome. A delivery receipt confirms arrival. A protocol completion signal can account for work caused by the message. For a finite computation in which each message can generate more work, tracking these signals lets peers detect when all the work has finished. A deadline can end the run with unresolved obligations and the corresponding incomplete status.

## What to measure

Track which messages change a verified decision, deliveries and input tokens per recipient, wait for required replies, reopened work, and unresolved obligations at the limit. Compare peer exchange with independent review under the same starting proposals, inference budget, and final selector. Measure evidence-backed corrections and unsupported agreement separately. [Coordination costs by architecture](../optimization/multi-agent-coordination.md#coordination-costs-by-architecture)

## Applying the five layers

[The model](../model/README.md) · [The wrapping layer](../wrapping-layer/README.md) · [Evals and guardrails](../evals-and-guardrails/README.md) · [Production and ops](../production-and-ops/README.md) · [Optimization](../optimization/README.md)

### The model

A peer message can become input tokens on several recipients’ next model calls. Measure the generated tokens for the sender and the input tokens actually consumed by each receiver. Track usage by round to see where more exchanges stop paying off.

### The wrapping layer

Each peer has scoped tools and a message contract. Messages carry sender, recipient, round, claim, and source references. The receiver can inspect the evidence before adopting a claim.

### Evals and guardrails

Test an unsupported claim that spreads through the group and a conflict that remains unresolved. Grade the resulting answer against the evidence. Apply access checks when peers share information across boundaries.

### Production and ops

Track peer messages and tool calls by round. Define a deadline and a stopping rule for the protocol, and capture which expected messages held up progress.

### Optimization

Measure how much useful evidence each round adds. Compare fewer rounds or narrower message routing against the same answer-quality checks.

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

## References

- [Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2) compares the five coordination patterns.
- [Modi et al., *ADOPT*, section 2](https://robots.isi.edu/prl/modi2005adopt-asynchronous-distributed-constraint.pdf#page=4) defines local variables and joint constraints.
- [Durfee and Lesser, *Using Partial Global Plans to Coordinate Distributed Problem Solvers*](https://ijcai.org/proceedings/1987/183) describes how peers share partial plans.
- [Modi et al., *ADOPT*, section 4.2](https://robots.isi.edu/prl/modi2005adopt-asynchronous-distributed-constraint.pdf#page=14) shows how updates affect a peer’s current choices.
- [Durfee and Lesser on stale partial plans, §IV](https://ijcai.org/proceedings/1987/0183.pdf#page=7) explains how local plans can become stale.
- [Herlihy and Wing on concurrent operation semantics](https://www.cs.columbia.edu/~wing/publications/HerlihyWing90.pdf) defines what it means for concurrent operations to take effect in a consistent order.
- [Burrows on rejecting stale requests](https://research.google.com/archive/chubby-osdi06.pdf#page=5) explains how a service rejects an obsolete request.
- [Dijkstra and Scholten, *Termination Detection for Diffusing Computations*](https://www.cs.utexas.edu/~EWD/transcriptions/EWD06xx/EWD687.html) shows how signals account for work still in flight.
