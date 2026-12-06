# State and checkpoints

[Back to the chapter](../README.md#production-and-ops)

## Decision map

What facts must survive a process loss for the next decision to be consistent? Keep the committed run position, evidence references, and pending effects recoverable at a named revision. The runtime projects eligible facts to the model, while the resource owner attests to external effects.

**Reconstruction.** Compare **Consistent snapshot** with **Committed event replay**. A snapshot directly restores a named checkpoint. Replay reconstructs it from retained events under supported interpretation rules.

**Decision view.** Compare **Versioned model projection** with **Live read by the runtime**. The model can propose a transition with its scoped evidence. The committing actor checks the live facts the operation depends on.

**External effect recovery.** Compare **Reconcile with the owner first** with **Replay under the original identity**. Keep the recorded intent pending until authoritative evidence resolves it. Replay only when the effect owner guarantees deduplication under the current scope.

Two workers can resume from revision v and both propose an advance. An atomic revision check at commit allows one worker to advance v to a new revision. The other must reread the current state before attempting a new transition.

![Decision map for state, showing the immediate choices and their options.](../assets/decision-maps/state.png)

## Preserve the evidence the next decision needs

Checkpoint a run where losing its position would invalidate a handoff, repeat expensive work, or leave a consequential effect in doubt. **For the supported recovery horizon, resuming the same committed run revision reconstructs every fact confirmed by that revision. A pending external effect stays unresolved until the run owner commits matching evidence of its disposition.** A later revision can advance the run while preserving the facts that supported earlier decisions.

| Record | What it establishes |
| --- | --- |
| Committed run history | The runtime owns workflow progression. At revision `v`, checkpoint `C_v` records the phase, outstanding obligations, authorized wake conditions, and confirmed decisions and outcomes with their evidence. |
| Effect owner's state | The effect owner governs the resource and can attest to a disposition for a specific operation. A current resource revision describes the resource at observation time. |
| Model-visible view | The runtime constructs a permission-scoped view from checkpoint `C_v` and selected observations. The model can propose the next action or completion from that view. |

A code-owned snapshot can replace replay of older committed transitions if the runtime can recover the same phase, obligations, and confirmed facts at its recorded revision. Keep the snapshot and revision consistent and retain any evidence it references for the recovery horizon. With the same history and completion rule, a model-facing summary can omit a pending identity or an evidence reference while still looking complete. The runtime rebuilds that view from the restored checkpoint and uses the checkpoint when deciding whether to advance.

### Checkpoint before release

Start at `C_v` with no pending operation for the next action. An authorized runtime commits `C_p` with pending identity `a`, the resolved target `T`, the intended effect or its durable reference, the applicable target revision and approval binding, and the obligation that depends on its outcome. The runtime sends that identity on dispatch, and the effect owner binds its disposition to the same identity in the receipt. A crash before the checkpoint commits leaves `C_v` and precludes dispatch of `a`. A crash after it can leave the following histories.

| History after `C_p` commits | Target's disposition | Local state at restart | Observation that can settle it |
| --- | --- | --- | --- |
| Dispatch never reaches `T` | No effect by `a` | `C_p`, pending `a` | A final no-effect disposition for `a` if the owner can guarantee that a delayed request cannot still commit. |
| `T` commits `a`, then the response is lost or the runtime crashes before recording it | Effect by `a` committed | `C_p`, pending `a` | An authoritative committed receipt bound to `a` and its intended effect at `T`. |

Both restarts see intent and the same pending phase. To distinguish the outcomes, a recovery actor with read authority queries the effect owner for `a`. A timeout, an unavailable lookup, or a missing record after retention expires leaves `a` unresolved. An authorized owner can pause or route the run while preserving that obligation.

### Compare and commit at the owning boundary

The runtime with authority to record the outcome verifies the evidence against the pending identity, target, and intended effect. It commits the disposition and durable evidence together with the next run revision. A crash before that commit restores a pending operation. A crash after it restores the recorded disposition. Admission adds only pending intent, dispatch alone changes no confirmed local facts, and reconciliation adds a confirmed fact only on matched evidence. These are the transitions that preserve the invariant.

The run-state owner checks the expected revision as part of the commit. Given two workers starting from `C_p`, a separate check lets both read the same revision before either writes. A guarded commit advances the revision for one worker and rejects the other's stale transition. Where worker ownership can change, the run-state owner checks the applicable generation at the same boundary. A separate effect owner enforces its own live authorization, resource preconditions, and ownership checks where applicable.

### Reconcile before accepting completion

Hold the checkpoint, intent, and observed target value fixed. A receipt for `a` supports recording the effect and checking the remaining completion conditions. If the receipt instead belongs to `b`, the first mismatch is the operation identity. A gate that checks only the final value can wrongly confirm `a` in the history where `b` produced that value. The identity check leaves `a` pending. The authorized runtime checks all remaining obligations before conditionally recording completion.

The identity check assumes that each accepted identity refers to one invocation. Let an older operation with key `k` commit effect `E` at target `T`. Its receipt is delayed in transit. After that operation's recovery horizon, a new checkpoint reuses `k` for a second invocation of `E` at `T`. The old receipt arrives before the second dispatch reaches `T`. Its key, target, and intended effect all match. A verifier that checks those fields alone records the second invocation as complete without evidence of its effect. If an old dispatch is delayed instead, the target can similarly treat it as the new invocation when the live preconditions still pass.

Keep the full identity unique while an older dispatch or receipt could still reach an owner that would accept it, even after the recovery horizon ends. To reuse the bare key `k`, bind the checkpoint, request, and receipt to an epoch, so the old identity is `(g, k)` and the new identity is `(g′, k)`. Before reuse, the effect owner durably advances the accepted epoch, and the run owner checkpoints the new identity. The guarded reconciliation commit checks the receipt against the exact pending identity. A receipt for `(g, k)` cannot settle `(g′, k)`.

At the effect boundary, hold the request and all other preconditions fixed. The owner admits `(g, k)` while `g` is current, then the request waits before writing. Moving the epoch check from admission to the authoritative commit changes the outcome.

| Epoch check | Ordering at the effect owner | Outcome |
| --- | --- | --- |
| Admission only | Admit `(g, k)` → advance to `g′` → attempt the old write | The admission check passed, so the old write can commit after `g′` becomes current. |
| At the authoritative commit | Admit `(g, k)` → advance to `g′` → compare `g` with `g′` at the old write | The epoch differs. The owner rejects the write without an effect. |

The effect owner checks the live epoch and applies the write in one atomic transition, or otherwise serializes that guarded commit against epoch advancement. If the old write commits before the advance, any receipt for it belongs to `(g, k)`. If the advance commits first, the old write is rejected even after successful admission.

## Concurrency and evolution

A historical receipt establishes what happened at the recorded resource revision. A following action still needs current authority and live preconditions, including cancellation where it can prevent commitment. On resume, preserve the versions that explain recorded decisions and designate the owner of any compensation for an already committed effect. Measure checkpoint writes, time to restore, and work lost between checkpoints. Verify that evidence and artifacts remain readable by the authorized recovery owner. [State access](../evals-and-guardrails/guardrails.md#state-access)

## References

- The initial-state and transition argument follows the inductive assertion method. [Lamport, Proving the Correctness of Multiprocess Programs, 1977](https://lamport.azurewebsites.net/pubs/proving.pdf)
- A documented implementation reconstructs workflow state from committed events. [Temporal, Event History](https://docs.temporal.io/encyclopedia/event-history)
- An operation-bound completion record can be committed atomically with the effect. The mechanism checks lease validity to reject retries after a completion record can be collected. [Lee et al., Implementing Linearizability at Large Scale and Low Latency, SOSP 2015 §§3–4](https://www.sigops.org/s/conferences/sosp/2015/current/2015-Monterey/126-lee-online.pdf)
- Resource-side preconditions make a write conditional on the current representation's validator. [RFC 9110, §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1) · [If-Match](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match)
- An effect recipient can check generation evidence to reject stale requests. [Burrows, The Chubby lock service, OSDI 2006 §2.4](https://static.usenix.org/events/osdi06/tech/full_papers/burrows/burrows_html/)
