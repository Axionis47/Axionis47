# Guardrails

[Back to evals and guardrails](../../README.md#evals-and-guardrails)

A guardrail enforces a condition where the runtime can still prevent the effect. Define the crossing, the evidence a decision needs, who can stop it, and where a failed check sends the run.

<a name="checkpoints"></a>

## Guardrail Opportunities

Place a check at the boundary that owns the effect. Each row identifies a crossing, the condition for continuing, and the component that can enforce it.

| Boundary | Condition | Enforcer and failed-check behavior |
| --- | --- | --- |
| Admission | The caller, data, and requested scope satisfy the intake contract. | Intake authenticates and checks eligibility. Reject or ask for missing information. |
| Context assembly and model transfer | Instructions and observations have known roles. Evidence can be sent to the selected endpoint under current access. | The context builder checks scope, provenance, and freshness. Omit ineligible data or pause when required evidence is absent. |
| Model response | The response is complete for its declared type and the proposal has a supported contract. | The harness checks response status and validates shape. Repair or stop before dispatch. |
| Tool dispatch | Current identity, resource scope, and any approval bind to the proposed effect. | The dispatcher gates execution and records the reason for denial or wait. |
| Execution and commit | The workload can reach only permitted resources. The target still meets live preconditions. | The runner applies isolation and budgets. The target service checks authority and revision at the effect boundary. |
| Tool result return | The result matches the operation and can be passed to the next consumer. | The result adapter validates, filters, or quarantines before state or context assembly. |
| State transition or resume | Completion evidence, current revision, and pending effects support the next transition. | The state owner rejects stale transitions. Resume by revalidating or reconciling where necessary. |
| Publication | The audience can receive the result and the evidence supports the completion claim. | The publisher checks audience, content, and verification status before delivery. |

Each gate needs its own observable decision and effect record. Admission can prevent sending data to an endpoint. Commit checks can prevent a write after admission. The return gate can still prevent a disclosure or unsupported state update. [NIST zero trust principles](https://csrc.nist.gov/pubs/sp/800/207/final) · [Tool contracts](../02-wrapping-layer/json-in-workflows.md#tool-contracts-and-pydantic)

### Authority and effects

Resolve identity, action, target, destination, live conditions, and any approval before committing the effect. Bind consequential approval to the evaluated intent, scope, revision, and dispatch identity. Preserve the binding through argument transformations or state changes. Measure blast radius in resources readable, content disclosable, and state writable across all available paths. Grant verification and executor containment can reinforce one another. [Tool controls](../02-wrapping-layer/tool-controls.md) · [Checkpoint boundaries](../04-production-and-ops/state.md)

#### State access

[Open Read and write authority](state-access.md)

#### VM network boundaries

[Open VM network boundaries](vm-network-boundaries.md)

#### Egress and returning results

Evaluate outbound destination, workload identity, and applicable data policy before transfer. Bind returned bytes to the original operation and verify their type, size, provenance, and effect claims before using them. Treat instructions in a returned observation as data. Disclosure checks apply again when the harness sends an observation to a model, archives it, or delivers it to another recipient. Log enforcement decisions and effect evidence at the responsible component. Network flow logs provide network metadata and have coverage limits. [Flow logs limitations](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-limitations.html) · [Channel contracts](../01-model/channels.md)

## Guardrail Measurement

For each gate, enumerate applicable transitions and independently label their admissibility. Report checked transitions over applicable attempts, unauthorized effects over independently inadmissible attempts, and false blocks over admissible attempts. Grade effects against service evidence or observable disclosure, rather than assuming the gate log proves the outcome. Report uncertainty and missing evidence beside the rates.

Track added latency per gate, repair or approval burden, and whether a later gate detected a missed condition before harm. Test both isolated transitions and sequences through the real boundaries. Keep accepted run outcomes visible so a tighter gate is evaluated with its effect on legitimate work. [Evaluation units](evaluation.md#evaluation-units)
