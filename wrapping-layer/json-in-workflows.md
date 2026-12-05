# JSON in workflows

[Back to the chapter](../README.md#the-wrapping-layer)

## Who can advance the workflow?

A JSON value can carry a proposal, a status, or a reference to evidence. The workflow advances when the component that owns the next transition verifies the facts it needs.

```text
typed rule or model → bytes → parse → schema and typed checks → proposal
proposal → trusted dispatch → guarded effect at current state → receipt
receipt or unresolved effect → workflow chooses the next transition
```

- **Parse for one meaning.** Choose how to handle bytes that a decoder could interpret differently. JSON recommends unique object member names and documents divergent behavior when they repeat. Reject duplicate names at ingress when consumer implementations may differ. Once decoding discards a duplicate, validation of the resulting value cannot detect it.
- **Validate the instance.** Specify the schema dialect, field presence, types, and any conversion the typed boundary permits. A structural validator can check a revision field's type. The target must establish whether the revision is current.
- **Check the conditions for an effect.** Let state `S(r1)` and the action stay fixed. Pairing each proposal with its expected revision produces two traces. With `r1`, the target can apply the authorized action and record its receipt. With `r0`, it rejects the stale proposal and the workflow reloads state before deciding again. Both payloads can satisfy the same schema. The target checks the revision as part of the guarded effect.
- **Route from evidence.** Bind dispatch and authoritative receipts to an operation identity. Route a rejection before execution differently from a missing receipt after dispatch. The latter leaves the effect unknown. Reconcile the original operation before deciding whether another attempt is warranted. When old and new versions coexist, test whether each supported version pair preserves these distinctions.

### Choose the proposal producer

If typed input `x` determines the allowed action `a = f(x)`, a rule can emit `a` directly. Hold the schema, consumer, live state, available effects, and acceptance criteria fixed. A model that emits the same action reaches the same downstream checks. A different action fails the shared semantic check. Where observations can support several actions, let both selectors also request clarification. Compare the fixed rule and the model on the same held-out inputs. Count verified correct outcomes per offered input, track appropriate clarification and unacceptable effects separately, and include work and elapsed time. A measured improvement under the same acceptance and effect constraints could justify adding model judgment.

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

## References

- JSON syntax and behavior of duplicate names. [RFC 8259 §4](https://www.rfc-editor.org/rfc/rfc8259.html#section-4)
- Instance assertions, types, and required properties. [JSON Schema Draft 2020-12 §6](https://json-schema.org/draft/2020-12/json-schema-validation#section-6)
- Conditional state-change requests and the already-applied response case. [HTTP Semantics, RFC 9110 §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)
