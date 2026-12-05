# Harness

[Back to the chapter](README.md)

## Execution shapes

| Shape | Who selects the next step | What changes in the runtime |
| --- | --- | --- |
| One call | The application defines the task and handles the output. | Assemble inputs, decode the one response, verify it, and decide whether to return or stop. |
| One tool loop | One model-driven loop proposes actions within an allowed surface. | Route validated observations back to the same loop. Track step, token, and time consumption. Define stop and wait conditions. |
| Stage-based harness | The application owns stage transitions. A stage can run code, a model call, or a bounded loop. | Give each stage an entry condition, result contract, state owner, permitted tools, and continuation rule. Persist the handoff if it must survive interruption. |
| Multiple loops | Each loop selects actions for an assigned goal. The coordination protocol governs handoffs and stopping. | Attribute ownership, state writes, budgets, and failures per loop. Define merge readiness, adjudication, and what happens when a required result is missing. |

Introduce a stage when a transition needs an independently verifiable result, a new authority scope, or a durable wait. Add a loop when a bounded branch needs to decide its own actions from new observations. Keep execution that can follow a known plan in runtime code. Compare staged or distributed designs against the smallest shape that meets the same acceptance and control requirements. [Building effective agents](https://www.anthropic.com/research/building-effective-agents) · [Architecture and coordination](../05-optimization/multi-agent-coordination.md)

## Harness measurement

| Decision | Measure | Evidence and denominator |
| --- | --- | --- |
| Admit and finish | Verified completion rate and time to verified delivery. | All submitted eligible cases. Report admission rejects, failure, timeout, and verified counts separately. |
| Transition or stop | Invalid transitions and premature or late stops. | Transition attempts by boundary and runs with an independently verifiable terminal condition. |
| Hand off | Missing required facts, changed scope, conflicting results, and rework. | Handoffs with a specified contract. Validate evidence references and authority as well as field presence. |
| Recover | Recovery time, lost work, duplicate effects, and unresolved operations. | Interruptions at named boundaries, with effects checked against authoritative receipts. |
| Compare shapes | Total calls, work, and cost per verified completion. | Matched acceptance, authority, cases, and budget. Include repeated work, coordination, checks, and failed attempts. |

[Run measurements](../05-optimization/multi-agent-coordination.md#what-to-record-in-a-run) · [Instrumenting the harness](observability.md#instrumenting-the-harness)

Measure run completion, handoffs, and recovery here. [Serving and scaling](serving.md#scaling-under-load) owns queue delay, service time, and throughput. [Guardrail measurement](../03-evals-and-guardrails/guardrails.md#guardrail-measurement) covers whether a specific gate blocked or allowed the right effects.
