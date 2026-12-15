# Guardrails around a model call

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails) · [Guardrails](guardrails.md)

Identify the request the application is about to send and what it plans to do with the response. The opportunities sit on both sides of that call. Select checks based on what crosses the boundary and the consequence of letting it through.

| Point | Guardrail opportunity | What it can prevent |
| --- | --- | --- |
| Before sending | Check caller access, source provenance, and whether each field is eligible for the selected internal or external endpoint. | Disclosure to the model endpoint or giving an untrusted observation instruction authority. |
| Before invoking | Check the model request contract, tool definitions exposed on this call, and the input and output budgets. | A request that exceeds its budget or exposes a capability outside the current stage. |
| After receiving | Check completion status and decode the expected response type. Separate a usable response, a refusal, and an incomplete response. | An incomplete or malformed response advancing the workflow. |
| Before using the response | Check proposed arguments, evidentiary support where required, and which fields the next consumer may receive. | An unsupported answer or an invalid proposal becoming the next action. |

Before the call, the context builder can remove ineligible fields, switch to an eligible endpoint, or stop when required input is missing. After the call, the response handler can accept, withhold, repair, or route for review. A validated tool proposal still goes through the relevant runtime authorization before execution. When a gate relies on an ontology, name the semantic question, its graph and ontology versions, and the policy response to unknown results. [Ontology responsibilities](../wrapping-layer/knowledge/knowledge-contracts.md#responsibilities) · [Model request and response contracts](../model/request-contract.md) · [JSON in workflows](../wrapping-layer/json-in-workflows.md)
