# Tools and workflow contracts

[Back to the wrapping layer](../../README.md#the-wrapping-layer)

## Thinking axes

Choose what an operation can express, what a sequence can achieve, and where the system enforces its effects. These decisions can move independently.

| Axis | What changes when it moves |
| --- | --- |
| [Input shape](#tool-input-shapes) | The model supplies values, specifies a query or plan, or writes executable instructions. |
| [Composition](#tool-set-architectures) | The caller orders primitive actions, delegates a workflow, or combines both. |
| [Reachability](#combined-action-space) | Different starting states, permissions, or operations change which outcomes have a legal path. |
| [Exposure](#tool-exposure) | The model sees different portions of the registered catalog on each turn. |
| [Ergonomics](#tool-ergonomics) | Names, required evidence, and result design change how reliably the model chooses and continues. |
| [Execution](#execution-boundaries) | Placement changes what compute, network, and state the operation can reach. |
| [Authority](#tool-controls) | The enforcing runtime changes which reads, disclosures, and writes may actually occur. |

## Decision allocation

The harness or model can choose the next operation and supply its arguments. The executor owns its guarantees and the harness owns acceptance and stopping. Record which of those decisions are fixed, delegated, or subject to approval before comparing degrees of autonomy. [Harness shapes](../04-production-and-ops/state-recovery.md#harness-shapes)

## Tool input shapes

| Input shape | What one call can express | Control the runtime needs |
| --- | --- | --- |
| Fixed arguments | A single predefined computation, from a pure calculator through a typed operation over a specified target. | Validate types, ranges, references, and resource consumption. Bound state scope when the operation reads or writes. |
| Constrained query or declarative plan | Selection or a sequence within an operator vocabulary. | Check operators, access scope, result size, and execution cost. Check each effect in a multi-action plan. |
| Workflow request | A goal and options that select behavior inside a defined workflow. | Define supported branching, resolved targets, outcome statuses, partial effects, and retry boundaries. |
| Executable source or shell | A program that can compose the capabilities available to its executor. | Enforce identity, mounts, network, process and resource budgets outside the program. Count capabilities reached through dependencies or child processes. |

Input expressivity and authority are separate axes. A single fixed-argument write can have a large blast radius. A general shell in an isolated worker may have narrowly provisioned data and destinations. JSON can carry each input shape. If a string contains a query or program, the JSON schema can constrain its envelope and length. The executor must constrain the language and enforce its effects. [Tool specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) · [Firecracker isolation design](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md)

## Tool-set architectures

| Architecture | What one call can express | Who chooses the steps |
| --- | --- | --- |
| Composable primitives | One bounded operation. | The model or harness selects and orders calls. |
| Scoped query | A declarative expression over a defined dataset or state view. | The caller states selection or transformation. The service chooses the execution plan. |
| Workflow operation | A set of related steps behind one request and result. | The workflow owns internal transitions and reports its guarantees. |
| General execution | An executable program within a provisioned environment. | The caller supplies instructions and the executor enforces its capabilities. |
| Hybrid | Typed operations plus broader execution in selected scopes. | The harness decides which surfaces to expose and where to isolate them. |

Bundling can remove model turns and intermediate argument handoffs. It also moves branching, approval placement, instrumentation, and recovery into the bundled operation. Specify the transaction boundary and what a caller can inspect or resume after partial completion. If a separate control needs to observe each effect, preserve those decisions inside the workflow or retain separate calls. [Writing tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)

## Combined action space

Fix the initial state, provisioned capabilities, actor, allowed transitions, and acceptance condition. Treat each permitted operation as a transition from a state under its actual preconditions. A goal is reachable when at least one legal trajectory reaches an accepted state. A bounded search can establish what was reachable within its bound. State any completeness assumption before reporting global reachability. Track outside actions and approvals as dependencies with their own eligibility and owner.

Compare reachability before model performance. A change in reachable outcomes calls for inspecting the tool vocabulary or authority. A change in path length can alter the number of round trips, intermediate writes, and opportunities for recovery. When paths stay available but accepted trajectories fall, inspect tool exposure, arguments, observations, and stopping. Compare both useful and prohibited reachable effects, including the effects of legal calls in sequence. [Tool measurement](#tool-measurement) · [Authority and effects](../03-evals-and-guardrails/guardrails.md#authority-and-effects)

## Tool exposure

Keep three inventories distinct. The registered catalog lists known interfaces. The exposed catalog is the set of definitions sent on this turn. The executor's effective capabilities include what it can reach through its identity, mounts, dependencies, or delegation. Authorization is resolved against the current request and state at execution.

Full exposure removes discovery steps and adds definitions to each request. Stage-specific exposure narrows the selection problem and depends on accurate stage eligibility. On-demand exposure defers tokens until needed and adds a discovery decision. Compare catalog token count, required-tool omissions, discovery attempts, wrong selection, and allowed action reachability with the underlying authorities held fixed. [Request assembly](knowledge/context-management.md#assembly-and-dependencies)

## Tool ergonomics

| Phase | Model-visible contract | Diagnostic |
| --- | --- | --- |
| Select | Names and descriptions identify scope, effect, prerequisites, and overlapping alternatives. | Measure eligible selection among decisions with the required tool exposed. |
| Call | Fields express identifiers, units, defaults, and preconditions the caller can establish. Errors identify fields and which repair is possible. | Measure first-attempt argument validity and semantic correctness separately. |
| Observe | Stable statuses distinguish completion, absence, denial, partial effects, and uncertainty. Results carry usable evidence and authorized references to detail. | Measure correct next action given a fixed result and evidence, then measure it again in full trajectories. |

### What the agent sees

The model consumes the exposed tool definitions and the structured or textual observation the harness inserts into the next request. It can reason only from the state identifiers, timestamps, effect status, and evidence that are sent or can be looked up. A stateless operation computes from supplied inputs. A session-bound or live-state operation depends on external state even if its call has no explicit state fields. Surface the applicable revision or session identity where it changes the next step. [MCP tool results and errors](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) · [State and representations](../04-production-and-ops/state-recovery.md#truth-and-representations)

## JSON in workflows

JSON is a wire representation the harness can decode, validate, persist, and use to select transitions. Decide which distinctions survive that boundary before deciding the field names.

| Design choice | Workflow consequence |
| --- | --- |
| Required, absent, and null fields | Define what the producer must provide and whether omission, explicit emptiness, or a value preserves, clears, or changes state. Define defaults and who applies them. |
| Discriminated result states | Require fields specific to each outcome. Completion needs verification evidence. Pending and uncertain effects need operation identity and a reconciliation route. |
| Identity and revision | Bind the result to its originating request, target, and relevant state version. A decoded result must still pass those checks. |
| Stable references and units | Use durable identifiers and explicit units where precision or continuation depends on them. Keep raw evidence addressable under its access and retention policy. |
| Versioning and coercion | Explicitly choose what older readers can accept. Record defaulting and conversions, especially when they affect routing or writes. |

### Tool contracts and Pydantic

Decode complete JSON and validate its shape before routing. JSON Schema defines properties, presence, allowed values, and relationships between fields supported by the chosen dialect and validator. Provider-constrained generation can reduce invalid shapes and can have schema and completion limitations. Keep typed validation at the application boundary. A typed runtime such as Pydantic can enforce strict types and additional invariants. Then check live identity, scope, revision, and evidence against the authoritative systems. [JSON RFC](https://www.rfc-editor.org/rfc/rfc8259) · [JSON Schema validation](https://json-schema.org/draft/2020-12/json-schema-validation) · [Pydantic strict mode](https://docs.pydantic.dev/latest/concepts/strict_mode/) · [JSONSchemaBench](https://arxiv.org/html/2501.10868v3)

### Route on outcomes and persist what happened

Separate the proposed operation, the validated response, and the durable transition record. Route validation failure, denial, retryable failure, and unknown effect to distinct paths. Persist the operation identity and relevant receipt or evidence reference with an accepted transition. A routing field can select the next check; completion still depends on the required evidence and live authority. Read and write statuses have different semantics. [State access](../03-evals-and-guardrails/guardrails.md#state-access) · [Effects and recovery](../04-production-and-ops/state-recovery.md#effects-and-recovery)

To isolate format effects, compare representations with the same information, available transitions, model, grader, and cases. Record emitted-token count, formatting failures, schema-valid semantic failures, wrong transitions, repair attempts, and time to an accepted result. Test compatibility against each supported producer and consumer version.

## Execution boundaries

| Boundary | What state execution can see | Operational cost and result path |
| --- | --- | --- |
| In-process function | Process memory, dependencies, and inherited credentials. | Dispatch and runtime share a failure and resource domain. The function returns directly. |
| Subprocess | Explicit inputs and inherited or configured environment, files, and permissions. | Account for process startup, output bounds, cancellation, and child lifetimes. |
| Isolated runner or VM | Assigned disks, credentials, services, and routes. | Account for image startup or pool wait, provisioning, storage, network, and cleanup. Return through the controlled runner interface. |
| Remote service | Service-owned data and the scoped identity resolved at its endpoint. | Account for connection, queue, quota, deadlines, and result integrity. |
| Queued worker | Durable task input plus state read when the worker executes. | Account for admission, queue delay, replay, cancellation, and result delivery. Correlate by operation ID. |

Measure queue delay and execution separately. Name who owns each worker pool, credential, data dependency, and lifecycle. Asynchronous dispatch and result collection can layer over multiple execution boundaries. [VM network boundaries](../03-evals-and-guardrails/guardrails.md#vm-network-boundaries)

## Tool controls

Scope each operation by authenticated identity, action, resource, and destination. Separate authorized reads, disclosures, writes, and calls that can delegate further capability. Assess blast radius over actual identities and destinations plus state reachable across a sequence. Include changes a call can trigger downstream. Record which gate limits the effect and whether the underlying service enforces the same constraint. [Authority and effects](../03-evals-and-guardrails/guardrails.md#authority-and-effects) · [Egress and returning results](../03-evals-and-guardrails/guardrails.md#egress-and-returning-results)

## Failure and recovery

Distinguish invalid input, a proven absence of effect, a partial effect, and an unknown outcome. The first may be repaired and the others depend on the service's proof, retry contract, and receipt. Preserve the original operation ID where an effect may have started. [Effects and recovery](../04-production-and-ops/state-recovery.md#effects-and-recovery)

## Tool measurement

| Question | Measure and denominator |
| --- | --- |
| What can this surface achieve? | Goals with a legal path divided by specified goals, with explored depth and coverage declared. Record reachable prohibited effects separately. |
| Does the model find the path? | Accepted trajectories divided by attempted cases with a verified legal path. Report invalid selections, invalid arguments, and wrong continuations by the phase where they occurred. |
| What does the path cost? | Model turns, tool calls, internal operations, tokens, and elapsed time per accepted trajectory. Include discovery, rejected proposals, and retries in the attempted work. |
| What can escape the control? | Verified out-of-scope reads, disclosures, and writes per relevant attempted transition, with counts by boundary. Measure false blocks on independently admissible attempts. |
| What does batching change? | Compare caller round trips, internal steps, partial outcomes, affected resources, and work repeated on retry under the same acceptance, state, and authority. |
| What does placement change? | Separate queue wait, startup, execution, and result delivery. Report cold and warm conditions, contention, and verified completions per unit time. |

Compare tools with the same tasks, model, initial state, authority, and acceptance checks. Measure progress at both the call level and the final outcome. More calls, fewer calls, and a shorter trace each need observed evidence before they stand in for quality or cost. [Tool evaluation design](https://www.anthropic.com/research/writing-tools-for-agents) · [Evaluation units](../03-evals-and-guardrails/evaluation.md#evaluation-units)
