# Request contract

[Profile](../README.md) · [All notes](../notes.md) · [The model](README.md) · [Profile section](../README.md#the-model)

<details>
<summary>On this page</summary>

- [What must the caller fix and retain?](#what-must-the-caller-fix-and-retain)
- [Seal the submission and check admission](#seal-the-submission-and-check-admission)
- [Attribute outcomes and settle the operation](#attribute-outcomes-and-settle-the-operation)
- [Reconstruct what the endpoint bound](#reconstruct-what-the-endpoint-bound)

</details>

## What must the caller fix and retain?

Before sending a model request, decide which inputs and controls to fix, which bindings to leave to the endpoint, and what evidence to retain. Those choices determine whether the endpoint can admit the request and how much a later reader can establish about what ran.

- **Request attempt.** One caller-assigned ID from allocation to local closure, with at most one handoff to the transmitting HTTP transport. A block uses zero handoffs. A handoff counts when delivery is unknown.
- **Classification operation.** One support-ticket classification obligation, keyed by an operation ID from opening to terminal decision. It owns its attempts, dispatch budget, and result paths eligible to settle it.
- **Submitted envelope.** The final HTTP method, absolute URL including path and query, material API metadata, and body for one handoff. The final candidate becomes a submission at handoff.
- **Dependency revision.** One authorized version of a referenced item, file, schema, or other component, identified by source and immutable revision or verified content identity. A use in an attempt also has an applicable role, position, and linkage.
- **Conversation state.** The provider's ordered membership for a named conversation `C`. The name identifies the collection across updates. An attempt's original binding event or equivalent evidence identifies the particular sequence it used.
- **Capability contract.** The endpoint and bound model revision's rules for eligible inputs, response modes and schemas, tools, defaults, generation limits, and overflow.
- **Effective request.** One admitted attempt's configuration at handoff to generation, including the bound model, the ordered input after resolution and any permitted transformations, and the effective declarations and settings.
- **Attempt disposition.** One attempt's record of a local block, transport outcome, or HTTP hop result, with any remote facts established by correlated evidence.
- **Attempt manifest.** One record keyed by attempt ID that joins its operation and predecessor links, final envelope if sent, disposition, and available original preparation evidence. It records the equality rule and unresolved fields.

Start with unsent attempt `A` in an open classification operation with its only handoff slot unused. Its synchronous, nonstreaming `POST /v1/responses` draft supplies a developer instruction, the user's ticket, and an authorized policy excerpt inline, in that order. It omits both `conversation` and `previous_response_id`. It selects `gpt-4.1-2025-04-14`, a supported strict JSON Schema text format, a 256-token generation cap, disabled truncation, and one read-only policy lookup function with `tool_choice` set to `auto`. The case assumes deployment access to the deprecated snapshot and support for the selected declarations. [GPT-4.1 capabilities and snapshots][snapshots]

Before dispatch, the caller sees the draft, source versions, scoped capability evidence, and a nonbinding local size estimate. The caller owns the final envelope and its gate authorizes transport handoff. The endpoint binds and admits the prepared request. The caller's operation controller commits acceptance or stop. Let `n` count endpoint-accounted input tokens after expansion and before trimming. Let `L` be the largest eligible input count with the endpoint, bound model, and output configuration fixed and all other checks passing. The reference case stipulates that `n = L` at endpoint preparation.

The operation tracks its deadline, slot use, attempt links, and pending eligible results. Dispatch and acceptance must each commit strictly before `D`, the monotonic timestamp 30 seconds after the operation opens. The caller disables SDK retries, redirect following, and other automatic reissues. At handoff, the gate sees the final envelope, remaining capacity, and current time. Afterward the caller may see a correlated HTTP outcome, a typed response, or a local transport outcome.

The reference requires exact reconstruction of `A`'s submission and attribution of its observed disposition. Compare the exact method, absolute URL, and raw JSON body bytes, plus the presence and exact values of `Content-Type` and any API-version or project-routing headers sent. Compare header names case-insensitively. A whitespace-only body change fails the byte comparison. A claim that two effective requests are equal requires original attempt-bound evidence or an applicable guarantee of equality for every compared field, including the bound revision, prepared ordered input, and all material effective declarations and settings. An unverified field stays unresolved even if the envelope is complete and the operation accepts a classification.

Acceptance requires a correlated completed classification that passes the application schema and required-input checks. For the successful reference trace, stipulate a completed receipt and an attempt-bound record of the ordered input at generation handoff. The verifier uses that record to check the authorized ticket and policy versions. Local attempt closure can leave remote facts unresolved. A result can remain eligible while its evidence is pending, even after the last slot is spent. The operation closes on committed acceptance, a binding explicit stop, expiry, or exhaustion of all eligible result paths.

![Attempt A sends ordered inline input and declared controls through its sole handoff. Its manifest can establish the exact submission and still leave effective fields unresolved.](../assets/entry-replays/request-contract/01-e716bd4ccc.svg)

## Seal the submission and check admission

Allocate a fresh attempt ID with zero handoffs and link it to the operation and any predecessor. Preflight records a pass, mismatch, or uncertainty against rules scoped to the candidate endpoint and model binding. Replace the supported strict schema with one outside the applicable subset while keeping input fit fixed. Conclusive preflight blocks with zero handoffs. Delegated validation permits a gated handoff and returns an endpoint schema error. The scoped subset rule and the local denial record or correlated error establish where the candidate stopped. [Strict JSON Schema fields][schema] · [Supported schemas][supported]

Seal the request after client construction and capture the final form at handoff. Retain the method, full destination, material API metadata, and exact body or a lossless representation under the declared equality rule. Preserve ordered roles, typed content and linkage, the requested model and literal references, response type and schema settings, complete tool declarations and argument constraints, and material controls such as tool choice, parallelism, generation limits, and truncation. Preserve meaningful distinctions among omission, `null`, and explicit values. [Creation parameters][params] · [Request controls][controls] · [Message roles and content][roles] · [Function declaration][function]

The gate commits authorization, debit, and handoff together for an unused attempt with a captured envelope, an authorized destination, an open operation, an available slot, and a clock reading before the dispatch cutoff. An unmet binding prerequisite produces a denial record and zero handoffs for that candidate. The ledger establishes the caller's handoff and a correlated endpoint receipt establishes receipt by the endpoint. Committed caller-side handoffs stay within budget, including redirects and retries.

On receipt, the endpoint binds the model and its capability rules, resolves dependencies and ordered input, and applies defaults to prepare the candidate. A dated ID fixes the revision when the deployment binds it to that version. If an alias moves from revision `v` to `w` after preflight, preparation can bind `w` and apply its capability rules with the submitted alias preserved. The envelope and an alias-only receipt establish the observed identifier and leave the original revision open. A subsequent dated request leaves that historical question open until an original binding record or applicable guarantee settles it. [GPT-4.1 snapshots][snapshots] · [Response model field][response]

Declare the controls the application requires and the bound contract supports. Omit `text.format` while holding fitting input and the function declaration fixed, and preparation binds the documented plain-text default. Use an applicable default when it serves the task, and retain the omission and evidence of the rule. The typed response and verifier record still determine whether the classification meets the schema and required-input checks. [Text format default][format] · [Response record][response]

The endpoint hands a request to generation only when its prepared configuration satisfies the binding capability and overflow rules. Add optional material so `n` rises from `L` to `L + 1`, keeping the supported response mode, model, tools, output configuration, and gate conditions fixed. Both candidates can spend a slot at handoff because the local size estimate is nonbinding. The prepared count changes first at the endpoint. The fit check passes at `L`. With truncation disabled, the endpoint rejects `L + 1` before generation. A correlated HTTP 400 with an overflow diagnosis supports assembling a smaller request that preserves required items, provided the operation can authorize another handoff. The reference has spent its only slot. A bare 400 establishes the bad-request category. With supported automatic truncation, the endpoint can admit the request after dropping beginning items. If a required item is dropped, the classification is ineligible. Evidence of the retained sequence and the verifier record settle that branch. [Truncation rules][controls] · [HTTP error mapping][errors]

![Both candidates spend the only handoff slot. With truncation disabled, the endpoint admits the request at L and returns a diagnosed overflow error at L + 1 before generation.](../assets/entry-replays/request-contract/02-cb1d9822db.svg)

## Attribute outcomes and settle the operation

Record each status, relevant header, typed receipt, or transport outcome under the originating attempt ID and observation time. The provider request ID identifies the API request, the response ID identifies the model response, and `call_id` links a function call to its result. Close local handling on a binding block, terminal hop outcome, terminal transport failure, or local wait expiry. Record the close reason and unresolved remote fields. A read timeout leaves provider completion open. A buffered result can still go to verification. [HTTP errors and request IDs][errors] · [Response record][response] · [Function call record][call]

The verifier checks response status, typed output, schema, and evidence of the required input. A refusal, incomplete output, or completed tool-only response leaves the classification requirement unmet. With `auto`, a tool-only receipt supplies a call that could lead to a continuation. Setting `tool_choice` to `none` with the declaration and schema fixed changes the choice bound at preparation and excludes that branch. This fits when the input already supplies the needed evidence. A continuation needs authorization, the call context, and a fresh attempt carrying `function_call_output` tied to the initiating `call_id`. Once the verifier identifies a tool-only result, the one-slot reference has no remaining path to a classification. The submitted choice, typed receipt, and ledger establish the available path. [Responses tool choice][choice] · [Message content types][message] · [Function call output][call-output]

A redirect, retry, input repair, or tool continuation creates a successor candidate with a fresh ID, a predecessor link, and a recorded reason. The caller can issue a follow-up explicitly or let the client propose it if every actual handoff goes through the same gate. Give `A` a same-origin 307 with an authorized new path and a replayable JSON body. The first changed observation is `A`'s redirect and `Location`. HTTPX can construct a second POST to the new path. Redirect following has its own control independent of SDK retries. Following disabled leaves one handoff. With guarded following and no slots left, the gate denies the second handoff. With a slot available, `B` still needs its own captured envelope and live authorization before the cutoff. A retry reaching the gate at `D` is denied even with a slot. Per-hop envelopes, the redirect receipt, and the gate ledger distinguish the branches. [SDK retry and redirect settings][sdk] · [HTTPX redirect construction][redirect] · [HTTPX send path][send]

The controller accepts at most once, using a correlated, verified result from an eligible attempt while the operation is open and the commitment clock is strictly before the acceptance cutoff. With the last slot spent and the same verified result ready, move the serialized terminal write from one tick before `D` to exactly `D`. Under the shared cutoff the first terminal difference is expiry in place of acceptance, even with the timer callback queued. A later, predeclared acceptance cutoff can allow the earlier handoff's result to settle at `D`. Both policies bar new handoffs at `D`. The verifier record, live clock, open-state check, and winning write settle the comparison. HTTPX reads the nonstreaming body before returning, and its read timeout bounds the wait for a chunk. The operation controller enforces its own absolute cutoff. [HTTPX send path][send] · [HTTPX read timeout][timeout]

![Under the shared cutoff, the controller accepts the same eligible result one tick before D and records expiry at D, even if the timer callback is queued.](../assets/entry-replays/request-contract/03-02fbc1ca95.svg)

## Reconstruct what the endpoint bound

Ordered inline input fixes the sequence the caller supplies. A live `conversation` reference delegates earlier membership to endpoint preparation, which prepends the sequence visible at that attempt's bind. When an associated response completes, the provider adds its input and output items to `C`. Later preparations can see the addition after the originating attempt has closed locally. The separate `previous_response_id` path excludes `conversation` and requires resupplying material top-level `instructions`. [Conversation and continuation fields][params]

For the conversation comparison, allow two handoffs before `D`. `A` is admitted against `C`, closes locally on a read timeout, and eventually completes. The policy permits `B` to retry while `A`'s remote effects are unresolved. Hold `B`'s envelope fixed across the two cases, including `C`, the new items, the model, the supported declarations, and disabled truncation. Assume no other writers or prior operation settlement. With the old membership, `B` fits at `L`. The addition from `A` would raise it above `L`.

| When A's addition becomes visible | Sequence B binds | B's fit decision |
| --- | --- | --- |
| After B binds, before its fit decision | Earlier membership | `n = L` passes fit. |
| Before B binds | Updated membership | `n > L` yields a diagnosed HTTP 400 before generation. |

The visibility of `A`'s addition moves across `B`'s bind. The first changed successor for `B` is the ordered sequence it binds at preparation. Each preparation uses its own bound sequence, and the completion-triggered addition stays attributed to its originating attempt. These are conditional predictions. To distinguish the cases, join `A`'s timeout and attributed completion and update to `B`'s original bind and correlated disposition. The eventual contents of `C` can be identical. Use a live reference when adopting the membership visible at preparation is acceptable. To replay the original effective input, recover and materialize the known sequence with equivalent preparation semantics, or use an exact version-bound resolver with the original binding evidence and the same combination rules. The named conversation contract establishes prepend and update behavior. An exact historical replay needs its own binding guarantee. [Conversation fields][params] · [Truncation rules][controls]

Keep authorized snapshots or retain immutable version identities with an authorized recovery path. Withdraw lookup access to a schema revision while leaving its ID and digest available. Recovery is the first step that differs. An accessible snapshot can supply the bytes. A failed lookup leaves claims requiring those bytes open, while a captured reference literal still establishes what was submitted. Exact-input claims preserve order, roles, typed content, and linkage at the claimed boundary. Attribute each resolution, prepend, or trim to the preparation that performed it.

Recheck an unresolved field when attributable historical evidence arrives. A late completion can refine `A`'s disposition, and the winning operation decision remains stable. If an omitted sampling setting has no record of its original effective value and no applicable binding guarantee, its effective equality remains open even after successful acceptance. Limit reconstruction claims to recoverable fields under the declared rule and evidence applicable to the original attempts. Retain the original response as evidence of the observed output. Matching effective requests leaves equality of a new sampled output open. The historical Chat Completions seed example describes best-effort consistency for its own controls. [Response record][response] · [OpenAI Cookbook seed example][cookbook]

![With B’s envelope fixed, an addition visible after B binds still leaves B at L. If the same addition is visible before binding, B uses the updated sequence and fails fit before generation.](../assets/entry-replays/request-contract/04-e5fc91db0e.svg)

## References

- OpenAI Python v2.0.0 request types. [Input, model, and continuation][params], [text, tools, and truncation][controls], [message roles and content](https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/easy_input_message_param.py), [text format default][format], [strict JSON Schema fields][schema], and [function declaration][function].
- OpenAI Python v2.0.0 response and continuation types. [Response model, status, and output][response], [text and refusal content][message], [function call IDs][call], and [function call output][call-output].
- OpenAI model catalog and API documentation. [GPT-4.1 capabilities and snapshots][snapshots], [supported strict schemas][supported], and [Responses tool choice][choice].
- OpenAI Python v2.0.0 transport. [Synchronous send, redirect defaults, and retries][sdk] and [HTTP errors and request IDs][errors].
- HTTPX 0.28.1. [Redirect construction][redirect], [synchronous transport handoff and body read][send], and [read timeout configuration][timeout].
- OpenAI Cookbook. [Historical Chat Completions seed example][cookbook].

[params]: https://github.com/openai/openai-python/blob/v2.0.0/src/openai/types/responses/response_create_params.py#L38-L122
[controls]: https://github.com/openai/openai-python/blob/v2.0.0/src/openai/types/responses/response_create_params.py#L180-L236
[roles]: https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/easy_input_message_param.py
[format]: https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_text_config_param.py
[schema]: https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_format_text_json_schema_config_param.py
[function]: https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/function_tool_param.py
[response]: https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response.py
[message]: https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_output_message.py
[call]: https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_function_tool_call.py
[call-output]: https://github.com/openai/openai-python/blob/v2.0.0/src/openai/types/responses/response_input_param.py#L94-L102
[snapshots]: https://developers.openai.com/api/docs/models/gpt-4.1#snapshots
[supported]: https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas
[choice]: https://developers.openai.com/api/reference/resources/responses/methods/create
[sdk]: https://github.com/openai/openai-python/blob/v2.0.0/src/openai/_base_client.py#L723-L982
[errors]: https://github.com/openai/openai-python/blob/v2.0.0/README.md#handling-errors
[redirect]: https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L439-L538
[send]: https://github.com/encode/httpx/blob/0.28.1/httpx/_client.py#L839-L946
[timeout]: https://github.com/encode/httpx/blob/0.28.1/docs/advanced/timeouts.md#fine-tuning-the-configuration
[cookbook]: https://github.com/openai/openai-cookbook/blob/fa9fd04e9c976a7f7d0127fe2fb33318b2db10a8/examples/Reproducible_outputs_with_the_seed_parameter.ipynb

---

[Profile](../README.md) · [All notes](../notes.md) · [The model](../README.md#the-model)
