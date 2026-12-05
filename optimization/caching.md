# Caching

[Back to the chapter](../README.md#optimization)

## Separate key matches from reusable work

Choose the exact artifact to reuse. A model-prefix cache may reuse intermediate prefill state while generation still runs. A result cache may skip a retrieval or computation when the stored result preserves the request's meaning. Keep operation identity and effect receipts for actions that change state.

| Check | What it establishes |
| --- | --- |
| Key equivalence | The request and artifact share the inputs, computation or schema version, and scope needed for this use. |
| Current eligibility | The artifact's dependency version and freshness meet the request, and policy allows reuse for this caller. |
| Verified outcome | The served artifact or its downstream result meets the same acceptance rule as the cold path. |

### Compare a warm hit with a cold miss

Take the same ordered workload and measure it with a cold and a warm cache. Hold dependency versions, authority, and the downstream acceptance check fixed. A cold miss computes and may store the artifact. An eligible warm hit omits that computation, while lookup, possible revalidation, and remaining processing still run. Track work in the relevant units, such as input tokens processed or calls to the source. Compare net work over the same offered requests and count validated outcomes. Account for cache setup and misses over the stated horizon and report elapsed time separately.

### Trace a change under an equal key

Let artifact `y` have been built from dependency revision `d0`. A request for the current result uses the same lookup text after the dependency becomes `d1`. A text-only lookup can match `y`. Require an authoritative version in the key, effective invalidation, or revalidation before serving. For a separate test, keep `d0` and the key fixed and revoke access. The serving boundary must withhold the artifact when the current policy denies use. A miss can trigger computation only if that request is still authorized. These are derived comparisons under a current-version and current-access contract.

### Measure eligible reuse and saved work

Join lookup identity to the candidate's version and authorization verdict, the actual served path, stage work, and the accepted result. Report verified reused results per offered request, and eligible served hits per eligible lookup when diagnosing cache coverage. Mark records with unresolved outcomes and report stale or ineligible service separately. Compare measured cold and warm work on the same offered requests. A counter that reports matches alone cannot establish either verified reuse or net savings.

Identify the artifact that is reused and the computation it saves. A model-prefix cache can avoid repeating eligible prefill work. Retrieval and tool caches reuse a result under a key that preserves scope, freshness, and semantics. Verify access on reuse, and keep effectful operations on their own idempotency and receipt contract. A warm cache entry can expire or become ineligible across model, source, authority, or request-version changes.

Measure hit rate among eligible lookups, reused tokens or work, miss and revalidation time, stale or improperly scoped reuse, and end-to-end latency and cost per verified result. Compare warm, cold, and mixed traffic under the same workload. [Safe retry contracts](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) · [Context freshness](../wrapping-layer/context.md#freshness-and-compression)

## References

- Cache keys, authenticated response rules, freshness, validation and invalidation in one protocol. [RFC 9111, §§2–4](https://www.rfc-editor.org/rfc/rfc9111.html).
- Prefix block reuse and optional cache-scope isolation in one implementation. [vLLM automatic prefix caching, v0.13.0](https://docs.vllm.ai/en/v0.13.0/design/prefix_caching/).
