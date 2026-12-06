# Tools

[Back to the chapter](../README.md#the-wrapping-layer)

## Decision map

Choose the operational surface a loop needs to reach its target state. A tool can expose a read, computation, or proposed write. The runtime checks the write against current authority and state, and its effect owner supplies confirmation.

- **Capabilities.** A **Read** observes system state, such as a file at a named revision. **Compute** derives a value from supplied inputs, such as a digest from bytes, without changing application state. A **Write with a live precondition** can change that state, such as replacing a file only if its current revision matches the supplied revision.
- **Call surface.** Compare **Narrow typed primitives** with a **Broader program surface** such as Bash. A typed tool names an operation and its arguments. Bash accepts shell programs and can compose several operations in a call. Both can reach the same state when they expose equivalent operations and composition. A program surface asks the caller to reason about more possible execution paths.
- **Outcome evidence.** Choose **Confirmed operation receipt** or **Unknown effect with reconciliation**. A transport timeout can leave the effect unresolved even when the proposal was valid.

When a write times out after dispatch, verify the operation's status before treating another attempt as safe. Reachability, permission, and effect confirmation answer separate questions.

![Decision map for tools, showing the immediate choices and their options.](../assets/decision-maps/tools.png)

## Which tool sequence can establish the effect?

Choose the call boundary where the actor making the next decision can see the evidence it needs.

[Capabilities](#what-capability-does-a-call-provide) · [Call surfaces](#tool-input-shapes) · [Reachability](#tool-reachability) · [Ergonomics](#tool-ergonomics) · [Exposure](#what-the-model-sees-through-mcp) · [Execution](#execution-boundaries) · [Measurement](#tool-measurement)

### Keep the primitive transitions fixed

An authoritative application record at target `t` has state `S = (x, v, y)`. Here `x` is the source value, `v` is its revision, and `y` is the stored output. Initially `S₀ = (x₀, v₀, ⊥)`, where `⊥` means the output is absent. The model starts with the authorized target `t`, the task, and the tool contracts. The host assigns operation ID `k` and supplies it to the caller before a write is proposed. On each turn, the model’s evidence `E` consists of the facts the host delivers to it. The executor may hold intermediate evidence inside a call.

Read `r(t)` returns an authenticated snapshot `O` of `(t, x, v)`. Compute `c(O)` validates `O`, derives `p = g(x)`, and issues a proposal `P` bound to `(t, v, p)`. Only `c` can issue a proposal that the writer accepts. Write `w(P, k)` checks authority and validates the proposal against the authorized target bound to `k`. The executor atomically couples the live revision check to setting `y = p`. Accept when the caller obtains an authoritative receipt `R` for `k` that confirms the target, source revision, and resulting value.

Every successful `w` uses a value derived from the source version current at its commit. The read and compute operations preserve `y`. The write can change it only when the proposal matches the live revision, and the record assigns a fresh, unique revision whenever `x` changes. An external change after commit can make `y` stale.

```mermaid
flowchart TD
    A["Start: target t, y absent"] -->|"r(t) returns O"| B["Snapshot O, y absent"]
    B -->|"c(O) returns P"| C["Proposal P, y absent"]
    C -->|"w(P,k), v matches"| D["Executor commits y = p"]
    D -->|"host delivers R"| E["Caller observes receipt R"]
    C -->|"w(P,k), stale v"| F["Reject write"]
```

A stale proposal requires a fresh read before recomputing, if the budget permits. A committed write reaches acceptance when the caller observes its receipt.

### Verify at the first uncertain effect

```mermaid
flowchart TD
    A["Caller sees timeout, no R"] -->|"proved no dispatch"| B["Retry if budget and<br/>live prerequisites permit"]
    A -->|"dispatch possible"| C["Reconcile k or use a<br/>bound replay guarantee"]
```

When dispatch may have occurred, the write may already have committed. An authoritative lookup of the original operation `k` can confirm the effect or establish that the attempt had no effect and can no longer commit. A bound replay guarantee can make repeating that same operation safe. Without either form of evidence, preserve uncertainty. [Effects and recovery](../production-and-ops/recovery.md)

## Tool reachability

### Follow the dependencies

Keep the task, `S₀`, the model’s starting evidence, the executor’s granted effects, the acceptance receipt, and the budget `H` fixed across interfaces. Here `H` counts caller tool invocations available to the run, including failed attempts. Use a stable source and successful delivery for the initial comparison. Allow enough internal time and work for the required primitives in every arm. [Tool measurement](#tool-measurement)

The dependency chain gives a minimum of three caller invocations for a surface that offers only `r`, `c`, and `w` separately. `r` alone can supply `O`, `c` alone can supply `P`, and `w` alone can produce `R`. No parallel batch can supply an argument generated by another call in the same batch under this interface. A composed workflow and a Bash tool can each attain the goal in one invocation if they can run the same primitives, transfer `O` and `P` internally, and return `R`. Each performs three primitive operations on this path. At any fixed `H ≥ 3`, all three surfaces have a path. Under a second comparison with the same smaller budget `1 ≤ H < 3` in every arm, only the composed and Bash paths fit. These are counts derived from the contracts.

### Separate path existence from execution

One invocation occupies one position. An observation returned at position `i` can first inform the proposal at position `i + 1`. The narrow interface therefore needs `O` by the end of position one and `P` by the end of position two to succeed in three positions. If the host withholds `P`, the caller cannot issue `w` even though the executor produced a usable proposal. An authorized reference can preserve the path if `w` accepts it directly or if time remains to resolve it. A composed call can use `P` internally, and acceptance still depends on returning `R`.

A legal path describes what can happen from the actual state. A policy that promises completion must also choose from the evidence available at each step. If two possible states present the same evidence and require different actions, the caller needs an observation that distinguishes them, a common legal continuation, or an executor that can resolve the choice internally. The legal path remains a property of the contracts and budget. The fraction of runs that find it requires an experiment.

### Diagnose a missing path

Look for a necessity that every available transition leaves unsatisfied. If no permitted writer can set `y` and `y` starts absent, every legal sequence leaves it absent. If `w` exists but no permitted operation can supply a valid `P`, the write still cannot commit. If the receipt is unavailable, the write effect may be reachable while verified completion is blocked. A complete finite transition model can prove absence of a path. Searching bounded traces supports a conclusion for the modeled starting states, branches, and bound.

## What capability does a call provide?

Classify the call at the application boundary. A single invocation can read, compute, and write. A suspended call also needs an explicit rule for when the host can make another decision.

### Read tools

Read `r` observes source state and returns `O` without mutating the record. Identify which fields may be read and who may receive them. Give the observation a target, source revision, scope, and enough coverage information to tell an empty result from a partial or failed read. A read can still disclose data or create logs at a different boundary. [Write tools](#write-tools)

### Compute tools

Compute `c` works from `O` and fixed semantics for `g`. It adds `P` to the evidence of whoever calls it. Define input type, units, precision, and work limits where they affect the result. Resolving a reference against a live source adds a read. Persisting the result or causing a downstream action adds an effect. [Tool input shapes](#tool-input-shapes)

### Write tools

Write `w` is the operation that changes `y`. Its contract names the acting identity, target, intended effect, live prerequisites, and how the executor proves the commit. Carry the revision or bound proposal forward through the interface. An acknowledgement establishes delivery or admission only at the layer that issued it. A trusted effect receipt identifies the operation and establishes the recorded application effect. For multi-effect operations, report which effects have committed and which remain unsettled. [Effects and recovery](../production-and-ops/recovery.md)

## How much discretion should the loop get?

Check whether an intermediate observation can change the next action and whether the actor making that choice can see it before the effect.

### Tool input shapes

| Architecture | What one call can express | Who chooses the steps |
| --- | --- | --- |
| Narrow parameterized operations | Invoke `r(t)`, `c(O)`, or `w(P,k)` with the corresponding fields. | The model selects each operation and supplies the arguments. |
| Scoped plan | Describe a bounded expression that feeds the result of `r` into `c` and then into `w`, if the vocabulary supports that data flow and the write. | The model constructs the permitted plan. The executor applies its rules and limits. |
| Composed workflow | Invoke a predefined procedure with `t` and `k`. The procedure resolves `O` and `P` and attempts `w`. | The workflow implements the order and its branches. |
| Programmable execution such as Bash | Supply a procedure with sequencing and branches over tools available to the process. | The model supplies code. The interpreter evaluates it within the execution environment. |

Bash supplies control flow and data transfer between commands. The runner must separately provide access to `r`, `c`, and `w` with the same effective authority as the other interfaces for this comparison to hold. A command’s exit status can choose a branch. A success status or stdout string establishes a committed effect only when the application contract gives that output verifiable meaning. One outer call also leaves the read-to-write interleaving possible unless the underlying operations provide a stronger transaction guarantee. Check interruption between primitive operations, effect ownership, and the evidence the caller can recover when grouping changes. [Tool input shapes](#tool-input-shapes) · [Execution boundaries](#execution-boundaries)

## What should a call return?

Include the evidence the next transition consumes, such as a revision, a reference, or a receipt. [Tool ergonomics](#tool-ergonomics) · [Tool measurement](#tool-measurement)

## Tool ergonomics

| Phase | Contract visible at the decision | What to observe |
| --- | --- | --- |
| Select | The name and description identify the operation, its effects and scope, and how it differs from nearby choices. | Required tools omitted from the catalog and eligible selections among cases where the relevant tool is exposed. |
| Construct | Named fields identify target, ID type, unit, required evidence, and the meaning of omitted values. The host can supply trusted fields from run state. | Shape validity and semantic correctness on the first attempt. A well-formed `P` for another target is semantically invalid. |
| Interpret | Status, target, operation ID, and authoritative evidence identify the relevant outcome. Keep those fields when truncating or offloading detail. | Correct next action given the same evidence, then verified completion in full trajectories. |

### Feedback that changes the next decision

| Observable result | Evidence and next transition |
| --- | --- |
| Malformed proposal rejected before dispatch | The parser or validator identifies the invalid field and expected shape. If the caller has the missing information, repair the proposal within the remaining budget. |
| Legible failure with a confirmed lack of effect | A `stale_revision` result that the service defines as a definitive rejection establishes that the attempted write did not apply. Read again and derive a proposal from the current revision if the task can continue. |
| Confirmed partial effects | A multi-effect tool identifies completed operations and unresolved work. Continue or reconcile from the last verified effects according to the operation contract. |
| Ambiguous effect after dispatch | A timeout or generic execution error can leave `k` unresolved. Query the original `k` or apply a retry guarantee bound to the original operation. Mark the result unresolved while neither is available. |
| Confirmed effect | Match `R` to `k` and its target, then use it in the acceptance check or next step. |

A compact status can combine cases that permit the same safe next step. If shortening a result removes the distinction between stale revision and unknown effect, the caller loses the evidence needed to choose between refreshing state and reconciling the original operation. Compare alternative views using the same underlying results and score the decision that follows.

## What reaches the context window?

The registered catalog, the descriptions delivered to this model turn, and the operations the executor can perform are separate. Full exposure spends context on definitions up front. Stage selection can omit a needed tool. On-demand exposure consumes discovery work before the tool is callable. Use the actual definitions and returned fields to reconstruct the deciding request. [What the model sees through MCP](#what-the-model-sees-through-mcp)

## What the model sees through MCP

### Before the call

The Model Context Protocol (MCP) client discovers server tools through `tools/list`. A definition includes the tool name and input schema, with optional description and metadata. The host can select definitions for the turn and retain a mapping if it renames them for the model.

### During execution

The model proposes a name and arguments. If the host dispatches the proposal, the client sends the tool name expected by the selected server and the arguments through `tools/call`. The tool and the underlying service determine the effect under their live contracts. MCP distinguishes protocol errors from tool execution errors. Neither category is an application receipt.

### On the next model call

The result can contain content blocks, structured data, and resource links. The host correlates the result with the proposal and chooses the fields, summary, or reference for the next request. A resource link can require another read before the caller sees its contents. Retain the version, target, and operation evidence needed for the next decision. [Request assembly](context.md#assembly-and-dependencies) · [Observability](../production-and-ops/observability.md)

## Execution boundaries

| Boundary | State available to execution | Where to account for time and result delivery |
| --- | --- | --- |
| In-process function | Explicit arguments and reachable process memory, dependencies, and identity. | Shared resources and direct return. |
| Local subprocess | Arguments and configured or inherited files, environment, and credentials. | Startup, process lifetime, and output capture. |
| Isolated runner or VM | Assigned disks, services, credentials, and routes. | Provisioning or pool wait, execution, and result transfer. |
| Remote service | Service-held records under the resolved caller identity. | Transport, admission, quotas, and remote completion. |
| Queued worker | Durable input and the state available when work starts. | Queue delay, execution, cancellation, and result correlation. |

### Tool controls

Record the identity that executes each primitive, the reachable resources, allowed destinations, and any reads, disclosures, or writes it can perform. Include downstream effects and state made available across successive calls. This inventory defines the operational blast radius. The guardrails design determines which component can veto an effect, what it checks, and what evidence distinguishes rejection from execution. [VM network boundaries](../evals-and-guardrails/guardrails.md#vm-network-boundaries) · [Authority and effects](../evals-and-guardrails/guardrails.md#authority-and-effects) · [Egress and returning results](../evals-and-guardrails/guardrails.md#egress-and-returning-results)

## Tool measurement

| Question | Proposed measurement |
| --- | --- |
| Can the interface express the outcome? | Count specified goals with a legal path divided by the number of specified goals. State the explored states, allowed effects, and invocation bound. |
| Can the model find the path? | Count verified completions divided by attempted cases with a known legal path. Attribute lost paths to exposure, selection, argument construction, execution, or interpretation. |
| What does the interface cost? | Record caller invocations, model turns, internal operations, tokens, queue wait, and observed elapsed time for attempted runs. Report work per accepted outcome, including effort spent on failed attempts. |
| Do result fields support recovery? | Replay identical attempt histories using alternative result views. Score correct continuations divided by presentations for each outcome class. Verify that any claimed commit is corroborated by `R`. |

Use matched cases, model settings, authority, effect contracts, and acceptance checks. Start with a stable source, then test a concurrent revision change, an omitted `P`, and a lost response for `k`. Vary the interface, position budget, or result view in separate comparisons. The path counts above follow from the trace. The proposed measurements would establish how often each interface produces a verified result and what it costs. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

## JSON in workflows

A valid JSON message supplies a well-formed proposal or result. The runtime still resolves the target, checks the live prerequisites at the effect boundary, and routes outcomes by what they establish. Keep operation identity, record revision, and outcome status distinct so replay code can identify what it is resuming. [JSON and workflow contracts](json-in-workflows.md)

## References

- [GNU Bash Reference Manual, Pipelines](https://www.gnu.org/software/bash/manual/html_node/Pipelines.html) and [Conditional Constructs](https://www.gnu.org/software/bash/manual/html_node/Conditional-Constructs.html), Bash 5.3, §§3.2.3 and 3.2.5.2. Documents data flow between commands and branching on command status. The application primitives and receipt are assumptions of the comparison.
- [Model Context Protocol, Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), revision 2025-11-25, Protocol Messages, Data Types, and Error Handling. Defines discovery and invocation messages, structured results, resource links, and the two error mechanisms.
- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2), June 2022, [§9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) and [§13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1). Specifies HTTP retry semantics and conditional requests. `If-Match` illustrates revision validation. An HTTP success response alone need not identify the original operation that caused the effect.
- [Anthropic, Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents), September 2025, How to Write Tools and Principles for Writing Effective Tools. Describes held-out tool evaluations and records calls, tool errors, runtime, and token use. The surface comparison and measurements above are proposed for the abstract task.
