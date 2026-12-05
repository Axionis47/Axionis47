# Artifacts

[Back to the chapter](README.md)

| Representation | What it owns or provides |
| --- | --- |
| Authoritative service state | Current resource values and evidence of committed effects. |
| Durable run state | Position, budgets, approved scope, revisions, pending operations, and recorded decisions. |
| Artifact | Versioned evidence or work product, with identity, provenance, ownership, and access policy. |
| Model context | The selected representation of instructions and evidence at a particular turn. |
| Memory and caches | Scoped recall or reuse under their own freshness and access rules. |

Preserve artifact references and exact versions when a reviewer or resumed run needs to recover the same evidence. Keep model-visible summaries small enough to use and retain explicit outstanding obligations and references. Rebuild the request from current eligibility and the relevant recorded versions when the run resumes. [Context assembly](../02-wrapping-layer/knowledge/context-management.md#assembly-and-dependencies) · [Memory scope](../02-wrapping-layer/memory.md#scope-and-lifetime)
