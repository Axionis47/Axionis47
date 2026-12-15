# Read-only and write tools

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

Classify each operation by the effects the executor permits. A workflow can expose reads during investigation and offer writes when the task reaches a step that needs them. The runtime checks the actual operation against current permissions at dispatch.

**Operation types** · [Read tools](read-tools.md) · [Compute tools](compute-tools.md) · [Write tools](write-tools.md)

| Capability | Examples | What the runtime checks |
| --- | --- | --- |
| **Read-only** | Search a mailbox, fetch a document, or list records. The operation returns information while leaving task state unchanged. | Which records and fields the caller can read, and where the query and result may go. |
| **Write** | Save a draft, edit or delete a record, send a message, or trigger a job. The operation changes task state or causes a downstream effect. | Which exact effect the actor may cause on which target, including any required preconditions, recipient, or approval. |

Pure computation, such as calculating a total from supplied numbers, is another non-mutating capability. It can run using only the supplied input. A tool that supports both reading and writing, such as a shell or a workflow operation, is write-capable whenever any permitted path can write. Check each supported action and its downstream effects, including reads a write operation performs along the way.

Searching a mailbox, saving a draft, and sending it are three distinct permissions. Saving changes mailbox state. Sending also delivers content to a recipient. A read-only search can disclose its query to a remote search provider, so check disclosure even when the operation leaves the source unchanged. [Tool controls](tool-controls.md) · [Authority and effects](../evals-and-guardrails/guardrails.md#authority-and-effects) · [Egress and returning results](../evals-and-guardrails/guardrails.md#egress-and-returning-results)
