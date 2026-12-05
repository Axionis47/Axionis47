# Caching

[Back to the chapter](README.md)

Identify the artifact that is reused and the computation it saves. A model-prefix cache can avoid repeating eligible prefill work. Retrieval and tool caches reuse a result under a key that preserves scope, freshness, and semantics. Verify access on reuse, and keep effectful operations on their own idempotency and receipt contract. A warm cache entry can expire or become ineligible across model, source, authority, or request-version changes.

Measure hit rate among eligible lookups, reused tokens or work, miss and revalidation time, stale or improperly scoped reuse, and end-to-end latency and cost per verified result. Compare warm, cold, and mixed traffic under the same workload. [Safe retry contracts](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) · [Context freshness](../02-wrapping-layer/knowledge/context-management.md#freshness-and-compression)
