# Request contract

[Back to the chapter](../README.md#the-model)

## What can the caller reconstruct?

A model request begins with the ordered input the caller submits. Keep that submission separate from the effective input the serving system prepares. For one attempt, record the endpoint and contract version, the requested model, the ordered roles and content, the response mode, the tool declarations, the generation settings, and the limits that can change the call. Keep the caller attempt ID and any endpoint correlation ID so a recorded rejection or result can be joined to the request.

| Decision | What to retain |
| --- | --- |
| Input roles and order | The exact ordered values or authorized, immutable references that can recover them. |
| Capability | The requested model or deployment, along with any verified resolved revision. |
| Response and tool declarations | Mode, schema values or versions, and enabled tool definitions and selection settings. |
| Limits and identity | Output cap, truncation policy, applicable deadline, and attempt identity. |
| Reconstruction | Contract and assembly versions, including where a default or serialization rule changes what was sent. |

Compare two manifests for the same request. One retains the ordered items and their contents, the declarations, and the assembly versions. The other retains only the request ID, model label, and token counts. Swapping two equally sized items can preserve the summary while changing the request. The full manifest can distinguish these submissions. A summary can support exact reconstruction when it resolves to a separately retained, authorized request.

### Route an input that will not fit

Hold model, response mode, tools, and output reserve fixed. Let `L` be the endpoint's effective input limit under those settings. With overflow rejection enabled, input within `L` can pass the size check. If prepared input exceeds `L`, the endpoint's admission component rejects it before generation. A local estimate can help prevent avoidable calls. On rejection, inspect the contract-specific cause or error detail, since a status alone can cover many failures. After identifying overflow, rebuild smaller input around the evidence the next decision still needs. If the endpoint instead trims input, verify what evidence survived before relying on the result.

### Record what an alias leaves open

A saved request can reproduce the submitted alias while leaving the original model revision unresolved. To claim revision equality, obtain authoritative resolution for both attempts or use a supported pinned revision and verify that it matches the original. When the serving system does not expose effective input or other processing choices, limit the replay claim to what the caller observed and retained.

Record the model or deployment, context and tool schema versions, input tokens, output cap, and deadline. Include instructions, tool definitions, history, and tool results in the input count on every call that sends them. Track total input, provider-counted input, and billed input separately when cache accounting differs. Measure both per-call size and total demand per run, including worker calls, synthesis, and retries. Per-call size determines whether the request fits the context window. Per-run demand determines how much shared capacity one run needs. [Claude Messages API](https://platform.claude.com/docs/en/api/messages/create) · [Cache-aware rate limits](https://platform.claude.com/docs/en/api/rate-limits)

## References

- Versioned request declaration, input, tools, and truncation behavior. [Responses create request parameters, client v2.0.0](https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_create_params.py)
- Ordered role-tagged messages and output limits, API version 2026-10-21. [Messages create API](https://platform.claude.com/docs/en/api/messages/create)
- A documented distinction between an alias and a dated model snapshot. [Model reference, GPT-4.1 snapshots](https://developers.openai.com/api/docs/models/gpt-4.1)
