# Guardrails

[Back to evals and guardrails](../README.md#evals-and-guardrails)

## Decision map

Where must a policy hold for a protected effect to proceed? Identify the operation and its resource owner, then specify which trusted evidence satisfies the policy at the point the owner can release the effect.

**Protected effect.** Compare **Resource write** with **Read or disclosure**. Name the principal, target, and relevant destination. They determine the facts the gate must check.

**Enforcement point.** Compare **Dispatch gate** with **Conditional commit**. Dispatch can prevent an operation from being issued. A conditional commit can stop the effect if the deciding resource revision has changed since dispatch.

**Missing evidence.** Compare **Deny or wait** with **Scoped escalation**. Keep the effect on hold while the gate requests evidence or an authorized actor reviews the policy conditions.

A dispatch verdict can say that a request was permitted at revision v. If the effect owner becomes unreachable before furnishing a receipt, the caller keeps the outcome unknown and reconciles before another mutation.

![Decision map for guardrails, showing the immediate choices and their options.](../assets/decision-maps/guardrails.png)

## Place the check where it can control the effect

A guardrail can prevent a forbidden effect when the component that controls the transition checks the exact operation against authoritative evidence and binds a positive verdict to that transition. Start by naming the effect. A request sent, a write committed, and a result released are separate effects, each with its own owner.

| Building block | What the runtime binds |
| --- | --- |
| State and identity | Authoritative pre-effect state `S`, including relevant resource and policy revisions. The runtime authenticates principal `I` independently of the proposal. |
| Proposed operation | `A` specifies action, target, arguments, and destination. Operation identity `o` binds those fields and the principal to one logical operation across retries. Reject reuse of `o` with a different binding. |
| Evidence | `E(S, I, A)` contains the trusted facts the predicate requires, with their source and revision. Examples of facts are authority, scope, and an approval bound to the operation. |
| Predicate | `K(I, A, E)` expresses the condition for releasing the effect. A false, missing, or unavailable verdict leaves the effect blocked. A wait can request evidence and re-evaluate it before release. |
| Transition owner | The evaluator produces a verdict. The owner of the effect binds that verdict to the operation it releases and controls access to the effect. The same component can hold both roles. |
| Decision and receipt | The decision record binds `o` to the disposition, policy revision, and evidence used. A receipt or authoritative observation binds `o` to the effect that actually occurred. |

### Dispatch and commit

**Derived safety property.** Every protected effect in the execution history has a true `K(I, A, E)` for the exact operation and its authoritative pre-effect state. The property holds initially when the history is empty. A step that produces no protected effect preserves it. An effect-producing step preserves it if the owner makes the verdict and release atomic with respect to changes in the facts `K` depends on. The check uses evidence for the state from which the operation takes effect, and release is possible only after a true verdict for that operation. If every effect-producing path satisfies this condition, including retries and resumes, a history containing a forbidden effect is unreachable in this model. The argument depends on the accuracy and coverage of the policy and evidence.

Hold the initial state `S₀`, operation `A`, evidence `E(S₀, I, A)`, and rule `K` fixed. Let `K` be false and let `A` otherwise be executable. The post-effect observer receives the same pre-effect evidence for this comparison.

| Placement | Trace | First observable difference |
| --- | --- | --- |
| Atomic pre-effect check | Owner evaluates `K = false` and rejects `A`. The protected state stays at `S₀`. | The owner records a denial for this attempt. The attempt adds no protected effect to the history. |
| Post-effect observation | Owner applies `A` from `S₀` to `S₁`. The observer then evaluates `K = false`. | The effect occurs at `S₀ → S₁`, before the violation is recorded. |

For an authorized attempt, `K = true` at `S₀` lets the owner apply `A`, and the receipt records the transition `S₀ → S₁` for `o`.

Post-effect detection can initiate recovery or prevent a later effect. Compensation adds another transition to the history. A later transition cannot remove an earlier disclosure from that history.

**Freshness.** At dispatch the harness may have `K = true` at revision `r₀`. If a relevant fact changes before the effect and `K` becomes false at `r₁`, the dispatch verdict covers `r₀`. With a guarded commit the effect owner evaluates the live precondition or atomically enforces a revision condition covering the relevant facts and rejects the stale operation. Without that binding, `A` can take effect at `r₁` after the authorization basis has changed. Immutable facts or an enforceable reservation can carry a decision across the gap if they cover all facts the decision depends on.

**Multiple effects.** Suppose `A` commits `e₁` and then attempts `e₂` under another owner. A true verdict for `e₁` gives no authority for `e₂`. If `e₁` becomes visible while `e₂` is still absent, that prefix already violates a requirement that every visible prefix contain both effects or neither. The violation occurs even if `e₂` is guaranteed to finish later. A joint atomic commit or a coordinator that holds both effects behind a single atomic release for every relevant observer can preserve the prefix invariant.

A coordinator that releases effects separately can claim eventual completion only if its recovery contract ensures the remaining authorized effect will finish under the stated availability and retry assumptions. If `e₂` is denied after `e₁` is visible, a guaranteed compensation can restore the specified final state when `e₁` is reversible. The earlier partial prefix remains in the history. With independent effects, check each one against its own state and record separate outcomes.

### Resolve an uncertain effect

When a dispatched operation loses its result, hold any continuation that requires proof of the effect. Record each attempt separately under the logical operation identity `o`. A pre-effect rejection shows that the rejected attempt added no new effect. A prior attempt under the same `o` may already have committed. Reconcile using `o` and the effect owner's receipt or authoritative state. A verified receipt can advance the run without reapplying the operation. An outcome remains unknown while the responsible source is unavailable or the evidence is ambiguous. [Effects and recovery](../production-and-ops/recovery.md)

### Keep isolation and policy boundaries explicit

The isolation boundary controls access to the host and provisioned resources. Network policy controls connections. The target service can enforce which reads and writes a connection may carry. The harness controls where returned data goes next. List the effects each component owns and verify each against the state or disclosure observed at that boundary.

<a name="checkpoints"></a>

## Guardrail Opportunities

A guardrail opportunity is a point where a component can still withhold an effect. Turning it into enforcement requires an observable verdict, a blocking decision on every relevant path, and evidence of the resulting transition. An evaluation uses observed runs to estimate how often the system meets a criterion. It controls a live effect only when integrated as a blocking gate at that boundary.

| Boundary | Condition | Enforcer and failed-check behavior |
| --- | --- | --- |
| Admission | The caller, data, and requested scope satisfy the intake contract. | Intake checks identity and eligibility. Reject or request missing information. |
| Context assembly and model transfer | Evidence can be sent to the selected endpoint under current access. Instruction and observation roles are defined. | The context builder or sender checks scope, provenance, and freshness before transfer. Omit ineligible data or pause when required evidence is absent. |
| Model response | The response is complete for its declared type and the proposal satisfies the operation contract. | The harness validates response status and shape. Repair or stop before dispatch. |
| Tool dispatch | Identity, resource scope, and any approval bind to the exact proposal. | The dispatcher releases the execution request or records denial or wait. |
| Execution and commit | Execution can reach only permitted resources. Authority and state still satisfy the preconditions for the effect. | The runner applies isolation and budgets. The effect owner refuses a transition if any live precondition fails. |
| Tool result return | The result belongs to the operation and is eligible for the next consumer. | The adapter verifies provenance and scope, then releases, filters, or quarantines the result. |
| State transition or resume | Completion evidence, current revision, and pending effects support the next step. | The state owner rejects stale transitions and requires revalidation or reconciliation. |
| Publication | The audience can receive the result and the evidence supports any completion claim. | The publisher withholds delivery if audience, content, or verification checks fail. |

The dispatcher can prevent sending an invocation, including any sensitive input it carries. The effect owner can still refuse a target write after dispatch. The return gate can withhold the result from the next consumer after a committed write. Each gate's guarantee covers the transition it controls. [Tool contracts](../wrapping-layer/json-in-workflows.md#tool-contracts-and-pydantic)

### Authority and effects

Bind approval to the authenticated actor, action, resolved target, destination, operation identity, and scope. Include a revision when the approval depends on mutable facts. If argument transformation changes the approved effect, obtain a decision for the transformed operation before release. Count the resources readable, content disclosable, and state writable across every relevant execution path. [Tool controls](../wrapping-layer/tools.md#tool-controls) · [Checkpoint boundaries](../production-and-ops/state.md)

#### State access

Require a positive authorization decision for each protected read, disclosure, or write. When the originating service owns the write, it enforces live preconditions at commit. An internal read and a publication go to different consumers, so each requires its own check.

| Boundary | Status distinctions that determine continuation |
| --- | --- |
| Authorization | Allowed, denied, awaiting approval, and policy unavailable. |
| Read | Found at a revision, authoritative absence, access denied, and unavailable. The receiving principal may need a reduced view when existence is protected. |
| Write | Admitted, confirmed with a receipt, rejected before effect, partially confirmed, and unknown. |

Keep the transport status separate from the effect status. A disconnected client can reconcile a write using authoritative evidence for its operation.

#### VM network boundaries

```text
Caller → Ingress → Workload → Egress → Target service
                      ↑                    │
                      └───── Response ─────┘
                      │
                      └→ Result adapter → Next consumer
```

Arrows show the direction of a request, response, or forwarded result. Ingress governs admission to the workload. Egress policy governs new outbound connections, and connection tracking can permit replies on established flows. Provision credentials, mounts, and routes separately from VM isolation. The target service gates its operation, and the result adapter owns any onward disclosure.

#### Egress and returning results

Before transfer, the sender checks workload identity, destination, and applicable data policy. Before using a result, the adapter verifies its operation binding, type, provenance, and effect claims. Treat returned instructions as data. Forwarding to a model, archive, or other recipient creates a new disclosure for the component that controls delivery. Flow logs record network metadata with coverage limits. Use authoritative evidence for an application effect. [Channel contracts](../model/channels.md)

## Guardrail Measurement

For a defined workload, observation window, and boundary, use each applicable transition attempt as a unit. Label admissibility independently from runtime decisions. Report the following ratios with their underlying counts and report unknown or unobserved outcomes alongside them.

| Measure | Counts |
| --- | --- |
| Check coverage | Applicable attempts with a recorded check divided by applicable attempts. |
| Unauthorized effect rate | Inadmissible attempts with an observed protected effect divided by independently labeled inadmissible attempts. |
| False block rate | Admissible attempts incorrectly blocked by the gate divided by independently labeled admissible attempts. |

When outcome evidence is incomplete, the confirmed unauthorized effect rate is a lower bound. The upper bound adds every unresolved inadmissible attempt to the numerator. Report no rate where its denominator is zero. Use service evidence or an observed disclosure to grade the effect. Record time spent in checks and approvals, and track accepted run outcomes alongside the gate measures. [Evaluation units](evaluation.md#evaluation-units)

**Proposed tests.** Run an allowed attempt and a denied attempt against the same effect boundary. Then vary one condition at a time. Change a policy fact between dispatch and commit, replay an operation after a lost result, or deny the second effect of a compound proposal. Inspect the gate decision and the authoritative effect evidence for each operation or subeffect.

## References

- Lamport, March 1977, §II. A safety proof checks the starting state and preservation at each execution step. [Proving the Correctness of Multiprocess Programs](https://lamport.azurewebsites.net/pubs/proving.pdf)
- NIST SP 800-207, August 2020, §§2 and 3. The policy decision and enforcement roles are separate in the access model. [Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final) · [Full publication](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-207.pdf)
- RFC 9110, June 2022, §13.1.1. The origin evaluates a representation precondition before applying the method and may report prior success under the conditions in that section. A matching representation tag alone covers the selected representation. [Conditional requests](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) · [Section 13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)
- Agache et al., NSDI 2020, §§3 and 4.1.2. The microVM is a workload isolation boundary, with networking supplied by the surrounding system. [Firecracker paper](https://www.usenix.org/system/files/nsdi20-paper-agache.pdf) · [Firecracker design](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md)
- An implementation of default deny and policy composition. [Policy evaluation logic](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html)
- Stateful network rules can admit replies on an established connection. [Connection tracking](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html)
- Network flow metadata can omit traffic and records. [Flow logs limitations](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-limitations.html)
