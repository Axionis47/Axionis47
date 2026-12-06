# Request contract

[Back to the chapter](../README.md#the-model)

## Decision map

Choose which request boundary a later reader must reconstruct. The caller assembles ordered inputs and settings. The serving endpoint may expand references, apply defaults, and admit or reject the prepared input. Bind both records to the same attempt.

- **Input record.** Choose **Inline ordered input** or **Immutable content references**. A reference supports reconstruction when its version and content can still be resolved.
- **Model identity.** Choose **Pinned model revision** or **Alias with recorded resolution**. Use the effective revision and capability contract to compare attempts.
- **Response surface.** Choose **Explicit declarations** or **Recorded effective defaults**. Keep the schema, tool choices, and material context and output limits that govern the response.

If the resolved revision is missing, the submitted request can remain reconstructable while the effective model identity stays unresolved. A size rejection can route to a smaller request after checking what evidence the decision still requires.

![Decision map for request contract, showing the immediate choices and their options.](../assets/decision-maps/request-contract.png)

## What can the caller reconstruct?

An admitted attempt is reconstructable when its retained evidence identifies one effective request and one versioned capability contract. The record must recover the ordered input after preparation, the resolved model revision, and the settings that determine which responses and tool proposals the endpoint can produce. When evidence ends at submission, the caller can reconstruct what it sent and mark any subsequent choices as unknown.

The caller assembles a submission from instructions, history, evidence, and declarations. The serving system prepares it by resolving model and content references, applying defaults, and handling overflow as its contract permits. Admission can reject the attempt before generation. For admitted attempts, the caller can store the prepared values when the serving system exposes them, or derive them from retained inputs and versioned preparation rules if those rules and inputs fully determine the result.

| Boundary | Evidence for the attempt |
| --- | --- |
| Caller submits | Endpoint and contract version, caller attempt ID, requested model or deployment, and the exact ordered roles and content or authorized references to immutable values. Record the assembly and serialization versions when needed to regenerate the submission. |
| Service prepares | Effective input, including the results of reference resolution and any truncation, an authoritative resolved model revision, and the applicable versioned capabilities. Keep the effective response mode and schema, tool declarations and selection settings, generation settings, and material limits such as the output cap and any enforced deadline. |
| Service admits or rejects | Admission or rejection evidence, with any endpoint correlation ID joined to the caller attempt ID. Use the same join for a later result. Record a rejection's cause where the endpoint exposes it. |

Capture submission evidence at dispatch and bind preparation evidence to the same attempt when it becomes available. The reconstruction condition holds for as long as the authorized reader can resolve the retained references to the original values. An attempt ID and token count alone can match multiple requests, since distinct ordered inputs can have the same count. An ID can support reconstruction if it resolves to a retained request at the required boundary.

### Route an input that will not fit

Let `n` be the prepared input size in tokens before any truncation and `L` the maximum input size in tokens under the effective endpoint contract. Hold the model revision, response mode, tools, and any output reservation fixed. Under overflow rejection, `n ≤ L` passes the size check and `n > L` causes the admission component to reject before generation. Inspect the contract-specific cause before rebuilding a smaller request around the evidence the next decision needs. If the contract trims input, verify which evidence survived before relying on the result.

Count instructions, tool definitions, history, and tool results in every call that includes them. Per-call size answers whether that call fits. Summing input tokens across a run, including worker calls, synthesis, and retries, answers how much input work the run offers. Track total input, quota-counted input, and billed input separately where cache accounting differs.

### Record what an alias leaves open

Let `m` be the submitted alias, `X` the prepared ordered input, and `K(v)` the capabilities and effective settings under the endpoint contract at resolved revision `v`. In both paths the caller sends the same request, preparation yields `X`, and the service actually admits the attempt at revision `v`. The paths differ only in whether the reader retains the service's revision evidence.

| Trace | What the reader observes | Next decision |
| --- | --- | --- |
| Resolution retained | `m → v` is recorded for the attempt. `X` and `K(v)` are recoverable. | Compare `X` and `K(v)` with a later attempt to determine whether the effective request and capability contract match. |
| Resolution missing | `m` and `X` are recoverable. The first missing field is the resolved revision at preparation. The same retained observations are compatible with a different revision `w`, which may support a different response mode. | Reconstruct the submission and `X`. Leave the original revision and capability equality unverified until authoritative evidence identifies the original resolution. |

A supported pinned revision can identify the model for a new attempt. Matching it to a prior alias call still requires evidence of what the alias resolved to on that call. Reconstructing a request determines what was presented for generation and which contract applied. Deterministic sampling replay also needs a guarantee about the execution and its sampling state. A saved seed and matching model revision can be insufficient under an endpoint's contract. To establish which response the caller actually saw, retain the original result.

## References

- Client v2.0.0 defines conversation expansion, input, output configuration, tool declarations, and overflow handling. [Responses create request parameters](https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_create_params.py)
- API version 2026-10-21 documents ordered role-tagged messages, preparation that can combine adjacent turns, and output limits. [Messages create API](https://platform.claude.com/docs/en/api/messages/create)
- The model reference documents aliases, dated snapshots, and capability declarations. [GPT-4.1 model reference](https://developers.openai.com/api/docs/models/gpt-4.1)
- The rate-limit documentation distinguishes total input, tokens counted against quota, and how cache reads are billed. [Cache-aware rate limits](https://platform.claude.com/docs/en/api/rate-limits)
- The historical Chat Completions example describes best-effort consistency for its supported models, including possible variation with matching request parameters and backend fingerprint. [OpenAI Cookbook, November 2023](https://developers.openai.com/cookbook/examples/reproducible_outputs_with_the_seed_parameter)
