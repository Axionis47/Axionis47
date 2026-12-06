# Artifacts

[Back to the chapter](../README.md#production-and-ops)

## Decision map

Which version of a work product can a later stage accept? The producer records an identity and the consumer checks that identity at the point of use. The required evidence depends on what acceptance means.

- **Artifact identity.** Pin a content digest or Resolve a mutable name. Pin and verify a digest for an exact handoff. When the consumer must read the latest revision, treat the resolved revision as a fresh handoff and validate it.
- **Evidence of origin.** Verify byte identity or Verify linked provenance. A digest check establishes that the bytes match. Claims about who produced them or which inputs were used need provenance bound to the same identity.
- **Inspection over time.** Retain the bytes or Retain reconstruction inputs. Reconstruction supports the original handoff claim only when the recovered bytes verify against the recorded identity.

If the bytes match the expected digest but the provenance identifies another artifact, the byte check passes and the claimed origin remains unresolved.

![Decision map for artifacts, showing the immediate choices and their options.](../assets/decision-maps/artifacts.png)

## Verify the artifact at the point of use

Pin each work product that a later stage or reviewer needs to inspect the accepted result. Keep the logical name for discovery. Give the consumer the exact version, the expected digest, and the evidence for accepting that version.

Let stage `A` produce bytes `x₁`. The store assigns `v₁`, a locator scoped to the store and object that resolves to an immutable revision. An authorized verifier evaluates the stored bytes against the acceptance policy and records verdict `q₁` with its issuer, policy revision, outcome, and exact binding `(v₁, H, d₁)`. Here `d₁ = H(x₁)` and `H` hashes the stored bytes before parsing or conversion. Provenance `p₁` identifies the producer, run, stage execution, and required input versions. A trusted write receipt connects that authenticated execution and digest to stored revision `v₁`. Keep the receipt with the pinned provenance evidence. The verifier checks the provenance issuer, the subject digest, the execution binding in the receipt, and the required inputs.

**Invariant.** Every published result durably binds an immutable artifact version and expected digest to a verified provenance record and a passing verdict valid under the acceptance policy at publication. Each input admission binds to the same verified snapshot. Each delivery under that admission supplies those bytes or the snapshot's immutable handle. The lookup in a resumed run starts from the recorded result identity.

1. **Stage and validate.** Store `v₁` and its evidence. The verifier evaluates the pinned revision and records the verdict. The publisher checks that the revision is retrievable under the intended scope. Protect the revision and evidence from collection while publication is pending.
2. **Publish.** At commit, the authorized publisher checks the expected pending result revision and the current applicable policy, including the issuer's authority. The commit requires an authentic passing verdict `q₁` issued under that policy by a verifier currently authorized for that scope. It must bind `(v₁, H, d₁)`. The commit also requires verified provenance `p₁` for the execution that wrote that revision. The commit compares the policy and authority revisions used for that decision in the same transition that releases the pending result. The publisher commits result `R₁` and `(v₁, H, d₁, q₁, p₁)` as one durable record, which releases the result to consumers. A crash before that commit leaves a staged object. After an ambiguous response, look up `R₁` in the authoritative record. A retry with the same binding can reuse that receipt, while a conflicting binding needs a separate result revision.
3. **Admit the input.** The runtime resolves `v₁` under stage `B`'s authority. For the retrieved byte sequence `y`, it verifies the locator and checks the actual digest `H(y)` against trusted `d₁` from `R₁`. The runtime commits the admission with the input binding and releases only the verified snapshot or its immutable handle. Enforce access at the release boundary, with a fresh check or a grant valid through release. After delivery, the receiving boundary records an input receipt for the stage attempt with the supplied result, version, and digest. If only the admission is recorded, delivery remains unresolved.

There is no published binding or admitted input initially. Staging leaves the published state unchanged. The publication commit introduces the complete binding in one transition only when the current checks pass. A later result or alias update can append a new binding without changing the earlier one. Admission preserves the property by tying the check and release to the same snapshot. A failed identity, digest, or authority check sends the input to the stage's rejection or recovery path.

Hold `v₁`, `d₁`, `p₁`, the verifier, and the current policy fixed. A passing `q₁` permits publication once the other commit checks pass. Change the verdict to fail for the same revision and digest, and the commit rejects it. The outcome in the verdict is the first differing field. The result stays unpublished. A passing verdict from an issuer outside the permitted scope is also rejected at commit.

### Follow a name that changed

Begin with alias `n → v₁` and published result `R₁`. A later execution stores distinct bytes `x₂` at `v₂` with `d₂ = H(x₂)`, where `d₂ ≠ d₁`, and retargets `n → v₂`. The arrows show successful publication followed by the two lookup paths available when `B` resumes.

```mermaid
flowchart TD
    A["Stage A stores x₁ at v₁"] --> P["Publisher commits R₁ with v₁, d₁, q₁, p₁"]
    P --> B["Stage B resumes R₁"]
    B -->|Pinned locator v₁| V1["Store returns v₁ and x₁"]
    B -->|Mutable alias n| N["Alias now points to v₂"]
    N --> V2["Store returns v₂ and x₂"]
    V1 -->|Version and digest match| Y["Admit the verified snapshot"]
    Y --> D["Deliver that snapshot to stage B"]
    D --> E["Receiver records R₁, v₁, d₁"]
    V2 -->|Version and digest differ| F["Reject the input"]
```

With current access to both revisions and the same expected digest, the first difference is the version returned by lookup. The pinned path returns `v₁` and yields an input receipt for `v₁,d₁`. The alias path resolves the wrong artifact for `R₁`. Its returned version and recomputed `d₂` expose the mismatch before delivery. When a stage needs the latest eligible artifact, select it under current policy and pin it as a new input.

### Resume with partial evidence

| Claim | Evidence the verifier needs |
| --- | --- |
| Which bytes passed validation | The committed result names the passing verdict, its issuer and policy revision, and the version and expected digest it covers. Recomputing a matching digest supports byte equality under the hash assumptions. |
| Which input reached the consumer | A receipt from the input boundary names the result and the verified version and digest actually supplied. |
| Which execution and inputs produced the artifact | Trusted provenance matches the subject digest and identifies the required execution and inputs. The write receipt binds that execution to the stored revision. With only the digest, provenance remains unresolved. |
| Whether a reviewer can inspect it now | The pinned version and evidence remain available under current access and retention rules. |

If another execution writes the same bytes at a different revision, the subject digest still matches. Its write receipt names the other execution. The verifier rejects the earlier execution's provenance for that revision.

Preserve the version and evidence for the promised inspection period. An expired revision or revoked grant leaves current inspection unresolved. Use the stage's recovery path. A recreated object can match the earlier digest and has its own execution provenance.

| Representation | What it owns or provides |
| --- | --- |
| Authoritative service state | Current resource values and evidence of committed effects. |
| Durable run state | Position, budgets, approved scope, revisions, pending operations, and recorded decisions. |
| Artifact | Versioned work product or evidence, with identity, provenance, ownership, and access policy. |
| Model context | The selected representation of instructions and evidence at a particular turn. |
| Memory and caches | Scoped recall or reuse under their own freshness and access rules. |

Retain outstanding obligations and exact artifact references when summarizing the run. Rebuild the request from current eligibility and the relevant recorded versions on resume. [Context assembly](../wrapping-layer/context.md#assembly-and-dependencies) · [Memory scope](../wrapping-layer/memory.md#scope-and-lifetime)

## References

- Inductive assertions for initial state and transition preservation, section II. [Lamport, Proving the Correctness of Multiprocess Programs, 1977](https://lamport.azurewebsites.net/pubs/proving.pdf)
- Byte representation, algorithm-qualified content digests, and independent digest verification. [OCI Image Specification v1.1.0, Content Descriptors](https://raw.githubusercontent.com/opencontainers/image-spec/v1.1.0/descriptor.md)
- Names and digest addresses as distinct references. [OCI Distribution Specification v1.1.1, Definitions](https://github.com/opencontainers/distribution-spec/blob/v1.1.1/spec.md#definitions)
- Subject, producer, invocation, and input metadata for build artifacts. [SLSA v1.2, Build Provenance](https://slsa.dev/spec/v1.2/build-provenance)
- Trust, subject digest, and expectation checks. [SLSA v1.2, Verifying Artifacts](https://slsa.dev/spec/v1.2/verifying-artifacts)
