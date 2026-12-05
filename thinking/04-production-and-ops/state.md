# State and checkpoints

[Back to the chapter](README.md)

Checkpoint where losing the current position would invalidate a handoff, repeat expensive work, or obscure whether a consequential effect may have happened. Before dispatch, persist the operation identity, intended effect, relevant revisions, approval binding, and current phase. After execution, persist the validated outcome and receipt reference. At waits, retain the pending obligation and which event can resume it. Track the time and writes required for checkpointing, lost work after interruption, and whether artifacts can be reopened under the resumed identity. [Workflow event history](https://docs.temporal.io/encyclopedia/event-history)
