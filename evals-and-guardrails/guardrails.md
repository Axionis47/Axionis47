# Guardrails

Name the effect first. To prevent an unauthorized state change, the policy needs an enforcement point that can hold the change before it commits. Returning a result can be its own separately protected effect.

## Dispatch and commit

- **Protected effect.** A state transition or disclosure the runtime must authorize before it binds.
- **Policy predicate.** The condition over action, scope and current trusted evidence that permits the effect.
- **Policy decision.** The recorded allow, deny, or defer result for the named proposal and evidence.
- **Enforcement point.** The component that can prevent the specified effect unless the decision is valid.
- **Effect receipt.** Evidence of what happened at the authoritative effect boundary, independently of the proposal and policy decision.

For a proposal a on target x, define K(a,x,v) as the policy check using authoritative evidence at revision v. Runtime binds the proposed effect, requested target, caller scope, and required evidence. The decision component evaluates K and records allow, deny, or unavailable with its policy and evidence revisions. The enforcement point holds a until the applicable decision is bound to the effect. Where an external service owns the state change, enforce there using the current condition or an equivalent conditional update supported by that service.

| Changed prerequisite | Binding disposition |
| --- | --- |
| K permits the effect and its evidence remains current at bind | Enforcement allows only the scoped action. The state owner returns the actual effect receipt. |
| Trusted evidence denied a, expired, or became unavailable | Hold the effect. Deny, wait for evidence with a deadline, or escalate to the named authority. |
| Allow at v, then advance the authoritative condition before bind | Revalidate the new condition or reject the stale revision. A check made only before an unconditional commit leaves an interval where authorization can change. |
| Effect committed before an observer checked K | Record and reconcile the effect if permitted. A later filter can still control a separate pending disclosure. |

The runtime reconciles a missing receipt with the state owner, using the operation identity and correct target. A denial is evidence about the effect only when the enforcement point can establish that no protected operation was admitted. An unknown receipt after dispatch leaves the effect unresolved. [Recovery after dispatch](../production-and-ops/recovery.md)

### Authority and effects

List scope by identity, action, target, destination, purpose, and validity window where relevant. Give each protected effect an owner and an evidence source. Authority granted to perform a local operation does not imply authority to release its output to another destination.

![Both paths allow at v, then the policy fact changes. The binding check denies stale authority before effect. A later observer can detect and reconcile the already-committed effect.](../assets/entry-replays/guardrails/01.gif)

<details>
<summary>Still frame</summary>

![Both paths allow at v, then the policy fact changes. The binding check denies stale authority before effect. A later observer can detect and reconcile the already-committed effect.](../assets/entry-replays/guardrails/01-still.png)

</details>

## Guardrail opportunities

### State access

A data service can check live identity and resource scope on reads and writes. A read can preserve application state while disclosing data. List disclosure and state change as separate effect identities if they can be authorized independently.

### VM network boundaries

A VM boundary can constrain worker access to host resources. A network enforcement point can constrain traffic between zones or according to destination policy. Their records establish whether their own operations passed. The service owning business state still needs its own authorization and receipt. Record which boundary could actually prevent the effect instead of attributing an application outcome to VM isolation.

### Egress and returning results

Before releasing data, check the intended recipient, scope, and information to be disclosed at an output boundary that can still hold it. This controls the pending release. An already executed write remains an effect to reconcile at its own boundary. If the output destination or required evidence cannot be verified, hold the release under its declared policy.

### Guardrail measurement

Test both policy and enforcement with matched allowed, denied, and unavailable-evidence cases. Hold the intended action fixed while changing the timing of current evidence. Record the proposed action, decision authority, enforcement placement, and actual effect with their IDs. Report false denials among expected allows separately from observed effects among expected denies. Track unresolved receipts with their own denominator instead of counting them as confirmed blocks.

**Next question.** Compare enforcement receipts at dispatch, commit, and return for one scoped effect that changes only at commit. The first point that can conclusively rule out its binding is the relevant boundary for this policy.

![The business owner can authorize a state write. A separately enforceable release can be held for lack of destination authority even after the write commits. VM and network controls provide evidence only for their own boundaries.](../assets/entry-replays/guardrails/02.gif)

<details>
<summary>Still frame</summary>

![The business owner can authorize a state write. A separately enforceable release can be held for lack of destination authority even after the write commits. VM and network controls provide evidence only for their own boundaries.](../assets/entry-replays/guardrails/02-still.png)

</details>

## References

- NIST identifies logically distinct policy engine, administration, and enforcement components. [NIST SP 800-207, §3](https://csrc.nist.gov/pubs/sp/800/207/final)
- If-Match illustrates binding a protocol operation to a resource validator. [RFC 9110, §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)
- NIST separates virtual segmentation, traffic controls, and monitoring concerns. [NIST SP 800-125B](https://csrc.nist.gov/pubs/sp/800/125/b/final)
