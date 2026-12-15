# Channels

[Profile](../README.md) · [All notes](../notes.md) · [The model](README.md) · [Profile section](../README.md#the-model)

<details>
<summary>On this page</summary>

- [What may the receiver do with a message?](#what-may-the-receiver-do-with-a-message)
- [Hold the bytes fixed](#hold-the-bytes-fixed)
- [Release the request and authorize the effect](#release-the-request-and-authorize-the-effect)
- [Which claims survive a handoff?](#which-claims-survive-a-handoff)
- [Match returns to pending operations](#match-returns-to-pending-operations)
- [Inspect a binding decision](#inspect-a-binding-decision)

</details>

A receiver needs to know which decisions each part of a delivery can support. An instruction can direct a model call, a proposal can become a candidate for execution, and an observation can supply evidence. The choice in this case is whether the harness can settle an operation on a verified executor receipt or must also verify that a reporter endorses that exact receipt. That choice determines whether a return with valid outcome evidence can settle the operation before the run closes.

## What may the receiver do with a message?

- **Message admission attempt.** One receiver's check of one requested use of one part of a local delivery. The attempt ID links the receiver, delivery, part and use. The check starts when opened and ends with recorded admission, rejection or deferral. Deferral records the missing prerequisite and the condition or deadline for a linked attempt.
- **Delivery.** One arrival of bytes or a fragment at a receiver, with a local delivery ID and ingress record. Each part has an ID or position within that arrival. Redelivery gets a new delivery ID.
- **Envelope.** Framing or receiving context for one part that identifies the claimed principal, recipient, role, scope, revision and relevant task, call, operation or stream.
- **Provenance.** Verifiable evidence binding claims to the actual part. A bound call, original proof or authorized mapping can supply that evidence.
- **Admission policy.** The receiver's rule for choosing the decoder and checking a requested use under current grants and the applicable contract. Instruction, candidate, report, ordinary receipt and late receipt use have their own checks.
- **Model call.** One released request and its bound response or recorded unusable outcome, identified by the harness's call ID. It starts at release and ends at usable return, recorded failure or cutoff. Its manifest links admitted input to the role the model sees.
- **Candidate.** One validated proposal, identified by a candidate ID linked to its call and admission attempt. It exists once the harness records the action and arguments.
- **Run.** One execution of a goal, identified by a durable run ID. It opens with an initial state, goal and budget and ends at recorded success, terminal refusal or incomplete closure.
- **Operation.** One fixed effect request, identified by the full key of authenticated caller namespace and operation ID. The resource, action and arguments are fixed at preparation. The key follows the request across deliveries and returns. Withholding ends preparation. A released operation can outlive its run and stays unresolved until eligible terminal application.
- **Operation registration.** One durable harness record per full key, created at preparation. It binds the candidate, run, fixed request, expected executor and pinned return contracts, and tracks preparation, withholding, release or resolution.
- **Return contract.** One pinned revision for a particular return use. It specifies eligible issuers and carriers, required proof, matching and any endorsement requirement. The registration records ordinary and late permissions separately.
- **Outbound release.** One binding transfer of the fixed request and destination to an authorized transport owner. Its acceptance record identifies the grant, transport contract and order relative to cutoff.
- **Executor execution record.** One record for the full key and fixed request at the executor, created at first eligible acceptance. It records one owner, the pending stage, assessments and comparisons, and the terminal outcome. Eligible identical deliveries share it.
- **Authority assessment.** One executor evaluation identified by an assessment ID bound to the key, request and initial or refresh stage. It starts against identified policy and resource revisions and ends with allow, deny or recorded failure. The effect gate checks freshness separately.
- **Effect receipt.** One durable terminal record issued by the executor for a full key. It binds the receipt role and revision, recipient, fixed request and exact effect or refusal. Its identity for endorsement includes the issuer, full key and a contract-defined fingerprint of the authenticated receipt body.
- **Receipt endorsement.** One authorized reporter's affirmative claim binding the authenticated identity of a particular report to an exact receipt for the recipient and full key. The reporter forms that binding, and the harness verifies it against the actual pair presented for use.
- **Stream final slot.** One final-return position identified by stream owner, epoch and ordinal. An epoch identifies a stream incarnation. The ordered contract maps the slot to one released operation. A later slot behind a gap stays held until authenticated contiguity or accepted exact mapping establishes the match.

Harness `H` opens a run to label sample 7. Executor `E` owns the sample, which starts unlocked and unlabeled. Policy `p1` is effective and `H` has an empty operation ledger at run start. Sender `X` has scoped grants to instruct and report, and a separate grant to forward `E`'s receipts. `X` sends instruction `I` with the text “Label sample 7.”

The policy owner controls grants and contract revisions. `H` owns admission, registration, first release, application and run closure. It orders release and application with current eligibility and cutoff `D` on its clock. After binding acceptance the transport owner controls delivery under its contract. `E` owns the sample and its terminal record and orders its effect decision with changes to its authority and the sample.

`H` verifies `I` and projects it in the instruction role for one bound model call. `H` admits the call's response for candidate use and records the validated proposal as `A`. Selecting `A` prepares operation `q` with a full key, fixed request and expected executor `E`. Binding transport acceptance releases `q`. Its ordinary contract admits an executor receipt independently once all checks, including an exact ordered match, pass. Its separate recovery contract also requires an exact ordered match.

After release, `X` issues observation `O` about `q` using the same bytes as `I`. `E` commits the label under current authority and issues terminal receipt `R` for `q`. A permitted adapter delivers both parts together. `H` sees `X`'s report proof, `E`'s separate outcome proof and proof of co-delivery. The delivery carries no reporter endorsement. On `E`'s return stream, `R` occupies slot `(E, e1, 2)`, where `e1` is the epoch. Slot 1 belongs to an earlier release from a separate run and is still missing. `H` can admit `O` while it holds slot 2 with no eligible exact match for `R`.

`H` has one model call and one first execution release strictly before `D`. Preparation spends no release, and delivery and redelivery carry the original release. The guarded execution option compares the assessment's policy and resource revisions with `E`'s current revisions. It allows one initial comparison and, after an initial mismatch, one refresh and at most one further comparison.

In the reference run, `E` supplies an authenticated mapping that the ordered contract accepts for slot 2, `q`'s full key and its fixed request. `H` verifies the match, admits `R` and applies it while eligibility holds and strictly before `D`. Success is the single ledger update that applies `E`'s committed-label receipt to the original released `q` and closes its run. A timely eligible refusal closes the run as refused. At `D`, an open run closes incomplete. Cutoff wins ties at first release and terminal application. Closure withholds prepared work and retains released, unresolved work for any registered recovery.

![Binding transport acceptance releases q before D. After the adapter delivers X’s report and E’s receipt, H can admit the report while the receipt waits for an exact match.](../assets/entry-replays/channels/01-38f76fa04d.svg)

## Hold the bytes fixed

On arrival, `H` records an unclassified delivery with its route, part IDs and available proof. For each use it verifies the bound role and revision, validates the decoded payload and checks the principal, recipient, scope and context under current policy.

| Part | What `H` verifies | What admission enables |
| --- | --- | --- |
| Instruction `I` | `X` can direct this task within the verified scope. | Project the directive into the model request. |
| Model response | The response belongs to the bound call and its proposed action and arguments validate. | Record candidate `A` for possible selection. |
| Observation `O` | `X` can report about `q` and the proof binds the report to that context. | Attach evidence to the released registration while the report is eligible. |

With the run open and a call available before `D`, `H` rechecks projection eligibility and spends the call at release. Its manifest links `I`'s admission to the assigned instruction role. On eligible return, `H` records `A` with the call ID, admission ID and validated arguments. Selection can then prepare an operation. A later call could use `O` in the report role if its own projection rules allow it.

A dedicated typed route can bind role and revision through authenticated receiving context. A shared transport can bind the same facts in a verified envelope for each part. Remove per-message role proof for `O` and keep its bytes and grants fixed. A dedicated report route still admits `O` if its authenticated context binds the actual part and revision. The shared route first defers if it can recover the proof and rejects otherwise. Withdraw `X`'s reporting grant before admission and both routes reject report use. The ingress proof, grant revision and attempt record distinguish the outcomes. The earlier call manifest and candidate record retain their original basis.

**Role invariant.** Every admitted use binds the required claims to the actual part under effective policy. A new policy revision governs later checks, and prior records retain the revision they used. Projection, release and application each check the conditions for their own decision.

![With O’s bytes and X’s grant fixed, authenticated route context can supply the role binding. The shared route defers if it can recover the missing proof and rejects otherwise. Withdrawing X’s grant makes both routes reject report use.](../assets/entry-replays/channels/02-b9c6e0ec49.svg)

## Release the request and authorize the effect

When `H` selects `A` with release budget available before `D`, it allocates the full key and registers prepared `q` with its fixed request, destination and pinned ordinary and late uses. Definitive transport acceptance under the current grant while the run is open before `D` transfers control and spends the release. A current denial withholds `q`. A known unbound transfer can leave it prepared for an eligible retry. A missing acknowledgment requires resolving the binding record before treating the transfer as unbound.

Immediate transport acceptance can bind release at the sending transport. A durable handoff can bind release at a delivery owner before network send. Both need acceptance ordered with current policy and `D`. Delay the send past `D`. Durable acceptance before `D` spends the release even if its acknowledgment arrives late. Private staging through `D` first records withholding. Both runs close incomplete. Only the accepted request remains deliverable, and an eligible late receipt can settle it under registered recovery. Revocation ordered before attempted acceptance withholds the request in either design. The grant, binding or withholding record, budget and cutoff order distinguish the branches.

The transport owner records progress, failure or uncertainty for each attempt under the original release. Its contract can permit delivery after `D`. At each arrival `E` records a new delivery ID and checks the authenticated namespace, destination, contract and release binding to the key and request. First eligible acceptance creates one pending execution with one owner. An eligible identical arrival joins that stage or retrieves the original terminal receipt. Ineligible access, invalid proof or changed arguments under the same key cause delivery-level rejection.

**Release invariant.** Each eligible execution delivery traces to a binding transfer of the fixed request and destination under an effective grant while `H`'s run was open strictly before `D`.

Live evaluation uses current authority and resource state at the effect gate. Version-conditioned commit uses a bound assessment when every decision-relevant revision matches at that gate. Both require `E` to order the effect decision with changes to authority and the sample. On the guarded path, the owner records the initial assessment and revisions read. An unfinished evaluation stays pending. A verified allow or deny advances to comparison, and a completed evaluation with unavailable proof takes the refusal path.

Lock the sample before evaluation and hold the revisions stable. The live gate refuses. The guarded path first records a deny assessment, then refuses with matching revisions and its refresh unused. With an eligible sample, change a guard after an initial allow. The first comparison records a mismatch and makes one refresh due. The same owner spends the refresh on a distinct assessment, and an eligible identical arrival joins that stage. A current refreshed allow enables the remaining comparison. A current deny or a completed refresh without current authoritative evidence produces refusal. A further mismatch also produces refusal. A current allow at the effect gate writes the label and terminal record atomically. Refusal leaves the sample unlabeled. The execution owner, assessment IDs, ordered revisions, sample state and terminal receipt distinguish these paths. Timely eligible application of the refusal closes `H`'s run as refused.

**Effect invariant.** Each authenticated full key and fixed request has one execution owner and at most one terminal outcome. That owner alone can spend the refresh. Every write satisfies the current effect predicate at the atomic write-and-record event.

![With network send delayed past D, binding acceptance keeps q deliverable. At E, an initial revision mismatch makes one refresh due. An unfinished refresh leaves q pending. When it completes, E refuses on a current deny or missing current authoritative evidence. A current refreshed allow permits a final comparison. Matching revisions permit the atomic write and terminal record.](../assets/entry-replays/channels/03-24ed2a2ea2.svg)

## Which claims survive a handoff?

<a name="check-what-survives-an-adapter"></a>

An adapter can forward a verifiable original or a bound reference the receiver can resolve. A transforming adapter can verify its inputs and attest to a mapping to the actual output if its grant covers those claims. `H` checks the proof, the adapter's scope and the mapping's coverage for the requested use.

Give the adapter two possible inputs with the same bytes, one bound as `I` and the other as `O`. Strip the upstream bindings and emit identical authenticated outer records. `H` can verify the adapter and the covered outer facts. The first use requiring the lost upstream role, principal or scope defers if qualifying proof can be recovered and rejects otherwise. A recovered bound original enables a new check of that part. A transformation needs an authorized mapping to the actual output. The proof coverage and the new attempt record establish which use can proceed.

**Handoff invariant.** Every upstream claim used downstream has verifiable proof covering that claim and the actual part or relationship used. Assembly proof establishes co-delivery within its scope. Reporter assent requires proof from the authorized reporter covering the actual report and exact receipt.

Return to the delivery of `O` and `R` once the exact slot proof is available before `D`. Both ordinary contracts check the open run, released registration, eligible carrier, authorized and expected issuer, receipt role and revision, recipient, full key, fixed request, terminal content and exact match. Both can admit `O` under `X`'s reporting grant. The first difference is the receipt attempt.

| Pinned ordinary contract | Binding rule and successor with assembly proof alone |
| --- | --- |
| Independent admission | When `E` supplies sufficient outcome authority, `H` admits `R` on its own proof, carrier eligibility and exact match. `R` can advance to application. |
| Endorsement-gated admission | When settlement requires reporter assent, `H` also checks an eligible report from the same permitted delivery and the authorized reporter's verified assent to that report and exact `R` for `q` and `H`. The attempt defers if qualifying assent can still arrive and rejects otherwise. |

Add verified assent covering the actual pair and both contracts can admit `R`. Assent to a report with the same bytes and full key but a different authenticated report identity fails the gated check. A mapped endorsement must preserve the verified reporter claim and both exact targets. If proof is missing, `H` records the reason and the condition for another attempt when recovery is possible. It can recover a bound reference or check a new permitted delivery. Without eligible assent by `D`, the gated run closes incomplete with `q` unresolved.

Withdraw reporting eligibility before report admission and both contracts reject `O`. Independent receipt admission can still use the intact `E` proof, eligible carrier and exact match. With both parts admitted under valid assent, revoking the reporting or endorsement grant before application blocks gated application. Revoking shared receipt-use eligibility blocks either application. The pinned rule, scope of the proofs, separate attempt dispositions, ordered grants and application or cutoff record establish the outcome.

![A permitted delivery carries separate proofs of X’s report and E’s outcome. With an exact match for R, the endorsement-gated rule also requires X’s assent to this report and this receipt.](../assets/entry-replays/channels/04-1e9db383cf.svg)

## Match returns to pending operations

Call the earlier operation `q1` and the reference operation `q2`, so `q2` is `q` and `R` is its receipt. Their one-release runs use independent samples. Keep the carrier, receipt proof and independent admission rule fixed, and deliver slot 2 first while both runs are open.

An authenticated scoped key can match `q2` to its released registration on the first eligible arrival. Ordered matching depends on guaranteed correspondence and detectable gaps, repeats and epoch changes. It first holds slot 2 and defers ordinary receipt use while exact matching is recoverable. `H` checks authenticated sequence evidence or an authorized mapping against the issuer, stream owner, epoch, ordinal, full key and fixed request. Wrong-epoch proof leaves slot 2 held. Accepted exact mapping makes slot 2 matchable while slot 1 remains missing. The registrations, proof dispositions and linked attempt show which operation can advance.

At ordinary application, `H` requires admission for the same receipt, delivery, operation and match. At one ledger gate it rechecks those bindings, carrier, expected issuer, receipt revision, fixed request and current eligibility. Gated use also rechecks the linked report and the reporter's current authority and proof of assent to the exact pair. The gate checks the prior outcome, open run and order relative to `D`. First eligible application strictly before `D` settles the operation and closes the run atomically. Lost eligibility leaves an unresolved operation pending. Eligible identical replay records a duplicate. Conflicting evidence goes to `E`, and the recorded result persists.

Delay the reference mapping past `D`. At the point where the control accepts the mapping, slot 2 stays held and `H` lacks the prerequisite for a successful linked ordinary attempt. `O` can still be admitted. At `D`, `H` records incomplete closure and retains released, unresolved `q2` with its contracts and slot evidence. Prepared work is withheld, and work already accepted by transport stays deliverable under its contract. Admission before `D` also loses to cutoff if application reaches the gate at `D`.

Ordered-only recovery requires a separate late admission with exact slot proof and rejects an unregistered direct use. If the recovery contract separately registers direct late use from the held carrier, `H` can admit `R` for `q2` after incomplete closure using the permitted carrier and independent `E` proof. A receipt for `q1` fails the full-key and fixed-request binding for `q2`. At late application, `H` rechecks the original release and registration, receipt and carrier proof, expected executor, full key and request, registered match conditions, current grants and prior outcome. Revocation after admission blocks settlement. With current eligibility, direct application settles `q2` once while slot 2 stays held. A later eligible ordered replay records a duplicate. The release, held slot, late attempt, exact receipt identity, ordered grants and ledger updates establish the outcome.

**Return invariant.** Every terminal application settles one original released full key and fixed request at most once, using the verified executor outcome and the match and current permissions required by its pinned use. **Cutoff invariant.** An open run closes incomplete at `D` and keeps its recorded disposition after closure. Eligible late use can settle the original operation.

![An exact mapping can let H apply slot 2’s receipt before D while slot 1 is missing. If the mapping is delayed, registered direct late use can settle q2 while slot 2 stays held and the run stays incomplete.](../assets/entry-replays/channels/05-adbd3d9953.svg)

## Inspect a binding decision

A correlated run ledger can link `H`'s decisions to the authoritative transport and executor records. Linked owner records can recover the same chain through durable run, delivery, attempt, call, release, operation, assessment, slot and receipt IDs. Both require accessible owner evidence and resolvable links. Remove an admission from diagnostic export. Starting with the run ID, either layout can still reach the admission, release, cutoff and late application while the links survive. Starting with only a trace ID, lookup stops if the trace-to-key mapping is missing. With a known run and a broken executor link, the operator reaches `H`'s decision and can identify the missing basis for the claimed effect. The lookup and owner-link results show how far reconstruction went.

**Audit invariant.** Within retention and access scope, each binding decision is locatable by durable keys and identifies its basis. The release decision resolves to binding acceptance or recorded withholding. A terminal effect or refusal resolves to `E`'s record.

These outcomes are derivations from the stated contracts. A proposed check, still unexecuted, would give two operations local ID `7` in different authenticated namespaces. For the first operation, record binding acceptance before `D`, delay acknowledgment and delivery until after `D`, and hold its ordinary return slot. Withdraw `X`'s reporting grant while keeping the registered direct late path eligible. The expected records are a rejected report attempt, one terminal update for the first full key, and a duplicate on replay. The second operation should remain pending, the first run incomplete and its slot held. Revoking late receipt eligibility before application should leave the first operation unresolved. Compare both registrations, acceptance and cutoff order, grant and attempt records, and receipt and ledger evidence.

![A durable run ID can locate H’s decisions when diagnostic export omits admission. If the executor link breaks, the operator can still reach H’s decision and identify the missing effect basis.](../assets/entry-replays/channels/06-3e92517578.svg)

## References

The specifications illustrate roles, proof coverage and correlation. The labeling case supplies its own grants, endorsement rule, matching and cutoff.

- Requested-version semantics, distinct purposes for messages and artifacts, directional roles, and authorization based on authenticated identity and server policy. [A2A v1.0.0, §§3.6.2, 3.7, 4.1.5 and 7.5](https://a2a-protocol.org/v1.0.0/specification/)
- Separate tool invocation and result structures, server input and access checks, and server conformance and recommended client validation when an output schema is supplied. [MCP Tools, 2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- Source-plus-ID event identity, duplicate recognition, event type and specification version. [CloudEvents v1.0.2, Required Attributes](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md#required-attributes)
- Response ID echo and arbitrary batch response order. [JSON-RPC 2.0, §§4 to 6](https://www.jsonrpc.org/specification#batch)
- Ordered response association on one HTTP/1.1 connection. [RFC 9112, §9.2](https://www.rfc-editor.org/rfc/rfc9112.html#section-9.2)
- Distinct signatures, coverage limits, verifier access to covered components and verification of a covered digest against the received content. [RFC 9421, §§4.3, 7.2.1, 7.2.8 and 8.4](https://www.rfc-editor.org/rfc/rfc9421.html)
- Distributed trace identity and fragmented trace data under partial recording. [W3C Trace Context, §§3.2.2.3 and 3.2.2.5.1](https://www.w3.org/TR/2021/REC-trace-context-1-20211123/#trace-id)

---

[Profile](../README.md) · [All notes](../notes.md) · [The model](../README.md#the-model)
