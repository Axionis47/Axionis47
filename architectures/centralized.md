# Centralized agents

[Profile](../README.md) · [All notes](../notes.md) · [Architecture comparison](../README.md#agent-architectures)

A coordinator assigns work, reads the returned findings, and decides whether another round is needed before accepting the result.

[Architecture reference · Kim et al., Table 2](https://arxiv.org/html/2512.08296v3#S3.T2)

![Four workers report to the coordinator, whose recorded review advances the round counter.](../assets/architecture/matched-centralized.gif)

## The model

Track planning, worker execution, and synthesis separately. The coordinator can have longer prompts or generations than a worker, so a low call count can still consume much of the token budget. If the roles use different quota groups, calculate the load for each group separately.

## The wrapping layer

Worker briefs specify the task, evidence, authorized tools, and completion criteria. Workers return structured findings and artifact references. The coordinator can inspect the original artifact when a summary omits a detail needed for the decision.

## Evals and guardrails

Check the coordinator’s assignments, the workers’ results, and the coordinator’s acceptance decision. A useful test gives the coordinator a plausible result with missing evidence and checks whether it asks for a correction. Workers inherit only the authority granted to their assignment.

## Production and ops

Persist the coordinator’s plan, outstanding assignments, and join state. Trace dispatch, branch execution, verification, and rework separately so slow coordination can be distinguished from slow workers.

## Optimization

Keep worker outputs focused and reopen the underlying artifacts when needed. Measure coordinator tokens and wait time before adding workers or review rounds.
