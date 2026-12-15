# Context offloading and reload

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer) · [Context](../context.md)

[Offloading after a read](#offloading-after-a-read) · [What each technique leaves in context](#what-each-technique-leaves-in-context) · [Net token savings and reload cost](#net-token-savings-and-reload-cost) · [Measured token inventory](#measured-token-inventory) · [What to measure](#what-to-measure)

[Skill discovery](skill-context.md#how-agents-discover-skills)

Decide what the next model request needs from material the runtime already has. The runtime can keep a large artifact in a versioned store and send its entire contents, a reference, a selected range, or a derived result. The operator or model can request a read or offload. The harness decides what actually reaches the next request under the active state, policy, and budget.

## Offloading after a read

An artifact can already be in the history used for request `t`. Offloading takes effect when the runtime removes or replaces that block in the input assembled for `t + 1`. A file write by itself leaves the old message in place if the runtime still includes it in later requests. The prior request stays in the usage record. In a stateful API, identify whether the application or provider rewrites inherited history. An application dispatch snapshot and a provider's post-edit context can have different counts.

```mermaid
---
config:
  flowchart:
    htmlLabels: false
---
flowchart TD
    A["Request t carries raw block L"]
    B["Runtime resolves stored source and revision"]
    C["Request t + 1 carries replacement K"]
    D["Request t + 2 also carries slice R if needed"]
    A -->|Keep source addressable| B
    B -->|Replace block during assembly| C
    C -->|Authorized reload| D
```

`L` is the old block's token count, `K` is what remains after replacement, and `R` is the delivered range on a later request. The diagram shows one reload after the offloaded request. A runtime that anticipates the need can include the range in `t + 1`. A reload can also return a missing, stale, or denied result. Preserve the pending decision and recover or stop when a required input is unavailable.

## What each technique leaves in context

Let `B` be all other input on the deciding request. All lowercase sizes below are **tokens actually delivered**. Count tool framing, new instructions, and read records in the block where they appear.

| Technique | What the runtime keeps outside | What fills the deciding request | Work to count separately |
| --- | --- | --- | --- |
| Defer a load | Body, tool definition, or artifact stays in the registry or store. | `B + h` for a visible pointer or search entry. `B` if discovery happens outside the model request and no result is delivered yet. | Lookup, ranking, read rounds, and missed required candidates. |
| Omit or deduplicate | The source or duplicate stays in the application record. | `B` for an omitted block with no placeholder. Keep any surviving copy in `B`. | Check version, role, and dependencies before treating copies as interchangeable. |
| Mask with a reference | Raw observation or resource. | `B + h`, then `B + h + r` on requests that also carry a retrieved slice. `h` is the retained reference and `r` the delivered slice. | Storage writes if needed, reloads, lookup failures, and resulting wait. |
| Retain a recent window | Older observations, while current ones are sent verbatim. | `B + sum(recent block sizes) + h`; here `h` includes any index or placeholders for older blocks. | A window of `q` observations capped at `u` tokens each bounds recent observations by `q × u`. Older placeholders can still grow. |
| Project fields or extract spans | Full record and omitted fields. | `B + e + h` for the selected fields or passages `e` and optional reference `h`. | Extraction or query work. Check that prerequisites, exceptions, and conflicting evidence survived selection. |
| Compact older history | Original turns and their evidence, when retention permits. | `B + s + h` for summary `s` and references `h`. Put any verbatim recent turns and protected instructions in `B`. | Summarizer input and output, time, possible rework, and later loads. |
| Compute outside the main request | Intermediate tool outputs in a worker, tool process, or artifact store. | `B + a + h` for returned answer or result `a` and evidence handles `h`. Model-authored code and tool call inputs occupy context if retained. | Tool work, worker model tokens if any, verification, and retries. |
| Resume in a fresh context | Prior trajectory and retained artifacts. | Fresh base `B` plus a checkpoint of `c` tokens and references `h`. Re-add exact active instructions and evidence when needed. | Setup, records that need reloading, repeated exploration, and checkpoint verification. |

Keep stable requirements, unresolved actions, and needed evidence visible at their deciding turns. A summary can carry the status of a requirement and a source reference for an exact reread. A placeholder can contain an opaque ID, a concise description, or both. The runtime must be able to resolve it under the right authority, version, and scope. [Durable run state](../../production-and-ops/artifacts.md)

## Net token savings and reload cost

Compare retention and offloading over the same `n` later requests. Hold the rest of the input fixed. Retention repeats one `L`-token block on every request. Offloading keeps a replacement of `K_t` tokens, delivers `R_t` tokens from that source when reloaded or retained again, and adds `W_t` extra framing and call history. Let `A` be extra model input tokens used outside these matched requests to compact, search, or coordinate the change. Count reused raw content in `R_t` on every request that carries it, even when the runtime fetches it only once.

$$
\text{Net input tokens saved} = nL - \sum_{t=1}^{n}(K_t + R_t + W_t) - A
$$

- **Next request.** With a handle of `h` tokens and zero reload or framing changes, the release is `L - h` tokens. If the full original is also resent with the handle, the request grows by `h` tokens.
- **Repeated rehydration.** If a full `L`-token reload is visible on `m` of the `n` requests, a constant handle costs `h` each time, and other overhead is zero, net savings are `(n - m)L - nh`. Savings are positive when the fraction of requests carrying the full reload is below `1 - h / L` for `L > 0`.
- **Summary break-even.** If a summary plus reference costs `s + h` tokens per request and the extra summary request costs `A` input tokens, input savings become positive when `n(L - s - h) > A`, assuming zero reloads and other overhead. Track the summary's output tokens and elapsed time separately. If compaction changes the number of working requests, compare complete run totals and verified outcomes for each variant.

The token target for the next request is `I_next ≤ C - O`, where `C` is the applicable context budget and `O` is reserved output capacity when the runtime uses a joint budget. The minimum release under this convention is `max(0, I_next_before_edit - (C - O))`. Fit is a capacity condition. Compare correctness on the deciding turn, cost to an accepted outcome, and cache behavior separately. Removing early context may reduce reuse of a cached prefix. [Caching and reuse](../../optimization/caching.md)

## Measured token inventory

This inventory used a local research procedure and its supporting reference. The original files are private. The recorded counts below let readers check the differences between variants. The count covers only the skill material in a defined serialization, with `o200k_base` in `tiktoken` 0.12.0. Message framing, search and read tools, and other request content are outside this boundary.

| What the input carries | Total tokens | Change from retaining the full reference |
| --- | ---: | ---: |
| Catalog entry only | 66 | −773 |
| Catalog and body | 548 | −291 |
| Catalog, body, and full reference | 839 | 0 |
| Catalog and body, with a versioned handle replacing the reference | 598 | −241 |
| Catalog, body, versioned handle, and the selected range from the reference | 617 | −222 |

The body is **482 tokens**, the reference **291**, the handle **50**, and the selected range **19** when tokenized individually. To repeat this comparison on another procedure, serialize the catalog as compact JSON with `name`, `description`, and the repository-relative `location`. Strip leading and trailing whitespace from the body and reference. Serialize the handle as compact JSON with `path` relative to the skill's directory and the SHA-256 digest under `sha256`. The selected range is the reference's heading and opening paragraph. Join delivered blocks with two newlines and tokenize the joined string. The measured revisions have SHA-256 prefixes `0e006b5bf7a7` for the skill and `6b1a36f3214d` for the reference. Use the actual assembled request and provider telemetry to measure a live run.

## What to measure

Capture the request before and after assembly changes or use the provider's reported pre-edit and post-edit counts when editing happens there. Keep the source revision, original range, delivered form, replacement reason, reload result, and tokenizer or usage counter. Compare peak and total input tokens, maintenance input and output tokens, reload rounds, elapsed time, and accepted tasks over all assigned tasks. Include a required detail that is referenced again, a detail that is never needed again, and a failed reload in the proposed evaluation.

Published evidence gives a reason to measure totals as well as request size. In one comparison, observation masking cost **52.7% less per benchmark instance** than retaining raw history. Summarization cost **50.4% less** under that configuration. The comparison uses a specific model and workload, and the study also reports conditions where cost and solve rate move differently.

---

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer) · [Context](../context.md)

## References

- [Just-in-time context and external notes](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) explains when external notes can replace retained history.
- [Server-side context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing#context-editing-occurs-server-side) describes which context edits can occur after dispatch.
- [Context editing and placeholders](https://platform.claude.com/docs/en/build-with-claude/context-editing#tool-result-clearing) shows how an earlier result can be replaced by a placeholder.
- [Compaction variants](https://platform.claude.com/docs/en/build-with-claude/compaction) documents the scope of compaction.
- [Programmatic tool calling](https://www.anthropic.com/research/advanced-tool-use#programmatic-tool-calling) describes which intermediate results can stay outside the model request.
- [Context editing telemetry](https://platform.claude.com/docs/en/build-with-claude/context-editing#context-editing-response) identifies the measurements available after an edit.
- [Primary study, revision 2, Table 1](https://arxiv.org/html/2508.21433v2#S4.T1) reports the two cost reductions in *The Complexity Trap* for Qwen3-Coder 480B with SWE-agent on SWE-bench Verified.
