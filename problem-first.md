# Problem-First

[Profile](README.md) · [All notes](notes.md)

An invoice has been waiting three days. Before automating review, check what the reviewer is waiting for. The invoice and attendance cases below are illustrative.

**Continue** · [One agent loop](production-and-ops/one-loop.md) · [Evals](evals-and-guardrails/evaluation.md)

## People and workflow

```text
INV-42: queue age=3 days; purchase order=missing; review=not started
```

An invoice reviewer waits days because a purchase order is missing. Faster classification helps only after the evidence arrives. Better intake could require the order reference before submission; an evidence-gathering assistant could search authorized records when suppliers cannot provide it. Automating the decision fits a different bottleneck: complete cases waiting for judgment.

| Observed situation | Candidate intervention |
| --- | --- |
| Missing order reference | Improve intake or gather evidence |
| Complete evidence, unresolved dispute | Support review or bounded judgment |

Mandatory intake can block legitimate exceptions. Autonomous search can find the wrong entity's order. Handoff timestamps, missing-field reasons, and corrected matches would show which explanation survives. A queue-time average alone cannot choose the intervention.

## Causes and assumptions

```text
Question: course attendance -> math score?
Observed: attendees score higher; assignment process=unknown
```

Suppose students who attended a preparation course have higher math scores. Stronger students may self-select, making prior ability a competing explanation. Comparing averages describes an association. Adjustment may help estimate an effect only when the assignment process and confounders are understood. Random assignment, if feasible, supports a different identification strategy. Neither an attractive chart nor a more capable agent supplies missing causal assumptions.

A study workflow can ask who assigned attendance, record the source for each claim and wait for confirmation. It can then run an adjustment with DoWhy and save the program and numerical results. Those artifacts let a reviewer check the computation. The causal conclusion still depends on assignment records, the origin of each adjustment variable and sensitivity to plausible confounding.

## Completion and failure costs

```text
INV-42 deliverable: supported recommendation
Payment permission: absent
```

For the invoice, “resolve the case” could mean a supported recommendation or an authorized payment. A recommendation can preserve human commitment when evidence is disputed. Automated payment may suit low-risk, well-specified cases with enforceable authority and independent verification. Each outcome needs its own acceptance test.

A recommendation can still mislead if uncertainty disappears. A correct amount can still be an unauthorized effect. Accepted recommendations, reviewer corrections, payment permissions, and external receipts expose different obligations. A confirmed authority breach can require narrowing scope even when completion rates look favorable. Human review also needs enough source evidence to be meaningful.

## Baselines and feasibility

```text
12 illustrative invoice cases: 8 lack order references
Candidate change: require reference at intake
```

If missing order references dominate, improved intake is a credible baseline. If reviewers instead spend most effort locating documents, search and a checklist may solve enough of the problem. If exceptions require unpredictable investigation, a bounded model-directed workflow may earn its additional complexity. A prescribed sequence can also hand one unresolved choice to an agent.

Sustained evidence gathering might make previously impractical reviews feasible. It could equally create a larger backlog of recommendations that nobody can verify. Comparable cases, accepted outcomes, review effort, failure costs, and recovery evidence would establish whether the opportunity is real. A successful demonstration supports further consideration. Broader authority needs evidence across representative and consequential exceptions.

---

[Profile](README.md) · [All notes](notes.md) · [One agent loop](production-and-ops/one-loop.md)

## References

- [Causal Workspace study context](https://github.com/Axionis47/causal-inference-agent#how-i-kept-the-user-in-control) describes how a user reviews evidence and binds inputs to an analysis. The attendance case above illustrates the reasoning separately.
- [Workflows and agents](https://www.anthropic.com/engineering/building-effective-agents) explains which steps can follow a fixed sequence and which need an adaptive decision.
