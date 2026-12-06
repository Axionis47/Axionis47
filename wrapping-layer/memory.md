# Memory

[Back to the wrapping layer](../README.md#the-wrapping-layer)

## Decision map

What information should survive a run, and when may a later run use it as evidence? A retained item needs an owner, provenance, and a validity rule. A later run applies those rules before relying on the item.

**What survives.** Compare **Source-linked item** with **Derived item with lineage**. An independent item keeps its original evidence reference. A consolidated item must preserve the dependencies that can change its meaning or validity.

**Recall eligibility.** Compare **Relevance alone** with **Scope and revision check**. Ranking finds candidates. The consumer checks whether the source revision and access scope make a candidate eligible for the current decision.

**Conflict handling.** Compare **Reread the source** with **Keep the conflict unresolved**. Use an authoritative read to resolve competing values when available. An unresolved conflict may require another observation before choosing.

Suppose an item was derived from source revision v1, then the source moves to v2. It can still be relevant to the query. If recall requires current evidence, the consumer uses the lineage link to withhold it or reread the source.

![Decision map for memory, showing the immediate choices and their options.](../assets/decision-maps/memory.png)

## When can a later run rely on a record?

Decide what a later run must verify before treating a saved claim as current. The source authority determines the value for claim key `k`. A memory record `m` is a durable artifact that carries a value and the evidence it came from. Run `R₁` observes value `x` at source revision `r₁`. The memory writer saves `m₁` with `k`, `x`, a reference to the evidence at `r₁`, the owner, the permitted scope `S`, and an expiry time `T`. The memory store tracks the record's status separately from the source revision. Run `R₂` asks for `k` on behalf of an authenticated principal, in scope `S`, for decision `D`.

**Recall invariant.** Whenever the context builder releases a record as a current fact, the record is active and unexpired, the reader may use it for `D` in the requested scope, and its evidence supports the claim at the source revision required by `D`. Here `D` requires the authoritative revision at release. A historical decision can request a past revision under its own access and retention rules.

With an empty store there is nothing to admit. A write creates a candidate. Only the recall policy can admit it as current, using the record status, permission, clock, and revision checks. Corrections and revocations change the state those checks read. Expiry takes effect at `T`, even if cleanup runs later. Use a consistent snapshot of the record, grant, source revision, and clock taken at release. If the policy checks those fields earlier, make release atomic with verifying that all checked versions still match and reevaluating every time-dependent eligibility rule at release time `t`. This includes `t < T` for record expiry and `t < G` if the grant expires at `G`. An effect that requires freshness beyond that snapshot checks the relevant versions at its own boundary. [Guardrails at dispatch and commit](../evals-and-guardrails/guardrails.md#dispatch-and-commit)

### Follow a changed dependency

The same symbolic item takes these paths. `m₂` is a replacement for the same key, supported by value `y` at a corrected source revision `r₂`.

| Transition | Component and evidence | What the next run can do |
| --- | --- | --- |
| Write `m₁` | The writer verifies the scoped grant and binds `x` to evidence at `r₁`. The store records the revision and write receipt. | A later lookup can find `m₁`. |
| Recall before `T` | The policy checks that `m₁` is active, the reader can use it in `S`, and the source still reports `r₁`. The context builder records `k`, the admitted revision, and the evidence reference. | `R₂` can use `x` for `D` at that snapshot. |
| Correct the source to `r₂` before recall | The same lookup returns `m₁` before `T`, with the same scope and relevance. The authoritative revision is now `r₂`. This is the first differing field at admission. | Withhold `x` as current. Read the source, verify `y`, and write `m₂` if it qualifies for reuse. Continue using `y` once it meets the decision's evidence requirement. |
| Revoke access to the item in `S` | The policy consults the effective grant. `m₂` may still match the source revision. | Withhold the item from the revoked reader and defer the dependent decision or use an independent fallback. |
| Reach the active record's expiry | The policy compares the release time with that record's expiry. | Reacquire evidence if permitted, or leave the claim unresolved. |

A policy that checks age and scope alone takes the reuse path in both recall cases. A revision check distinguishes them. An invalidation feed can supply this evidence when it covers the relevant changes and is known to be current through the deciding snapshot. If coverage or ordering is uncertain, check with the authority. If that check is unavailable, withhold the current claim.

### Resolve conflicting candidates

If records propose different values for the same claim, scope, and applicable time, ask the source authority for an observation or an authorized principal to settle the claim for that scope. Keep an unresolved result if the evidence is equivocal or the authority is unavailable. The context builder can pass that status without presenting either value as current. A step that requires the claim then waits or takes a fallback independent of it.

## Scope and lifetime

Set scope from the authorized intended use. An exception for `R₁` stays within `R₁`. A grant for `S` can carry the item into `R₂` when `R₂` belongs to `S` and the use is allowed. Choose the useful recall window and the retention period separately. A retained historical record still needs an authorized use and an applicable time. [Run state, artifacts, context, and memory](../production-and-ops/artifacts.md)

## Storage

Start with an exact lookup keyed by claim and scope in a versioned store. A file can serve a single writer. Concurrent writers need a way to serialize changes to the same item or reject a write based on an outdated record version. Where open-ended recall justifies a search index, have each hit resolve to a record ID and version in the store. The recall policy checks that record before its payload reaches the context builder.

## Write policy

An explicit save, confirmed scoped assertion, or reusable decision can trigger a write. For a typed source event, map the known fields directly and deduplicate by claim key, scope, and source event identity. For free text, a model can propose a claim, scope, and source span. Verify the binding before the writer admits a record. An ambiguous scope or unsupported inference stays a candidate until there is evidence to resolve it.

## Recall policy

Use the exact key when the next step names a claim. For open-ended recall, use lexical or semantic search to propose candidates within the permitted search scope. Relevance ranks how closely a candidate bears on `D`. Recency ranks by elapsed time since an event or access. An older relevant item can remain valid, and a recently accessed item can already be stale. Favor semantic search when it improves the rate of needed evidence found without raising the rate of inadmissible claims released. Keep the same admission checks for either lookup. [Retrieval ranking](context.md#ranking)

## Consolidation

Merge repeated claims only after matching their subject, scope, and applicability. Preserve each dependency needed to verify a derived claim. On correction, have the store mark the previous record superseded when it activates the replacement. Commit the change only if the current record version still matches the writer's input. A model can propose duplicates or contradictions. The writer resolves their status against the evidence and authorization.

## Moving on

Pass the accepted decision, its conditions, and the evidence revision to the next step. Save unresolved obligations in run state and stop carrying scratch context once the step no longer needs it. On resume, recheck a retained claim when the new step requires current evidence. [Context freshness and compression](context.md#freshness-and-compression)

## Expiration and forgetting

Stop current recall at expiry or revocation. A deletion also removes the representations covered by the retention policy, such as search entries and cached copies, and prevents an older copy from restoring the item. Check current eligibility while cleanup is pending. Over a fixed interval of runs, compare verified useful recalls with source reads avoided, and count bytes retained across the store and its copies, revision checks per recall, and cleanup work per correction or deletion. Retain the item only as long as the verified reuse or a required historical use justifies that work.

**Proposed check.** Replay the table with a duplicate write, an index hit on `m₁` after the source advances, a revoked reader, and an unresolved conflict. In both expiry cases, let the preliminary checks succeed and hold every checked version fixed. First hold the grant valid through `T` and attempt release at `t = T`. Withhold the record as expired. Then use a grant that expires at `G < T`, check before `G`, and attempt release at `t = G`. Withhold the still-unexpired record because the grant has expired. Inspect the context and next transition as well as the store. The expected evidence is a single record for the repeated event, no stale or unauthorized value released as current, and a deferred decision or independent fallback when the claim remains unresolved.

## References

- Provenance vocabulary for derivation, revision, and invalidation. These relations describe lineage. The recall policy in this note defines the admission rule. [W3C PROV-O Recommendation, 30 April 2013](https://www.w3.org/TR/2013/REC-prov-o-20130430/#wasDerivedFrom)
- A protocol example in which invalidation reaches intervening caches on the write path. This limits what can be inferred about copies elsewhere. [HTTP Caching, RFC 9111 §4.4, June 2022](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.4)
- Extraction of candidate facts and model-selected update operations over retrieved neighbors. [Chhikara et al., Mem0, arXiv v1, §2.1](https://arxiv.org/html/2504.19413v1#S2.SS1)
- Recency, relevance, and importance as distinct ranking inputs in a simulated environment. [Park et al., Generative Agents, arXiv v2, §4.1](https://arxiv.org/html/2304.03442v2#S4.SS1)
- A progress file and versioned changes used together to resume work across sessions. [Anthropic, Effective harnesses for long-running agents, November 2025](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
