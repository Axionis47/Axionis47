# Harness, state, and recovery

[Back to production and ops](../../README.md#production-and-ops)

## Harness

The harness assembles requests, interprets model results, and owns the run's transitions. It authorizes dispatch through policy and owns stopping, waiting, and resuming. The model proposes a next action or result. The executor supplies evidence about execution. A verifier determines whether the run has met its acceptance condition. [Guardrail opportunities](../03-evals-and-guardrails/guardrails.md#checkpoints) · [Evaluation units](../03-evals-and-guardrails/evaluation.md#evaluation-units)

## Harness shapes

| Shape | Who selects the next step | What changes in the runtime |
| --- | --- | --- |
| One call | The application defines the task and handles the output. | Assemble inputs, decode the one response, verify it, and decide whether to return or stop. |
| One tool loop | One model-driven loop proposes actions within an allowed surface. | Route validated observations back to the same loop. Track step, token, and time consumption. Define stop and wait conditions. |
| Stage-based harness | The application owns stage transitions. A stage can run code, a model call, or a bounded loop. | Give each stage an entry condition, result contract, state owner, permitted tools, and continuation rule. Persist the handoff if it must survive interruption. |
| Multiple loops | Each loop selects actions for an assigned goal. The coordination protocol governs handoffs and stopping. | Attribute ownership, state writes, budgets, and failures per loop. Define merge readiness, adjudication, and what happens when a required result is missing. |

Introduce a stage when a transition needs an independently verifiable result, a new authority scope, or a durable wait. Add a loop when a bounded branch needs to decide its own actions from new observations. Keep execution that can follow a known plan in runtime code. Compare staged or distributed designs against the smallest shape that meets the same acceptance and control requirements. [Building effective agents](https://www.anthropic.com/research/building-effective-agents) · [Architecture and coordination](../05-optimization/optimization.md#architecture-and-coordination)

## One loop

```text
Context assembly → Model proposal → Dispatch gate → Tool execution
        ↑                                            ↓
        └──────── Next decision ← Validated observation
                         └──────→ Verify, pause, or stop
```

A model result may also go directly to verification. At each return, the harness decides which evidence enters the next request, which state change to record, and whether the run can continue. Name the terminal evidence and the step, time, or resource limit that ends further work. See the [guardrail checkpoints](../03-evals-and-guardrails/guardrails.md#checkpoints) for other enforcement points.

## Channels

A channel connects a sender and receiver under a contract. Its message names what is being requested or reported. Its boundary determines which identity, data, and authority the receiver can accept. A model message role expresses conversational provenance or priority within the request. Network ingress and egress determine where bytes can travel. Document these independently.

| Channel | What crosses | What the receiver checks |
| --- | --- | --- |
| User to harness | Intent, requested scope, attachments, approval or cancellation events. | Identity, admission, data eligibility, and which operation or revision an approval binds. |
| Harness to model and back | Ordered instructions, evidence, tool definitions, then proposals, results, or termination status. | Data allowed to enter the model endpoint. Decode and validate returned content and stop status before routing. |
| Harness to executor and back | Authorized arguments and operation identity, then status, receipt, or observation. | The executor verifies scope and preconditions. The harness correlates and validates the return independently. |
| Parent to worker and back | Subgoal, budget, permitted capabilities, and references, then result, status, and evidence. | Accept work only in the assigned scope. Join on the required contract and verify references under the receiving identity. |
| Isolated runtime to service and back | Connection and application data, then remote result. | Route, destination, workload identity, request scope, and returned bytes at their respective enforcement points. |
| Harness to user or downstream system | Verified result, status, references, or an action. | Publish only to the permitted recipient or destination and under its disclosure and completion requirements. |

Record sender, receiver, message type, contract version, correlation ID, bytes or tokens, delivery time, and rejection reason where observable. Count one send and each delivery separately when fan-out matters. Link dispatch and return to their originating spans even across workers. [Model request contract](../01-model/model-inference.md#request-contract) · [A2A protocol concepts](https://a2a-protocol.org/latest/topics/key-concepts/) · [OpenTelemetry span links](https://opentelemetry.io/docs/specs/otel/trace/api/#specifying-links)

## Multiple models

One loop can call different models while retaining the same run and state owner. A second loop adds its own goal, observations, action selection, and stopping rule. Use one pinned model as a comparison baseline for stage assignments, eligibility-based routing, operational fallback, or parallel candidates with adjudication.

The harness records the resolved model and the request actually sent, including effective tool definitions, context, and supported output contract. A switch retains the stage, applicable authority, evidence references, and outstanding operations. Reassemble incompatible fields through the destination's supported contract before dispatch. Compare fixed assignment against the changed model policy with the stages held fixed. Count wrong routes, escalations, recovered cases, compatibility failures, and verification cost. [Model routing](../05-optimization/optimization.md#model-routing)

## Truth and representations

| Representation | What it owns or provides |
| --- | --- |
| Authoritative service state | Current resource values and evidence of committed effects. |
| Durable run state | Position, budgets, approved scope, revisions, pending operations, and recorded decisions. |
| Artifact | Versioned evidence or work product, with identity, provenance, ownership, and access policy. |
| Model context | The selected representation of instructions and evidence at a particular turn. |
| Memory and caches | Scoped recall or reuse under their own freshness and access rules. |

Preserve artifact references and exact versions when a reviewer or resumed run needs to recover the same evidence. Keep model-visible summaries small enough to use and retain explicit outstanding obligations and references. Rebuild the request from current eligibility and the relevant recorded versions when the run resumes. [Context assembly](../02-wrapping-layer/knowledge/context-management.md#assembly-and-dependencies) · [Memory scope](../02-wrapping-layer/memory.md#scope-and-lifetime)

## Checkpoint boundaries

Checkpoint where losing the current position would invalidate a handoff, repeat expensive work, or obscure whether a consequential effect may have happened. Before dispatch, persist the operation identity, intended effect, relevant revisions, approval binding, and current phase. After execution, persist the validated outcome and receipt reference. At waits, retain the pending obligation and which event can resume it. Track the time and writes required for checkpointing, lost work after interruption, and whether artifacts can be reopened under the resumed identity. [Workflow event history](https://docs.temporal.io/encyclopedia/event-history)

## Effects and recovery

```text
Persist intent → Dispatch → Crash before outcome is recorded
                                      ↓
                         Reconcile original operation
                            ├─ Commit proven → Record receipt and continue
                            ├─ Absence proven → Retry if still authorized
                            └─ Effect uncertain → Wait or escalate
```

A checkpoint can preserve workflow position while leaving an external effect uncertain. Look up the operation through the original identity or receipt mechanism. If the provider guarantees safe repeat semantics for the same key and intent, replay can be a reconciliation path. Preserve and reconcile any partial effects independently. When a receipt proves commitment, record it before continuing. When evidence remains incomplete, keep the operation unresolved. [Safe retry contracts](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)

## Concurrency and evolution

State changes can arrive during a wait, retry, or model switch. Check expected revisions at the authoritative write boundary, and check cancellation where it can still prevent commitment. A lease limits concurrency only within its stated ownership and expiry conditions. On resume, retain old decisions and the versions that explain them, then recheck the authority and current preconditions for future effects. Define who owns resolution if an already committed effect needs compensation. [Conditional writes](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) · [State access](../03-evals-and-guardrails/guardrails.md#state-access)

## Serving

Keep work in the request when it can reliably finish within the response deadline. Queue work that needs an approval, unpredictable tool waits, or recovery beyond the request lifetime. Assign run and task identities before dispatch. Define whether a user disconnect cancels work or only delivery. Measure time to first usable result and verified completion separately.

## Scaling under load

Increase concurrent runs with task mix, tools, and acceptance fixed. Attribute queue age, service time, retries, cancellations, and resource saturation to each dependency. Report offered load and verified completions before deadline per unit time. Measure placement effects by comparing cold start, warm capacity, and saturation at each worker or tool boundary. [Provider capacity](../01-model/model-inference.md#provider-capacity)

## Harness measurement

| Decision | Measure | Evidence and denominator |
| --- | --- | --- |
| Admit and finish | Verified completion rate and time to verified delivery. | All submitted eligible cases. Report admission rejects, failure, timeout, and verified counts separately. |
| Transition or stop | Invalid transitions and premature or late stops. | Transition attempts by boundary and runs with an independently verifiable terminal condition. |
| Hand off | Missing required facts, changed scope, conflicting results, and rework. | Handoffs with a specified contract. Validate evidence references and authority as well as field presence. |
| Recover | Recovery time, lost work, duplicate effects, and unresolved operations. | Interruptions at named boundaries, with effects checked against authoritative receipts. |
| Serve under load | End-to-end percentiles, queue delays, service times, and verified completions per unit time. | Same arrival profile, deadline, and task mix. Separate cold and warm conditions and include attempted retries. |
| Compare shapes | Total calls, work, and cost per verified completion. | Matched acceptance, authority, cases, and budget. Include repeated work, coordination, checks, and failed attempts. |

Use trace dependencies to attribute wait and overlap. Compute run-level percentiles from complete runs. [Run measurements](../05-optimization/optimization.md#what-to-record-in-a-run) · [Instrumenting the harness](observability.md#instrumenting-the-harness)

## Rollback

Keep model, instructions, tool contracts, and policy versions attached to each release and run. Route new work to a compatible release when needed. Decide separately whether in-flight runs can finish on their pinned versions or need a migration and renewed checks. Reconcile external writes from their effect records and confirm each pending obligation still has an owner. [Regression and rollout](../03-evals-and-guardrails/evaluation.md#regression-and-rollout)
