# Decentralized agents

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

Peers exchange findings and challenge claims directly. A protocol determines when they have enough evidence to stop and how they record unresolved disagreement.

[Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2)

![Four peers exchange twelve directed reports and record agreement on the manifest.](../assets/architecture/matched-decentralized.gif)

## The model

A peer message can become input tokens on several recipients’ next model calls. Measure the generated tokens for the sender and the input tokens actually consumed by each receiver. Track usage by round to see where more exchanges stop paying off.

## The wrapping layer

Each peer has scoped tools and a message contract. Messages carry sender, recipient, round, claim, and source references. The receiver can inspect the evidence before adopting a claim.

## Evals and guardrails

Test an unsupported claim that spreads through the group and a conflict that remains unresolved. Grade the resulting answer against the evidence. Apply access checks when peers share information across boundaries.

## Production and ops

Track peer messages and tool calls by round. Define a deadline and a stopping rule for the protocol, and capture which expected messages held up progress.

## Optimization

Measure how much useful evidence each round adds. Compare fewer rounds or narrower message routing against the same answer-quality checks.
