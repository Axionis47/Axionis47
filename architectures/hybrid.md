# Hybrid agents

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

A coordinator owns assignment and final acceptance. Workers can also communicate directly when a specified dependency or conflict requires it.

[Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2)

![Four peers check neighboring reports before sending their own reports to the coordinator for final review.](../assets/architecture/matched-hybrid.gif)

## The model

Account for the central route first, then measure what each peer exchange adds. A peer message adds provider demand when it triggers a model call or adds tokens to an existing one. Track whether the new call also sits on the critical path.

## The wrapping layer

Keep the coordinator handoff and peer exchange as explicit message contracts. Include evidence references and revisions so the coordinator can tell which version of a finding it received.

## Evals and guardrails

Test whether a peer exchange resolves a real dependency and whether the coordinator receives the revised evidence. Check access on peer messages and apply the same final acceptance checks used for the centralized architecture.

## Production and ops

Trace coordinator traffic and peer traffic separately. Record whether each exchange delayed the final result, changed a finding, or duplicated work already underway.

## Optimization

Use the centralized architecture as the comparison. Add a peer link where it can resolve a specific dependency, then measure the change in verified outcomes, latency, and communication cost. [Coordination costs by architecture](../optimization/multi-agent-coordination.md#coordination-costs-by-architecture)
