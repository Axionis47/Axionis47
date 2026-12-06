# Memory

[Back to the wrapping layer](../README.md#the-wrapping-layer)

A run can reuse evidence from an earlier run when the evidence still supports its next decision. The design question is **what the runtime must establish before a saved claim enters a request or supports a committed effect**.

## Scope and lifetime

- **Authoritative state.** Current record generations, source revisions, grants, and withdrawals for the requested scope.
- **Run state.** The phase, remaining budget, known evidence, pending work, and recorded disposition of one execution.
- **Record.** A logical key and generation, payload, source revision, scope, and validity rule.
- **Lineage.** The exact dependencies that support a derived block or a reused response.
- **Candidate.** An ID and generation proposed by lookup, which may still come from an old index.
- **Request context.** The ordered blocks actually sent with a specific model request.
- **Restore cut.** The required point in authoritative history through which the restored view must account for applicable changes.

Let the reference run `R` start with record `m₁` for claim key `k`, compatible record `n₁`, and an optional summary `s₁` derived from both. The source supports `m₁` at source revision `r₁`. A memory generation identifies a stored version. A source revision identifies the evidence it cites. Let `S = (M, L)`, where `M` is the authoritative state and `L` is the run state. The request `qₜ` delivers a projection of `S` to the model. The model returns `yₜ` and can propose a lookup, write, or finish.

The runtime admits `R` by binding the principal, scope, goal, deadline, call limit, and evidence budget. Its goal is verified completion of decision `D`, which requires the current value of `k`. The effect owner returns a receipt if the effect binds. The runtime records accepted, waiting, or incomplete and preserves unresolved operations. A historical decision can select a past revision under a separate authorized use.

**Release invariant.** Let `Bₜ` be the set of memory-dependent blocks sent in `qₜ`. Every block in `Bₜ` must be eligible for the principal and decision at release. For current use, check its active generation, source revision, scope, validity window, and every determining dependency. The empty set satisfies this rule at entry. Carry dependency versions into reused history and summaries. Withhold a current-use block when the runtime cannot establish its lineage.

**Effect invariant.** A current-dependent effect binds only if its required versions, authority, and time predicates still hold at commit. A request already sent stays historical. A runtime that cannot prove the commit conditions rebuilds from current evidence, waits, or records incomplete under the stop rule. [Context assembly and dependencies](context.md#assembly-and-dependencies) · [Guardrails at dispatch and commit](../evals-and-guardrails/guardrails.md#dispatch-and-commit)

![One open run checks active memory and its lineage at dispatch, then checks versions, authority and time again before a dependent effect commits.](../assets/memory/peer-invariants/scope.gif)

<details>
<summary>Still frame</summary>

![One open run checks active memory and its lineage at dispatch, then checks versions, authority and time again before a dependent effect commits.](../assets/memory/peer-invariants/scope-still.png)

</details>

## Recall into the deciding request

Lookup produces candidate references. The resolver reads the exact candidate generation. The assembler applies admission checks, selects blocks that fit the budget, and records what was sent. The runtime uses a coherent authority snapshot at release, or makes release conditional on the tested versions and reevaluates time predicates at release. If a grant expires at `G` and a record expires at `T`, both `t < G` and `t < T` must hold at release time `t`.

| Trigger for the same key and candidate set | First request | Where the checked memory arrives |
| --- | --- | --- |
| Runtime knows the key and need at admission | Run the lookup before the call. | `q₁` can carry `m₁` once the assembler admits it. |
| Query or need depends on the model's first response | `q₁` has the task and lookup contract. `y₁` proposes the lookup. | `q₂` can carry `m₁` in the resulting observation after the same checks. |

In either path, change only the grant after the lookup returns `m₁`. The sent request omits the payload and records why. A stale index hit, a budget omission, and a failed lookup should produce distinguishable dispositions within the allowed disclosure policy. If two candidate claims conflict, read the source authority or keep the claim unresolved. If `D` still needs evidence, the loop waits, uses an independent source, or stops incomplete. [Context assembly](context.md#assembly-and-dependencies)

![The matched lookup yields m₁ in the first request with runtime prefetch and in the second request with model lookup. Revocation before dispatch omits the evidence in either path.](../assets/memory/peer-invariants/recall.gif)

<details>
<summary>Still frame</summary>

![The matched lookup yields m₁ in the first request with runtime prefetch and in the second request with model lookup. Revocation before dispatch omits the evidence in either path.](../assets/memory/peer-invariants/recall-still.png)

</details>

## Create, update, and consolidate

The record in the reference starting state can come from a typed event or a model-proposed extraction. With typed evidence, code can supply the claim and source identity. When the claim must be interpreted from text, a model can propose a payload and evidence span. In both paths, the writer verifies the evidence and scope before publishing a generation. Bind an operation ID to its intent. A repeated request with the same identity and intent can obtain its authoritative disposition. A request that reuses the identity with a different intent is rejected.

**Mutation invariant.** A successful correction creates a fresh logical generation and advances the single current reference only from the generation the writer observed. Commit the success receipt with the generation advance, or use an equivalent atomic idempotency contract. The receipt identifies the operation, intent, and both generations. If a response is lost, resolve that operation with the writer. A version mismatch on a later attempt leaves the original outcome unresolved until its disposition is established.

While `R` is open, the source corrects the claim at `r₂`. The writer compares its expected generation `m₁` at commit.

| How the writer represents the correction | What changes | When the option fits |
| --- | --- | --- |
| Conditional replacement | Replace the stored payload and publish `m₂` with the new source revision in that transition. An old candidate for `m₁` cannot resolve as if it were `m₂`. | Historical payloads fall outside the retention requirements. Keep the generation and receipt needed to recognize stale references. |
| Append and advance | Write immutable `m₂` and conditionally advance the current pointer from `m₁` to `m₂`. An unpublished candidate stays outside current recall. | History, audit, or derivation needs earlier payloads under a scoped retention policy. |

Hold the correction and authorization fixed. If a second writer read `m₁` and arrives after `m₂` commits, reject its old predecessor condition. In either option a new lookup may admit `m₂` after verifying it. The old current-use evidence cannot cross the release boundary.

**Lineage invariant.** A published derivation records its determining versions. The writer rechecks those inputs at commit. Separate records let the next request verify each input. A summary can reduce delivered material when its joint contents are repeatedly needed and its dependencies are reconstructible. If a job proposes `s₁` from `m₁` and `n₁` and `m₁` changes before the summary binds, the writer rejects the commit against that input set or recomputes. An existing summary requires revalidation or rebuilding before use as current evidence.

![Both update paths commit a fresh current generation m₂ from m₁. The first replaces the stored payload and the second appends another version. A stale writer or summary fails its expected dependency check.](../assets/memory/peer-invariants/update.gif)

<details>
<summary>Still frame</summary>

![Both update paths commit a fresh current generation m₂ from m₁. The first replaces the stored payload and the second appends another version. A stale writer or summary fails its expected dependency check.](../assets/memory/peer-invariants/update-still.png)

</details>

## Withdraw, restore, and resume

Now withdraw the claim under an authorized scope. Hold the search query and old candidate hit fixed so the changed decision comes from authority. Expiry can also make the record ineligible while its bytes remain stored.

**Withdrawal invariant.** Once withdrawal is effective, subsequent release excludes affected payloads and any dependent block whose required lineage fails. The effect owner rechecks a dependent current proposal from a previously sent request. Physical cleanup of covered copies has its own evidence and completion condition.

Both acknowledgement policies publish ineligibility at the same boundary. A withdrawal acknowledgement can return the effective version change and report purge pending. A purge-required acknowledgement waits for covered cleanup receipts before reporting deletion complete. If withdrawal commits while `qₜ` is in flight, both policies withhold a later dependent current effect that fails the binding check. With purge receipts missing, only the withdrawal acknowledgement is justified.

**Restore invariant.** A restored view starts isolated. It may supply current evidence only when the runtime can account for every applicable update and withdrawal through the required authority cut. A live authority check establishes the current effect of intervening mutations for the exact evidence being released. Replay establishes coverage by applying each relevant mutation. At dispatch, bind the proof to the required current state and recheck time predicates. A restored copy has the same scope and lineage obligations as the original.

| Restore option | Evidence required to reopen recall |
| --- | --- |
| Live authority check | The authority verifies the exact candidate and each required dependency for the release scope. Each unchecked candidate stays ineligible for current use. |
| Replay to a verified cut | The controller proves complete, ordered coverage of applicable mutations from the snapshot through the cut. The release check binds to current authority or a fence that excludes later unaccounted changes. |

Restore an older snapshot whose index still nominates `m₁` and `s₁`. If replay has a gap before its highest observed position, that position cannot certify a cut. Keep the affected scope isolated or verify the exact candidates through the live authority. When those checks establish supersession or withdrawal, the next request omits both the old generation and the affected summary. Resume `D` with independent evidence when available, or record the unresolved stop.

**Next question.** How can a sharded restore prove coverage for a replay cut when dependent records and their withdrawal markers live in different partitions? Compare the proof each partition supplies and test which proposal is admitted when one partition lags.

![A withdrawal blocks a current-dependent effect from a sent request. A stale restored index still returns the raw record and its summary. A replay gap keeps restore isolated, and current verification withholds both.](../assets/memory/peer-invariants/restore.gif)

<details>
<summary>Still frame</summary>

![A withdrawal blocks a current-dependent effect from a sent request. A stale restored index still returns the raw record and its summary. A replay gap keeps restore isolated, and current verification withholds both.](../assets/memory/peer-invariants/restore-still.png)

</details>

## References

- State, available actions, successor, initial state, and goal test. [UC Berkeley CS188, Fall 2023, Note 2](https://inst.eecs.berkeley.edu/~cs188/fa23/assets/notes/cs188-fa23-note02.pdf#page=1)
- Fixed retrieval and model-requested archive lookup in a common retrieval setting. [Packer et al., MemGPT v2, §§2 and 3.2.1](https://arxiv.org/pdf/2310.08560v2)
- Candidate extraction and proposed memory operations. The writer's guarantees here are design conditions for this reference system. [Chhikara et al., Mem0 v1, §2.1 and Appendix B](https://arxiv.org/html/2504.19413v1#S2.SS1)
- Vocabulary for derivation and invalidation. [W3C PROV-O, §3.2](https://www.w3.org/TR/prov-o/#wasDerivedFrom)
- Base snapshot recovery with continuous log coverage to a selected recovery target. [PostgreSQL 17, §25.3](https://www.postgresql.org/docs/17/continuous-archiving.html#BACKUP-PITR-RECOVERY)
- Behavior of deletion markers and lagging replicas. [Apache Cassandra, Tombstones](https://cassandra.apache.org/doc/stable/cassandra/managing/operating/compaction/tombstones.html)
