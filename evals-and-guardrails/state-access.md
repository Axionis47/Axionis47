# Read and write authority

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails) · [Guardrails](guardrails.md)

Use default deny for each protected read, disclosure, and write until the policy evaluation authorizes the action. An authorized internal read and a later publication have separate audiences. A write checks the guard against the current target revision at commitment. A missing or unavailable authority signal leaves the operation blocked or paused under its policy.

| Boundary | Status distinctions that matter |
| --- | --- |
| Authorization | Authorized, denied, awaiting approval, and policy unavailable determine whether execution can start. |
| Read | Found with revision, authoritative absence, access denied, and unavailable are distinct. The consumer may receive a deliberately reduced view when existence itself is protected. |
| Write | Admitted or pending, confirmed with receipt, rejected before effect, partially confirmed, and outcome unknown determine continuation or reconciliation. |

Persist both the policy decision and the authoritative state evidence, where available. Keep transport status separate from effect status so a disconnected client can still reconcile an operation. [Effects and recovery](../production-and-ops/recovery.md)

## References

- [Policy evaluation logic](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html) describes how to combine applicable permissions and denials.
- [Conditional requests](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) defines the checks for an operation against a particular resource revision.
