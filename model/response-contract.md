# Response contract

[Profile](../README.md) · [All notes](../notes.md) · [The model](README.md) · [Profile section](../README.md#the-model)

<details>
<summary>On this page</summary>

- [Route by the response's final disposition](#route-by-the-responses-final-disposition)
- [What can happen after a valid-looking prefix?](#what-can-happen-after-a-valid-looking-prefix)
- [Recover the model response or authorize a new create](#recover-the-model-response-or-authorize-a-new-create)
- [A complete proposal can still be rejected](#a-complete-proposal-can-still-be-rejected)
- [Settle the operation against its current releases](#settle-the-operation-against-its-current-releases)

</details>

## Route by the response's final disposition

Decide whether the caller can consume a model result, recover it, or authorize another create. A parseable tool proposal can arrive while the response is still open. Using it too early can release an external change that the governing response would have ruled out.

- **Model response attempt.** One caller record `k` starts at an authorized model create handoff and gains the provider response ID `r` when observed. Delivery ends at governing closure, request rejection, proven non-processing or interruption. Interruption preserves the debit and observations. Supported recovery adds evidence to the same `k`.
- **Model create send.** One application-level handoff capable of starting model execution spends one single-use authorization under `k`. One SDK invocation can make several sends. Packet retransmission and a supported read or resume of `r` leave the create count unchanged.
- **Result candidate.** One output item or content block `i` belongs to `k` and is identified by producer item ID or protocol-scoped index. Its content scope runs from first observation through producer closure. Retain ordered fragments, exact final content evidence and any call ID needed for continuation.
- **Governing disposition.** One caller classification for `k` at the producer scope required for the intended use. It joins observed closure with the native lifecycle or reason and records which candidate evidence is available.
- **Logical operation.** One external change `o` starts when a validated proposal binds the operation slot. The binding fixes the action, target, exact arguments and original candidate provenance. Matching proposals consult the same operation and release history.
- **Release attempt.** One numbered, single-use authorization under `o` to hand its payload to the executor. It goes into the durable release ledger before its permit is usable. The ledger records conclusive retirement before send, actual or possible handoff, and any outcome.
- **Operation receipt.** One executor or authoritative reconciliation observation identifies `o`, its immutable binding and the releases it covers. A commitment can settle `o`. A definitive no-effect finding rules out application by its covered releases. An acknowledgement establishes handoff.

The controller needs action A to raise task T from normal to high. T starts at revision 7, the principal has permission, and the operation slot is empty. The model create can only propose A. The controller requires whole-response finality and disables lower-layer create replay. Initially no candidate or executor release is authorized.

In the reference Claude stream, the caller retains the complete indexed argument sequence for the identified client tool block proposing A for T at `expected_revision` 7. It observes block closure, the same-message `tool_use` reason and `message_stop`. The adapter joins that evidence and routes the exact candidate to validation. Passing validation permits submission for binding and runtime admission. Executor handoff still requires a durable permit and live checks of sender authority, permission, deadline, reserved budget, effect state and any repeat protection.

The provider owns lifecycle, content and native reasons. A trusted transport peer can establish processing facts within its scope. The adapter correlates those facts, the caller validates content, and the controller chooses routes and authorizes creates. The runtime binds, admits and releases operations. The executor owns the conditional write and its outcome, and the verifier owns goal acceptance. Keep the effective request, debit, identities, ordered content, governing evidence, errors and delivery facts under `k`. Keep the immutable binding, numbered releases and scoped outcomes that determine the current effect under `o`.

The workflow allows two create sends before its deadline, one supported lookup or resume of `r`, one executor reconciliation lookup and up to two releases subject to live checks. Waiting uses time, and the provider's output limit is independent. The verifier accepts the change on authoritative commitment correlated to `o` and its binding. For an answer goal, the verifier checks the validated structured or plain-text result against the declared evidence criteria. A wait names its wake condition and deadline. Verified success, terminal policy rejection or exhaustion of legal successors closes new work. Retain unresolved identities for late evidence.

![The adapter joins exact arguments, block closure, the same-message tool_use reason, and message_stop. Passing caller validation permits submission. Executor handoff requires a durable permit and live checks.](../assets/entry-replays/response-contract/01-422b3ec447.svg)

## What can happen after a valid-looking prefix?

<a name="a-parseable-prefix-is-provisional"></a>

When a candidate opens or a fragment arrives, correlate it to `k` and `i` and retain it in producer order. Keep Claude's indexed `input_json_delta` fragments even when the SDK supplies a parsed snapshot. Buffer the prefix internally, or publish a replaceable preview tied to `k` and `i` if the consumer can retract it. A governing refusal withdraws the preview and leaves the operation slot empty.

Block or item closure fixes the candidate boundary. Require whole-message closure for binding use in the reference stream. Earlier item closure can authorize binding use when an explicit producer guarantee covers that exact use through the relevant enclosing outcomes. OpenAI Responses exposes separate events for argument, item and refusal-text closure and for the enclosing response lifecycle. Its pinned Python final-response accessor requires a processed `response.completed` event.

On the raw Claude path, a same-message `message_delta` supplies the stop reason and metadata such as a container ID while closure stays pending. The pinned Python helper can supply closure and accumulated reason in a genuine parsed `message_stop`. Its `get_final_message()` accessor can return a snapshot after clean exhaustion without an observed stop. The helper partially parses streamed tool arguments and performs no strict tool-input reparse at block or message stop.

The controller can route on native outcomes or on typed outcomes produced after provider-specific decoding. In either representation, retain closure, native reason, exact-content availability, delivery status, processing proof and error origin as distinct facts. Preserve applicable native follow-up inputs. Binding handoff requires affirmative governing evidence and passing validation for the same final content, identity and intended use.

| Observation for the candidate | First decision |
| --- | --- |
| The block closes and the enclosing response remains open. | Record scoped closure and keep whole-response eligibility pending. |
| A governing stop arrives with a compatible reason, matching item and call identities where applicable, and exact final content. | Classify the candidate as eligible for validation. |
| The governing response is incomplete at the output limit, failed or governed by refusal. | Record the outcome and withhold binding validation. Substituting OpenAI `response.incomplete` with `max_output_tokens` for eligible completion changes classification even with identical candidate bytes. |
| Claude's stop arrives without the required reason. | Record observed closure with insufficient reason. A genuine parsed stop can supply the reason if only the downstream callback missed the delta and the accumulator received it. |
| A genuine parsed stop carries the reason and only the partial tool snapshot is available. | Record closure and reason. Withhold binding validation for missing exact content. |
| EOF arrives after the reason and before the governing stop. | Record interruption with closure unobserved. Retain the reason and closed block for recovery. |

For eligible Claude tool arguments, decode the entire retained sequence with partial parsing disabled, or use an authoritative representation that guarantees complete decoded content. Apply the shape, domain, action and target checks to that exact result, including the required `expected_revision` field. Provider schema enforcement can supply shape evidence when it covers the exact result, effective model, request and schema. JSON mode alone supplies no schema guarantee. Check a plain-text answer against its declared format and evidence criteria.

In a proposed caller test, remove only the final brace from the retained fragments and preserve the block stop, reason and message stop. Classification still records compatible closure and exact retained bytes. Full decode is the first changed decision and rejects the malformed input, even if partial parsing exposes every field. A complete object missing `expected_revision` instead fails the required-field check, even if an earlier preview had it. The final bytes, rejection and empty operation slot show that neither payload reached binding use. These are caller-side predictions. The SDK claims come from inspection of the pinned source.

![The same closed tool block feeds four branches while whole-response eligibility is pending. Compatible completion enables validation. Incompleteness at the output limit and governing refusal withhold it. EOF before the governing stop leaves closure unobserved and preserves evidence for recovery.](../assets/entry-replays/response-contract/02-aae59434e7.svg)

## Recover the model response or authorize a new create

Timeout, EOF or read failure without a governing record ends delivery with closure unobserved. Preserve the debit, identities, prefix and metadata. Later EOF leaves any observed governing classification in force. A parser following the cited Server-Sent Events framing rule discards a pending final event if EOF arrives before the dispatching blank line.

Record a correlated stream error's native type and origin under the original attempt alongside the actual HTTP status, whether it arrived as a provider event or an SDK exception that preserves the provider evidence. Claude can deliver `overloaded_error` after HTTP 200. If delivery then breaks, the retained error supports bounded overload backoff under the reference policy while governing closure remains unknown. Bare EOF leaves that route unavailable. A request-level API rejection keeps the candidate gate closed. Record its status, native code, timing and applicable `Retry-After` under the original attempt. At HTTP 429, changing OpenAI `slow_down` to `credit_balance_exhausted` changes the route from pacing to waiting for restored access.

Use a supported lookup or resume to recover evidence for the same `r` under `k`. OpenAI background streaming supports resuming a response created with streaming enabled at a stored sequence position. A correlated final record goes to classification. An in-progress record can justify a bounded wait. If access is lost or the returned ID differs, recovery first leaves eligibility unestablished and advances no evidence to classification. The lookup result, original debit and closed validation gate record the uncertainty. A fresh proposal needs its own egress decision.

At create egress, check the intended use, route, access, deadline and allowance. Give each handoff a fresh `k`, single-use authorization and debit immediately before egress. Keep that debit across every delivery outcome. A potentially duplicative create needs scoped evidence that relevant earlier sends could never apply or documented protection that covers them. A trusted direct HTTP/2 peer responsible for processing can establish non-processing with `REFUSED_STREAM` on the original create stream when correlation holds, no producer evidence conflicts and lower-layer replay is disabled. Record the proof under the original debit. Ambiguous loss keeps the repeat gate closed for an effectful create until the controller obtains the required evidence.

The reference controller owns replay. An adapter can schedule replay if it retains each outcome and obtains authorization for every send. The pinned synchronous OpenAI SDK can replay after a send timeout if retries remain and the body can rewind. Its status path can also select a 429 replay before constructing the body-derived exception. If the last allowance is spent during pacing, the first decision on wake is to deny egress. The wait, debit and gate records show why.

Binding use in a follow-up requires compatible governing evidence and the applicable validated content and native inputs. A Claude client-tool follow-up retains the assistant content and returns `tool_result` blocks with matching call IDs. A compatible `pause_turn` carries the earlier messages, unchanged assistant content, original tools and any supplied container ID, with no added user message. An outstanding client call paired with `pause_turn` fails classification in this workflow. Losing a supplied container ID blocks same-container assembly. Every follow-up create returns to the egress gate.

After EOF on a Claude text stream, documented recovery can use the text prefix as input to a separately authorized new create. The original attempt remains charged and its governing closure unobserved. The new attempt supplies its own final evidence before binding use. This recovery path uses text. A partial tool argument stays provisional.

![Supported recovery keeps the original attempt, response ID, and debit. A mismatched ID or lost access leaves eligibility unestablished. A potentially duplicative create requires evidence that relevant earlier sends could never apply or documented protection covering those sends. Without either, the controller denies the repeat. An authorized create records a fresh debit before handoff.](../assets/entry-replays/response-contract/03-98068e40d4.svg)

## A complete proposal can still be rejected

The caller submits A with governing and validation evidence. The runtime binds an empty slot to `o`, consults the existing operation for a matching proposal, or rejects a conflicting binding. Admission checks current permission, target revision, budget and operation state. A validated answer can go directly to its verifier when the goal is an answer. Here the goal requires a conditional external write.

For an admitted, uncommitted operation, the release controller checks executor rules, time, allowance, exclusive or fenced sender authority and repeat eligibility. It durably records the next numbered release before making its permit usable. At handoff require live sender authority and recheck permission, deadline, reserved budget, effect state and any repeat protection. A failed gate blocks handoff. Retire the permit and recompute settlement when the runtime can prove no send occurred. If an earlier handoff remains possible, keep the release unresolved. At commit the executor tests `expected_revision` against the live revision. In the baseline, authoritative commitment of the conditional change under `o` lets the verifier accept it.

| Change from the valid baseline | First different successor | Closing evidence |
| --- | --- | --- |
| The slot holds a conflicting binding. | Submission rejects A. | The conflicting binding and submitted provenance. |
| T advances to revision 8 before admission. | Admission denies the stale proposal. | The expected and observed revisions. |
| Permission is revoked after admission and before the first handoff. | The handoff gate denies release and the runtime retires the permit when it can prove no send occurred. | The live denial and conclusive no-send record. |
| The runtime fences the sender after authorization. | The handoff gate denies the superseded sender. | The fence decision and either conclusive retirement or a record of possible prior handoff. |
| T advances to revision 8 after handoff and before commit. | The executor rejects the conditional write. | The rejection correlated to its release. |

Each branch withholds acceptance of the proposed effect unless authoritative evidence establishes commitment under `o`. A retirement or conditional rejection supplies evidence only for the releases it covers.

![Proposal A passes admission at revision 7 and reaches the executor. If the live revision advances to 8 after handoff, the executor rejects the write at commit. With revision 7 and authoritative commitment, the verifier accepts.](../assets/entry-replays/response-contract/04-804586d8a9.svg)

## Settle the operation against its current releases

After sender loss, a pending release remains potentially sent. Recovery inspects the ledger and fences superseded local senders. An absent record proves no send only if every send path requires prior durable authorization and superseded senders are fenced. Earlier in-flight sends can survive a local fence. An acknowledgement establishes handoff. A matching target value that other writers could have produced leaves attribution unresolved.

Before repeating, obtain reconciliation evidence ruling out application by all relevant earlier releases, or rely on receiver protection that covers the same identity, immutable payload and outstanding releases. Both paths require the executor to allow the repeat. Finite protection must hold through the receiver's duplicate decision despite transit and queuing, or the receiver must reject outside the covered window. If coverage fails at handoff, deny the send. Retire the new permit if the runtime can prove no send occurred, and retain any earlier uncertainty. Stripe API v1 illustrates the boundary because reuse after key pruning can start a fresh request.

Correlate each receipt to `o` and its immutable binding. Merge it in its original scope and recompute the current effect from the durable ledger in the same serialized update. Serialize release authorizations with those receipt updates. With an empty release scope, the effect is unreleased. Without commitment, currently unapplied requires conclusive no-effect or no-send evidence for every release in the current nonempty scope. Any release that can still apply keeps the effect unresolved. A valid commitment settles `o` even before acknowledgement is recorded and survives later negative evidence about an earlier release.

Suppose reconciliation proves release 1 was irrevocably dropped. The runtime records the effect as currently unapplied. Authorizing release 2 durably expands the scope and makes the current effect unresolved before its permit is usable. A delayed duplicate of release 1's receipt adds no coverage for release 2. Release 2's commitment would settle `o`. Change only permission before release 2's first handoff. The first different successor is denial and conclusive pre-send retirement. The receipt and retirement now cover both releases, so the effect returns to currently unapplied and the goal stays unsatisfied. If sender loss prevents conclusive retirement, release 2 remains unresolved. The two ledger entries, scoped receipt and no-send record or recorded uncertainty distinguish the branches. These successors follow from the stated release contract.

Continue only when the next step has its required evidence, permission, time and allowance. The verifier accepts on operation commitment or on a verified answer in the answer workflow. If no legal successor remains after any bounded wait, close new dispatch and retain unresolved identities.

![Recording release 2 expands the ledger and makes the effect unresolved. A duplicate receipt still covers release 1 alone. Release 2 commitment settles the operation. Conclusive no-send evidence for release 2 restores currently unapplied, while unproven retirement leaves the effect unresolved.](../assets/entry-replays/response-contract/05-e3bca570e6.svg)

## References

- Response event scopes and the SDK completion check at lines 79–88 and 329–365. [OpenAI Responses streaming events](https://developers.openai.com/api/reference/resources/responses/streaming-events), [OpenAI Python streaming helper at `3098933`](https://raw.githubusercontent.com/openai/openai-python/3098933be4ed4bd7fb4f7261679a8fc5c4fe8f26/src/openai/lib/streaming/responses/_responses.py).
- Claude tool events, interrupted-text recovery and the pinned snapshot behavior at lines 93–99, 130–147, 347–378 and 481–534. [Claude message streaming](https://platform.claude.com/docs/en/build-with-claude/streaming), [Anthropic Python streaming helper at `002aeff`](https://raw.githubusercontent.com/anthropics/anthropic-sdk-python/002aeffc6647e6980d34c7107f71862017fd30ff/src/anthropic/lib/streaming/_messages.py), [Pydantic partial JSON parsing](https://pydantic.dev/docs/validation/latest/concepts/json/#partial-json-parsing).
- Effective schema enforcement and its request-specific limits. [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [OpenAI function calling strict mode](https://developers.openai.com/api/docs/guides/function-calling#strict-mode).
- Native errors, follow-up inputs and same-response recovery. [Claude stream errors](https://platform.claude.com/docs/en/api/handle-errors#handle-an-error-in-a-stream), [Claude stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons), [OpenAI error codes](https://developers.openai.com/api/docs/guides/error-codes), [OpenAI background streaming](https://developers.openai.com/api/docs/guides/background#streaming-a-background-response).
- SDK replay at lines 850–889 and 1088–1149, HTTP repeat and timing rules, and HTTP/2 non-processing evidence. [OpenAI Python request loop at `3098933`](https://raw.githubusercontent.com/openai/openai-python/3098933be4ed4bd7fb4f7261679a8fc5c4fe8f26/src/openai/_base_client.py), [RFC 9110, §§9.2.2 and 10.2.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2), [RFC 9113, §8.7](https://www.rfc-editor.org/rfc/rfc9113.html#section-8.7).
- Event framing and finite key retention. [W3C Server-Sent Events, §7](https://www.w3.org/TR/2015/REC-eventsource-20150203/#event-stream-interpretation), [Stripe API v1 idempotent requests](https://docs.stripe.com/api/idempotent_requests).

---

[Profile](../README.md) · [All notes](../notes.md) · [The model](../README.md#the-model)
