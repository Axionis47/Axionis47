# Response contract

[Back to the chapter](../README.md#the-model)

## Route by the response's final disposition

Decide which producer observation lets the caller offer a model result for admission or acceptance. Four objects locate the boundary.

- **Attempt.** The caller's request identity and its provider response identity when available.
- **Provisional buffer.** Ordered fragments joined to the response and its exact item or content block.
- **Terminal disposition.** Producer evidence for the authoritative scope that determines whether a result is eligible, refused, incomplete, or failed.
- **Operation receipt.** Executor evidence joined to the operation after dispatch. It confirms the effect or its disposition under the operation contract.

A new response starts with an empty buffer and no result authorized. Fragments update the identified buffer while action eligibility stays pending. An authoritative final event lets the caller evaluate the outcome for the declared route. Some contracts distinguish argument completion, item closure, and whole-response completion. The caller may rely on item closure only when the interface grants that item independent finality for the intended use.

For an eligible action item, the caller checks the final payload and binds it to the attempt, item, target and operation. The runtime checks authority, live preconditions and budget before it admits the operation. A separately verified answer can satisfy a workflow directly. The verifier accepts a required external effect only on operation evidence.

![Fragments only build a buffer. The finalized item can be validated and admitted. A required external outcome is accepted only on operation evidence.](../assets/entry-replays/response-contract/01.gif)

<details>
<summary>Still frame</summary>

![Fragments only build a buffer. The finalized item can be validated and admitted. A required external outcome is accepted only on operation evidence.](../assets/entry-replays/response-contract/01-still.png)

</details>

## What can happen after a valid-looking prefix?

### A parseable prefix is provisional

Assume this caller requires whole-response finality. Keep response `r`, item `i`, and the parseable argument bytes fixed.

| Producer observation | Caller disposition | Next decision |
| --- | --- | --- |
| The unclosed stream supplies parseable bytes. | Provisional | Buffer or prepare reversible work. Wait to enable admission. |
| `r` completes with `i` eligible. | Candidate final action | Validate the final arguments. Submit the valid proposal to runtime admission. |
| `r` closes with an output limit. | Incomplete | Record the stop reason and consider a new attempt under its retry policy. |
| A refusal governs `i`. | Refused | Route the refusal, even if the transport delivered a final record. |
| The stream ends without authoritative final evidence. | Unknown | Recover the disposition by response identity if supported. |

### A complete proposal can still be rejected

Hold finality and schema validity fixed. If the executor's live target revision changes from the proposed revision, admission can withhold dispatch. If the operation already dispatched and its receipt was lost, recover the operation by its own identity before repeating it. Recovering the model's final record settles the producer's status. An executor receipt or authoritative state observation settles the effect.

**Next question.** Which event scope does the adapter guarantee when a finalized item precedes a later transport or enclosing-response error?

![Both paths buffer identical parseable bytes. Whole-response completion permits validation and admission, whereas incomplete at the output limit does not.](../assets/entry-replays/response-contract/02.gif)

<details>
<summary>Still frame</summary>

![Both paths buffer identical parseable bytes. Whole-response completion permits validation and admission, whereas incomplete at the output limit does not.](../assets/entry-replays/response-contract/02-still.png)

</details>

## References

- [OpenAI Responses streaming event reference](https://developers.openai.com/api/reference/resources/responses/streaming-events). Defines argument-finalized, response-completed, incomplete and failure events.
- [Claude Messages streaming](https://platform.claude.com/docs/en/build-with-claude/streaming). Defines block closure, stop-reason update and message closure.
- [Claude Messages stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons). Documents model stops and refusal as producer outcomes.
