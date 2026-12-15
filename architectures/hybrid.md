# Hybrid agents

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

Hybrid systems combine a coordinator that owns the overall result with worker loops that can resolve selected dependencies directly. A message can supply evidence without granting authority to change a shared decision.

A corrects a total from 100 to 80 and sends the revision to B. B can verify that 20 out of 80 is 25% without waiting for a new assignment. The coordinator checks the revised evidence before accepting the full report. If the correction changes which items belong in scope, the coordinator must settle that question first.

[Task characteristics](#task-characteristics) · [Loop ownership](#loop-ownership) · [Communication](#communication) · [Synthesis and stopping](#synthesis-and-stopping) · [What to measure](#what-to-measure) · [Five layers](#applying-the-five-layers)

![Four peers check neighboring reports before sending their own reports to the coordinator for final review.](../assets/architecture/matched-hybrid.gif)

The diagram uses a separate task with four parts. Its `k` marks an iteration limit. Four observations complete four iterations. Each part also needs a final report, giving eight worker replies in total.

## Task characteristics

Look for two decision scopes in the same task. The architecture reserves decisions about the global plan or its constraints to the coordinator. Within those constraints, a worker can discover evidence that changes a peer’s next action. Delegating resolution of that dependency can remove a coordinator decision from the critical path when the peers have the evidence and authority to proceed.

If workers can finish from their initial inputs and combine results after the join, they can run independently. If resolving most dependencies requires revising shared scope or reconciling several branches, the coordinator already sits on those decision paths. Hybrid coordination earns its cost where workers can resolve enough consequential dependencies within stable bounds. [Independent agents](independent.md) · [Centralized agents](centralized.md)

## Loop ownership

The coordinator chooses assignments, allocates shared resources, adjudicates global trade-offs, and decides when the run can finish. Workers choose their next local actions and can close specified cross-worker issues while their loops are active. Give each issue type a decision owner and define what the owner can change, when the decision expires, and when to escalate. A change to a shared constraint goes back to the coordinator.

Routing determines who receives the observation. Delegation determines who can commit a decision that the receiver may act on. Hold coordinator review pending. If authorized peers can commit a dependency resolution and the downstream action becomes eligible, control over that decision is delegated. With centralized control, peer messages can carry data while the coordinator retains authority over shared choices. The Generalized Partial Global Planning framework formalizes commitments that constrain a dependent agent’s scheduling decisions.

## Communication

The coordinator sends the goal, permissions, dependency ownership, and completion criteria. A peer message identifies the affected decision, input revision, evidence references, and requested response. The receiver checks which decisions its delegated authority covers. Record a committed resolution with the input revisions it used and report it or escalate the open issue. Enforce access on both paths.

```text
Coordinator → dispatch assignments with decision scope
Dependency update → peer validates revision and authority
    ├─ Within scope → commit resolution → unblock dependent work
    └─ Outside scope → escalate for coordinator decision
Worker results + dependency revisions → coordinator → accept, reopen, or stop
```

## Synthesis and stopping

The coordinator assembles the candidate from findings and their input references, checks coverage and shared constraints, and adjudicates conflicts outside delegated scope. Record the checked revisions and closed blocking issues with the result. If the contract requires current state, make commit conditional on those revisions so a concurrent update triggers revalidation. If the deadline or budget expires, record which obligations still block acceptance.

Trace a revised input through the recorded dependency graph. Revalidate results that used the superseded version. Further propagation can stop once the fields consumed downstream and their required freshness, provenance, and authority still satisfy the acceptance predicate. Incremental build systems formalize early cutoff when recomputation preserves a dependency’s observable result. For agent outputs, the comparison includes evidence eligibility alongside values.
## What to measure

Use a baseline where the coordinator handles the same cross-worker decisions. Hold the tasks, evidence, permitted effects, acceptance criteria, and budget constant. Compare verified outcomes, critical-path time, model calls and tokens on each route, and rework from stale inputs. Test a missing peer response and a revision arriving after its consumer reports completion. [Coordination costs by architecture](../optimization/multi-agent-coordination.md#coordination-costs-by-architecture)

## Applying the five layers

[The model](../model/README.md) · [The wrapping layer](../wrapping-layer/README.md) · [Evals and guardrails](../evals-and-guardrails/README.md) · [Production and ops](../production-and-ops/README.md) · [Optimization](../optimization/README.md)

### The model

Account for the central route first, then measure what each peer exchange adds. A peer message adds provider demand when it triggers a model call or adds tokens to an existing one. Track whether the new call also sits on the critical path.

### The wrapping layer

Keep the coordinator handoff and peer exchange as explicit message contracts. Include evidence references and revisions so the coordinator can tell which version of a finding it received.

### Evals and guardrails

Test whether a peer exchange resolves a real dependency and whether the coordinator receives the revised evidence. Check access on peer messages and apply the same final acceptance checks used for the centralized architecture.

### Production and ops

Trace coordinator traffic and peer traffic separately. Record whether each exchange delayed the final result, changed a finding, or duplicated work already underway.

### Optimization

Use the centralized architecture as the comparison. Add a peer link where it can resolve a specific dependency, then measure the change in verified outcomes, latency, and communication cost. [Coordination costs by architecture](../optimization/multi-agent-coordination.md#coordination-costs-by-architecture)

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

## References

- [System definition in *Towards a Science of Scaling Agent Systems*](https://arxiv.org/html/2512.08296v3#S3.SS1) separates communication paths from decision authority.
- [Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2) compares the five coordination patterns.
- [Decker and Lesser, *Designing a Family of Coordination Algorithms*, §2.2](https://mas.cs.umass.edu/Documents/lesser/decker-94-14.pdf#page=7) explains how commitments constrain another worker’s choices.
- [W3C PROV-O](https://www.w3.org/TR/prov-o/#description-starting-point-terms) identifies the source and derivation of a result.
- [Mokhov, Mitchell, and Peyton Jones, *Build Systems à la Carte*, §2.3](https://simon.peytonjones.org/assets/pdfs/build-systems-original.pdf#page=5) describes when a recomputed result can stop further propagation.
