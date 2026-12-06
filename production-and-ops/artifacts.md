# Artifacts

[Back to the chapter](../README.md#production-and-ops)

A downstream stage needs a stable answer to which bytes it used and which evidence justified that use.

## Verify the artifact at the point of use

- **Artifact revision.** An immutable observable revision of a work product, named by a stable locator and expected algorithm-qualified digest.
- **Provenance.** Authenticated evidence binding artifact bytes to a producing execution and required inputs.
- **Acceptance verdict.** A verifier's checked decision and policy version tied to a precise revision and digest.
- **Handoff.** Published result, permitted consumer scope, and required artifact evidence pinned to one version.
- **Consumption receipt.** The downstream stage's record that selects and uses an accepted exact revision.

A producer writes bytes x₁ as immutable revision v₁ and records its digest d₁ under algorithm H. The verifier evaluates that version under policy P and connects the authenticated producer, run, and required inputs to the same version. Compute H over the stored bytes before parsing or conversion. A matching digest verifies byte identity to the expected digest. Origin requires authenticated evidence for the producing execution.

The publisher conditionally commits the passing verdict, verified provenance, immutable revision, expected digest, and permitted scope as one result record. The condition includes the policy and authorizer versions used for release. A staged upload can exist before the publication commit without being an accepted result. Keep the staged evidence available through that commit.

![Store immutable bytes and their digest. Verify bytes and provenance against the policy. Publish the pinned version only with the passing verdict and allowed scope.](../assets/entry-replays/artifacts/01.gif)

<details>
<summary>Still frame</summary>

![Store immutable bytes and their digest. Verify bytes and provenance against the policy. Publish the pinned version only with the passing verdict and allowed scope.](../assets/entry-replays/artifacts/01-still.png)

</details>

## Follow a name that changed

Stage B starts with the published v₁ and d₁. Hold the accepted result, expected digest, policy and consumer fixed. Change only the directory alias.

| At downstream dispatch | Outcome |
| --- | --- |
| Alias still points to v₁. | Resolving the alias or the pinned handle can retrieve the expected version. The consumer checks the bytes and scope. |
| Alias now points to v₂. | The consumer with a pinned handle still checks v₁ against d₁ or reports unavailable. Alias-only delivery can fetch different bytes. |

The consumer records which version the selected attempt actually used. A pinned digest plus missing or untrusted origin supports the matching-byte claim, while the producing-run claim remains unresolved and required provenance can block use. A latest-version policy may approve v₂ through a fresh version-specific verification and handoff.

On restart, the run starts with the same recorded result reference. A reconstructed copy is usable as the accepted version only if it matches the pinned digest and all required evidence remains accessible. No match leaves that dependency unresolved.

[Context assembly](../wrapping-layer/context.md#assembly-and-dependencies) · [Memory scope](../wrapping-layer/memory.md#scope-and-lifetime)

![Both consumers are expected to use artifact v₁ with digest d₁. After alias movement, a pinned lookup retains v₁, while a bare alias exposes v₂ and a verifying consumer must withhold.](../assets/entry-replays/artifacts/02.gif)

<details>
<summary>Still frame</summary>

![Both consumers are expected to use artifact v₁ with digest d₁. After alias movement, a pinned lookup retains v₁, while a bare alias exposes v₂ and a verifying consumer must withhold.](../assets/entry-replays/artifacts/02-still.png)

</details>

## References

- [OCI Image Specification v1.1.1, Content Descriptors](https://raw.githubusercontent.com/opencontainers/image-spec/v1.1.1/descriptor.md). Content descriptors qualify their digest by algorithm.
- [W3C PROV-DM, Generation and usage](https://www.w3.org/TR/prov-dm/#concept-generation). The generating activity and the use of an input are separately identifiable provenance relations.
- [SLSA v1.2, Verifying artifacts](https://slsa.dev/spec/v1.2/verifying-artifacts). Verification binds a trusted provenance statement and a selected artifact digest.
