# Harness Measurement

[Back to the chapter](../README.md#production-and-ops)

Measure the run from admission to a verified outcome. Use transition and handoff evidence to locate failures, and use effect evidence to assess recovery.

## Run outcomes and control

| Decision | Measure | Evidence and denominator |
| --- | --- | --- |
| Admit and finish | Verified completion rate and time to verified delivery. | All submitted eligible cases. Report admission rejects, failure, timeout, and verified counts separately. |
| Transition or stop | Invalid transitions and premature or late stops. | Transition attempts by boundary and runs with an independently verifiable terminal condition. |

## Handoffs and recovery

| Decision | Measure | Evidence and denominator |
| --- | --- | --- |
| Hand off | Missing required facts, changed scope, conflicting results, and rework. | Handoffs with a specified contract. Validate evidence references and authority as well as field presence. |
| Recover | Recovery time, lost work, duplicate effects, and unresolved operations. | Interruptions at named boundaries, with effects checked against authoritative receipts. |

## Comparing execution shapes

| Decision | Measure | Evidence and denominator |
| --- | --- | --- |
| Compare shapes | Total calls, work, and cost per verified completion. | Matched acceptance, authority, cases, and budget. Include repeated work, coordination, checks, and failed attempts. |

[Run measurements](../optimization/multi-agent-coordination.md#what-to-record-in-a-run) · [Instrumenting the harness](observability.md#instrumenting-the-harness)

[Serving and scaling](serving.md#scaling-under-load) covers queue delay, service time, and throughput. [Guardrails](../evals-and-guardrails/guardrails.md#guardrail-measurement) covers whether a gate allowed or blocked the right effects.
