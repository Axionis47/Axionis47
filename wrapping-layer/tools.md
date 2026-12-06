# Tools

A tool surface determines which actions the model can propose, how it binds dependencies, and what evidence it gets back. Compare surfaces over the same underlying capabilities and measure completed effects separately from the number of calls.

## Reach a target state

- **Application state.** The authoritative target state S together with the resource scope used to judge the requested effect.
- **Primitive.** A scoped read, computation, or write with specified arguments, prerequisites, effects, and evidence.
- **Call surface.** The operations and argument forms offered to the model on this deciding turn.
- **Reachability.** The set of states attainable from S₀ through legal sequences within the specified budget.
- **Receipt.** Evidence from the effect owner tying an operation identity to its recorded disposition. A caller’s unknown status may exist without a receipt.

The runtime exposes an approved catalog for this turn and records its revision. Starting at S₀, suppose the goal is to install p at resource x. Read r returns x's current value e and revision v. Compute c derives p = f(e). Write w proposes setting x to p if its revision still equals v. The read and the pure computation preserve the designated application state. A read can still disclose a query or result, so account for disclosure at its boundary.

| Surface | Execution trace | What the model can inspect |
| --- | --- | --- |
| Narrow typed calls | Three outer invocations expose r, c, and w separately. After r, the model receives e and v. After c, it receives p. It then proposes w(x,p,v). | Intermediate output and the write disposition each return to the loop. |
| Scoped plan | One outer invocation can specify r, then c(read.e), then w(x,compute.p,read.v). The executor binds internal results under the same primitive contracts. | A trace or result names r, c, w, their revision bindings, and the write disposition. |

The grouped path changes three outer invocations to one while doing the same three primitive operations. With an outer budget of one and no zero-cost path to p and v, only the grouped path can reach this goal. If an exposed narrow call performs the complete composite, the comparison has changed its call surface. A narrow call names expected argument fields and bounds them with types and allowed values, making the proposed operation and target easier for the runtime to inspect before admission. A shell-style surface accepts a program, so branching, intermediate state, and effects may be determined only when it runs. In either surface, the capabilities of the execution identity and the enforcement at each effect determine what can happen.

### Tool controls

The model proposes an action. Runtime resolves the name, validates the argument shape, and checks the action and target against its authority. The state owner checks the expected revision at commit. An accepted write receipt names the operation and resulting revision. The same rules apply to a grouped sequence. A description stating that a tool is read-only helps selection and does not enforce the property. [Authority and effects](../evals-and-guardrails/guardrails.md#authority-and-effects)

![Both paths read e and revision v, derive p, then condition the write on v. Separate tools use three outer calls and a grouped executor uses one, while both perform three primitive operations.](../assets/entry-replays/tools/01.gif)

<details>
<summary>Still frame</summary>

![Both paths read e and revision v, derive p, then condition the write on v. Separate tools use three outer calls and a grouped executor uses one, while both perform three primitive operations.](../assets/entry-replays/tools/01-still.png)

</details>

## Carry evidence into the next decision

A typed write still cannot verify an expected revision that the read response dropped. Outcome ergonomics should preserve the fields needed for the next action, including the relevant target and version. For structured inputs, runtime can bind context it owns, such as the authenticated principal. Avoid making the model retype trusted fields from free-form text. [JSON in workflows](json-in-workflows.md)

| Recorded fact | Next decision |
| --- | --- |
| Runtime rejected the operation before dispatch. | Correct the proposal when the denial identifies a recoverable mismatch. |
| State owner confirmed a committed effect and target revision. | Verify the resulting state or advance under the receipt. |
| Transport failed after possible dispatch. | Reconcile the same operation identity. Keep the status unknown if the authoritative service cannot decide. |

A transport timeout carries no proof of execution or non-execution. For a correlated terminal rejection the caller may resubmit under the operation contract. For an unresolved operation accept a retry only with an explicit guarantee, such as defined idempotence or a duplicate check enforced by the effect owner. A structured tool error can describe a failure but still needs business-effect evidence for that decision.

Check tool exposure and call ergonomics separately from authorized reachability. Changing catalog visibility can increase omissions even when a route remains legal. Compare exposed definitions, successful argument binding, known-versus-unknown effect handling, and verified goal outcomes at fixed scope and task. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

**Next question.** On the same primitive trace, omit the version from returned observations in one arm and compare mismatches, infeasible verify choices, and needed follow-up calls.

![Confirmed rejection establishes no dispatch. After a transport failure with possible dispatch, ask the state owner about the same operation identity. Advance on a committed receipt or hold if uncertain.](../assets/entry-replays/tools/02.gif)

<details>
<summary>Still frame</summary>

![Confirmed rejection establishes no dispatch. After a transport failure with possible dispatch, ask the state owner about the same operation identity. Advance on a committed receipt or hold if uncertain.](../assets/entry-replays/tools/02-still.png)

</details>

## References

- The tool protocol distinguishes definition discovery, input schemas, structured success content, and errors. [Model Context Protocol, 2025-11-25, Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- HTTP semantics describe when retrying after a communication failure is appropriate for idempotent methods. [RFC 9110, §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)
