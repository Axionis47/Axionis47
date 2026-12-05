# Memory

[Back to the wrapping layer](../README.md#the-wrapping-layer)

## When can a later run rely on a record?

Choose the authority and validity rule for using a saved assertion. A memory hit supplies a candidate. The recall policy decides whether the candidate may become evidence for this run.

Let run `R₁` observe value `x` at source revision `r₁`. An authorized writer stores record `m` with its identity, owner, allowed scope, source reference, revision, and validity rule. Later, `R₂` supplies an authenticated identity, requested scope, and decision requirement. The record may support a current-state decision when the reader is authorized, the record applies to that decision, and the available evidence establishes its validity. Hold the value and source revision fixed. A run-only grant stops `m` at the boundary of `R₁`. An authorized grant for the scope of `R₂` can permit reuse if the other conditions hold.

| Peer decision | What changes the choice |
| --- | --- |
| Ownership and scope | A permitted later reader needs authorization for this use. |
| Write and consolidation | Merge compatible claims only after establishing subject and scope. Preserve the evidence needed to check every material dependency. |
| Recall and eligibility | Keep relevance and ranking separate from authority, applicability, and currency. |
| Provenance and revision | Record which inputs produced the assertion and which revision supports it. |
| Expiry, correction, and deletion | Check eligibility at recall. Apply each event's retention policy to the stored record and its recall representations. |

### Follow a changed dependency

```text
R₁ observes x at r₁ → writer records m derived from r₁
source advances to r₂ → R₂ recalls same m, still within its age limit
age and scope alone → old assertion may enter the decision as current
revision check with lineage → refresh, recompute, or withhold m
```

A lineage relation helps the recall policy identify the changed input. The policy still has to enforce its validity rule. A change notification can invalidate dependent records if the deciding path sees a sufficiently current invalidation view. If notification coverage or ordering is uncertain, compare the relevant revisions with the authority or withhold the record for current use. When an effect requires freshness, check the required revision at its boundary. Historical use has a different acceptance rule.

### Resolve conflicting candidates

If two eligible records disagree about the same claim and applicable time, preserve the disagreement. Ask the source authority for a current observation or an authorized principal for a scoped decision. When neither is available, mark the claim unresolved and defer the dependent transition or use a fallback independent of the claim. After resolution, bind the selected value to the new evidence and apply the correction policy.

The harness listens for events such as a confirmed preference, a step that needs prior evidence, or a completed task. The memory policy decides whether to save, recall, update, retire, or take no action. The result of recall is a selection the context builder can use for the next model call.

## Scope and lifetime

Start with who will use the information next. A formatting exception for this report belongs to the current run. A standing rule for weekly reports can live at project scope. A personal preference may apply across projects if the user intends that scope. Give each record an owner or scope, a source, and a way to tell whether it is current. Use that scope when writing and when retrieving. [Run state, artifacts, context, and memory](../production-and-ops/artifacts.md)

## Storage

Files are a natural starting point for a local agent. Markdown works for project notes people also read. JSON files work for small records with predictable fields. A keyed store or relational database helps when several workers need scoped queries and concurrent updates. A search index can help find candidates by meaning, with each hit pointing back to the stored record. Long-running coding harnesses can use progress files alongside versioned artifacts. [Anthropic's progress-file example](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)

An illustrative record for a standing project preference carries the value and where it came from.

```json
{
  "scope": "project:reporting",
  "key": "weekly_report_timezone",
  "value": "UTC",
  "source_ref": "event:message-17",
  "version": 1,
  "status": "active"
}
```

## Write policy

Run the write policy after an explicit save request, a confirmed preference or decision, or a task milestone that produced reusable information. A model can extract a candidate. Check its scope, source, and likely future use before storing it. A request to use local time for one report stays in that run. An instruction to use UTC for all weekly reports can create a project memory. Use the stable record key and source reference to recognize a repeated event. [Mem0 on extracting candidates and deciding which changes to make](https://arxiv.org/html/2504.19413v1)

## Recall policy

Trigger lookup when a step needs prior information. The context builder might look up the reporting timezone before drafting the next weekly report. Use an exact lookup for a known key. For an open-ended question, search for candidates and check that each one is relevant to the decision. Apply owner, scope, and validity checks before inserting the selected entries into context. If a step depends on an uncertain or stale memory, check its source or ask for clarification. [Dynamic recall in Generative Agents](https://arxiv.org/html/2304.03442v2)

## Consolidation

Consolidate when a new candidate overlaps an existing record or a scheduled pass finds duplicate records. Match the entity and scope before merging. An identical preference can leave the record as it is. A confirmed change can create a new current version and supersede the old one. Conflicting evidence can stay open until a trusted source resolves it. Keep references to the evidence behind any merged record. [Mem0 on add, update, delete, and no-change decisions](https://arxiv.org/html/2504.19413v1)

## Moving on

When a step settles a decision, pass the decision and its conditions to the next step. Keep a source reference for verification. The next step can release the earlier working context once it has the information it needs. When the task closes or the objective changes, stop automatically loading its scratch work. Save the result and any unresolved obligations in run state. Consider promotion to longer-lived memory only for information that passes the write policy. [Context freshness and compression](context.md#freshness-and-compression)

## Expiration and forgetting

Trigger a review when a validity window ends, a source changes, a trusted correction arrives, or someone requests deletion. Expired or superseded entries drop out of normal recall. When the retention policy allows historical lookup, keep the old record with its validity period. When deletion applies, remove the record from the store and clear any search or cache copies used to recall it.

Check the lifecycle with successive tasks. Set a project preference, repeat the same instruction, use a one-time exception, then change the standing preference. Verify that retrieval finds the current value, the duplicate did not create another entry, and the exception did not carry into the next task. Close the task and check that its scratch work is gone from new model requests.

## References

- Provenance relations for derivation, revision, and invalidation. [W3C PROV-O Recommendation, 30 April 2013](https://www.w3.org/TR/2013/REC-prov-o-20130430/#wasDerivedFrom)
- A protocol example of invalidation with limited propagation coverage. [HTTP Caching, RFC 9111 §4.4](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.4)
