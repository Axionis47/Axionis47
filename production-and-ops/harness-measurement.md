# Harness Measurement

[Back to the chapter](../README.md#production-and-ops)

## Count what the harness verified

Fix the workload, authority, acceptance rule, and observation boundary before comparing execution shapes. The harness owns its transition records. The accepting component checks evidence of the required outcome, and the state owner supplies evidence of committed effects. An apparent completion is useful only to the extent that its evidence supports the decision.

```text
admitted A → required handoff H → bound consumer use → verified run V
           ↳ interruption → logical operation k → attempts → commit receipts
```

| Measure | Event and denominator |
| --- | --- |
| Verified completion | Verified runs over admitted runs. Report admission rejects over eligible submissions separately. |
| Correct handoffs | Required handoff instances with verified consumer use over all required instances. Delivery receipts and retry attempts have their own counts. |
| Stop and wait | Disposition counts over the relevant run or transition population. Verify the reason and awaited condition where applicable. |
| Recovery | Correct reconciliations and intents with confirmed duplicate effects over all eligible interrupted logical operations. Report evidence coverage. |
| Latency and cost | Admission to verified delivery among verified runs. Total cohort cost, including unsuccessful work and retries, per verified completion. |

### Inspect consumption and effects

Keep the same required handoff identities and acceptance rule when comparing designs. Bind producer and consumer records to the same artifact version and scope. Acknowledged delivery and verified correct consumption are separate observations. Record the consumer transition that used the artifact. Report the number of correctly consumed handoffs and verified terminals separately.

Two designs can report the same terminal success count after a timeout. A runtime that recovers the original committed result may have one authoritative effect for logical intent `k`. Another may execute the effect again before reporting success. Count distinct committed effects, grouping by intended operation and collapsing copies of the same receipt. Count a repeated dispatch separately from a duplicate effect. Treat uniqueness violations according to the run's acceptance rule.

### Preserve the admitted cohort

At cutoff `W`, let `A` be all admitted runs under the stated follow-up rule, `V` verified outcomes, `F` known failures, and `U` unresolved outcomes. Record disjoint counts. Report `|V|/|A|` and `|U|/|A|`. An estimate over resolved cases uses `|V|/(|A|−|U|)` and describes only that subset. If evidence arrives later, retain which outcomes were verified by the original cutoff. State the time units and population for latency percentiles, and report cohort expense when there are zero verified completions and cost per verified completion is undefined.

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

## References

- [OpenTelemetry Tracing API, specification v1.49.0](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links), Specifying links and Add Events. Describes correlation and event recording primitives.
- [Implementing Linearizability at Large Scale and Low Latency, SOSP 2015](https://web.stanford.edu/~ouster/cgi-bin/papers/rifl.pdf), §3. Explains stable operation identification, durable completion records, and retry rendezvous.
