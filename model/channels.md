# Channels

[Back to the chapter](../README.md#the-model)

## What may the receiver do with a message?

The receiver's application contract determines what meaning and authority can cross a channel. Use these building blocks.

- **Envelope.** The sender, intended receiver, role, scope, contract revision, and operation or turn identity claimed alongside the payload.
- **Provenance.** Evidence binding the applicable envelope claims to the actual payload, such as a trusted call context or verified upstream receipt.
- **Admission policy.** The receiver's rule for decoding the bound message and allowing a particular use.
- **Pending operation.** The receiver's record of the dispatch or decision that a returned message must match.

A trusted sender binds the payload and claims when it forms the message. The receiver verifies the binding, selects the decoder for that role and revision, then admits only uses covered by its current policy. The model sees roles assigned by the harness from admitted messages. The model can propose an action, and the executor checks live authority and preconditions before releasing an effect.

### Hold the bytes fixed

Actor `X` may issue scoped instructions to harness `H` and report observations about one operation `q`. Both decoders accept bytes `b`. Keep `X`, `H`, the scope, `q`, and `b` fixed.

| Verified envelope role | Receiver's check | Admitted use |
| --- | --- | --- |
| Instruction | `X` can direct this task within the named scope. | Add the directive to the task's instruction context. |
| Observation | `X` is an eligible source and `q` is the bound pending operation. | Record a report that can inform a later decision. |

![The same sender and bytes are bound either as an instruction within scope or an observation about a pending operation. Receiver policy distinguishes their uses.](../assets/entry-replays/channels/01.gif)

<details>
<summary>Still frame</summary>

![The same sender and bytes are bound either as an instruction within scope or an observation about a pending operation. Receiver policy distinguishes their uses.](../assets/entry-replays/channels/01-still.png)

</details>

## Which claims survive a handoff?

### Check what survives an adapter

An adapter can forward the original binding or attest to a verified mapping between the original claims and the output. Suppose instead the adapter reduces both upstream roles to one outer envelope and drops the role binding. Its authenticated identity tells the receiver who forwarded the payload. The receiver now cannot distinguish the two upstream histories, so it withholds the role-dependent use until it can recover the missing evidence.

An envelope may use one shared format for several routes. Preserve and verify the fields that change the receiving decision. As an example, task instructions carry scoped intent, model results carry proposals or answers, and executor returns carry evidence for an operation. A trace ID relates observations, while the operation contract determines when an observation establishes the effect.

### Match returns to pending operations

Send `q1` and then `q2`. Receive their observations in the opposite order. The receiver joins each return to its verified operation identity, then updates the matching record once under its duplicate policy. Scope correlation IDs so they cannot collide across pending operations, including independent upstream systems. Without an unambiguous join, hold the update instead of selecting the oldest waiter. Record role, binding, operation and the admitted use separately from the network delivery event and any effect receipt.

**Next question.** Which original claims does an adapter have authority to attest to after transforming a payload?

![When the adapter preserves the original role proof, the receiver can classify the report. When it strips that proof, the same outgoing envelope could come from instruction or observation and role-dependent use is withheld.](../assets/entry-replays/channels/02.gif)

<details>
<summary>Still frame</summary>

![When the adapter preserves the original role proof, the receiver can classify the report. When it strips that proof, the same outgoing envelope could come from instruction or observation and role-dependent use is withheld.](../assets/entry-replays/channels/02-still.png)

</details>

## References

- [CloudEvents v1.0.2](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md). Defines context attributes including source-scoped event identity.
- [JSON-RPC 2.0 batch specification](https://www.jsonrpc.org/specification#batch). Defines receiver correlation when batch results may arrive in arbitrary order.
- [W3C Trace Context](https://www.w3.org/TR/trace-context/#trace-id). Defines trace linkage fields and addresses trust and privacy boundaries separately.
