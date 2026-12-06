# Autonomy

Autonomy changes who can select a proposal from observations. Separate that discretion from two binding decisions, what the runtime can dispatch now and whether the run has enough evidence to finish.

## Choose who proposes the next action

- **Observation.** The portion of state and prior outcomes exposed on the current turn.
- **Selector.** The code or model that chooses an operation and proposes arguments.
- **Proposal.** A requested next operation or finish awaiting runtime admission.
- **Admission state.** Live authority, expected phase and revision, remaining budget, and unresolved operations.
- **Terminal rule.** The evidence predicate used to record success, pending, or incomplete termination.

Fix observation O, a pending task, the available operations, initial authority, and a verified acceptance criterion. Compare these ways to assign decision ownership within the same loop.

| Decision | Code-owned path | Model-assisted path |
| --- | --- | --- |
| Select operation | A transition function maps typed O to an operation or an explicit fallback. | The model interprets O and proposes an allowed operation, asks for evidence, or abstains. |
| Bind arguments | The runtime fills fields it already owns, such as principal or observed revision. | The model proposes only the fields that require its judgment. The same runtime owns trusted fields. |
| Admit and observe | Runtime reserves an attempt from the active budget and checks phase, authority, target, and revision. Correlate any receipt with the admitted operation. | The same admission and receipt rules govern model-proposed actions. |

Where a condition determines the action from typed inputs, code gives an inspectable baseline. Where O depends on interpreting ambiguous input, compare the model with a fixed rule and with abstention. Hold the binding runtime checks fixed. Measure verified outcomes and unsupported proposals among the same attempted turns. [Effect boundaries](../evals-and-guardrails/guardrails.md#dispatch-and-commit)

![One path selects an operation through a typed function. The other uses a model for its interpretation of the same observation. Runtime binds trusted fields and checks phase, authority, and budget in both.](../assets/entry-replays/autonomy/01.gif)

<details>
<summary>Still frame</summary>

![One path selects an operation through a typed function. The other uses a model for its interpretation of the same observation. Runtime binds trusted fields and checks phase, authority, and budget in both.](../assets/entry-replays/autonomy/01-still.png)

</details>

## Stop against evidence and budget

Each admitted action produces an observation or an unresolved operation. The runtime makes correlated outcomes available to the next selector, preserving unknown state when a receipt is missing. It can wait with a deadline, request a scoped observation, or transfer a named unresolved decision to a reviewer with the needed evidence.

| Changed condition | Binding outcome |
| --- | --- |
| Valid continuation and budget remains | Runtime may reserve and dispatch the operation if all other conditions hold. |
| Same proposal after budget exhaustion | Runtime declines to dispatch and records the stop. Record any outstanding operation whose effect is not yet known. |
| Model proposes finish and required receipt is present | Runtime can record verified success when the full terminal rule holds. |
| Same finish proposal with required receipt absent | Record pending while permitted work may still resolve it, or incomplete when the run stops. |

A budget reservation prevents two admission decisions from spending the same last attempt. An external stop can cut off more work without establishing success. For an unknown effect, preserve its identity across handoffs. Resuming from a review or arriving receipt triggers a new live phase and authority check before any new dispatch. [Recovery after dispatch](../production-and-ops/recovery.md) · [Harness](../production-and-ops/harness.md)

**Next question.** On the same observation set, compare code-only fallback with model-selected routing in the slice where a cue must be interpreted. Count what the extra judgment actually resolves.

![Both selectors propose finish at the same dispatch limit. The runtime verifies the present receipt in one lane, and stops the other incomplete with the operation still unresolved.](../assets/entry-replays/autonomy/02.gif)

<details>
<summary>Still frame</summary>

![Both selectors propose finish at the same dispatch limit. The runtime verifies the present receipt in one lane, and stops the other incomplete with the operation still unresolved.](../assets/entry-replays/autonomy/02-still.png)

</details>

## References

- The formulation models interleaved action and observation steps. The admission and terminal rules above are separate runtime design choices. [Yao et al., ReAct v3, §2](https://arxiv.org/abs/2210.03629)
- The protocol describes model tool selection while leaving implementation interaction patterns to the host. [Model Context Protocol, 2025-11-25, Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
