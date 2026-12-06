# State and checkpoints

[Back to the chapter](../README.md#production-and-ops)

A restart needs the pending identity and authoritative outcome evidence to decide whether the next transition is safe.

## Preserve the state the next decision needs

- **Authoritative state.** Resource version and outcome maintained at the component that owns the effect.
- **Run checkpoint.** Durable revision r with position, obligation IDs, evidence, and ownership.
- **Pending intent.** Operation k bound to target, expected revision, authorized scope, and exact effect arguments.
- **Model view.** A projection of selected evidence at request dispatch with an effective request manifest.
- **Commit guard.** A test of expected current revision and ownership at the component that commits a transition.

When the runtime accepts a proposal to act on resource revision v from run revision r, it records the exact pending intent k before any dispatch. It then logs each physical attempt against k and leaves its outcome pending until the effect owner answers. The effect owner checks the expected resource revision and authority at its own commit boundary and binds the disposition to k. A successful external commit can survive loss of the caller's response.

The model sees a projection of the latest admitted evidence. The assembler freezes what it sent in the request manifest. That projection can already lag the run and resource by the time the model responds. A model statement that an operation is done cannot close pending k. Check the authoritative operation record and the run obligations before accepting completion.

![The runtime persists k before dispatch. A restart sees k pending and holds completion while the model says done. Only matching authoritative evidence can resolve the effect.](../assets/entry-replays/state/01.gif)

<details>
<summary>Still frame</summary>

![The runtime persists k before dispatch. A restart sees k pending and holds completion while the model says done. Only matching authoritative evidence can resolve the effect.](../assets/entry-replays/state/01-still.png)

</details>

## Contrast two workers resuming the same revision

Hold the operation intent, effect permissions, and durable checkpoint fixed. Workers A and B both initially read r. Each attempts to record a successor.

| Run-store contract | Result |
| --- | --- |
| Unconditional write from the read copy. | The later write can overwrite the earlier one or publish a conflicting successor. |
| Check revision and ownership in the same commit. | The winning transition moves the record to r+1. The stale worker's conditional write fails and it reloads the winner's state. |

The run revision check protects the checkpoint. The resource separately checks its applicable revision, ownership, or operation identity before recording an effect. For example, a request transmitted by a former holder can arrive after worker B takes over. The resource's contract determines whether that late request can commit.

Retain exact operation identities, state revisions, and referenced receipts through checkpoint compaction and evolution. An unavailable receipt leaves the effect unresolved until its owner can reconstruct it. If the checkpoint says pending while the model view says complete, re-project after reconciliation and keep the terminal state open or record an explicitly unresolved stop.

[Recovery after dispatch](recovery.md) · [Artifact evidence](artifacts.md)

![Workers A and B read r in both arms. An unconditional write from the old read can replace the winner. A compare-and-commit policy rejects the stale r and requires a reload.](../assets/entry-replays/state/02.gif)

<details>
<summary>Still frame</summary>

![Workers A and B read r in both arms. An unconditional write from the old read can replace the winner. A compare-and-commit policy rejects the stale r and requires a reload.](../assets/entry-replays/state/02-still.png)

</details>

## References

- [etcd v3.6 Transactions](https://etcd.io/docs/v3.6/learning/api/#transaction). Compares, including modification revision, govern an atomic branch of store operations.
- [Lee et al., RIFL, SOSP 2015, §3](https://web.stanford.edu/~ouster/cgi-bin/papers/rifl.pdf). A resource can persist completion atomically with its mutation.
- [Temporal Workflow Execution, Replay](https://docs.temporal.io/workflow-execution#replays). An example of resuming from durable execution history.
