# Multiple models

[Back to the chapter](../README.md#production-and-ops)

A different model can take the next invocation when the executor can preserve the stage's required input, result distinctions and outstanding effects.

## Preserve the transition across a model handoff

- **Stage contract.** The canonical versioned input, result distinctions, permitted evidence, and acceptance predicate shared across assignments.
- **Run revision.** Durable evidence references, stage position, outstanding obligations, and current authority.
- **Invocation and adapter.** The concrete model, effective request, and versioned encoding and decoding rules for a single invocation.
- **Pending operation.** Stable identity and intent of a possible external effect, with its disposition tracked independently of which model is assigned.
- **Effect proof.** An authoritative receipt or definitive no-effect evidence establishes what happened. An applicable same-intent retry guarantee can authorize retry while the original outcome remains unknown.

When a stage starts, the harness binds its acceptance contract C, allowed evidence at revision e, and unresolved operation k to the run record. It filters for a destination and adapter that preserve the contract. It assembles the permitted request from the bound run revision and records the model and adapter versions it used. Use a continuation reference only when its documented carryover supplies the correct inputs and instructions.

Hold C, e, authority, and k fixed. A destination can emit a result representation whose adapter preserves the required evidence reference and distinguishes proposal, refusal, incomplete result, and invalid response. The harness decodes that canonical disposition and validates the proposal when one exists. If the destination or adapter cannot recover those distinctions, the harness selects another eligible assignment or pauses. If the run revision changes during inference, revalidate the returned proposal against the current binding before using it.

![Both fallbacks inherit contract C, accepted evidence, scope, and pending k. A compatible adapter preserves the evidence binding and canonical outcome. An incompatible assignment pauses or selects another eligible model.](../assets/entry-replays/multiple-models/01.gif)

<details>
<summary>Still frame</summary>

![Both fallbacks inherit contract C, accepted evidence, scope, and pending k. A compatible adapter preserves the evidence binding and canonical outcome. An incompatible assignment pauses or selects another eligible model.](../assets/entry-replays/multiple-models/01-still.png)

</details>

## Resolve an uncertain effect before redispatch

Suppose the primary model disconnects after an operation may have been dispatched. A compatible fallback can generate a proposal under C while writes that could repeat k remain blocked. The runtime uses the original k to query authoritative status regardless of the fallback's invocation ID.

| Evidence about k | Decision at the effect boundary |
| --- | --- |
| Matching receipt for the committed effect. | Record the outcome and advance the dependent stage if its preconditions still hold. |
| Definitive terminal no-effect evidence or a retry guarantee covering the same original intent. | Claim the permitted retry path atomically under the current revision and live authority. |
| No applicable status proof or retry guarantee. | Preserve k as unresolved and hold a potentially duplicate effect. |

Compare with a pinned single-model assignment under matched workload, budget and fault schedule. Count verified completion, rejected assignments and duplicate effects independently. A second invocation adds cost and evidence-gathering opportunities. Its proposal enters the same stage and effect controls.

[Recovery after dispatch](recovery.md) · [Model routing](../optimization/model-routing.md)

![The same authorized proposal comes from a compatible fallback. The runtime reconciles the original k. A matching committed receipt permits dependent advance when preconditions hold. With no proof or retry guarantee it holds dispatch.](../assets/entry-replays/multiple-models/02.gif)

<details>
<summary>Still frame</summary>

![The same authorized proposal comes from a compatible fallback. The runtime reconciles the original k. A matching committed receipt permits dependent advance when preconditions hold. With no proof or retry guarantee it holds dispatch.](../assets/entry-replays/multiple-models/02-still.png)

</details>

## References

- [OpenAI Python client v2.0.0, ResponsesCreateParams](https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_create_params.py). The previous-response reference has explicit instruction carryover rules.
- [MCP 2025-11-25, Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools). A server's structured output has a different source and schema from a generated proposal.
- [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2). Retry policy depends on idempotent semantics or evidence about the original operation.
