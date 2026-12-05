# JSON in workflows

[Back to the chapter](../README.md#the-wrapping-layer)

## Who can advance the workflow?

Use a JSON field when the receiver needs its value to decide, check, or reconcile a transition. A payload can identify a target, state the revision it depends on, propose a change, and point to supporting evidence. The receiver establishes which of those claims hold. The target owns the write, and the workflow owns the transition to confirmed.

Let request `q` identify target `t` for a proposed change. The target stores `S(t) = (r, y)`, where `r` is its revision and `y` its value. The request binds `t` to an eligible immutable evidence record `E_e` with ID `e`. The fixed decision rule `f` gives the correct value `v = f(E_e)`. The producer sees the request, a snapshot at revision `r1`, and the evidence supplied for the decision. It can propose setting the value or request clarification. A set proposal `p` crosses the boundary as JSON.

```json
{
  "schema_version": "v",
  "kind": "set",
  "request_id": "q",
  "target_id": "t",
  "expected_revision": "r1",
  "evidence_id": "e",
  "value": "v1"
}
```

Here `"v"` selects the wire contract, `"r1"` is a revision token, and `"v1"` is the proposed value. The runtime obtains actor `u` from the authenticated session. It assigns operation ID `o` and durably binds it to the validated request and command before dispatch. A trace ID can correlate attempts across boundaries. The operation ID identifies the effect being reconciled.

### Tool contracts and Pydantic

| Check and owner | What the owner sees | What passing allows |
| --- | --- | --- |
| Parse at ingress | Complete bytes, with duplicate names still visible | Decode one value. Reject malformed JSON and, under this ingress policy, repeated object member names. Once a decoder discards a duplicate, later validation cannot detect it. |
| Schema and typed validation in the consumer | The decoded instance, its supported schema version, and the typed binding rules | Construct a proposal. This version requires every shown field, restricts the command kind, and rejects unknown keys, nulls, and empty strings. |
| Semantic validation in the consumer | The proposal, trusted request bindings, the resolved evidence record, and the rule `f` | Dispatch only when the request binds this target and evidence and the proposed value equals `f(E_e)`. Missing or ineligible evidence leaves the request awaiting input or review. |
| Live checks at the target | The dispatched command, authenticated actor, current authority, current target record, and the operation record | Apply the command only if the actor is allowed to write and the expected revision equals the pre-write revision. Check these conditions, apply the write, and store its receipt in one guarded transition. |
| Receipt verification in the workflow | The durable dispatch binding and a trusted target receipt with the operation identity, applied command, and revision transition | Record confirmation for that operation. The receipt establishes the recorded effect at its resulting revision. |

Pin the JSON Schema dialect and define what the consumer does with absent, null, empty, and unknown fields. A patch contract may use those distinctions to preserve, clear, or set a value. Assign any default to a named component. Where values carry quantities, specify units and allowed ranges. A typed validator such as Pydantic can narrow coercion, with behavior depending on the field type and whether validation starts from JSON or decoded objects. If generation uses a provider-supported schema subset, keep full structural validation at the consumer.

### What every committed write must establish

Write `S⁻ → S⁺` for the target's state transition and `r(S⁻)` for its revision immediately before the write. For every committed operation the following must hold.

```text
apply(o, p, S⁻ → S⁺)
  ⇒ q binds (t, e)
     and p.value = f(E_e)
     and u may set t in S⁻
     and p.expected_revision = r(S⁻)
     and S⁺ records p.value at a new revision
```

The consumer binds the exact dispatched command to the eligible evidence and verifies its meaning. The evidence and rule are fixed for this request, so that verdict holds for the bound command at commit. The target checks mutable authority and revision in the same guarded transition that updates the value. These are the only paths through which a new effect can commit. Every other step, including a rejected attempt or returning an existing receipt, adds no write. Starting with no committed operations, each step therefore preserves the property. The result router likewise enters `confirmed` only after matching a trusted commit receipt to the durable dispatch binding.

At current revision `r1`, suppose `f(E_e) = v1` and `u` is authorized. Keep the target, rule, evidence, and authority fixed to isolate each failure.

| Proposal or event | First decisive check | Effect and next step |
| --- | --- | --- |
| Expected `r1`, value `v1` | Evidence and live checks pass | The target writes `v1` at a new revision. The matching receipt permits confirmation. |
| Expected `r0`, value `v1`, where `r0` is an earlier revision | Live revision comparison | The schema and semantic checks pass. The target rejects the write. Reload before deciding again. |
| Expected `r1`, value `v0`, with `v0 ≠ v1` | Evidence evaluation | The payload satisfies the schema and names the current revision. The consumer rejects the proposal before dispatch. |
| Expected `r1`, value `v1`, with an intervening write to revision `r2` before this commit | Live revision comparison | The target sees `r2` and rejects the write. An earlier comparison alone would have allowed a stale commit. |
| Matching receipt is unavailable after possible dispatch | Receipt verification | The effect is unknown. Reconcile operation `o` before attempting another write. |

Remove the evidence check and the third case can commit a schema-valid value unsupported by the request. Remove the revision comparison at the write and the second and fourth cases can commit against a state newer than the proposal. Accept a completion label without a matching receipt and the workflow can confirm a command that never committed.

### Route on outcomes and persist what happened

Give the producer contract an explicit status for a request for clarification. The consumer owns validation and dispatch status, and the target owns the effect record. For each result status, require the fields that its next handler needs. A pre-dispatch rejection records why there was no write. A submission records the operation ID. An unknown outcome retains that ID for reconciliation. Confirmation records the verified receipt. A retry can reuse the operation ID when the target recognizes the same bound command and returns its existing result if already applied. A reused operation ID with a different command is a conflict. Check each supported producer and consumer version pair for these same routing meanings. [State access](../evals-and-guardrails/guardrails.md#state-access) · [Effects and recovery](../production-and-ops/recovery.md)

### Choose the proposal producer

When the input determines `v = f(E_e)`, a deterministic producer can emit it directly. A model can emit a candidate through the same schema and consumer. Given identical decoded proposals, trusted context, and live state, both encounter the same checks and can justify the same transition. A different schema-valid value fails the same semantic check regardless of its origin.

Where selecting a candidate requires judgment, compare the producers on the same held-out requests, evidence, available actions, and acceptance criteria. Count verified correct outcomes per offered request. Record appropriate and unnecessary clarification, parse and schema failures, schema-valid semantic failures, stale rejections, incorrect effects, and time and work to confirmation. Use receipts or authoritative state to grade effects. A gain in verified outcomes under the same effect constraints can justify a model producer. Test the wire representation independently by holding the producer, available facts, and acceptance test fixed. Record emitted tokens, repair attempts, and time to an accepted result.

## References

- JSON syntax and duplicate member handling. [RFC 8259 §2](https://www.rfc-editor.org/rfc/rfc8259.html#section-2) · [§4](https://www.rfc-editor.org/rfc/rfc8259.html#section-4)
- Instance assertions for types, allowed values, and required fields, and the rules for additional properties. [JSON Schema Draft 2020-12 Validation §6](https://json-schema.org/draft/2020-12/json-schema-validation#section-6) · [Core §10.3.2](https://json-schema.org/draft/2020-12/json-schema-core#section-10.3.2)
- Typed strictness and input-mode differences. [Pydantic 2.12 strict mode](https://pydantic.dev/docs/validation/2.12/concepts/strict_mode/#as-a-validation-parameter)
- Declared schema support, empirical coverage, and compliance in constrained generation. [JSONSchemaBench v3 §5](https://arxiv.org/html/2501.10868v3#S5)
- A protocol example of conditional execution and response after a change already appears applied. [HTTP Semantics, RFC 9110 §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)
