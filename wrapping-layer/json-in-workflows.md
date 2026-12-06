# JSON in workflows

[Back to the chapter](../README.md#the-wrapping-layer)

## Decision map

Which part of a JSON contract authorizes the next workflow step? JSON is a text format for exchanging structured values. Parsing recovers a value from bytes. The schema checks the value’s shape. The consumer interprets the command, and the resource owner checks whether the effect is permitted against current state.

**Payload shape.** Compare **Complete versioned record** with **Partial command**. A complete record packages the intended replacement. A partial command needs explicit meanings for an omitted field and a field set to null.

**Proposal producer.** Compare **Deterministic producer** with **Model proposal**. Use code when typed inputs uniquely determine the command. A model can propose an action when interpreting the available observations requires judgment.

**Validation placement.** Compare **Ingress plus owner validation** with **Owner-only validation**. Earlier schema validation rejects invalid values before dispatch. In both designs, the effect owner validates the command and applies the live precondition at commit.

A command can satisfy the schema while naming stale revision v. If the target has advanced to v+1, the effect owner rejects the conditional write. The workflow can reread or wait using that disposition.

![Decision map for json, showing the immediate choices and their options.](../assets/decision-maps/json.png)

## What JSON represents

JSON is a text format for exchanging values between programs. A JSON text encodes one value. It can be an object, array, string, number, boolean, or `null`. Both conventional applications and model-assisted applications use it to carry requests, commands, events, and results.

| Property | What it changes at a workflow boundary |
| --- | --- |
| Objects map string names to values. Member order has no meaning in the data model. | Read `expected_revision` by name. Reordering the members leaves the decoded command unchanged. |
| Arrays preserve element order. | Use an array when the receiver must preserve sequence. The application defines whether that sequence governs execution. |
| Strings, numbers, booleans, and `null` are distinct values. A member can also be absent. | A decoder can preserve field presence independently of its value. The consumer can use both facts when deciding which action to propose. |
| Object member names should be unique. Decoders vary in how they handle duplicates. | Reject repeated names at ingress for this contract. With two `value` members, readers could choose different values or reject the message. |
| JSON defines number syntax, and decoders can impose range and precision limits. | Keep opaque identifiers and revision tokens as strings when exact identity matters. For measured quantities, define units and the supported range and precision. |
| Cross-system exchange outside a closed ecosystem uses UTF-8. | Decode the received bytes before validating fields. Transport and storage can carry the text and supply their own delivery or durability guarantees. |

JSON syntax determines which text can be decoded and the data model determines how its values are interpreted. JSON Schema constrains the decoded instance. The consumer binds it to application types under an explicit conversion policy. The workflow uses separate evidence to establish what a command means, whether it is authorized now, and whether it took effect.

### Interpret a patch

For a patch to a bound target, define an object whose `value` member is optional. If present, the schema accepts `null` or a nonempty string. The consumer tests presence before it reads the value.

| Patch fields | Consumer interpretation | Target effect |
| --- | --- | --- |
| `{}` | No change requested | No write. The patch leaves the value alone. |
| `{"value": null}` | Clear the value | Clear at a new revision if the evidence, authority, and revision checks pass. |
| `{"value": "v1"}` | Set the value to `v1` | Set at a new revision if those checks pass. |

A command built by conventional code and a candidate emitted by a model pass through the same interpreter. Defaulting an omitted member to `null` before interpretation would turn a no-op into a clear proposal. The set contract in the main trace below makes `value` a required nonempty string.

## Who can advance the workflow?

Use a JSON field when the receiver needs its value to decide, check, or reconcile a transition. A payload can identify a target, state the revision it depends on, propose a change, and point to supporting evidence. The receiver establishes which of those claims hold. The target owns the write, and the workflow owns the transition to confirmed.

Let request `q` identify target `t` for a proposed change. The target stores `S(t) = (r, y)`, where `r` is its revision and `y` its value. The request binds `t` to an eligible immutable evidence record `E_e` with ID `e`. The fixed decision rule `f` gives the correct value `f(E_e) = v1`. Both producers below can use the request, a snapshot at revision `r1`, and the evidence supplied for the decision. A set proposal `p` crosses the same boundary as JSON in either workflow.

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

### Choose the proposal producer

**Conventional workflow.** Application code loads the snapshot and evidence identified by the request. Its deterministic rule computes `f(E_e) = v1`, constructs the set command with `r1`, and serializes it to JSON. The receiving code decodes and checks the command before it releases the write. With a current revision and authority, the target commits `S(t) = (r2, v1)` and stores the receipt. The workflow verifies the receipt and records `confirmed`. If the target reports a stale revision, code reloads the snapshot and recomputes the command. The rule selects the command, and the state machine selects the response to each result.

**Model-assisted workflow.** In a ReAct loop, the model uses observations to select its next action. It can request an eligible read for `E_e`, receive the result from the runtime, then emit the same JSON set proposal. The receiving code applies the same parsing, schema, typed binding, and semantic checks. A supported value can reach the same guarded write and verified state transition. A schema-valid proposal for `v0` fails the evidence check. The runtime can return that rejection as an observation if policy and budget allow another turn. Code owns dispatch, waiting, reconciliation, and confirmation for this workflow as well.

With equivalent decoded proposals, trusted bindings, and live state, both paths justify the same transition. The JSON carries the proposed value and expected revision. The target's commit receipt carries the operation identity and records the actual revision transition `r1 → r2`.

### Tool contracts and Pydantic

| Check and owner | What the owner sees | What passing allows |
| --- | --- | --- |
| Parse at ingress | Complete bytes, with duplicate names still visible | Decode one value. Reject malformed JSON and, under this ingress policy, repeated object member names. Once a decoder discards a duplicate, later validation cannot detect it. |
| Schema validation in the consumer | The decoded instance and the supported schema version | Establish the field constraints. This version requires every shown field, fixes the command kind, and rejects unknown keys, nulls, and empty strings. |
| Typed binding in the consumer | The validated instance and the application's conversion rules | Construct a typed command. The binding declares which host types and conversions it accepts. |
| Semantic validation in the consumer | The proposal, trusted request bindings, the resolved evidence record, and the rule `f` | Dispatch only when the request binds this target and evidence and the proposed value equals `f(E_e)`. Missing or ineligible evidence leaves the request awaiting input or review. |
| Live checks at the target | The dispatched command, authenticated actor, current authority, current target record, and the operation record | Apply the command only if the actor is allowed to write and the expected revision equals the pre-write revision. Check these conditions, apply the write, and store its receipt in one guarded transition. |
| Receipt verification in the workflow | The durable dispatch binding and a trusted target receipt with the operation identity, applied command, and revision transition | Record confirmation for that operation. The receipt establishes the recorded effect at its resulting revision. |

Pin the JSON Schema dialect and name the component that supplies any defaults. A typed validator such as Pydantic can narrow coercion, with behavior depending on the field type and whether validation starts from JSON or decoded objects. If model generation uses a provider-supported schema subset, the consumer still applies the full application schema. A successful parse and schema check establish that `expected_revision` carries a string in the required field. Only the target can establish that this is the revision immediately before the write.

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

### Compare producers and representations

If the application needs judgment to select a candidate, compare the producers on the same held-out requests, evidence, available actions, and acceptance criteria. Count verified correct outcomes per offered request. Record appropriate and unnecessary clarification, parse and schema failures, schema-valid semantic failures, stale rejections, incorrect effects, and time and work to confirmation. Use receipts or authoritative state to grade effects. A gain in verified outcomes under the same effect constraints can justify a model producer. To compare wire representations, hold the producer, available facts, and acceptance test fixed. Record emitted tokens, repair attempts, and time to an accepted result.

## References

- JSON syntax, value types, object and array semantics, number interoperability, and UTF-8 exchange. [RFC 8259 §§1–2](https://www.rfc-editor.org/rfc/rfc8259.html#section-1) · [§§4–6](https://www.rfc-editor.org/rfc/rfc8259.html#section-4) · [§8.1](https://www.rfc-editor.org/rfc/rfc8259.html#section-8.1)
- The JSON instance model and assertions for types, allowed values, required fields, and additional properties. [JSON Schema Draft 2020-12 Core §4.2](https://json-schema.org/draft/2020-12/json-schema-core#section-4.2) · [Core §10.3.2](https://json-schema.org/draft/2020-12/json-schema-core#section-10.3.2) · [Validation §6](https://json-schema.org/draft/2020-12/json-schema-validation#section-6)
- Action and observation in a model loop. [ReAct v3 §2](https://arxiv.org/html/2210.03629v3#S2)
- Typed strictness and input-mode differences. [Pydantic 2.12 strict mode](https://pydantic.dev/docs/validation/2.12/concepts/strict_mode/#as-a-validation-parameter)
- Declared schema support, empirical coverage, and compliance in constrained generation. [JSONSchemaBench v3 §5](https://arxiv.org/html/2501.10868v3#S5)
- A protocol example of conditional execution and response after a change already appears applied. [HTTP Semantics, RFC 9110 §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)
- [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259.html#section-3), §§3–4. JSON value and object syntax.
