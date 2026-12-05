# State and checkpoints

[Back to the chapter](../README.md#production-and-ops)

Checkpoint where losing the current position would invalidate a handoff, repeat expensive work, or obscure whether a consequential effect may have happened. Before dispatch, persist the operation identity, intended effect, relevant revisions, approval binding, and current phase. After execution, persist the validated outcome and receipt reference. At waits, retain the pending obligation and which event can resume it. Track the time and writes required for checkpointing, lost work after interruption, and whether artifacts can be reopened under the resumed identity. [Workflow event history](https://docs.temporal.io/encyclopedia/event-history)

## Concurrency and evolution

State changes can arrive during a wait, retry, or model switch. Check expected revisions at the authoritative write boundary, and check cancellation where it can still prevent commitment. A lease limits concurrency only within its stated ownership and expiry conditions. On resume, retain old decisions and the versions that explain them, then recheck the authority and current preconditions for future effects. Define who owns resolution if an already committed effect needs compensation. [Conditional writes](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) · [State access](../evals-and-guardrails/guardrails.md#state-access)
