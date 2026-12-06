# Multiple models

[Back to the chapter](../README.md#production-and-ops)

## Decision map

When can a different model take over a stage? The new model must see the permitted evidence and emit a result the stage can consume. The harness carries the stage contract, authority, accepted evidence revisions, and pending operations across the handoff.

**Capability match.** Compare **Equivalent response mode** with **Compatible adapter**. An adapter must preserve every distinction that affects routing or acceptance. If it cannot, choose a different destination or pause.

**Request reconstruction.** Compare **Continuation reference** with **Explicit state projection**. Check what the continuation interface preserves. Rebuild the instructions, evidence, and allowed tools from the canonical stage record when needed.

**Pending effect.** Compare **Reconcile original operation** with **Retry with original identity**. Use definitive evidence or an operation contract that permits safe retry. A pending effect stays unresolved until its owning contract can settle it.

If the first model disconnects while dispatch evidence lags, the replacement may have enough context to propose the same intent. The runtime still needs a receipt, proof of non-dispatch, or an eligible retry with the original operation identity before acting.

![Decision map for multiple models, showing the immediate choices and their options.](../assets/decision-maps/multiple-models.png)

## Preserve the transition across a model handoff

Change the model assignment when the harness can build a compatible request from the accepted run state and enforce the same stage rules on the result. The model sees the permitted request and proposes a result. The harness decides whether the proposal can advance the stage, and the runtime authorizes any effect against current state.

Let `s` be the stage, `C` its versioned acceptance contract, and `e@v` the accepted evidence at revision `v`. The durable run record contains those bindings, the authority scope, and any pending operation `o`, including its exact intent and known outcome. A successful handoff preserves those bindings. A new invocation can produce a proposal under `C`, while the status of `o` can change only through the operation's own reconciliation or execution transitions. Request compatibility means the destination can receive the required permitted evidence and return all distinctions that `C` needs to route its response.

| Transition | Owner and preservation check |
| --- | --- |
| Record the effect attempt | The runtime binds `o` to its intent before any dispatch, including the principal, target, and effect-relevant arguments. A lost result leaves `o` unresolved in the durable record. |
| Assign the next model | The harness reads that record, checks the destination's capability and disclosure scope, and rebuilds the request for `s` from `C` and `e@v`. It records the new invocation ID, resolved model, effective request and tool definitions, and adapter version. The assignment itself leaves the operation record intact. |
| Accept a proposal | The harness decodes the response under the destination's adapter, checks the canonical result against `C` and the bound evidence, and records the validation result. If the run record changed while the request was in flight, it revalidates before using the proposal. |
| Resolve or retry `o` | The runtime checks authoritative outcome evidence or the original operation's retry contract. Any new dispatch passes the current authority and dispatch checks. The runtime records the evidence that establishes the observed effect. |

The initial record establishes the bindings before a write can leave the runtime. The assignment transition can change the model invocation and request representation. Only a validated proposal can advance a proposal-gated transition in `s`, and only evidence about `o` can establish its outcome. Before dispatch, the runtime must atomically check the retryable state and claim the attempt, or enforce an equivalent condition at the effect boundary. Otherwise two workers can both observe a retryable record and dispatch.

### Admit a compatible fallback

Suppose `M₁` becomes unavailable and the fallback must propose a result whose evidence reference identifies `e@v`. Keep `s`, `C`, evidence, authority, pending `o`, and the adapter fixed. Change only whether `M₂` supports the response mode used by that adapter.

| Observation at fallback admission | Next transition |
| --- | --- |
| `M₂` supports the required response mode. The configured adapter can recover the evidence reference and preserve distinct proposal, refusal, incomplete, and invalid outcomes. | The harness may issue the request. A proposal that binds to `e@v` and satisfies `C` can proceed to the effect gate. |
| `M₂` lacks that mode. The configured adapter has no supported path to recover the evidence binding. | The harness rejects this assignment at the capability check. It can select another eligible model or pause the proposal path. The runtime can still query the status of `o` within its scope. |

An alternate representation is viable when the stage permits it and an eligible adapter preserves the required fields and outcome distinctions. Check evidence provenance independently of response shape. A structured tool result comes from the tool server, while a structured model response comes from generation. Provider continuation fields also have their own carryover rules. Assemble the current instructions and evidence explicitly under the destination's request contract.

### Resolve effect uncertainty before redispatch

Suppose `o` reached the dispatch boundary and its receipt was lost. A timeout alone leaves the effect unresolved. The harness can run the compatible fallback to prepare a proposal while the runtime holds writes that could repeat the effect. The runtime queries authoritative status using `o`, even if the fallback has a different invocation ID.

| Evidence about `o` | Runtime decision |
| --- | --- |
| A verified receipt binds the committed effect to `o` and its intent. | Record completion of `o` and check which stage transition the receipt permits. No repeat is needed. |
| The effect owner gives a terminal no-effect result for `o`, or the operation's retry contract can handle the same intent under `o` even if the first attempt committed or is still in flight. | Recheck proposal validity and live authority, then use the original operation's retry path. A guarantee must cover the actual target, arguments, and retry window. |
| Status is unknown and the operation has no applicable retry guarantee. | Keep `o` unresolved and hold redispatch. Missing telemetry or a status lookup with incomplete coverage only establishes that the outcome is still unknown. |

### Compare assignments under the same workload

Use a pinned single model as the baseline. Change one assignment policy at a time, such as enabling an eligible fallback at a specified failure boundary. Keep the offered cases and fault schedule, stage graph, evidence eligibility, effect scope, acceptance checks, and per-run budget fixed over the same observation window. Additional model calls within this harness still use its stage and effect ownership. A separate loop adds its own decisions about actions and stopping.

In a proposed comparison, count verified completions per offered run, recovered cases per injected failure, and compatibility failures per attempted assignment. Record wrong routes, executions that repeat an effect, verification work, elapsed time in seconds per run, and total cost per verified completion. Include a fault immediately after dispatch in both policies. The operation record and effect receipt should agree even when the policies generate different model invocation records. [Model routing](../optimization/model-routing.md)

## References

- The initial assertion and transition-preservation method used to structure the handoff invariant. [Lamport, Proving the Correctness of Multiprocess Programs, 1977, §II](https://lamport.azurewebsites.net/pubs/proving.pdf)
- Request instructions and continuation fields have distinct carryover behavior in this interface. [Responses create parameters, client v2.0.0](https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_create_params.py)
- Structured tool results and model-generated structured output have different producers. The tool server's output schema governs its structured result. [Model Context Protocol, Tools, revision 2025-11-25, Structured Content and Output Schema](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- HTTP distinguishes retry with idempotent semantics from retry with evidence that the original request was never applied. The operation contract above must establish the analogous condition for its own effect. [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)
