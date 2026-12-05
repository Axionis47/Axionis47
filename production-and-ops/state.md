# State and checkpoints

[Back to the chapter](../README.md#production-and-ops)

## Preserve the evidence the next decision needs

Keep three records distinct. The model sees a projection and can propose an action or completion. The durable run record owns progression and outstanding obligations. The effect owner determines what happened to its resource. Link their observations by operation identity and relevant revisions.

| Decision | State that must survive |
| --- | --- |
| Checkpoint position | The run phase, expected revision, outstanding obligations, and an authorized wake condition where relevant. |
| Pending effect | A stable operation identity, target, normalized intended effect or recoverable reference, and applicable revision and authorization binding. |
| Outcome | The authoritative disposition and a durable reference to evidence that establishes it. |
| Recovery horizon | Which facts and versions a resumed owner may still access. |

### Checkpoint before release

Let the runtime prepare `A` at revision `v`. Admit it by conditionally persisting a pending record under stable identity `a`, then release it. After a crash, two histories can leave that same record. In one, dispatch never reached the target. In the other, the target committed and the response was lost.

```text
durable pending a → release fails                    → pending a
durable pending a → target commits → receipt is lost → pending a
```

The record gives recovery a question to ask the effect owner. Verify a receipt or another decisive disposition for `a` before advancing. An unavailable receipt leaves the result unresolved unless the target contract gives its absence a reliable meaning. The pending record proves intent and may mark a possible dispatch. It cannot prove a commit.

### Compare and commit at the owning boundary

Hold two workers' starting revision `v` and competing proposals fixed. If both check `v` before the write, they can both pass before either commits. If the state owner checks `v` and advances the revision in one guarded transition, the second attempt is stale after the first succeeds. Where ownership can change, check the applicable generation at that boundary. An external target may require separate admission and effect checks.

### Reconcile before accepting completion

A model projection can say complete while the durable phase still says pending. Even if the target now has the desired value, another operation may have produced it. If acceptance requires the effect of `a`, verify identity-specific target evidence. Check all remaining obligations before conditionally recording completion. Rebuild the projection from the accepted record. If the authoritative evidence cannot be obtained, keep the outcome unresolved.

Checkpoint where losing the current position would invalidate a handoff, repeat expensive work, or obscure whether a consequential effect may have happened. Before dispatch, persist the operation identity, intended effect, relevant revisions, approval binding, and current phase. After execution, persist the validated outcome and receipt reference. At waits, retain the pending obligation and which event can resume it. Track the time and writes required for checkpointing, lost work after interruption, and whether artifacts can be reopened under the resumed identity. [Workflow event history](https://docs.temporal.io/encyclopedia/event-history)

## Concurrency and evolution

State changes can arrive during a wait, retry, or model switch. Check expected revisions at the authoritative write boundary, and check cancellation where it can still prevent commitment. A lease limits concurrency only within its stated ownership and expiry conditions. On resume, retain old decisions and the versions that explain them, then recheck the authority and current preconditions for future effects. Define who owns resolution if an already committed effect needs compensation. [Conditional writes](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) · [State access](../evals-and-guardrails/guardrails.md#state-access)

## References

- Durable operation identity, completion evidence, and retry retention. [Implementing Linearizability at Large Scale and Low Latency, SOSP 2015 §§3–4](https://www.sigops.org/s/conferences/sosp/2015/current/2015-Monterey/126-lee-online.pdf).
- Resource-side revision preconditions. [RFC 9110, §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1).
- Generation evidence validated at an effect recipient. [The Chubby lock service, OSDI 2006 §2.4](https://static.usenix.org/events/osdi06/tech/full_papers/burrows/burrows_html/).
