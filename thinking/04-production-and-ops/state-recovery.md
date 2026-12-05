# Harness, state, and recovery

[Back to production and ops](../../README.md#production-and-ops)

## Harness

The harness assembles requests, interprets model results, and owns the run's transitions. It authorizes dispatch through policy and owns stopping, waiting, and resuming. The model proposes a next action or result. The executor supplies evidence about execution. A verifier determines whether the run has met its acceptance condition. [Guardrail opportunities](../03-evals-and-guardrails/guardrails.md#checkpoints) · [Evaluation units](../03-evals-and-guardrails/evaluation.md#evaluation-units)

## Harness shapes

[Open Harness shapes](harness.md)

## One loop

[Open One agent loop](one-loop.md)

## Channels

[Open Channels](../01-model/channels.md)

## Multiple models

[Open Multiple models](multiple-models.md)

## Truth and representations

[Open Artifacts](artifacts.md)

## Checkpoint boundaries

[Open State and checkpoints](state.md)

## Effects and recovery

[Open Recovery after dispatch](recovery.md)

## Concurrency and evolution

State changes can arrive during a wait, retry, or model switch. Check expected revisions at the authoritative write boundary, and check cancellation where it can still prevent commitment. A lease limits concurrency only within its stated ownership and expiry conditions. On resume, retain old decisions and the versions that explain them, then recheck the authority and current preconditions for future effects. Define who owns resolution if an already committed effect needs compensation. [Conditional writes](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) · [State access](../03-evals-and-guardrails/state-access.md)

## Serving

[Open Serving](serving.md)

## Scaling under load

[Open Scaling under load](serving.md#scaling-under-load)

## Harness measurement

[Open Harness measurement](harness.md#harness-measurement)

## Rollback

Keep model, instructions, tool contracts, and policy versions attached to each release and run. Route new work to a compatible release when needed. Decide separately whether in-flight runs can finish on their pinned versions or need a migration and renewed checks. Reconcile external writes from their effect records and confirm each pending obligation still has an owner. [Regression and rollout](../03-evals-and-guardrails/evaluation.md#regression-and-rollout)
