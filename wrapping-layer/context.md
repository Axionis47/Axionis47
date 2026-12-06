# Context assembly and reconstruction

The next decision depends on which instructions and evidence the runtime actually delivers. A useful lookup, a retained summary, and a model-visible input each establish a different fact. The request manifest lets a reviewer locate where a necessary dependency was lost.

## Assembly and dependencies

- **Deciding call.** The invocation that proposes the next transition from the blocks delivered to it.
- **Required dependency.** A versioned instruction, fact, or exception needed to justify that transition.
- **Candidate.** An item found by lookup that still has to pass authorization and assembly checks.
- **Manifest.** The ordered request record with block identities, versions, and materialized content or immutable references.
- **Budget.** The input token allowance after reserving space for supported output.

Runtime binds a decision d to the task, instruction revision, allowed tools, and the evidence needed to decide d. For a decision that depends on rule A and exception E, the required dependency set is {A@3, E@7}. Use the expected tokenizer and reserve output space. If w(b) is the token cost of a materialized block b, the final ordered input has to fit the remaining allowance B, including the rendered format and tool definitions.

1. **Locate evidence.** The retriever records which authorized scope and source revision it searched, and the candidate IDs it returned. A lookup can miss E, or return a candidate that resolves to a different revision.
2. **Assemble a request.** The assembler assigns roles and order, materializes required blocks, and records both included and omitted IDs. Preserve instruction and observation roles while transforming content. Retain references to evidence supporting derived blocks and check access to that evidence when releasing derived content.
3. **Release or defer.** Runtime checks the actual materialized request for required versions, live authority, and fit. Dispatch records the exact ordered request after application-side transformations. When E is unavailable or exceeds the declared input allowance, defer d or choose a narrower decision that does not require E. A reference without the evidence does not satisfy this modeled deciding call.

### Retrieval and representation

Exact retrieval can resolve known references. Ranked retrieval can propose candidates for further evidence. Record queries, eligibility, candidates, and delivered IDs separately. Represent a source relation or exception in a form that makes its intended role visible at the boundary. Semantic validation and live authorization still belong to the component responsible for the corresponding effect. [Effect boundaries](../evals-and-guardrails/guardrails.md#dispatch-and-commit)

![Both decisions require A@3 and E@7. The first lane includes both. An exception unavailable to the second lane causes deferral.](../assets/entry-replays/context/01.gif)

<details>
<summary>Still frame</summary>

![Both decisions require A@3 and E@7. The first lane includes both. An exception unavailable to the second lane causes deferral.](../assets/entry-replays/context/01-still.png)

</details>

## Freshness and compression

Hold the task, allowed versions, and B fixed. Compare keeping E@7 inline through a conversation with compacting its history into a summary and a pinned reference. The compact arm restores the exact E@7 block before dispatch when the next decision needs it. The inline arm resolves the same dependency from retained content. The compact arm may save tokens on intervening calls that do not need E.

| Boundary | Retained block | Summary plus reference |
| --- | --- | --- |
| Prior context no longer fits | Keep E@7 and remove lower-priority blocks. | Produce the summary with a replacement map and retain E's pinned version. |
| Next decision needs E | Recheck access and required version on the retained content. | Resolve E@7, then apply the same access, revision, and fit checks. |
| Authority changes before release | Withhold the retained E even if the bytes remain in history. | Withhold the reloaded E even if lookup succeeded earlier. |

If a monitor sees a candidate for E but the sent manifest omits it, investigate resolution or assembly. If lookup never found it, test query and retrieval before changing compaction. Compare the same task and evidence with one variable changed at a time. Even a complete manifest can support a separate test of evidence position, since inclusion and use are separate claims.

### Reconstruction

Record ordering, roles, model settings, tool definitions, materialized block bytes or immutable references, and the transformations that produced the request. A digest can verify a recovered request under the same serialization. It cannot recover an unavailable source. [Artifact identity and retention](../production-and-ops/artifacts.md) · [Request contract](../model/request-contract.md)

**Next question.** Hold retrieval and ordering fixed and measure the last step that observed a required exception after compaction. This distinguishes an assembly defect from a model that received the exception but failed to apply it.

![An exact retained exception and an exact reloaded exception initially support the same decision. A later scope change blocks both releases while the bytes or reference remain.](../assets/entry-replays/context/02.gif)

<details>
<summary>Still frame</summary>

![An exact retained exception and an exact reloaded exception initially support the same decision. A later scope change blocks both releases while the bytes or reference remain.](../assets/entry-replays/context/02-still.png)

</details>

## References

- Liu et al. vary evidence position in controlled question answering and key-value retrieval tasks. Their results motivate measuring whether included content is used. [Lost in the Middle, TACL 2024](https://arxiv.org/abs/2307.03172)
- Packer et al. describe active and external memory tiers and retrieving information into active context. [MemGPT v2, §2](https://arxiv.org/abs/2310.08560)
