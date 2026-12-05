# Harness measurement

[Back to the chapter](README.md)

| Decision | Measure | Evidence and denominator |
| --- | --- | --- |
| Admit and finish | Verified completion rate and time to verified delivery. | All submitted eligible cases. Report admission rejects, failure, timeout, and verified counts separately. |
| Transition or stop | Invalid transitions and premature or late stops. | Transition attempts by boundary and runs with an independently verifiable terminal condition. |
| Hand off | Missing required facts, changed scope, conflicting results, and rework. | Handoffs with a specified contract. Validate evidence references and authority as well as field presence. |
| Recover | Recovery time, lost work, duplicate effects, and unresolved operations. | Interruptions at named boundaries, with effects checked against authoritative receipts. |
| Serve under load | End-to-end percentiles, queue delays, service times, and verified completions per unit time. | Same arrival profile, deadline, and task mix. Separate cold and warm conditions and include attempted retries. |
| Compare shapes | Total calls, work, and cost per verified completion. | Matched acceptance, authority, cases, and budget. Include repeated work, coordination, checks, and failed attempts. |

Use trace dependencies to attribute wait and overlap. Compute run-level percentiles from complete runs. [Run measurements](../05-optimization/multi-agent-coordination.md#what-to-record-in-a-run) · [Instrumenting the harness](observability.md#instrumenting-the-harness)
