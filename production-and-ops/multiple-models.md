# Multiple models

[Back to the chapter](../README.md#production-and-ops)

## Preserve the transition across a model handoff

Treat a model switch as a new request at a known run state. The harness owns the stage, accepted evidence, pending work, and dispatch permissions. A model receives a permitted view of those facts and proposes a result. The harness retains control of acceptance and effects.

Suppose `M₁` completes a stage and `M₂` is assigned the next. Compare passing a summary with rebuilding the request from an accepted stage record. Hold the stage decision, model, and available effects fixed. A summary may omit the operation identity or a pending obligation. A structured handoff can preserve those distinctions and let `M₂` reason from the evidence that the next criterion requires.

| Boundary | What must survive |
| --- | --- |
| Stage result | Accepted status, typed output, and the condition that permits the next transition. |
| Evidence and state | Authoritative references and revisions, outstanding obligations, pending operation identities, and known outcomes. |
| Permission | Allowed inputs and tool scope for this destination. Check current authority when an effect is proposed. |
| Provenance | Model identity when disclosed, the effective request, adapter version, result validation, and the observed effect evidence. |

### Admit a compatible fallback

If `M₂` lacks a required native output mode, first ask whether the stage permits an alternate representation. A verified adapter can translate the model's supported representation into the canonical result when the harness can still validate the same mandatory outcomes and distinguish refusal, incomplete output, and invalid output. If the contract requires an observation or guarantee that the alternative cannot provide, pause or choose an eligible model. A tool's server-produced structured result and a model's structured output are different inputs to this check. Rebuild the destination request from accepted state, rather than assuming a provider's continuation reference carries all instructions or evidence.

### Resolve effect uncertainty before redispatch

If `M₁` disconnects after proposing an action, the last local log entry may precede actual dispatch. A permitted fallback can prepare a proposal behind a dispatch fence. To authorize another attempt, query the original operation identity for authoritative evidence. A committed receipt can move the run forward without repetition. A confirmed no-effect verdict or a retry guarantee covering the same intent and current authority can permit reconsideration under the original operation contract. If neither is available, keep the effect unresolved and hold redispatch. Record new model invocation IDs separately from the operation under reconciliation.

One loop can call different models while retaining the same run and state owner. A second loop adds its own goal, observations, action selection, and stopping rule. Use one pinned model as a comparison baseline for stage assignments, eligibility-based routing, operational fallback, or parallel candidates with adjudication.

The harness records the resolved model and the request actually sent, including effective tool definitions, context, and supported output contract. A switch retains the stage, applicable authority, evidence references, and outstanding operations. Reassemble incompatible fields through the destination's supported contract before dispatch. Compare fixed assignment against the changed model policy with the stages held fixed. Count wrong routes, escalations, recovered cases, compatibility failures, and verification cost. [Model routing](../optimization/model-routing.md)

## References

- Request and continuation fields, including instructions and tool declarations. [Responses create parameters, client v2.0.0](https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_create_params.py)
- Handling structured tool results and enforcing tool-server access. [Model Context Protocol, Tools, revision 2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- Repetition after loss of an outcome and conditions for automatic retries. [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)
