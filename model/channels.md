# Channels

[Back to the chapter](../README.md#the-model)

## What may the receiver do with a message?

A channel carries an envelope and its payload. Identify the sender, intended receiver, role, contract revision, and relevant operation. The receiver checks the binding before deciding what the payload can influence. A network route can deliver a message. The application still decides which use of that message is allowed.

```text
harness  → model    I: admitted instruction, bound to issuer and task scope
model    → harness  A: proposal, bound to the turn and proposed operation
executor → harness  O: observation, bound to source and dispatched operation
```

| Choice | What changes the decision |
| --- | --- |
| Sender and receiver | The permitted issuer and recipient depend on the role and scope of use. |
| Type and provenance | The next receiver needs enough verified fields or references to interpret the message and trace its origin. |
| Decision authority | A proposal can request a transition. Admission and effect checks determine whether it can happen. |
| Validation | Check shape and operation identity, then apply the current scope and effect preconditions. |
| Observability | Record which message was checked, which rule applied, and what independently confirms the effect. |

### Hold the bytes fixed

Let the payload of instruction `I` and observation `O` be the same byte sequence `b`. Under an instruction contract, a verified and authorized issuer can use `b` to direct the task within scope. Under an observation contract, the receiver interprets `b` as something the source reported. The receiver may use the observation to revise its view of the state. Any change to instruction scope and any proposed effect still require their own authority. The roles and bindings explain the different transitions in this comparison.

### Check what survives an adapter

An adapter may send a common outer envelope for multiple roles. If it preserves each original binding or a trustworthy reference to it, the downstream receiver can recover the distinction before using the message. If different upstream histories map to the same downstream body and metadata, the original role cannot be inferred from that representation. The receiver can still inspect the outer format, verify the adapter's identity when authenticated, and correlate the message with its trace. It must independently establish any inner origin, role, scope, or operation fact needed for its decision.

Keep the fields or references on which acceptance depends. Record the matched operation and the receiver's verdict at each binding boundary. Use a separate executor receipt where confirmation of an effect is required.

A channel connects a sender and receiver under a contract. Its message names what is being requested or reported. Its boundary determines which identity, data, and authority the receiver can accept. A model message role expresses conversational provenance or priority within the request. Network ingress and egress determine where bytes can travel. Document these independently.

| Channel | What crosses | What the receiver checks |
| --- | --- | --- |
| User to harness | Intent, requested scope, attachments, approval or cancellation events. | Identity, admission, data eligibility, and which operation or revision an approval binds. |
| Harness to model and back | Ordered instructions, evidence, tool definitions, then proposals, results, or termination status. | Data allowed to enter the model endpoint. Decode and validate returned content and stop status before routing. |
| Harness to executor and back | Authorized arguments and operation identity, then status, receipt, or observation. | The executor verifies scope and preconditions. The harness correlates and validates the return independently. |
| Parent to worker and back | Subgoal, budget, permitted capabilities, and references, then result, status, and evidence. | Accept work only in the assigned scope. Join on the required contract and verify references under the receiving identity. |
| Isolated runtime to service and back | Connection and application data, then remote result. | Route, destination, workload identity, request scope, and returned bytes at their respective enforcement points. |
| Harness to user or downstream system | Verified result, status, references, or an action. | Publish only to the permitted recipient or destination and under its disclosure and completion requirements. |

Record sender, receiver, message type, contract version, correlation ID, bytes or tokens, delivery time, and rejection reason where observable. Count one send and each delivery separately when fan-out matters. Link dispatch and return to their originating spans even across workers. [Model request contract](request-contract.md) · [A2A protocol concepts](https://a2a-protocol.org/latest/topics/key-concepts/) · [OpenTelemetry span links](https://opentelemetry.io/docs/specs/otel/trace/api/#specifying-links)

## References

- [JSON-RPC 2.0](https://www.jsonrpc.org/specification), updated 4 January 2013, §§4–5. Defines request, notification, and response fields and matching IDs.
- [HTTP Message Signatures, RFC 9421](https://www.rfc-editor.org/rfc/rfc9421.html#section-7.2.1), February 2024, §7.2.1. Explains the distinction between covered and uncovered components.
- [W3C Trace Context](https://www.w3.org/TR/2021/REC-trace-context-1-20211123/), 23 November 2021, §§4.3 and 6. Defines identifier processing for trace correlation.
