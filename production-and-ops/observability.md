# Observability

## Decision map

Which observations explain why a run reached its outcome? Start from a required transition and trace it back to the actual inputs, the deciding component, and any recorded effect.

- **Request evidence.** Record versioned input references or Retain a diagnostic summary. A versioned record with input order can reconstruct the material seen by the caller. A coarse summary limits which decisions a reviewer can reconstruct.
- **Causal order.** Use dependency and operation links or Compare timestamp order. Links identify which predecessor a transition required. Timestamps show observed order and delay.
- **Effect evidence.** Attempted dispatch only or Verified outcome by receipt. A dispatch log supports attempted dispatch. Verify the outcome through evidence from the component responsible for the effect.

If two branches finish out of timestamp order, follow the required predecessor of the blocked join. When a dispatch is visible and its receipt is missing, keep the effect unverified.

![Decision map for observability, showing the immediate choices and their options.](../assets/decision-maps/observability.png)

## Reconstruct the deciding boundary

Record which proposal the runtime used, what it permitted and dispatched, and which effect the authoritative resource recorded. Use timestamps to measure duration and locate events. Attribute a transition only when the records identify the inputs it consumed and the result its owner recorded. A timestamp order can fit several different histories.

Before execution, run `r` has a state revision and an outcome check. The model receives application request `q` on call attempt `c` and can return a proposal `p`. The runtime can deny or defer it, or authorize an operation `u` and dispatch an attempt `d`. The effect owner can reject the operation or apply it and record its outcome. The runtime verifies the result against the run's acceptance check.

| Boundary | Decision owner and record | Link the reviewer checks |
| --- | --- | --- |
| Model dispatch and response | The harness sends `q` with the run revision. The model returns `p` on `c`. | The delivered request and returned proposal both belong to `c`. |
| Enforcement and dispatch | The runtime records the policy decision for `p`, the checked revision, and the operation `u` and attempt `d` it dispatched if allowed. | `d` carries the operation allowed for `p`, including its target and arguments or their versioned reference. |
| Effect | The resource owner records a disposition for `u`, its target, and, on commit, the resulting state revision or equivalent effect evidence. | The disposition matches the original operation identity in the resource owner's scope. Identify the dispatch attempt only when the owner records which attempt it processed. |
| Verification | The runtime records the acceptance check, required input identities, observed evidence, and verdict. | The verdict used the required operation outcome and state evidence. |

### Rebuild the request for a specific call

At the application dispatch boundary, bind the actual serialized request or a reproducible manifest to `c`. The manifest records the ordered role-tagged parts, instruction and tool declarations, immutable content revisions, resolved model settings, and the transformations that produced the delivered request, including filtering, truncation and serialization. For a transform that cannot be reproduced from recorded inputs and versions, retain the delivered output where policy permits. Compare the rebuilt request to the captured representation at the same boundary, or verify a digest of the exact bytes using the recorded serialization. A digest can verify recovered bytes. Reconstruction also requires the bytes or a way to reproduce them.

Report whether the application request matched, differed, or could only be reconstructed in part. Keep the reconstructed request bound to the particular response and proposal on `c`, including when another call retried the same step. Claims about provider-side processing need records from the provider.

### Follow required input edges

An edge identifies a specific producer event and the evidence a successor actually used. For example, the runtime records which proposal its decision evaluated and which operation its verification required. An edge may be backed by a matched send and receive, a recorded read of an artifact revision, or a transition record that names its predecessor. A shared run ID, a parent span, or an earlier timestamp narrows the search. The boundary record establishes the dependency.

The reconstruction invariant is a rule for claims over the observed history. An attributed handoff has matching identities and a record of consumption. An attributed effect additionally has a disposition from the effect owner or equivalent authoritative evidence. Initially, the run entry establishes the run identity and initial revision with no effect attribution. Each recorded handoff extends the established path only where the next owner names and matches its input. A retry gets a fresh attempt identity and retains the operation identity only when it is retrying the same logical operation under that operation's contract. When a required predecessor, disposition, or reference is missing, ambiguous, or contradictory, mark the corresponding link or outcome unknown. Preserve conclusions supported by the available prefix.

### Keep attempted dispatch and effect apart

A recorded handoff can be followed by a lost request or by a committed operation whose response is lost. Both histories can leave the same local timeout. Look up the original operation identity in the effect owner's records. A matching committed disposition can establish the effect even when the reply never reached the caller. A matching authoritative rejection can establish the rejection described by the resource. If the lookup yields no matching evidence, leave the effect unknown unless the resource contract makes the absence conclusive for that operation and horizon.

## What a span records

A logical step has one stable identity, and each attempt has its own. Use a span to time an attempt from start to success, failure, timeout, or cancellation. Capture enqueue time at the producer and work start at the consumer. Compute queue wait and service duration from clock readings that are comparable for the interval in question. A parent duration can include its children. Adding child durations to that inclusive interval counts the same time twice, and overlapping attempts can consume more total service time than the run's elapsed time.

Use span parents for nesting and typed links for branch inputs or cross-trace dependencies. Record the application meaning of a link, such as the artifact revision consumed by a join. The interval and status of a span describe its instrumented attempt. The attempt's boundary records establish whether its output satisfied a requirement or its effect occurred. For model calls, also record the resolved model, token counts, and time to first token when streamed. For tool attempts, record the enforcement verdict and the effect reference where available.

## Instrumenting the harness

[Back to production and ops](../README.md#production-and-ops)

Instrument run entry, model dispatch and proposal, runtime decision and handoff, observed disposition, and final verification. Add internal stages where their intermediate outputs can change the diagnosis.

### Correlation across processes

Propagate trace context and application identities in the request or queue envelope. Keep `run_id` and the logical `step_id` for resumed work. Give each attempt a distinct `attempt_id` and associate its span when sampled. If a resumed run starts another trace, link the relevant attempt and predecessor artifact across trace boundaries. Retain provider request IDs when available for matching against provider records.

### Structured events

Emit an event at the component that observes or owns the boundary. Include the run, step, attempt and event identities, relevant predecessor IDs, the outcome and reason, and a timestamp. Record `dispatch_attempted`, `dispatch_handed_off`, and `effect_committed` only at the boundaries the names describe. Keep a successful response and a failed verification as separate outcomes.

### Evidence references

Keep stable references, status, and the minimum identifiers needed for joins in telemetry. Keep sensitive payloads in scoped source records. Resolve references under the reviewer's authority and retain an exact snapshot only for the required reconstruction horizon when versioned sources cannot reproduce the delivered content. Mark omitted, expired, and inaccessible evidence as gaps in the reconstruction. Preserve the critical identities and decisions needed for required audits in durable application records when sampled telemetry may discard spans.

### Metrics and alerts

Use counters for run outcomes, attempts, retries, and input and output tokens. Use histograms for elapsed run time, queue wait, and attempt duration. Track queue depth and oldest job age. Record the window, units, and population for a rate or percentile, including the treatment of timeouts and incomplete runs. Group by bounded dimensions such as workflow and result. To investigate a latency or queue alert, use run identities to open the relevant attempts and dependencies.

### Telemetry pipeline

Use framework instrumentation for transport timing and application instrumentation for the decisions and evidence above. Export traces, metrics and structured events from the coordinating process and workers to a backend where a reviewer can follow the recorded identities. Monitor collection gaps and preserve links to authoritative records under their own retention rules.

## Locating a retrieval failure

Follow the evidence the verifier required across its producing stages. Track source, version and passage identity through each stage. This establishes the first observed mismatch when its predecessors are recorded and satisfy their contracts.

| Stage | Evidence that localizes the failure |
| --- | --- |
| Index and eligibility | Source revision, passage ID, indexing result, and the applicable filters or access outcome. |
| Retrieve and expand | Issued query, eligible index revision, candidate IDs and ranks, and any expansion seeds, edges and score contributions. |
| Rerank | The frozen input candidates, ordering version, before-and-after ranks, and cutoff. |
| Assemble | The actual ordered passage revisions delivered and the entries dropped or truncated. |
| Verify | The required passage or claim-to-source evidence and the check result. |

The trace distinguishes a required passage missing from the candidate set from one already present and moved below the cutoff. The latter can motivate an order-only test with the same frozen candidate list. The former sends the investigation to eligibility or candidate generation. If the candidate record is unavailable, retain both explanations where they fit the observed evidence.

### Local fixed-candidate run

The FinRAG cohort `reranking-local-3072d602` on October 14, 2026 held the saved BM25 candidates fixed and compared original order with MiniLM. On the 40 normal queries, mean reciprocal rank of the first required section within five results rose from 0.633 to 0.648, and complete evidence in the first five stayed at 57.5%. Warm p95 for the ordering step rose from 0.009 ms to 183.416 ms over 100 CPU timing samples per setting. Both-source coverage in the first ten fell from 3/4 to 2/4 on the separate conflict slice. The measured path ends at ranking. The cohort's synthetic-embedding workloads supply timing and execution checks.

## Tracing and causality

Compare two records of the same realized run. The model returns proposals `p_A` and `p_B` on call attempts `c_A` and `c_B`. The runtime permits both proposals and dispatches their operations `u_A` and `u_B` against the same initial resource revision. The resource processes `u_B` first, checks and advances the revision atomically with its commit, then rejects `u_A` as stale. The terminal check requires the effect proposed by `p_A`. Both dispatches have the same recorded timestamp `t_d`, and both dispositions have the same later recorded timestamp `t_r`. The two records differ only in the evidence available through the receipt boundary.

| Boundary | Timestamps and statuses | Records with matched identities |
| --- | --- | --- |
| Runtime handoff at `t_d` | Two permitted dispatches report handoff. | The runtime records `p_A → d_A → u_A` and `p_B → d_B → u_B`, binding each dispatch attempt and operation to its proposal. |
| Resource disposition at `t_r` | One commit and one stale rejection. | The resource's receipts identify `u_B` as committed and `u_A` as rejected as stale. |
| Inference for `p_A` | The effect is unknown. Either disposition could belong to its operation. | The recorded predecessor links `p_A` to `u_A`. Its matching receipt locates the first failed required transition at the resource's revision check. |

There is another possible history in which the resource processes `u_A` first, commits it, and rejects `u_B`. It has the same two dispatches at `t_d` and the same commit and rejection statuses at `t_r`. The timestamp and status record cannot distinguish the two histories. The predecessor and receipt together resolve the attribution in the realized run. If collection omits either record, keep the affected conclusion unknown until its owner supplies evidence. Multiple incomparable failed prerequisites may each be first on their own path.

A proposed instrumentation test is to capture this interleaving once and give the reviewer each view of that execution. Assert that the record with matched identities supports request reconstruction for `c_A` when its manifest is available, binds the authoritative rejection to `p_A`, and identifies the failing required transition. Assert that the timestamp and status view leaves attribution unknown. Then remove one required link or receipt from the otherwise complete record and verify the corresponding conclusion becomes unknown.

## References

- Lamport defines a partial order using process order and matching send and receive events. The distinction between a timestamp projection and a recorded dependency is the application of that definition here. [Time, Clocks, and the Ordering of Events in a Distributed System, July 1978](https://lamport.azurewebsites.net/pubs/time-clocks.pdf)
- Yao et al. describe how actions and observations enter the next model decision. The boundary records above add runtime authorization, dispatch and effect evidence to that interaction pattern. [ReAct, arXiv v3, §2](https://arxiv.org/html/2210.03629v3#S2)
- The tracing specification defines parent relationships, event timestamps, recording, and links across traces. The application attaches meaning to its own required-input links. [OpenTelemetry Tracing API v1.49.0](https://raw.githubusercontent.com/open-telemetry/opentelemetry-specification/v1.49.0/specification/trace/api.md) · [Span links](https://opentelemetry.io/docs/specs/otel/trace/api/#specifying-links)
- Lee et al. show one implementation in which an RPC's completion record is durable and created atomically with its mutations. Its guarantees depend on the effect owner's storage and completion-record contract. [Implementing Linearizability at Large Scale and Low Latency, SOSP 2015 §3](https://www.sigops.org/s/conferences/sosp/2015/current/2015-Monterey/126-lee-online.pdf)
- Propagation, structured events, bounded metric labels, and signal export are implementation references. [OpenTelemetry context propagation](https://opentelemetry.io/docs/concepts/context-propagation/) · [OpenTelemetry logs and events](https://opentelemetry.io/docs/specs/otel/logs/data-model/) · [OpenTelemetry metric instruments](https://opentelemetry.io/docs/concepts/signals/metrics/) · [Prometheus metric labels](https://prometheus.io/docs/practices/naming/#labels) · [OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/) · [OpenTelemetry signals](https://opentelemetry.io/docs/concepts/signals/) · [OpenTelemetry Collector](https://opentelemetry.io/docs/collector/) · [LangSmith nested runs and trace granularity](https://docs.langchain.com/langsmith/observability-concepts)
- The FinRAG retrieval-only case T3-04 traces a required passage from dense rank 2 through graph scoring to outside the first ten results. The project records the fixed-input comparison controls and the local fixed-candidate cohort separately. [Graph expansion failure](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/walkthrough.md#a-temporal-graph-failure-t3-04) · [Comparison rules](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/experiments.md#fair-comparison-rules)
