# Caching

[Back to the chapter](../README.md#optimization)

## Decision map

Which work can be skipped while preserving the accepted result? A candidate hit is usable only under the active computation identity, dependency versions, freshness rule, and access scope.

- **Unit of reuse.** Reuse a complete result or Reuse intermediate work. Identify which computation is skipped and which checks or computation still run for the current request.
- **Eligibility.** Match a versioned key or Revalidate current dependencies and access. The key identifies a candidate. Verify any requirement that may change before use.
- **Invalidation.** Keep an eligible entry or Invalidate and recompute. Compare warm and cold paths over the same workload and charge validation when counting saved work.

If access changes while the lookup text stays equal, apply the current access policy before reuse. The hit counter alone cannot establish that the cached result was eligible.

![Decision map for caching, showing the immediate choices and their options.](../assets/decision-maps/caching.png)

## Separate key matches from reusable work

Reuse a stored read result when it gives the next decision the same observation as an authorized recomputation at the point of use. The decision contract defines a projection `π_q(y,p)` of result `y` and provenance `p`. It includes the outcome and each payload or provenance field the next step consumes, such as a source revision or acquisition timestamp. Cache lookup finds a candidate. The serving runtime decides whether it can release that candidate to the caller or attach it to a downstream request.

For a read-only computation `F`, the request `q` supplies normalized inputs `x`, the caller, the destination, and its freshness requirements. The runtime selects computation and schema revision `c`. The source supplies the dependency revisions `D(t)` the request requires at use time `t`. The authority supplies the current sharing scope `S(t)`, authorized data view `V(t)`, and access decision for this use. A fill stores the payload and its provenance as one entry version, including the inputs, revisions, source observation time, scope, and data view. Include each dependency that can change the observation, including an index or candidate set when absence or ordering affects the result.

The runtime can release the resolved entry version only when all of these checks pass for that version.

| Check | Requirement at use time `t` |
| --- | --- |
| Entry version | The payload and provenance handed off belong to the exact entry version checked for release. |
| Inputs and computation | Stored inputs equal `x`, and the stored computation and schema revision equals `c`. |
| Dependency revisions | Stored dependency revisions equal `D(t)`. For a pinned request, `D(t)` resolves to the requested revisions. |
| Consumed provenance | The projected provenance fields equal the values required by the authorized cold path. The runtime needs evidence of each required value, such as the identity and timestamp of the observation event the request pins. |
| Freshness | If the request bounds data age by `Δ`, then `t − τ ≤ Δ` for the source observation time `τ`. This bound tests age. Time and age use the same units and clock basis. |
| Scope and view | The entry permits reuse in `S(t)`, and its recorded data view equals `V(t)`, including any filters that affect the observation. |
| Access | The current authority allows this caller to use the data at this destination, and `t < a` if the applicable grant expires at time `a`. |

For deterministic `F` with complete dependencies, matching inputs, revisions, and data view yields the same result fields. Separately verify any consumed provenance that can vary between observations of the same revision. If a projected value differs or the runtime cannot establish the match, obtain a new observation or take the cold path. The freshness and access checks establish that the equivalent observation is permitted at use. A design that accepts different revisions needs evidence that the entire projection remains equal. If timing is observable across a trust boundary, the sharing design must cover that observation too.

Start with an empty cache. A fill binds the payload and provenance to the same source snapshot. Lookup selects a candidate for validation. The runtime binds the release check and handoff to the exact payload and provenance version the consumer receives. It can pin one immutable entry version through release and hand off its bytes or a reference to that version. A runtime that resolves the entry again must compare versions atomically with release. On a mismatch, it withholds the payload and repeats the checks on the newly resolved entry. In either case, the source and authority checks must use state at release or a guarantee that remains valid through release. Updates, revocation, and expiry can invalidate an earlier verdict.

### Compare a warm hit with a cold miss

For a result cache, an authorized cold miss retrieves or computes the required result and may store it. An eligible warm hit skips that retrieval or computation. Lookup, any revalidation, and downstream processing still run. Revalidation can save result transfer or computation while still making a source call. Acceptance evidence is the downstream result under the same rule on both paths.

A model-prefix cache reuses intermediate attention state for a compatible prefix. The cold path computes prefill for the full prompt. The warm path reuses prefix state, processes the remaining prompt, and still generates a response. Count the prompt positions whose prefill was reused and measure elapsed time separately. The context assembler still has to select fresh, permitted inputs. An effectful operation uses its own operation identity and effect receipt to handle retries. [Safe retry contracts](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) · [Context freshness](../wrapping-layer/context.md#freshness-and-compression)

### Trace a change under an equal key

Let lookup key `k` locate an entry `e` for read result `y₀` computed at revision `d₀`. Hold the input, computation revision, sharing scope, data view, and candidate fixed. The access decision in this trace concerns release to the destination. Each variation changes one condition relative to the first row. The request requires the current revision, the stated age bound, and current access. Here the observation time supplies the age check and sits outside the decision projection.

| State at release | First check that fails | Serving decision |
| --- | --- | --- |
| Current revision is `d₀`, age is within bounds, and access allows use. | All pass. | Release `y₀`. |
| The source advances to `d₁` after lookup. | Revision equality fails because `d₀ ≠ d₁`. | Withhold `y₀` and compute from `d₁` if the request is authorized. |
| Authority revokes permission after lookup. | The live access decision is deny. | Withhold `y₀` and deny the same protected use on the cold path. |
| The grant reaches its expiry while revision and data age remain eligible. | `t < a` fails. | Withhold until current authority permits use under a valid grant. |
| The source observation ages past `Δ` while access remains valid. | `t − τ ≤ Δ` fails. | Withhold and obtain evidence that satisfies the freshness contract. |

Hold `k`, revision `d₀`, payload `y₀`, access, and release time `t` fixed. The cached result records source observation time `τ₀`. A fresh observation of the same revision on the authorized cold path records `τ₁`, with `τ₀ < τ₁ ≤ t`. Both meet `t − τ ≤ Δ`. If the next step consumes the exact observation time, `π_q(y₀,p₀) ≠ π_q(y₀,p₁)` because that field differs. The runtime must obtain the required observation even though revision equality and freshness both pass. Record the time of the actual observation event. If the contract accepts authoritative revalidation as a new observation, record that event with its own provenance.

A concurrent fill can change the entry behind the same key. Initially `k → e₀`. The runtime resolves `e₀` and its checks pass for authorized view `V₀`. Before release, another fill changes the mapping to `k → e₁`, where `e₁` holds payload `y₁` for view `V₁ ≠ V₀`. The source revision, the caller’s authority, and `k` stay fixed. If release reads `k` again and sends `y₁` under the verdict for `e₀`, the consumer receives an unchecked payload. The required binding fails because the delivered entry version differs from the checked version. Release can use pinned `e₀` if its checks still pass at that boundary. If it selects `e₁`, the data view check rejects it.

Resolve authoritative revisions into the key, invalidate before affected requests can release, or check revisions at release. Each approach needs an ordering guarantee that covers updates between lookup and release. A fresh entry can fail access, and an authorized entry can fail freshness.

### Measure eligible reuse and saved work

Compare identical ordered requests over the same time window, including intervals without requests. Replay the same source revisions, permission changes, and acceptance checks with caching disabled, starting empty, and starting seeded. Choose a work unit such as source calls or compute-seconds. Let `Cᵢ` be baseline work on the reusable stage for offered request `i`, `C′ᵢ` the work that stage still does with caching, and `Eᵢ` extra work on its request path for lookup, validation, and fill. Let `B` be extra work outside request paths during the window, including invalidation, background refresh, eviction, and cache metadata maintenance even between requests. Count each operation once in the selected unit.

With other work fixed, the derived net saving is `Σ(Cᵢ − C′ᵢ − Eᵢ) − B − W₀`, where `W₀` is setup and pre-window seeding work in the same unit. Charge seeding once to the seeded run. The stage runs on authorized misses. A hit can still incur validation calls. Report request-path and background work separately from critical-path and elapsed time.

For the proposed test, join each lookup to the checked entry version and provenance, its release-time dependency and authority checks, the version the consumer received, served path, stage work, and downstream acceptance. Report verified reused results per offered request. For coverage, pin a shared reference history before running the variants. It contains the same seed artifacts and the payload, provenance, and acquisition event from each authorized cold computation for an offered request, along with when that result became available. Fix each offered request's release check time in the reference replay. An opportunity is an offered request for which a seed or an earlier offered request’s result was available by that check time and satisfies the release predicate. Divide eligible hits on those requests by the fixed opportunity count. When there are no opportunities, report the count and leave coverage undefined.

Only offered requests enter the coverage count. Seed artifacts can make the same request an opportunity for every variant even when only the seeded variant loads them. Background computations in a tested variant can deliver eligible hits but cannot add events to the reference history. Charge pre-window seed work to `W₀` and in-window background work to `B`. Include verified hits outside the fixed opportunity set in the per-offered-request result. Count stale or unauthorized releases and unresolved outcomes separately. Prefer reuse when it saves material work under this workload while preserving accepted outcomes and release eligibility.

## References

- Sections 2, 3.5, and 4 specify one protocol’s rules for matching, reusing authenticated responses, freshness, validation, and invalidation. [RFC 9111, HTTP Caching (2022)](https://www.rfc-editor.org/rfc/rfc9111.html).
- The design and block allocation sections specify prefix matching over full blocks and optional isolation through cache salts. [vLLM automatic prefix caching, v0.13.0](https://docs.vllm.ai/en/v0.13.0/design/prefix_caching/).
- The sections on caller-provided identifiers and late requests explain why effectful retry depends on operation identity, intent, and retention. [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/).
