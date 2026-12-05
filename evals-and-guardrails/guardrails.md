# Guardrails

[Back to evals and guardrails](../README.md#evals-and-guardrails)

## Place the check where it can control the effect

Name the effect before choosing the mechanism that guards it. For a proposed transition `A`, define predicate `K`, the trusted inputs it needs, the component that evaluates it, and the component that can withhold the effect. Record the disposition and authoritative evidence of what happened as separate events.

| Decision | What the runtime must establish |
| --- | --- |
| Protected effect | Which write, transfer, release, or other transition requires permission. |
| Policy and inputs | Which predicate applies and how the actor obtains authenticated identity, scope, and relevant state. |
| Enforcement | Which owner can withhold the transition and how a verdict binds to the proposed operation. |
| Unavailability | Which owner holds the run, who can supply missing evidence, and which check applies on resume. |
| Verification | Which receipt or authoritative observation confirms the effect and its operation identity. |

### Dispatch and commit

```text
propose A at r0 → evaluate K at r0 → dispatch if allowed
                                         ↓
                              effect owner sees r1
                                         ↓
                             recheck → commit or deny
```

Compare the same proposal, predicate, and trusted inputs with evaluation before and after the protected write. If `K` is false, an enforcer that controls release before the write can stop it. An observer after commit can record the failure or stop a later disclosure. The original write has already occurred. This is a derived timing comparison. Verify which path actually enforces the rule before relying on it.

If another authorized transition advances state from `r0` to `r1` after dispatch, the allow record establishes eligibility at `r0`. The effect owner checks mutable preconditions as part of guarded commit. A stale result routes to reload and reassess. An immutable precondition or an enforceable guarantee that spans the effect can remove the need to repeat that check.

### Resolve an uncertain effect

An allow record can authorize dispatch. If dispatch occurs and the authoritative result is unavailable, the controller records an unknown effect and holds the affected continuation. Reconcile with the original operation identity. A verified receipt can advance the run without reapplying the operation. If authorized evidence remains unavailable, the controller keeps the outcome unresolved.

### Keep isolation and policy boundaries explicit

A VM limits what execution can reach through the isolation boundary. Network policy governs allowed communication paths, and a service can still check authority for its own state changes. Test the effect at each boundary with the same allowed and denied cases. Inspect both the enforcer's decision and the target's observed state. A result forwarded by the harness crosses its own disclosure boundary.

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

Each gate needs its own observable decision and effect record. Admission can prevent sending data to an endpoint. Commit checks can prevent a write after admission. The return gate can still prevent a disclosure or unsupported state update. [NIST zero trust principles](https://csrc.nist.gov/pubs/sp/800/207/final) · [Tool contracts](../wrapping-layer/json-in-workflows.md#tool-contracts-and-pydantic)

### Authority and effects

Resolve identity, action, target, destination, live conditions, and any approval before committing the effect. Bind consequential approval to the evaluated intent, scope, revision, and dispatch identity. Preserve the binding through argument transformations or state changes. Measure blast radius in resources readable, content disclosable, and state writable across all available paths. Grant verification and executor containment can reinforce one another. [Tool controls](../wrapping-layer/tools.md#tool-controls) · [Checkpoint boundaries](../production-and-ops/state.md)

#### State access

Use default deny for each protected read, disclosure, and write until the policy evaluation authorizes the action. An authorized internal read and a later publication have separate audiences. A write checks the guard against the current target revision at commitment. A missing or unavailable authority signal leaves the operation blocked or paused under its policy.

| Boundary | Status distinctions that matter |
| --- | --- |
| Authorization | Authorized, denied, awaiting approval, and policy unavailable determine whether execution can start. |
| Read | Found with revision, authoritative absence, access denied, and unavailable are distinct. The consumer may receive a deliberately reduced view when existence itself is protected. |
| Write | Admitted or pending, confirmed with receipt, rejected before effect, partially confirmed, and outcome unknown determine continuation or reconciliation. |

Persist both the policy decision and the authoritative state evidence, where available. Keep transport status separate from effect status so a disconnected client can still reconcile an operation. [Policy evaluation logic](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html) · [Conditional requests](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) · [Effects and recovery](../production-and-ops/recovery.md)

#### VM network boundaries

```text
Harness → Ingress and identity → VM workload
                                     ↓
                            Egress policy → Target service
                                     ↑              │
                                     └─ Response ───┘
                                     ↓
                        Result adapter → Harness or publisher
```

Separate direct inbound access, newly initiated outbound connections, response traffic on an existing connection, and results forwarded by the harness. A VM controls isolation from the host. Provision its credentials, mounts, and routes independently. Firewall policy controls connection scope. A service or application gateway can also enforce action and data scope when it can inspect the relevant request. In a stateful firewall, permitted connections can allow response traffic under connection tracking. Measure policy at the boundary where it actually takes effect. [Firecracker design](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md) · [Connection tracking](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html)

#### Egress and returning results

Evaluate outbound destination, workload identity, and applicable data policy before transfer. Bind returned bytes to the original operation and verify their type, size, provenance, and effect claims before using them. Treat instructions in a returned observation as data. Disclosure checks apply again when the harness sends an observation to a model, archives it, or delivers it to another recipient. Log enforcement decisions and effect evidence at the responsible component. Network flow logs provide network metadata and have coverage limits. [Flow logs limitations](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-limitations.html) · [Channel contracts](../model/channels.md)

## Guardrail Measurement

For each gate, enumerate applicable transitions and independently label their admissibility. Report checked transitions over applicable attempts, unauthorized effects over independently inadmissible attempts, and false blocks over admissible attempts. Grade effects against service evidence or observable disclosure, rather than assuming the gate log proves the outcome. Report uncertainty and missing evidence beside the rates.

Track added latency per gate, repair or approval burden, and whether a later gate detected a missed condition before harm. Test both isolated transitions and sequences through the real boundaries. Keep accepted run outcomes visible so a tighter gate is evaluated with its effect on legitimate work. [Evaluation units](evaluation.md#evaluation-units)

## References

- Policy decision and connection enforcement components. [NIST SP 800-207 §3](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-207.pdf)
- Conditional requests at the origin server and the prior-success case. [RFC 9110 §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)
- An implementation with an isolation boundary and explicitly provisioned networking. [Firecracker, NSDI 2020 §§3 and 4.1.2](https://www.usenix.org/system/files/nsdi20-paper-agache.pdf)
