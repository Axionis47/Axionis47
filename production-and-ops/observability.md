# Observability

## Reconstruct the deciding boundary

Use observations to answer three distinct questions. What application request reached the dispatch boundary? Which dependency and runtime decision governed the next step? What effect did the responsible resource record?

| Observation | What it can establish |
| --- | --- |
| Counter or histogram | A rate or distribution over its measured population and window. |
| Trace span and typed links | Which attempts can be correlated and which recorded inputs a successor required. |
| Boundary event and artifact | What a component observed, decided, or changed at that step. |

### Rebuild the request for a specific call

For run `r` and call attempt `c`, record the actual ordered roles and input parts, content or recoverable revision references, transforms and truncation, model configuration and tool declarations, and application dispatch identity. Record a payload digest when exact reconstruction is required. Verify reconstructed bytes or compare the captured representation at this same boundary. A digest can test recovered data. It cannot reconstruct an unavailable item.

Link the response and proposal for `c` to the runtime's enforcement decision, dispatched operation, and next run transition. A complete record can reconstruct what the application sent and which decision followed. Provider-side processing remains a separate question when it is undisclosed. Keep protected evidence under its access and retention rules. Record which parts authorized review cannot recover.

### Follow required input edges

Hold the event history fixed. Parallel attempt `B` reports an earlier error. Attempt `A` fails the only prerequisite the terminal check needs. Timestamp sorting surfaces `B` first. With explicit producer-attempt and operation IDs, the reviewer follows the terminal check's required evidence to `A` and identifies its first observed unmet boundary. Two incomparable required failures may both be earliest on their own paths. A trace link needs a recorded application meaning to establish which case applies.

### Keep attempted dispatch and effect apart

Suppose the trace records local handoff of operation `u` and no target receipt arrived. A lost request and a committed operation with a lost response can leave that same evidence. If the span began before handoff, it can establish even less. Match the original identity when asking the effect owner for a decisive record. Accept the effect only when that record, or equivalent authoritative evidence, satisfies the outcome check. Report unresolved where collection, retention or authorization prevents that conclusion.

Trace a run to locate the boundary that failed and find the evidence behind each attempt.

## What a span records

A **unit** is a named step with an outcome that can be checked or retried. A **span** records the timing and outcome of one attempt. A request can contain many units, and a unit can have multiple attempts. For example, if a reranker times out and the worker tries it again, the two attempts share a unit ID and get different span IDs.

Start a request span when the service receives work. At dispatch, carry the request context, unit ID, and enqueue time into the job. When the worker takes it, start the attempt span. End it on success, failure, timeout, or cancellation. Use the parent for nesting and record links to the required input spans where a step consumes several branches. Write a structured result with the same identifiers and versioned artifact references. [OpenTelemetry spans and links](https://opentelemetry.io/docs/specs/otel/trace/api/#specifying-links)

Illustrative rerank record. One model retry would get a new span ID and attempt number.

```json
{
  "request_id": "r17",
  "trace_id": "ea7d4ba97ae4704f0ef9ff778a967ad9",
  "unit_id": "r17/rerank",
  "span_id": "4a0522fad1add42f",
  "attempt": 1,
  "input_span_ids": ["3ad9103e2fe6a132"],
  "enqueued_at": "2026-11-23T17:00:00.120Z",
  "started_at": "2026-11-23T17:00:00.140Z",
  "ended_at": "2026-11-23T17:00:00.275Z",
  "outcome": "completed",
  "input_ref": "r17/retrieved-candidates-v1",
  "output_ref": "r17/ranked-candidates-v1",
  "reranker_version": "mini-v1",
  "cutoff": 5
}
```

This example records 20 ms of queue wait and 135 ms of execution. A completed operation can still fail the task's evidence check. Save that check result separately. For a model call, record the resolved model, input and output tokens, and time to first token if streamed. For tools, record the permission decision and any effect receipt. Keep large candidate lists or rendered-context manifests in scoped artifacts with stable versions, then record their IDs on the span.

## Instrumenting the harness

[Back to production and ops](../README.md#production-and-ops)

Start at the run entry point. Instrument each model request, delegated tool attempt, and final outcome. Add spans for context assembly, retrieval, and verification where their outputs can explain a failure. A first check is to run a task with a tool timeout and one retry, then see both attempts, the final outcome, and their order in the trace.

### Correlation across processes

Assign a `run_id` when work starts and keep it when a request hands work to a queue or a paused run resumes. Give each logical step a stable `step_id` and each attempt a distinct span ID. Propagate trace context in HTTP headers or queue metadata so worker spans connect to the dispatch that caused them. If a resumed run starts a new trace, keep the same `run_id` and link the new trace to the earlier work where available. Record provider request IDs when returned so a model span can be matched to provider records. [OpenTelemetry context propagation](https://opentelemetry.io/docs/concepts/context-propagation/)

### Structured events

Emit an event when code makes a decision or changes state. Useful events include `tool_call_denied`, `approval_required`, `retry_scheduled`, and `run_completed`. Include the timestamp, run and step IDs, the related span ID if available, the outcome, and a reason code. A model request can finish successfully while the run outcome is `verification_failed`. Record both so transport success and task success can be counted separately. [OpenTelemetry logs and events](https://opentelemetry.io/docs/specs/otel/logs/data-model/)

### Evidence references

Put the record needed for diagnosis where it can be inspected and store its reference on the relevant span. A context assembly span can point to a manifest of the ordered source versions, messages, and tool schema versions actually sent. A tool span can point to its arguments, result artifact, or effect receipt. A verification span can link the observed output to the check and its result. Keep the content and access controls with the original records, and resolve references when someone investigates a run.

### Metrics and alerts

Use counters for run outcomes, retries, and input and output tokens. Use histograms for run duration, queue wait, and model or tool latency. Track queue depth and oldest waiting job age to see whether demand is building up. Group by bounded values such as workflow, model, or outcome. Use run IDs in traces and logs to inspect individual examples. Set alerts on service targets such as p95 run latency or queue age, then open representative traces to see which step accounts for the change. [OpenTelemetry metric instruments](https://opentelemetry.io/docs/concepts/signals/metrics/) · [Prometheus metric labels](https://prometheus.io/docs/practices/naming/#labels)

### Telemetry pipeline

Use framework instrumentation for HTTP and other supported dependencies. Add application spans and events around agent-specific work, such as choosing which evidence to include, dispatching a tool, and enforcing policy. Export from the API process and workers into the same observability backend. An OpenTelemetry Collector can receive, batch, and route the signals. In the backend, look up a run by ID, open its trace, and follow evidence references from the step that needs inspection. [OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/) · [OpenTelemetry Collector](https://opentelemetry.io/docs/collector/)

## Locating a retrieval failure

For a scored case, keep the expected source or section identity in the evaluator. Give candidates stable chunk IDs tied to the source, version, and passage so each stage can be checked.

| Step | Record | Question it answers |
| --- | --- | --- |
| Index | Source/version, chunk ID and offset, metadata and indexing outcome | Did the passage exist and remain eligible under the request's filters and access rules? |
| Retrieve and expand | Query or rewrite, retriever and index versions, candidate IDs and ranks. For graph expansion, retain seeds, edge types, and score contributions. | Did the right chunk enter the candidate set? Did a filter or expansion drop it? |
| Rerank | Frozen input candidate list, reranker version, before-and-after ranks, cutoff, duration | Did the relevant chunk rank above the cutoff? On the same candidates, did the reorder improve completeness and latency enough for the task? |
| Assemble context | Actual ordered chunk IDs supplied, context size, and any dropped or truncated items | Did the model receive the necessary evidence? |
| Answer and verify | Claim-to-source references, missing required facts, and evidence acceptance result | Did the answer use the evidence correctly? |

In the FinRAG Q3 example, the target was already present at dense rank 2. The temporal graph's score contributions moved it outside the top 10 in a retrieval-only comparison. Run a reranking comparison on the same input candidates to test the effect of ordering. [Graph expansion failure](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/walkthrough.md#a-temporal-graph-failure-t3-04) · [Comparison rules](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/experiments.md#fair-comparison-rules)

### Local fixed-candidate run

Recorded in the FinRAG working tree as cohort `reranking-local-3072d602` on Oct 14, 2026. The identity baseline and MiniLM reranker received the same saved BM25 candidates. Quality uses 40 normal queries. Timing uses 100 warm samples per setting on CPU and covers the ordering step.

| Ordering | MRR@5 | Complete evidence in first five | Warm p95 |
| --- | --- | --- | --- |
| Original BM25 order | 0.633 | 57.5% | 0.009 ms |
| MiniLM cross-encoder | 0.648 | 57.5% | 183.416 ms |

Mean reciprocal rank rose, and the share of queries with all required evidence in the first five stayed the same. For the four conflict questions, both-source coverage in the first ten fell from 3/4 to 2/4. These quality figures use the real BM25 candidates. The separate synthetic-embedding workloads were used for timing and contract checks.

## Tracing and causality

```text
LangGraph node N1: 0 to 6 seconds (inclusive)
Child tools: retrieve 0 to 2; validate 4 to 6
```

Adding child-span durations to N1's inclusive duration double-counts time. Instrumenting those spans is useful for locating work inside the node. Boundary records answer a different question:

| Stage | Observable evidence |
| --- | --- |
| Retrieve | Q3 requested; Q2-only source selected |
| Assemble | Q2 metadata retained |
| Answer | Plausible Q3 claim cites that source |
| Validate | Shape passes; period check absent |

Outcome-only review finds the wrong answer; boundary evidence localizes retrieval eligibility. [LangSmith explains nested runs and trace granularity](https://docs.langchain.com/langsmith/observability-concepts); [OpenTelemetry distinguishes traces, metrics, and logs](https://opentelemetry.io/docs/concepts/signals/). Temporal order does not prove retrieval caused every later error. Controlled source replacement could test that explanation; missing spans would weaken it. The aim is observable rationale, not hidden chain-of-thought.

## References

- Partial event ordering from process order and messages. [Time, Clocks, and the Ordering of Events in a Distributed System, July 1978](https://lamport.azurewebsites.net/pubs/time-clocks.pdf).
- Span links, recording and event timestamps. [OpenTelemetry Tracing API v1.49.0](https://raw.githubusercontent.com/open-telemetry/opentelemetry-specification/v1.49.0/specification/trace/api.md).
- An example of durable completion evidence coupled to a mutation. [Implementing Linearizability at Large Scale and Low Latency, SOSP 2015 §3](https://www.sigops.org/s/conferences/sosp/2015/current/2015-Monterey/126-lee-online.pdf).
