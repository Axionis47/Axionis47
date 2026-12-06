# Response contract

[Back to the chapter](../README.md#the-model)

## Decision map

Decide which producer observation can advance a model result. Buffer fragments by response and item identity. The producer determines finality, the caller validates the final payload, and the runtime determines whether the proposed action may execute.

- **Finality boundary.** Choose **Response-level finality** or **Authoritative item finality**. An item can advance early when the contract says its terminal event authorizes use even if the enclosing response later closes differently.
- **Validated result.** Choose **Answer validation** or **Proposal validation and admission**. Check an answer against the workflow's evidence criteria. Send a valid action proposal to runtime admission.
- **Unknown outcome.** Choose **Recover by response ID** or **Reconcile before repeat**. A missing terminal event leaves disposition unknown. Safe repetition follows the operation's retry contract.

Hold the argument bytes and schema result fixed. If the caller requires response-level finality, a complete-looking item followed by an incomplete response remains ineligible. A dispatched effect still needs its own receipt or authoritative state check.

![Decision map for response contract, showing the immediate choices and their options.](../assets/decision-maps/response-contract.png)

## Route by the response's final disposition

Dispatch requires authoritative final evidence permitting the exact proposal, payload validation by the caller, and admission by the runtime. Accepting the requested outcome requires the evidence specified by the workflow. For an answer, that can be final content that passes the answer checks. For an external effect, it must come from the operation owner or an authoritative observation of the effect.

For one model attempt, the caller records the response identity, the item identity, the assembled output, and the producer's disposition. It starts with an empty buffer and neither dispatch nor acceptance is enabled. A fragment can change the buffer. An authoritative final record can make an item eligible for its declared route. The caller can advance a valid proposal to admission or pass a valid answer to the workflow's acceptance check. Only the runtime can release an admitted action, and the workflow marks the outcome accepted only after its evidence check passes. Bind each decision to the attempt and item that supplied its evidence. Bind dispatch and effect evidence to the operation identity as well.

### A parseable prefix is provisional

Let `r` identify one response, `i` its candidate tool item, and `P` the observed prefix of `i`'s arguments. Consider a caller that requires response-level finality. Each trace starts with the same `r`, `i`, and parseable `P`. In the two terminal traces the argument bytes and schema stay fixed. The first differing observation is the response disposition.

| Producer observation | Caller state | Next transition |
| --- | --- | --- |
| `P` parses, with no terminal record yet | Provisional | Buffer or perform provisional validation. Wait before enabling admission. |
| `r` completes with `i` as the requested action | Eligible proposal | Validate the final payload and, if valid, ask the runtime to admit it. |
| `r` finishes incomplete at its output limit | Incomplete | Route the stop reason. A retry with a revised output budget is possible under the attempt policy. |
| The stream disconnects before the final record | Disposition unknown | Recover the final record for `r` if the producer supports lookup. |

The completed branch can reach dispatch after validation and admission. Switching the disposition to incomplete with the same parseable bytes removes the transition to admission. Route a refusal that governs the requested item to the refusal path even if the enclosing response completed. Route a declared failure by its reported status.

A producer may finalize arguments or close a content block before reporting the response disposition. An item can advance early when the interface explicitly makes its final event authoritative for that item, including how later events affect its validity. Otherwise wait for the enclosing response. The streaming references distinguish argument completion, content block closure, and response or message completion. These are separate observations in the producer contracts.

### A complete proposal can still be rejected

The caller checks the expected output kind, parses the final payload, and validates its fields and tool arguments. It binds the action to the attempt, item, operation, and target. The runtime checks allowed operations, authority, live preconditions, and budget. Hold the completed response and schema result fixed. If the target revision satisfies the action precondition, the runtime may dispatch. If that revision has changed, the runtime can reject or obtain fresh evidence. The first difference is the revision observed at admission. Where that revision or authority can change before the effect, enforce the relevant check at the effect boundary. [Guardrails](../evals-and-guardrails/guardrails.md)

A dispatch record proves release to the executor. A receipt or authoritative state observation for the operation establishes what happened. For a final answer, hold the final payload and schema result fixed and vary only the evidence required by the workflow. The acceptance check can pass with the required evidence or keep the outcome open when evidence is missing. Schema validity establishes the shape of both outputs. [JSON in workflows](../wrapping-layer/json-in-workflows.md)

### An interrupted stream leaves an unknown outcome

A disconnect before finality describes what reached the caller. The producer may have completed the response. If lookup retrieves an authoritative terminal record for `r`, route that record through the same checks as a terminal stream event. If the original stays unknown and the workflow can establish that no operation could have been dispatched, it can start a new model attempt under its retry policy. Give the new attempt a distinct identity. Record each attempt's disposition, stop reason, elapsed time, and reported output tokens. When the producer reports cumulative usage over the stream, use the final total when available. Keep an unavailable total unknown.

If an operation may already have been dispatched, resume from its recorded identity. A receipt can settle the effect. Authoritative evidence that the operation was never applied can allow a new dispatch through admission. An operation owner may also provide a repeat contract for the same operation identity. With none of that evidence, keep the effect unresolved. A new model attempt cannot determine the effect of the original operation. [Recovery after dispatch](../production-and-ops/recovery.md)

As a proposed test, replay an identical prefix and disconnect with the same recorded dispatch state. Change only whether a terminal record for `r` can be recovered. Assert that the caller routes the recovered record and otherwise keeps the original disposition unknown. With a possible dispatch in both runs, also assert that model recovery never substitutes for evidence about the operation's effect.

## References

- OpenAI documents response completion, failure and incompleteness separately from argument and refusal events scoped to an item. Retrieved 5 December 2026. [Responses streaming events](https://developers.openai.com/api/reference/resources/responses/streaming-events)
- Anthropic documents message and content block ordering, cumulative usage in streaming deltas, and response stop reasons. Retrieved 5 December 2026. [Streaming messages](https://platform.claude.com/docs/en/build-with-claude/streaming) · [Create a Message](https://platform.claude.com/docs/en/api/messages/create)
- OpenAI documents retrieval of a response by its original identity when the response is available. Retrieved 5 December 2026. [Get a model response](https://developers.openai.com/api/reference/resources/responses/methods/retrieve)
- RFC 9110 describes the conditions for retrying requests after a communication failure. A downstream operation still needs its own repeat contract or evidence of non-application. [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)
