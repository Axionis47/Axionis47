# Response contract

[Back to the chapter](../README.md#the-model)

## Route by the response's final disposition

A response contract describes how the caller recognizes usable output. Keep the transport state, output item state, response disposition, dispatch decision, and verified effect distinct. Use response and item identities to bind observations to the attempt that produced them.

```text
receive fragments → provisional content
                    ├─ completed action → validate → check live admission
                    ├─ incomplete or refused → route the stated outcome
                    └─ disconnect before finality → terminal state unknown
```

### A complete proposal can still be rejected

Let `A` be a candidate action in a completed response of the expected kind. Check the payload and bind it to the attempt, operation, and target. The runtime still checks allowed operations, permissions, live preconditions, and budget. Hold the response and schema result fixed. If the live revision and authority permit `A`, the caller can dispatch it. If a check fails, it can deny or seek fresh evidence. A dispatch record establishes release to the executor. A receipt or other authoritative observation establishes the resulting effect.

### A parseable prefix is provisional

Hold the streamed prefix and schema fixed. One arm finishes with a completed response containing the action. The other finishes incomplete at the output limit or returns a refusal governing that action. The prefix can parse in both arms. Only the completed action in the first arm advances to validation under this whole-response contract. The other arm uses the declared incomplete or refusal route. This is a derived comparison of caller transitions.

An item may have its own final event. Choose early routing only when the producer contract defines that event as authoritative for the item and specifies whether later statuses can invalidate it. Otherwise keep the candidate provisional. The cited streaming contracts show why an argument completion, a content block stop, and response-level disposition need separate handling.

### An interrupted stream leaves an unknown outcome

A disconnect before a final record establishes what reached the caller. The producer may still have completed the response. If supported, use the original identity to recover the authoritative result and route that disposition. Otherwise apply the retry contract and keep response attempts separate so work, elapsed time, and token usage can be attributed appropriately. Use unknown when the original usage is unavailable.

If the workflow might already have dispatched an operation, recover its outcome separately. A verified receipt, decisive evidence of no effect, or the owner's safe repeat contract can determine the next step. An unresolved effect remains unresolved after a new model attempt. Test this case by replaying the same partial output and alternating a recovered terminal record with no authoritative record.

Record actual output tokens and the stop reason. Distinguish a final answer, a tool proposal, and a response cut short by an output limit. Validate expected fields and tool arguments before use. Count attempts separately so latency or token usage from a retry remains visible. Raising the output cap can help when valid responses are truncated. A repeated argument error gives you a reason to inspect the tool schema or the model's behavior. [Claude response fields](https://platform.claude.com/docs/en/api/messages/create)

## References

- Response-level completion and incomplete events and item-scoped argument or refusal events. [Responses streaming events](https://developers.openai.com/api/reference/resources/responses/streaming-events), retrieved 5 December 2026.
- Message, content block, stop reason, and tool-use streaming events. [Streaming messages](https://platform.claude.com/docs/en/build-with-claude/streaming), retrieved 5 December 2026.
- Idempotency and retries after communication failures. [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2).
