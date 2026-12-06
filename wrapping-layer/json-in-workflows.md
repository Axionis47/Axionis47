# JSON in workflows

JSON carries messages between a producer and a consumer. Each stage needs evidence for a different claim about the message. Parsing establishes what was received. Validation establishes required structure. The binding resource owner decides whether the requested effect may happen now.

## From bytes to a proposal

- **Payload.** The received JSON text bytes, including syntactic evidence that decoding can discard.
- **Decoded value.** The object, array, or primitive interpreted by the configured parser.
- **Contract.** Schema version, semantic conventions, and outcome variants understood by both producer and consumer.
- **Proposal.** A requested operation, target, expected revision, and operation identity derived by code or proposed by a model.
- **Binding state.** Authoritative resource state and revision tested when the requested effect would commit.

Suppose a proposal asks to apply operation a to target x at expected revision r and identifies the logical operation as k. The consumer keeps the same contract whether code computed a or the model proposed it.

Objects carry named members, whose order should carry no meaning in this interoperable contract. Arrays carry ordered sequences. If both sides use binary64 numbers, integer values within ±(2⁵³ − 1) are exactly interoperable. For identifiers and exact values outside the shared numeric range, agree on a string representation and validate its interpretation.

1. **Parse the bytes.** Apply the encoding and parser rules, including rejection of duplicate member names under this workflow. JSON's interoperability guidance favors unique names. The consumer enforces its duplicate policy while raw object members remain observable.
2. **Validate the value.** Choose a supported contract revision and check types, required members, and enumerated variants. A JSON Schema validator can enforce shape. A typed binder can narrow values further according to its configured coercion policy.
3. **Interpret the proposal.** Check that a and x fit the task, caller, and evidence. Define whether an omitted field preserves its prior value, a null clears it, and an empty value replaces it with an empty resource. Those effects are contract choices.

### Tool contracts and Pydantic

When a tool accepts structured model output, validate payload shape before binding to typed values. With Pydantic or another binder, test coercion and omitted-versus-explicit values against the chosen contract. Check live permissions and revision at the boundary that can actually apply the operation. A producer with documented grammar enforcement can guarantee a supported shape for successful completed outputs under that contract. A refusal, interrupted generation, or unsupported schema has a separate outcome. Semantic interpretation still depends on the consumer’s evidence. [Tool controls](tools.md#tool-controls)

![One payload decodes and reaches structural and semantic checks. A duplicate member is rejected while parser evidence is still available.](../assets/entry-replays/json/01.gif)

<details>
<summary>Still frame</summary>

![One payload decodes and reaches structural and semantic checks. A duplicate member is rejected while parser evidence is still available.](../assets/entry-replays/json/01-still.png)

</details>

## Bind the effect and route its outcome

When a function f(e) determines a from typed evidence e, deterministic code provides a baseline producer. When interpreting e is material, a model may propose a typed action for the same consumer. Compare verified outcomes with the same schema, allowed actions, and binding checks. Record unsupported meaning, abstention, structural failures, and effect failures separately.

The owner applies a only if scope and the expected revision hold at commit. A check made just before a separate unconditional write does not bind the write to that check. Route on the recorded outcome variant.

| Resource or transport outcome | Runtime transition |
| --- | --- |
| Matching revision, valid authority, and committed effect | Record success with k and the resulting revision. |
| Resource updates from r to r+1 after shape validation | Reject the stale command before effect and reload state before proposing a revision. |
| Response lost after possible dispatch | Preserve unknown status. Fetch the effect record for k, or defer while it remains unresolved. |
| Unknown contract revision or semantic mismatch | Record the breaking stage and request migration, evidence, or a corrected proposal. |

Use distinct identifiers for attempts and the logical operation where the consumer supports reconciliation. Preserve the original disposition if a new proposal follows a stale rejection. The runtime records the prior and next workflow states with the outcome evidence. [Recovery after dispatch](../production-and-ops/recovery.md)

**Next question.** Compare a typed deterministic rule and a model producer on the same ambiguous evidence. Hold the consumer and verification fixed and count schema-valid but unsupported actions separately from committed effects.

![Both proposal values name expected r and pass the same intake. The unchanged owner accepts the conditional write and returns its receipt. The newer revision causes rejection and refresh.](../assets/entry-replays/json/02.gif)

<details>
<summary>Still frame</summary>

![Both proposal values name expected r and pass the same intake. The unchanged owner accepts the conditional write and returns its receipt. The newer revision causes rejection and refresh.](../assets/entry-replays/json/02-still.png)

</details>

## References

- JSON syntax, member-name interoperability, and the interoperable numerical range. [RFC 8259, §§3–4 and 6](https://www.rfc-editor.org/rfc/rfc8259.html#section-4)
- Assertions such as required and type, plus distinct format vocabulary behavior. [JSON Schema Draft 2020-12, Validation §§6–7](https://json-schema.org/draft/2020-12/draft-bhutton-json-schema-validation-01)
- If-Match illustrates a precondition evaluated by the HTTP resource authority. [RFC 9110, §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)
