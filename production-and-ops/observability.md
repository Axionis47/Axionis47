# Observability

[Back to the chapter](../README.md#production-and-ops)

An investigation starts at the deciding transition. Follow its consumed inputs and the result its owner recorded to identify which failure affected the run.

## Instrumenting the harness

- **Model call and request manifest.** Call c and the ordered references, model version, and settings for the actual delivered application request.
- **Proposal and dispatch evidence.** Runtime records linking candidate proposal p through policy disposition to operation k and physical attempt d.
- **Effect receipt.** Authoritative outcome for k, independently observed at the resource that owns it.
- **Dependency.** A required input relationship carrying predecessor identity and the specific observation used.
- **Evidence projection.** The trace, event, and metric view retained and accessible to an authorized reviewer.

At dispatch the harness freezes what the caller actually sent: ordered instruction and evidence versions, model settings, and the state revision for call c. A manifest with content references supports reconstruction when the material remains accessible under the applicable privacy policy. A digest by itself establishes equality against retained bytes and cannot reconstruct unavailable bytes.

| Boundary | Decision and record |
| --- | --- |
| Model call | Match the candidate proposal to its original c and effective request manifest. |
| Effect gate | Bind the runtime's allow, deny, or defer decision to proposal p and the policy and state revision it checked. |
| Transmission | An authorized physical attempt d records dispatch of k. |
| Effect owner | Attach an authoritative disposition that identifies k and its target or records a verified outcome revision. |
| Verifier | Record which required input identities and evidence were consumed to decide acceptance. |

### Evidence references

Use stable run, stage, attempt, and operation identities to connect these observations. A telemetry trace can omit a required link or sampled event. Keep enough authoritative evidence outside sampled traces for conclusions that must be auditable.

### Metrics and alerts

Aggregate bounded measurements for waits, outcomes, and missing evidence by boundary. Use metrics to detect a change, then pivot to scoped detailed records to reconstruct specific decisions. Report instrumentation coverage alongside counts.

![The request manifest records actual inputs, the runtime links the proposal to an approved operation and dispatch, and the resource owner supplies the matching effect outcome.](../assets/entry-replays/observability/01.gif)

<details>
<summary>Still frame</summary>

![The request manifest records actual inputs, the runtime links the proposal to an approved operation and dispatch, and the resource owner supplies the matching effect outcome.](../assets/entry-replays/observability/01-still.png)

</details>

## Tracing and causality

Workers A and B have the same visible dispatch and response timestamp pattern under two possible histories. The join requires A's validated outcome. In one history A is rejected and B commits, and in the other B is rejected and A commits. The timestamps and status totals match. The recorded required predecessor and operation-specific receipt identify whether the rejection blocked the join.

### Locating a retrieval failure

Apply the same procedure when verifying why a required passage never reached a call. Check which retrieved candidates, ranked result, selected reference, and delivered request belong to that attempt. If distinct stages pass competing candidate sets, follow the one the deciding call actually consumed.

At the effect boundary, a dispatch span can evidence a send attempt. If the effect owner's receipt or other matching authoritative outcome is missing, the observed effect stays unresolved. When several prerequisites are incomparable, identify the first evidenced failure on each relevant path.

[Reconstructing state](state.md) · [Fixed-candidate retrieval walkthrough](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/walkthrough.md#a-temporal-graph-failure-t3-04)

![Identical timestamp and status projections can describe A rejected or B rejected. A join consuming A stops when A is rejected and need not stop for an independent rejection of B.](../assets/entry-replays/observability/02.gif)

<details>
<summary>Still frame</summary>

![Identical timestamp and status projections can describe A rejected or B rejected. A join consuming A stops when A is rejected and need not stop for an independent rejection of B.](../assets/entry-replays/observability/02-still.png)

</details>

## References

- [Lamport, Time, Clocks, and the Ordering of Events in a Distributed System, July 1978, §II](https://lamport.azurewebsites.net/pubs/time-clocks.pdf). Causal ordering follows process and send/receive relations.
- [OpenTelemetry tracing API, Specifying Links and Add Events](https://opentelemetry.io/docs/specs/otel/trace/api/#specifying-links). A trace may link related spans and record timestamped events.
- [W3C Trace Context, traceparent](https://www.w3.org/TR/trace-context/#traceparent-header). Trace identity supports process correlation.
- [Lee et al., RIFL, SOSP 2015, §3](https://web.stanford.edu/~ouster/cgi-bin/papers/rifl.pdf). An operation-bound receipt can be written with the effect.
