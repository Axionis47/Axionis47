# Memory

[Back to the wrapping layer](../README.md#the-wrapping-layer)

Memory lets a later run reuse evidence acquired by an earlier run. The design decision is **when a saved item can enter a particular model request and support its next action**. That choice depends on who triggers recall and what changes after the item was saved.

## Scope and lifetime

- **Record.** A versioned claim with a scope, status, and evidence reference. Record `m₁` binds claim key `k` to value `x` supported by source revision `r₁`.
- **Authoritative state.** The store owns record status and versions. The source owns the fact the record cites.
- **Lineage.** The exact record versions a derived record depends on. A summary can still carry a withdrawn claim after its input disappears from search.
- **Lookup result.** Candidate record IDs and versions, including any returned from an older index snapshot.
- **Context.** The ordered input blocks assembled for one call. The assembler records which evidence blocks it delivered in request `qₜ`. The model returns response `yₜ`.
- **Runtime.** The component that controls dispatch and accepts the result. The writer is the component authorized to commit memory changes.

The runtime admits a task by recording its scope, goal, required evidence, and stop rule. The reference decision `D` requires the current value of `k`. Before dispatch, the assembler checks that each memory block is active, usable by the principal for `D`, within its validity window, and supported by the applicable source revision and lineage. Check these conditions on one authoritative snapshot at release, or revalidate the relevant versions and time predicates at release. Carry dependency versions forward with reused responses and summaries, conservatively using all memory versions admitted to the originating request when a narrower lineage is unavailable. Apply the same admission check to that history. If lineage is unknown, omit the affected block for a current-use decision. [Context assembly and dependencies](context.md#assembly-and-dependencies)

A time-sensitive grant expiring at `G` and a record expiring at `T` both matter. At release time `t`, the time check is `t < G` and `t < T` when both deadlines apply. Retention governs how long the record is stored. A historical decision can specify a past revision and its own authorized use.

![At dispatch the runtime checks scope, revision and time. A stored record expires from recall at the deadline.](../assets/memory/scope.gif)

<details>
<summary>Still frame</summary>

![At dispatch the runtime checks scope, revision and time. A stored record expires from recall at the deadline.](../assets/memory/scope-still.png)

</details>

## How memory reaches a call

Hold the task, store, candidate, admission rule, and evidence budget fixed. Start with an eligible `m₁` and a second candidate outside the allowed validity window. Change one choice, who triggers the lookup for `k`.

| Step | Runtime-triggered lookup | Model-requested lookup |
| --- | --- | --- |
| Trigger | The entry rule already knows `k` and runs the lookup before dispatch. | The first request `q₁` contains the task and lookup contract. Response `y₁` proposes a lookup for `k`. |
| Resolve | The runtime resolves both candidate IDs and applies the admission rule. | The runtime validates the proposal, resolves the same candidate IDs, then applies the same rule. |
| Deliver | The assembler includes `m₁` in `q₁` if it fits the evidence budget. | The assembler includes the observation with `m₁` in `q₂` if it fits the same budget. |
| Decide | The first response can use the delivered evidence. | The second response can use the delivered evidence. |

Use the entry rule when the key and need are known at admission. Use model-requested lookup when the key depends on interpreting the task or a previous observation. Exact lookup serves a known key. Ranked search can propose candidates for an open-ended query. An exact hit and a high score both leave the admission decision to the runtime.

If no eligible block fits, the runtime records the omission reason and can return that status to the model. If eligible claims conflict, verify against the source or keep the claim unresolved. A decision that requires the missing claim waits for evidence, takes a fallback independent of it, or stops incomplete under its limit. The model proposes completion. The runtime records acceptance when the required evidence holds, or records the external stop and its disposition.

![Matched paths show the eligible record in the first request after an entry-rule lookup and in the second request after a model-requested lookup.](../assets/memory/recall.gif)

<details>
<summary>Still frame</summary>

![Matched paths show the eligible record in the first request after an entry-rule lookup and in the second request after a model-requested lookup.](../assets/memory/recall-still.png)

</details>

## How memory changes across runs

Run `R₁` observes the source at `r₁`. Later runs use the current-claim rule above. The two trigger paths use the same lifecycle.

| Transition | Who acts and what changes | Evidence for the next call |
| --- | --- | --- |
| **Create** | A scoped save or source event triggers the writer. A model can propose a claim from text. The writer verifies its evidence and scope before activating `m₁`. | A write receipt names the committed version. A replay of the same source event can reuse its operation identity. |
| **Consolidate** | Given `m₁` and a second compatible record `n₁`, the writer can commit derived record `s₁` with lineage to both. It rechecks input versions and validity at commit. | A receipt records both dependencies. A late summary based on a changed input requires revalidation or recomputation. |
| **Update** | After a source correction to `r₂`, the writer installs `m₂` and marks `m₁` superseded in the same version-checked transition. | A request can use verified `m₂`. It withholds `s₁` as current until the affected dependency is revalidated or the summary is rebuilt. |
| **Expire** | At the deadline the admission rule withholds the record. Expiry can take effect while the bytes remain in storage. | The request records the omission even if its index returns the old entry. |
| **Delete** | An authorized delete causes the writer to withdraw the record from reuse. Apply its deletion state before accepting any restored copy. Clean up search entries, cached payloads, and derived copies as required by the retention policy. | A withdrawal receipt identifies the version and effective boundary. A separate cleanup receipt establishes which copies were removed. |

**Change the timing of deletion.** Suppose an old index still returns `s₁` after a withdrawal of `m₁`, while query, scope, score, and `s₁`'s own status stay fixed.

- **Withdrawal before dispatch.** The lineage check withholds `s₁` and the withdrawn input from the request. The omission record names the withdrawn dependency. The same rule covers inherited context, including earlier responses that repeated the claim.
- **Withdrawal after dispatch.** The already-sent request stays as delivered. Before accepting a result that relies on the withdrawn evidence for a current action or memory write, the runtime rechecks its dependencies. The effect commits only if the tested versions and time predicates still hold at its binding boundary. Otherwise the runtime withholds the effect and rebuilds or defers.

**Next question.** How should a restore establish that its deletion state is current before reopening recall when copies can lag? Compare a version check against the authority with a replayed withdrawal log and a verified progress marker. The deciding test is whether either design can admit a withdrawn input or dependent summary after restoring an older snapshot.

![A record is created, consolidated, corrected and expired. Withdrawal before dispatch omits its dependent summary. Withdrawal after dispatch withholds the dependent effect.](../assets/memory/lifecycle.gif)

<details>
<summary>Still frame</summary>

![A record is created, consolidated, corrected and expired. Withdrawal before dispatch omits its dependent summary. Withdrawal after dispatch withholds the dependent effect.](../assets/memory/lifecycle-still.png)

</details>

## References

- Fixed and model-directed retrieval in a shared retriever setting, and function calls into external memory. The task comparison concerns retrieval placement. [Packer et al., MemGPT, arXiv v2, §§2 and 3.2.1](https://arxiv.org/pdf/2310.08560v2)
- Candidate extraction and model-selected memory operations. The writer and acceptance checks above are the proposed design contract. [Chhikara et al., Mem0, arXiv v1, §2.1 and Appendix B](https://arxiv.org/html/2504.19413v1#S2.SS1)
- Provenance terms for derivation, revision, and invalidation. The recall policy above determines when a dependency affects admission. [W3C PROV-O, §3.2](https://www.w3.org/TR/prov-o/#wasDerivedFrom)
- An example of invalidation reaching caches along an observed write path. [HTTP Caching, RFC 9111 §4.4](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.4)
