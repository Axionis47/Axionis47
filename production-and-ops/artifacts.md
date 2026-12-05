# Artifacts

[Back to the chapter](../README.md#production-and-ops)

## Verify the artifact at the point of use

Keep the reference that a later stage or reviewer needs to recover the exact work product. A logical name can help locate a candidate. The handoff must establish which version the producer validated and which input the consumer used.

Let stage `A` validate bytes `x` at immutable version `v₁` with digest `d₁ = H(x)`. Record publication with the run and stage identity, version or content address, algorithm and digest over the defined byte representation, and reference to its verification. Publish the reference after the validated object is retrievable under the intended policy. Stage `B` resolves the pinned reference under current authority and checks the retrieved bytes against the trusted expected digest. Record `B`'s input version and digest at the boundary that actually passes those bytes or their verified immutable handle to the stage.

| Claim | Evidence the verifier needs |
| --- | --- |
| Which bytes the producer verified | Trusted validation and publication record binding the work product to `v₁,d₁`. |
| Which bytes the consumer used | The consumer's authoritative input record tied to that stage and the verified bytes. |
| Which execution and inputs produced the object | Trusted provenance with a matching subject digest and the required run, stage, producer, and material input evidence. |
| Whether the evidence can be inspected now | Current access and retention checks, plus a successfully resolved version. |

### Follow a name that changed

Hold the same handoff, expected digest and access rule fixed. If a logical name is retargeted to `v₂` before `B` resolves it, a read through that name can return different bytes. A digest check against `d₁` rejects the mismatch. An authorized read of the pinned `v₁` can still succeed. When a task asks for the latest eligible version instead, make and verify a fresh selection, then pin it for that stage. A successful publication alone does not show that a consumer observed that version.

### Resume with partial evidence

Under the digest algorithm's assumptions, recomputing a match against a trusted expected digest can establish content equality at the defined byte boundary. The same bytes may have been produced by different executions. A matching digest cannot identify which execution produced them or which inputs it used. Check the provenance authority and subject binding before making either claim. If the object has expired or access was revoked, retain only the evidence that policy permits and mark the missing verification unresolved. Use the recovery path declared for the stage. A recreated object can be compared to the original digest while its new provenance remains a separate record.

| Representation | What it owns or provides |
| --- | --- |
| Authoritative service state | Current resource values and evidence of committed effects. |
| Durable run state | Position, budgets, approved scope, revisions, pending operations, and recorded decisions. |
| Artifact | Versioned evidence or work product, with identity, provenance, ownership, and access policy. |
| Model context | The selected representation of instructions and evidence at a particular turn. |
| Memory and caches | Scoped recall or reuse under their own freshness and access rules. |

Preserve artifact references and exact versions when a reviewer or resumed run needs to recover the same evidence. Keep model-visible summaries small enough to use and retain explicit outstanding obligations and references. Rebuild the request from current eligibility and the relevant recorded versions when the run resumes. [Context assembly](../wrapping-layer/context.md#assembly-and-dependencies) · [Memory scope](../wrapping-layer/memory.md#scope-and-lifetime)

## References

- Content identity and checking the retrieved byte representation. [OCI Image Specification v1.1.0, Content Descriptors](https://raw.githubusercontent.com/opencontainers/image-spec/v1.1.0/descriptor.md)
- Subject and execution metadata for build artifacts. [SLSA v1.1 provenance](https://slsa.dev/spec/v1.1/provenance)
- Separate trust, subject digest, and expectation checks. [SLSA v1.1, Verifying artifacts](https://slsa.dev/spec/v1.1/verifying-artifacts)
