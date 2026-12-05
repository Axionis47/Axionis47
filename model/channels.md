# Channels

[Back to the chapter](../README.md#the-model)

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
