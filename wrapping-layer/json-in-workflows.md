# JSON in workflows

[Back to the chapter](../README.md#the-wrapping-layer)

JSON is a wire representation the harness can decode, validate, persist, and use to select transitions. Decide which distinctions survive that boundary before deciding the field names.

| Design choice | Workflow consequence |
| --- | --- |
| Required, absent, and null fields | Define what the producer must provide and whether omission, explicit emptiness, or a value preserves, clears, or changes state. Define defaults and who applies them. |
| Discriminated result states | Require fields specific to each outcome. Completion needs verification evidence. Pending and uncertain effects need operation identity and a reconciliation route. |
| Identity and revision | Bind the result to its originating request, target, and relevant state version. A decoded result must still pass those checks. |
| Stable references and units | Use durable identifiers and explicit units where precision or continuation depends on them. Keep raw evidence addressable under its access and retention policy. |
| Versioning and coercion | Explicitly choose what older readers can accept. Record defaulting and conversions, especially when they affect routing or writes. |

### Tool contracts and Pydantic

Decode complete JSON and validate its shape before routing. JSON Schema defines properties, presence, allowed values, and relationships between fields supported by the chosen dialect and validator. Provider-constrained generation can reduce invalid shapes and can have schema and completion limitations. Keep typed validation at the application boundary. A typed runtime such as Pydantic can enforce strict types and additional invariants. Then check live identity, scope, revision, and evidence against the authoritative systems. [JSON RFC](https://www.rfc-editor.org/rfc/rfc8259) · [JSON Schema validation](https://json-schema.org/draft/2020-12/json-schema-validation) · [Pydantic strict mode](https://docs.pydantic.dev/latest/concepts/strict_mode/) · [JSONSchemaBench](https://arxiv.org/html/2501.10868v3)

### Route on outcomes and persist what happened

Separate the proposed operation, the validated response, and the durable transition record. Route validation failure, denial, retryable failure, and unknown effect to distinct paths. Persist the operation identity and relevant receipt or evidence reference with an accepted transition. A routing field can select the next check; completion still depends on the required evidence and live authority. Read and write statuses have different semantics. [State access](../evals-and-guardrails/guardrails.md#state-access) · [Effects and recovery](../production-and-ops/recovery.md)

To isolate format effects, compare representations with the same information, available transitions, model, grader, and cases. Record emitted-token count, formatting failures, schema-valid semantic failures, wrong transitions, repair attempts, and time to an accepted result. Test compatibility against each supported producer and consumer version.
