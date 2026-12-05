# Tools

[Back to the chapter](../README.md#the-wrapping-layer)

## Which tool sequence can establish the effect?

Define the toolset against an acceptance rule. Start with authoritative state `S₀ = (x, v)`. The model proposes from its current evidence, the runtime dispatches allowed calls, and the executor checks live conditions before an effect. Read `r` supplies `(x, v)`. Compute `c` derives `p = g(x)`. Write `w(p, v)` requests the target state and requires a valid `p` and matching live revision `v`. Accept when an authoritative receipt establishes the requested effect.

```text
Caller evidence     ∅ → {x,v} → {x,v,p} → receipt
Operation               r           c         w(p,v)
Target state        S₀ → S₀    →    S₀    → S_goal
```

Each choice can vary independently when the others are held fixed.

| Choice | What changes the decision |
| --- | --- |
| Effects | Classify what an operation observes, computes, or changes at the named boundary. Count disclosure and persistence where they occur. |
| Call surface | Assign intermediate decisions to the actor that can see the needed evidence. Compare legal compositions and commit boundaries. |
| Exposure | Inspect which names and schemas reach the deciding turn. Execution authority can remain constant while the model-visible catalog changes. |
| Arguments and results | Preserve identities, scope, and revisions wherever a later call depends on them. Compare representations using the same allowed values and effects. |
| Error and effect status | Preserve distinctions that change recovery. Check whether the executor can prove what happened to the original operation. |
| Reachability | Check an actual legal sequence and how the model obtains the evidence to choose it within the stated horizon. |

### Keep the primitive transitions fixed

The sequence `r → c → w` reaches the goal if state stays at revision `v` through the guard. In this trace, `c` is the only available derivation of `p`. Moving `w` ahead of `c` removes its computed argument. A programmable surface can run all three primitives inside one invocation. A narrow surface can expose the same legal sequence through three calls under an adequate horizon. The whole sequence differs in single-call expressibility while the target state is reachable in both arms. A shorter call budget can change reachability. Count primitive work separately from caller invocations and measure actual completion separately from existence of a path.

### Verify at the first uncertain effect

After a write times out, a transport observation can fit two histories. The executor may have committed before the reply was lost, or the request may never have applied. A query for the original operation key can distinguish those histories when it returns an authoritative committed receipt or a definitive no-effect result. Pending, expired, and unavailable evidence leave uncertainty. Choose the next transition from that evidence or a documented safe retry guarantee. A protocol-level or tool-level error category can guide diagnosis while effect certainty remains a property of the operation contract.

A tool gives the model an operation it can request and the loop a result it can use. The model chooses the operation and its arguments. The runtime checks whether the call can run, executes it when allowed, and returns an observation for the next decision.

## Tool reachability

Start with the outcomes the loop must verify. The state space contains the states under consideration, and the reachable set contains those the loop can reach from its starting state. Work backward from acceptance to the required effects and their prerequisites. Fix the initial state, available observations, permitted operations, authority, and call or time budget.

### Follow the dependencies

The authoritative state determines which effects can occur. The model's current observations determine which action it can choose and which arguments it can supply. A read can add evidence without changing the source. A computation can make a required argument available. A write can cause an effect that changes which operations are enabled next.

Check the full sequence. A result that produces a reference can only enable a later call if the later call accepts that reference under its target, revision, and scope rules. A catalog that contains both operations does not establish that their preconditions compose.

### Separate path existence from execution

- **Legal path.** Given the actual starting state, there is at least one permitted sequence that reaches acceptance within the stated bound.
- **Usable decision rule.** The loop can choose legal next steps using only observations it receives. If several starting states look identical to the model, a guaranteed result requires a rule that works across those states, or a legal way to distinguish them in time.
- **Observed success.** Under a given workload and budget, the actual loop finds a path, executes it, and produces the required evidence.

If two continuations require different choices, the deciding step needs evidence to distinguish them. A read can supply it, a confirmed rejection with no effect can supply it within the remaining attempt budget, or an executor can choose internally when its contract permits that.

### Diagnose a missing path

If a required condition is false initially and every legal transition preserves its falsity, no composition can reach the goal. Identify the precise obstacle. The loop may lack an operation, authority, a usable input, evidence for the choice, or enough remaining time or calls. An exhaustive check can establish impossibility in a complete finite model. A bounded search only supports a claim about paths within its explored bound and coverage.

Compare alternate toolsets on the same starting conditions and acceptance rule. Measure verified outcomes separately from model turns, tool calls, internal work, and elapsed time. [Tool measurement](#tool-measurement)

## What capability does a call provide?

Classify an operation by what it observes, computes, or changes at the task boundary. One call can combine these capabilities. If it can suspend the run, specify which event lets the loop decide again.

### Read tools

A read returns evidence about state outside the supplied inputs. Given a request `q` and source state `s`, the observation is `o = read(q, s)`. The read leaves the named source state unchanged and can change what the loop knows or which action it can take next.

Check authority for the target and fields, then check where the query and returned evidence may go. Access to the source and permission to disclose the result are separate decisions.

Specify what a result establishes about scope, freshness, and completeness. An empty result within a known scope supports a different decision from a failed or incomplete read. Where revealing whether a resource exists would disclose protected information, return only the distinction the caller is allowed to use.

A later write may depend on the observed revision. Carry it into the next request and check it against live state at the effect boundary. [Write tools](#write-tools)

### Compute tools

A pure computation derives a result from supplied inputs under fixed semantics. The call contract specifies accepted inputs, the result, and conditions such as units, precision, termination limits, or represented errors that affect its use.

A computed result can satisfy an argument that a later operation requires without observing or changing external task state. Resolving a reference against live state adds a read. Storing the result or triggering an external action adds an effect.

### Write tools

A write requests a transition `s → s′` or causes an external effect. Its contract names the target, intended effect, conditions at commit, and evidence that confirms the outcome. A call can also read or compute along the way.

The model can propose a change using an earlier observation. The executor checks live authority and preconditions at the effect boundary, including any observed revision the proposal relies on. A receipt should identify the original operation and distinguish what was accepted from what actually committed.

Distinguish a confirmed rejection with no effect, a partial effect, a confirmed effect, and an unknown outcome. If the effect is uncertain, reconcile against authoritative state or use a retry guarantee tied to the original operation. A timeout or lost result alone gives no evidence that repeating the effect is safe. [Effects and recovery](../production-and-ops/recovery.md)

## How much discretion should the loop get?

Keep a decision with the loop when an intermediate observation can change the right action and the tool cannot apply the decision rule itself. When code can resolve the branch from its inputs and live state, it can run the sequence and return the result the model needs. Choose the smallest supported surface that covers the required outcomes within the run budget.

### Tool input shapes

| Surface | What the loop chooses | What the tool owns |
| --- | --- | --- |
| Fixed operation | An operation and typed arguments. The loop orders separate calls. | Argument validation, execution, and evidence for one bounded operation. |
| Scoped query or plan | A selection or sequence within the allowed operator vocabulary. | Plan execution with checks on scope, each effect, output size, and work. |
| Bundled workflow | A goal and permitted options for a known procedure. | Internal branching, commit boundaries, and evidence for any partial effects. |
| Programmable execution | The procedure, including sequencing and branches. | The execution boundary, including available identities, mounts, services, and budgets. |

A shell gives the model discretion over how to compose the available operations. Effective authority determines the effects it can cause. A task can benefit from a hybrid surface when a fixed tool covers routine transitions and selected stages need a broader procedure.

Bundling can reduce model turns and argument handoffs. Compare the same task and authority, and count internal work separately. Check whether the bundle changes which effects commit together, which decisions the loop can interrupt, and what can be resumed after partial execution.

## Tool ergonomics

| Phase | Model-visible contract | Diagnostic |
| --- | --- | --- |
| Select | Names and descriptions identify scope, effect, prerequisites, and overlapping alternatives. | Measure eligible selection among decisions with the required tool exposed. |
| Call | Fields express identifiers, units, defaults, and preconditions the caller can establish. Errors identify fields and which repair is possible. | Measure first-attempt argument validity and semantic correctness separately. |
| Observe | Stable statuses distinguish completion, absence, denial, partial effects, and uncertainty. Results carry usable evidence and authorized references to detail. | Measure correct next action given a fixed result and evidence, then measure it again in full trajectories. |

### Feedback that changes the next decision

Return enough evidence for the loop to choose its next legal action. Two outcomes can share a status when they support the same safe continuation. If the caller needs to recover differently, preserve the distinction.

| What the result establishes | What the loop can do next |
| --- | --- |
| Input was rejected before any effect | Repair the arguments if the response identifies a correctable field. |
| A required observation is stale | Read current state and derive the proposal again. |
| Some effects are confirmed | Inspect the recorded effects and continue from the proven state. |
| The operation may have committed | Verify the original operation or follow its documented retry guarantee. |
| The required effect is confirmed | Use the receipt as evidence for the next decision or acceptance check. |

For a bundled tool, return the last verified transition and enough evidence about any effects that occurred. The model needs those facts even when the intermediate procedure runs entirely inside the tool.

## What the model sees through MCP

An MCP connection gives the host a way to discover tools and request their execution. The server’s catalog, the definitions visible to the model on this call, and the executor’s effective capabilities are distinct.

### Before the call

The host's MCP client gets the server's catalog through `tools/list`. A descriptor gives the server tool name, input JSON Schema, and any supplied description or metadata. The host may expose a subset for the current stage, translate definitions to the model interface, and assign aliases to avoid collisions across servers. The runtime retains the alias-to-server mapping. The selected definitions may travel as structured tool fields alongside messages. A full catalog loads more definitions up front. Stage filtering changes which tools are immediately selectable. On-demand exposure defers that context cost and adds a discovery step.

### During execution

The model can propose an exposed name and arguments. The host resolves the mapping, validates the proposal, and applies its dispatch policy. When the host dispatches, its MCP client sends the server name for the tool and the arguments in `tools/call`. The server and downstream executor enforce their own access and effect checks. A descriptor or behavior annotation describes an operation. Live execution authority comes from the enforcing system.

### On the next model call

The server can return content blocks, optional structured data, or a tool error. The host decides what to deliver, such as selected fields, a summary, or a reference. A reference carries only the information in the reference itself until the underlying data is loaded. The host correlates the returned observation with the model's proposal and assembles the next request with the evidence and tool definitions that turn needs. It may keep, replace, or omit earlier observations. Include the applicable resource revision or session identity when a later call depends on it. [Request assembly](context.md#assembly-and-dependencies)

The model needs different evidence to continue after a rejected proposal, a tool execution error, or an uncertain write outcome. The host can also wait for approval or stop the run before assembling another request. To reconstruct a decision, inspect the actual tool definitions and observations delivered on that call, then follow the proposal through dispatch and the raw result. [Observability](../production-and-ops/observability.md)

## Execution boundaries

| Boundary | What state execution can see | Operational cost and result path |
| --- | --- | --- |
| In-process function | Process memory, dependencies, and inherited credentials. | Dispatch and runtime share a failure and resource domain. The function returns directly. |
| Subprocess | Explicit inputs and inherited or configured environment, files, and permissions. | Account for process startup, output bounds, cancellation, and child lifetimes. |
| Isolated runner or VM | Assigned disks, credentials, services, and routes. | Account for image startup or pool wait, provisioning, storage, network, and cleanup. Return through the controlled runner interface. |
| Remote service | Service-owned data and the scoped identity resolved at its endpoint. | Account for connection, queue, quota, deadlines, and result integrity. |
| Queued worker | Durable task input plus state read when the worker executes. | Account for admission, queue delay, replay, cancellation, and result delivery. Correlate by operation ID. |

Measure queue delay and execution separately. Name who owns each worker pool, credential, data dependency, and lifecycle. Asynchronous dispatch and result collection can layer over multiple execution boundaries. [VM network boundaries](../evals-and-guardrails/guardrails.md#vm-network-boundaries)

### Tool controls

Scope each operation by authenticated identity, action, resource, and destination. Separate authorized reads, disclosures, writes, and calls that can delegate further capability. Assess blast radius over actual identities and destinations plus state reachable across a sequence. Include changes a call can trigger downstream. Record which gate limits the effect and whether the underlying service enforces the same constraint. [Authority and effects](../evals-and-guardrails/guardrails.md#authority-and-effects) · [Egress and returning results](../evals-and-guardrails/guardrails.md#egress-and-returning-results)

## Tool measurement

| Question | Measure and denominator |
| --- | --- |
| What can this surface achieve? | Goals with a legal path divided by specified goals, with explored depth and coverage declared. Record reachable prohibited effects separately. |
| Does the model find the path? | Accepted trajectories divided by attempted cases with a verified legal path. Report invalid selections, invalid arguments, and wrong continuations by the phase where they occurred. |
| What does the path cost? | Model turns, tool calls, internal operations, tokens, and elapsed time per accepted trajectory. Include discovery, rejected proposals, and retries in the attempted work. |
| What can escape the control? | Verified out-of-scope reads, disclosures, and writes per relevant attempted transition, with counts by boundary. Measure false blocks on independently admissible attempts. |
| What does batching change? | Compare caller round trips, internal steps, partial outcomes, affected resources, and work repeated on retry under the same acceptance, state, and authority. |
| What does placement change? | Separate queue wait, startup, execution, and result delivery. Report cold and warm conditions, contention, and verified completions per unit time. |

Compare tools with the same tasks, model, initial state, authority, and acceptance checks. Measure progress at both the call level and the final outcome. More calls, fewer calls, and a shorter trace each need observed evidence before they stand in for quality or cost. [Tool evaluation design](https://www.anthropic.com/research/writing-tools-for-agents) · [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

## References

- [Model Context Protocol, Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), revision 2025-11-25, Protocol Messages and Error Handling. Defines separate discovery, calls, and error channels.
- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2), June 2022, §§9.2.2 and 13.1.1. Illustrates retry semantics and conditional requests.
