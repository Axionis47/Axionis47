# Skill triggers, reads, and context cost

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer) · [Context](../context.md)

<details>
<summary>On this page</summary>

- [What fills the context](#what-fills-the-context)
- [How agents discover skills](#how-agents-discover-skills)
- [Who triggers the read](#who-triggers-the-read)
- [Counting reads and model requests](#counting-reads-and-model-requests)
- [Calculating context occupancy](#calculating-context-occupancy)
- [Measuring the operator and the model](#measuring-the-operator-and-the-model)
- [Reconstructing the deciding request](#reconstructing-the-deciding-request)
- [Testing the procedure](#testing-the-procedure)

</details>

Choose who selects the procedure, what information that actor can see, and when the runtime delivers each part of the skill. A skill is a versioned package with a catalog entry, a body in `SKILL.md`, and optional resources. The runtime resolves the package and assembles the request. The operator or model can select the skill. The runtime checks access before delivering content and checks authority again at any subsequent action boundary. [Execution boundaries](../agency-tools.md#execution-boundaries)

## What fills the context

| Building block | When it enters a request | What to count |
| --- | --- | --- |
| Base input | The runtime assembles instructions, the task, retained history, exposed tool schemas, and other evidence. | Tokens from those blocks, excluding material attributed to the skill. |
| Skill catalog | The runtime selects which entries to disclose for this request. An entry supplies a name, an applicability description, and any model-visible resolver information. | Tokens for the delivered catalog and its wrapper. If it sits inside a tool description, attribute it here once. |
| Skill body | The runtime loads it before dispatch or returns it after an activation call. The delivered representation may include the full file, just its body, or an additional wrapper. | Tokens for the version and representation actually delivered, including later copies or retained messages. |
| Supporting resources | The selected branch needs material the body points to. The runtime resolves it and may select, redact, or truncate what it returns. | Delivered resource tokens. Include a path or listing where it appears. Count script output when returned and script source when read. |
| Load overhead | The runtime includes separate activation or read instructions, tool-call records, errors, or protocol framing. | Tokens for those blocks wherever they appear. Assign each block once. |

## How agents discover skills

The runtime first builds or queries a registry. It scans configured project and operator scopes, reads a provisioned registry, or enumerates built-in packages. It extracts the skill name, applicability description, and resolver, then applies scope, trust, eligibility, and name precedence. Registry reads are storage operations. A discovered skill can remain entirely outside the model request until a route discloses or activates it. Record the installed set, the eligible set, the disclosed set, and the resolved revision separately.

Let `N` be the number of registered skills, `E` the number eligible for a request, `k` the number of returned candidates, and `e_i` the token count of delivered entry `i`. For a catalog over a set `D`, its contribution is `C(D) = wrapper + sum(e_i for i in D)`, where `k ≤ E ≤ N`. The implementation guide estimates **50–100 tokens per entry** for its suggested representation, so `k` exposed entries contribute approximately `50 × k` to `100 × k` tokens before shared wrapper text. Count the actual request to replace the estimate.

| Discovery route | What fills the selection request | What happens next |
| --- | --- | --- |
| Full eligible catalog | Metadata for all `E` eligible skills. | The model can choose immediately. Repeat the catalog cost on every request that carries it. |
| Stage, path, or policy filter | Metadata for `k ≤ E` skills selected by application state or rules. | Filtering before dispatch takes zero additional model requests when the required state already exists. A filtered-out skill needs another discovery route. |
| Runtime search before dispatch | Metadata for up to `k` results of a lexical, semantic, or hybrid lookup. | The runtime builds the query from available task state. The search adds retrieval work and can keep the same model request count. |
| Model-initiated search | The search tool schema and routing instruction. The catalog matches enter a later request. | One separate search-result round adds one request to the fresh model-selection path when the model must choose from results and then activate. A resolver that returns the selected body in the same round avoids that separate round. |
| Explicit identifier or an instruction pointer | An operator choice can be resolved before dispatch with zero catalog tokens attributable to that route. A pointer delivered in an instruction consumes its own tokens. | The runtime resolves an explicit identifier. For a pointer the model must follow, account for a read round if resolution happens through a tool. |

Measure **discovery recall** over tasks that require a skill. Count a hit when an acceptable skill reaches the actor's selection surface. Then measure correct activation conditional on that exposure. A failed lookup, an omitted candidate, a wrong activation, and a body read failure each require a different correction. Once activated, a skill can expose resource names, paths, and branch conditions without delivering resource bodies. Count a resource listing wherever it appears and count the resource content only on requests that carry it. [Retrieval and coverage](retrieval.md#result-and-coverage)

## Who triggers the read

The **operator** is the person choosing or overseeing the procedure. Explicit invocation requires the operator to know or discover that a procedure exists, recognize when it applies, and select its identifier. That information can live in memory or on an operator-facing surface such as a menu. It enters model context only when the runtime includes it in a request. A model trigger requires the runtime to expose enough information for the model to choose. Either path can encounter ambiguous selection, failed resolution, or denied access.

| Information | Decision it supports | How it becomes observable |
| --- | --- | --- |
| Task evidence `E` | Which result or next action is justified? | An authorized actor retrieves the facts and their versions. The harness selects what enters each request. |
| Procedure-selection knowledge `Kₒ` | Does procedure `S` apply, and how is it invoked? | The operator recalls it or sees an interface that explains the choice. The model can make the corresponding selection only from its own inputs. |
| Loaded procedure `Sᵥ` | Which steps and references does this run require? | The harness resolves revision `v` and records which parts reached the model. |
| Runtime policy `P` | May this actor load the procedure or perform its proposed effect? | The enforcer evaluates the applicable policy over trusted identity, scope, and state. |

Hold `E` and `Sᵥ` fixed when comparing trigger ownership. Moving the choice to the operator moves the applicability judgment to `Kₒ`. When the harness resolves explicit selections before dispatch, that route needs no model decision about which skill to activate. The operator can still miss the trigger, and the resolver can still fail or deny the load.

```mermaid
---
config:
  sequence:
    mirrorActors: false
---
sequenceDiagram
    participant O as Operator
    participant H as Harness
    participant M as Model
    participant S as Skill store
    alt Operator selects before the first request
        O->>H: Select skill identifier with task
        H->>S: Check access and resolve body revision
        S-->>H: Body or failure
        alt Body resolved
            H->>M: First request includes body
        else Selection or read fails
            H-->>O: Report failure or request a choice
        end
    else Model selects from disclosed catalog
        O->>H: Submit task
        H->>M: First request with applicable catalog
        alt Model selects a skill
            M-->>H: Propose activation
            H->>S: Check access and resolve body revision
            S-->>H: Body or failure
            H->>M: Next request with activation observation
        else Model proceeds directly
            M-->>H: Return next action or result
        end
    end
    opt Body delivered and selected branch needs a reference
        M-->>H: Request named resource
        H->>S: Check access and resolve resource revision
        S-->>H: Resource or failure
        H->>M: Next request with read observation
    end
```

The sequence shows one optional dependency round. A denied or missing read returns an observable failure to the caller. The runtime can ask for clarification, choose a permitted recovery, or stop the branch when required material is unavailable. Treat a warning or missing dependency as evidence in the next decision.

## Counting reads and model requests

Count from task submission through the first dispatched model request that contains all material required by the chosen branch. Assume the body and `r` distinct resources are required as delivered content, these items are retained through that request, and each tool round needs one subsequent model request. Let `d` be the number of dependent resource-read rounds after the body becomes visible. All `r` reads can share a round if the model can identify them together and the runtime supports it. When each returned resource identifies the next, `d = r`. With no required resources, `d = 0`.

| Path | Logical body and resource loads | Model requests through full delivery |
| --- | ---: | ---: |
| Operator selects and the runtime injects the body before dispatch | `1 + r` | `1 + d` |
| Model selects and the runtime returns the body in an activation result | `1 + r` | `2 + d` |

These counts assume fresh activation, successful reads, and no retries or additional decision requests. Logical loads count delivered payloads once per load. Record tool calls, load attempts, retries, storage operations, and elapsed time separately. A tool call can fetch several payloads. A cached payload can avoid a storage read. A repeat request can carry the same payload without a new load. For elapsed time, follow the dependencies from selection to delivery and include any queueing, service, and operator wait on that path. [Latency and critical paths](../../optimization/latency-and-critical-paths.md)

## Calculating context occupancy

Let `t` index dispatched model requests over an explicit horizon of `n` requests. The diagram shows which blocks can be present in the model-triggered path when the runtime retains the catalog and the loaded content. Each node lists blocks present at that stage. The diagram encodes order, and the equations provide the quantities.

```mermaid
---
config:
  flowchart:
    htmlLabels: false
---
flowchart TD
    Q0["Selection request · B + C + W"]
    Q1["Body delivered · B + C + S + W"]
    Q2["Resources delivered · B + C + S + R + W"]
    Q0 -->|Body returned| Q1
    Q1 -->|Resources returned| Q2
    Q2 -->|Further resource round| Q2
```

Use `B_t` for base input, `C_t` for the catalog, `S_t` for skill bodies, `R_t` for delivered resources, and `W_t` for remaining load overhead. Each quantity is in **input tokens on request `t`**, including retained copies. Measure the actual request with one tokenizer and serialization convention. If reporting block-level counts, attribute tokens from the full serialized input to blocks with an explicit boundary rule, or report paired request deltas under a fixed serializer. Independently tokenized fragments can differ at boundaries. Record application counts and provider-reported counts at their respective boundaries.

$$
I_t = B_t + C_t + S_t + R_t + W_t
$$

$$
\text{Peak input} = \max_{1 \le t \le n} I_t, \qquad
\text{Total input over the horizon} = \sum_{t=1}^{n} I_t
$$

The peak is in tokens on a request. The sum counts logical input tokens across requests, including repeated content. For a request with nonzero input, the share occupied by the skill system is `(C_t + S_t + R_t + W_t) / I_t`. Inspect the block counts on the deciding request or the peak request to locate the largest contributor. To report budget utilization, divide input by the available input budget after any applicable output reserve. Report cache reads, cache writes, uncached usage, billed cost, and measured latency from serving telemetry. Cache reuse can change processing and billing while the retained content still occupies logical context. [Caching](../../optimization/caching.md)

When a catalog entry, skill body, or resource has already reached an earlier request, the runtime can change whether it remains in future requests. Count the actual replacement and any later read. [Context offloading after a read](context-offloading.md#offloading-after-a-read)

### What a pointer saves

For a fixed horizon of `n` matched requests, let a reference contribute `s` tokens each time it is present. Inlining it places `s` tokens in every request in that horizon. On-demand loading delivers or retains it in `m` of those requests. Let `h` be the additional non-reference input tokens over that horizon for the pointer and load records, measured as on-demand minus inline. Under constant payload size, the derived input savings is `s(n - m) - h` tokens. A catalog entry similarly contributes on each request carrying that entry, including requests where the skill never activates. Use the observed request count for each variant if either variant changes the length of the run.

## Measuring the operator and the model

The operator's knowledge requirement and the model's token budget use different units. To study invocation, hold the skill revision, workload, permissions, and outcome check fixed. Record the operator population and what the interface exposes. Define which tasks require a skill, which permit one, which rule it out, and which skill identifiers are acceptable for each task. Include tasks where nobody invokes a required skill and tasks where someone invokes an inapplicable skill. Vary trigger ownership or discoverability in separate comparisons.

| Question | Observable and denominator |
| --- | --- |
| Can the operator find the procedure? | Correct discovery rates over operator-task trials with an eligible skill. Report time to select among successful selections and keep failed or timed-out trials visible. |
| Does the model select the right skill? | Correct selections over eligible tasks, reported both overall and conditional on the correct entry reaching the deciding request. Track selected targets and ambiguous cases. |
| Was a required trigger missed? | Tasks with zero acceptable activations over tasks that require a skill. Attribute a missed trigger to the relevant selection path. |
| Does the trigger fire at the wrong time? | Tasks with an unnecessary activation over ineligible tasks. Record who selected it and any intervention. |
| Does selection lead to usable input? | Deliveries of the required revision and representation over valid activation attempts. Track required resource delivery separately. |
| Does loading improve the outcome? | Accepted outcomes over all assigned tasks, with tokens, reads, requests, elapsed time, and operator interventions per task. Pair outcome checks with the trace to distinguish missed triggers, failed loads, and failures after delivery. |

## Reconstructing the deciding request

Record the run, step, and attempt IDs, who selected the skill, and the actual catalog or operator-facing choice used for selection. Keep the ordered model-facing messages, roles, tool definitions, model and settings, source and delivered revisions, and the transformations that produced the delivered text. Record whether each skill block was newly loaded, retained, compacted, or omitted. Resolve these records under the reader's access and compare the reconstructed application request to its dispatch snapshot or to a digest under the same canonicalization. Surface any unresolved content. The outcome check still has to establish whether the resulting decision followed the required procedure. [Application request manifest](../context.md#assembly-and-dependencies) · [Evidence references](../../production-and-ops/observability.md#evidence-references)

<a name="what-the-talk-establishes"></a>

## Testing the procedure

The token counts above follow from the stated inputs. Use request traces or controlled comparisons to test the choices below.

| Choice | What to verify |
| --- | --- |
| Acceptance criteria | Define observable acceptance for the underlying procedure before judging skill quality. |
| Trigger ownership | Record who chose, what they saw, and whether the body reached the deciding request. Catalog cost depends on which requests carry it. |
| Conditional references | Identify the branch predicate, which step needs each reference, and how missing material changes eligibility. |
| Phase boundaries | Grade the resulting work. Use an executable exit predicate to establish phase completion. |
| Consolidating duplicate instructions | Identify the rule that remains. Run matched cases that require it and verify that the deciding step still receives it after the duplicate is removed. |
| Retiring outdated guidance | Identify the changed requirement. Run a case where the old and replacement rules give different answers. Verify the new outcome and check an unaffected case as a control. |

### Phase exit and steering

Let `A` be a review phase, `B` a synthesis phase, `L` the review evidence ledger, and `V(L)` the required coverage and provenance checks. In a combined prompt, the model can propose work for `B` while `V(L)` is still false. In a staged design, the harness exposes `A` and its exit contract, then dispatches `B` with `L` once `V(L)` passes. Measure phase acceptance, later rework, requests, and elapsed time on matched inputs. To isolate the effect of seeing the later objective, give both variants the same exit check and vary whether the review request includes the objective for `B`. To test the effect of adding an enforced gate, hold the review instructions fixed and vary the harness transition rule. [Harness stages](../../production-and-ops/harness.md)

```mermaid
flowchart LR
    A[Review request] --> L[Evidence ledger]
    L --> V{Harness checks coverage and provenance}
    V -->|Required evidence missing| A
    V -->|Pass with ledger revision| B[Synthesis request]
    V -->|Evidence unavailable| H[Record unresolved gap]
```

For terminology, compare a compact established term and an explicit instruction that asks for the same behavior. Grade the resulting action order and evidence, using phrase repetition as a secondary trace observation if available. For pruning, compare baseline and deletion on matched tasks, including tasks where the deleted clause should change an action. A regression on those tasks or insufficient coverage is a reason to keep investigating.

---

[Profile](../../README.md) · [All notes](../../notes.md) · [The wrapping layer](../../README.md#the-wrapping-layer) · [Context](../context.md)

## References

- [Agent Skills specification](https://agentskills.io/specification#progressive-disclosure) defines which parts of a procedure can be loaded separately.
- [Agent Skills discovery and parsing](https://agentskills.io/client-implementation/adding-skills-support#step-1-discover-skills) describes how a client locates eligible procedures.
- [Catalog format and size guidance](https://agentskills.io/client-implementation/adding-skills-support#building-the-skill-catalog) gives the per-entry estimate used for the catalog calculation.
- [Agent Skills activation and resource listings](https://agentskills.io/client-implementation/adding-skills-support#step-4-activate-skills) distinguishes loading the procedure from listing its resources.
- [Guidelines for Human-AI Interaction, CHI 2019](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/) discusses the user’s ability to direct or correct a system.
- [Client activation and resource loading](https://agentskills.io/client-implementation/adding-skills-support#step-4-activate-skills) describes which resource reads can follow activation.
