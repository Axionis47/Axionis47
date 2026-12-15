# Independent agents

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

Workers run in parallel and hand their results to a merge step. Each branch can complete its assignment without waiting for another worker.

[Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2)

![Four workers prepare reports in parallel, then the merge verifies the complete manifest.](../assets/architecture/matched-independent.gif)

## The model

Each branch makes its own model calls. Branches that share a quota draw from the same capacity, even on different workers. Count requests, input tokens, and output tokens across every branch and the merge. Limit fan-out against that shared budget.

## The wrapping layer

Give each worker a self-contained brief, scoped tools, and its own context. The result contract carries the finding, source references, and any unresolved items the merge needs to handle.

## Evals and guardrails

Check the branches for evidence quality and the merged result for coverage. Include a case where a required branch times out and check how the merge reports the gap. Enforce permissions on each branch and check what its output can disclose.

## Production and ops

Track child runs under a parent run ID. Record queue time and completion for each branch, then record when the merge could start. Retry failed branches without repeating completed work.

## Optimization

Measure whether the overlap offsets the extra work. The last required branch controls when merging can begin. Count total tokens across every branch and the merge.
