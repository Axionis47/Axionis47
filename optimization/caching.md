# Caching

[Back to Optimization](../README.md#optimization)

Reuse a computation at the next call only when its output still satisfies the same contract. Choose the work to cache before choosing the key or measuring hits.

## From key match to eligible reuse

- **Work unit.** A named computation with an output, scope, and measurable cold cost.
- **Cache key.** The identity used to find a representation or intermediate for a compatible request.
- **Entry.** A stored value with dependency versions, scope, and validity metadata.
- **Reuse decision.** The check that controls whether a candidate entry can supply the requested work.
- **Authoritative version.** The current dependency identifier used to validate the stored value.

A request specifies a computation and its required inputs, version, and use scope. Lookup returns a matching entry or a miss. A prompt-prefix cache can reuse an inference intermediate for a compatible prefix. A result cache can supply an earlier output if the whole computation and reuse contract agree.

The consumer checks dependency versions, freshness, and scope at use. An invalidation signal can make the entry unmatchable or mark it ineligible. An asynchronous signal needs a known observation boundary for changes that must take effect before reuse. If the authority has advanced to revision r₂ while the key still returns an entry at r₁, the consumer withholds that entry. A missing current revision leaves a required comparison unresolved.

![Reuse requires a current authorized entry even when lookup returns the same key and matching versioned candidate.](../assets/entry-replays/caching/01.gif)

<details>
<summary>Still frame</summary>

![Reuse requires a current authorized entry even when lookup returns the same key and matching versioned candidate.](../assets/entry-replays/caching/01-still.png)

</details>

## Compare warm, cold, and changed requests

A cold lookup runs the required computation and can store its result with the dependency versions it used. A warm eligible lookup returns the value after validating it. A warm ineligible lookup uses the cold path or reports unavailable evidence. Record a separate lookup outcome and reuse outcome so a match with a withdrawn entry counts only as a candidate.

Hold task, access scope, data revisions, and acceptance rule fixed across warm and cold runs. Compare work units such as tokens recomputed or seconds of service, using an explicit population of offered tasks. Charge validation, fill and eviction work to the same run window. Record verified reuse only after the downstream result meets the same acceptance rule. Count issued effects by operation identity and authoritative receipt when reconciling retries. A prior computed answer cannot prove a new operation took effect.

**Next question.** When can an invalidation stream replace a current-version lookup without releasing stale results?

![Under a matched workload an eligible warm hit skips the named computation but still pays validation.](../assets/entry-replays/caching/02.gif)

<details>
<summary>Still frame</summary>

![Under a matched workload an eligible warm hit skips the named computation but still pays validation.](../assets/entry-replays/caching/02-still.png)

</details>

## References

- HTTP cache matching, authenticated responses, reuse and invalidation. Each rule has an HTTP scope. [RFC 9111, §§3.5 and 4](https://www.rfc-editor.org/rfc/rfc9111.html)
- Full prefix block identity and optional cache isolation illustrate reusable inference intermediates. [vLLM v0.13.0, Automatic Prefix Caching](https://docs.vllm.ai/en/v0.13.0/design/prefix_caching/)
