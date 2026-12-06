# Channels

[Back to the chapter](../README.md#the-model)

## Decision map

Choose what a receiver may do with a message. The receiver uses a bound role and contract revision to select its decoder, then checks the source, recipient, scope, and task or operation. The effect owner checks current authority before committing work.

- **Routing envelope.** Choose **Explicit typed channel** or **Shared transport with typed envelope**. The receiver needs equivalent evidence of the role and scope either way.
- **Allowed use.** Choose **Admitted instruction** or **Observation as evidence**. An authorized instruction can direct work while an observation can supply evidence under its own contract.
- **Adapter handoff.** Choose **Original provenance** or **Verified mapping by a trusted adapter**. Preserve the fields the receiver relies on for its next decision.

Identical bytes can carry different allowed uses. If an adapter produces the same outer envelope for both upstream roles and removes the binding, the receiver must obtain trusted provenance before admitting a role-dependent use.

![Decision map for channels, showing the immediate choices and their options.](../assets/decision-maps/channels.png)

## What may the receiver do with a message?

Choose the uses a channel must support, then bind the fields that distinguish those uses. A message carries an envelope and a payload. The envelope identifies the sender, intended receiver, role, contract revision, and relevant task, turn, or operation. Provenance is the evidence that binds those claims to each other and to the received payload. The receiver can obtain that evidence from a trusted local call path, an authenticated message, or a verified reference to a prior admission record.

**Receiver invariant.** Each admitted use of a payload has a verified binding covering the fields on which that use depends. The receiver selects the payload decoder using the bound role and contract revision, then checks whether the bound sender may use that role for the named recipient and scope in the current state. An instruction can direct work within its admitted scope. A proposal can ask the runtime to take a step. An observation can inform a decision as a report from its bound source. The component that owns the effect checks its own preconditions at execution. [Guardrails](../evals-and-guardrails/guardrails.md)

The initial state has no admitted uses of a newly received message. Receiving or forwarding it creates a candidate. The admission check creates a use record only after verifying the binding and checking shape, role, and scope. A failed check records a rejection. A later handoff preserves the property if it carries verifiable provenance and its receiver runs the checks for its own use. A later effect depends on live authority at that boundary, even when an earlier admission record remains valid evidence of what happened. When a use is specific to one operation, the receiver also checks the operation or revision in its own state before routing a return.

A network route determines where a message can travel. An application channel determines which uses the receiver can admit. A role in a model request tells the model how the harness presents an input. The harness must assign that role from admitted provenance when it assembles the request. These are distinct decisions even when one interface represents all three. [Model request contract](request-contract.md)

### Hold the bytes fixed

Let `H` be a harness and `X` an authenticated actor that has two narrowly scoped permissions in this trace. It can issue a task instruction within scope `s` and report on a pending operation `q` within `s`. Start both paths with the same admitted instructions `D`, admitted observations `O`, pending operation, and policy. The envelope in both paths carries `X`, `H`, `s`, `q`, and the same contract revision. Assume both payload decoders accept the same byte sequence `b`. Change only the role and use the binding evidence for that envelope and `b`.

| Bound role received by `H` | What `H` verifies | Result in the run |
| --- | --- | --- |
| Instruction | `X` may issue an instruction of this contract revision to `H` within `s`. | `H` admits the directive into `D` for subsequent work. |
| Observation | `X` is an eligible source and the return matches pending operation `q` under the observation contract. | `H` records `X`'s report about `q` in `O`. The next decision can use it as evidence under that contract. |

The authenticated role is the first differing input to the receiver's decision. It determines whether the payload can direct later work or can only inform it as an observation. A match to `q` identifies the operation the report concerns. If completion requires confirmation of an effect, use the authoritative receipt or state check called for by the operation contract.

### Check what survives an adapter

Let an adapter `G` forward the observation to `H`. With the original binding or a verified reference to it, `H` can establish the observation role and match the report to `q`. An adapter authorized to attest to a verified mapping can also bind the upstream claims to the forwarded payload.

Now remove only the upstream provenance from the adapter's output. Suppose both rows above can produce the same authenticated outer envelope from `G` and the same `b`. The first differing input to `H` is the missing upstream binding. The receiver sees that `G` sent the message, and sees one representation compatible with both upstream histories. Selecting either original role from this representation would make the same selection in both histories. `H` rejects the requested role-dependent use unless it can establish the missing facts through a trusted path. A shared outer format works when it still carries the evidence needed by the receiver.

### Channel contracts

| Channel | What crosses | What the receiver checks |
| --- | --- | --- |
| User to harness | Intent, requested scope, attachments, approval, or cancellation. | User identity, admission and data eligibility, and the operation or revision bound to an approval or cancellation. |
| Harness to model and back | Ordered instructions, evidence, and tool definitions. Proposals, answers, and stop status return. | The harness checks disclosure eligibility and assigns roles before submission. On return it checks the turn, shape, and status before routing. |
| Harness to executor and back | Arguments and operation identity. A status, observation, or receipt returns. | The executor checks authority and live preconditions. The harness checks return provenance, shape, and match to the dispatch record. |
| Parent to worker and back | Subgoal, budget, scoped capabilities, and references. The worker supplies status, results, and evidence. | The worker checks assigned scope. The parent checks the result contract and resolves references under the receiving identity. |
| Isolated runtime to service and back | Connection data and application request. The service returns its response. | The network and application boundaries check route, destination, workload identity, and request scope. The receiver validates the response under its contract. |
| Harness to user or downstream system | Result, status, references, or a requested action. | The publication boundary checks destination and disclosure rules. The receiving system checks the contract required for its next transition. |

Use code to verify identity and provenance, select the decoder, match operations, and check authority. Use the model when the next proposal requires interpreting admitted instructions and evidence. The harness binds the proposal to its turn and validates it before dispatch. The executor owns execution and supplies the observation that the harness validates for the next model call. This contract governs what the runtime permits. Evaluate whether the model interprets admitted observations correctly with model behavior tests.

### Record the receiver's decision

For each decision, record the sender, intended receiver, role, contract revision, and message or payload reference. Record which claims the receiver verified, the provenance it used, the task or operation it matched, the check or policy revision, and the verdict and any rejection reason. Add the receipt or state reference if the workflow also needs evidence of the effect. Keep transport, admission, and execution events separately observable. Trace identifiers and span links help join events across boundaries. Authority comes from the admission and execution evidence.

When fan-out matters, count one send per producer emission and one delivery per observed receipt, including retry deliveries. Count admission verdicts separately. Record delivery time where observable and include the boundary and units when recording bytes or tokens.

**Proposed check.** Run the two authenticated rows with identical `b` from the same state. Inspect the verdict, the operation match where applicable, and the resulting instruction and observation records. Replay the observation through `G` with the inner binding preserved, then with only that binding removed. Expect the first changed verdict at `H`, with no observation admitted in the second replay on the strength of `G`'s outer identity alone.

## References

- HTTP Message Signatures, RFC 9421, February 2024, §§7.2.1 and 7.2.8. Verification covers the selected components. A signed content digest binds the received content only when the verifier also checks the actual content against that digest. [RFC 9421](https://www.rfc-editor.org/rfc/rfc9421.html#section-7.2.1)
- JSON-RPC 2.0, updated 4 January 2013, §§4 and 5. Defines request and response shapes and the response ID used for matching. The protocol's matching field establishes a correlation within that exchange. [JSON-RPC 2.0 specification](https://www.jsonrpc.org/specification)
- W3C Trace Context, Recommendation of 23 November 2021, §§4.3 and 6. Defines trace header processing and the purpose of trace identifiers for correlation. [W3C Trace Context](https://www.w3.org/TR/2021/REC-trace-context-1-20211123/)
- OpenTelemetry Tracing API, specification 1.63.0, “Specifying links.” A span can link to spans in the same or other traces. [OpenTelemetry span links](https://opentelemetry.io/docs/specs/otel/trace/api/#specifying-links)
- A2A v1.0, “Fundamental Communication Elements.” Task IDs, message roles, and artifacts illustrate distinct fields in a worker communication contract. [A2A protocol concepts](https://a2a-protocol.org/latest/topics/key-concepts/)
- Yao et al., ReAct, arXiv revision 3, 10 March 2023, §2. Defines the action and observation sequence used here for the model loop. The admission and effect checks above are application contracts. [ReAct](https://arxiv.org/html/2210.03629v3#S2)
