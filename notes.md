# Engineering notes

<a name="my-engineering-reasoning-notes"></a>

[Profile](README.md) · [Experiments](experiments.md) · [Projects](README.md#selected-projects)

Start with the decision you need to make. For a guided path, follow [Problem first](problem-first.md), then [One agent loop](production-and-ops/one-loop.md) and the [architecture comparison](README.md#agent-architectures).

[Start](#start-here) · [Architectures](#agent-architectures) · [Model](#the-model) · [Knowledge](#context-and-knowledge) · [Tools](#tools-and-memory) · [Evals](#evals-and-guardrails) · [Operations](#production-and-ops) · [Optimization](#optimization)

## Start here

| Topic | Question |
| --- | --- |
| [Problem first](problem-first.md) | Where does the workflow stall and what would improve it? |
| [One agent loop](production-and-ops/one-loop.md) | Which action can still achieve the goal? |
| [Experiments](experiments.md) | What did each comparison establish? |

[All topics](#engineering-notes)

## Agent architectures

[Compare all five architectures](README.md#agent-architectures) · [When to split the work](optimization/multi-agent-coordination.md)

| Topic | Question |
| --- | --- |
| [Single agent](architectures/single-agent.md) | When can one decision maker handle the task? |
| [Independent agents](architectures/independent.md) | Which branches can finish separately? |
| [Decentralized agents](architectures/decentralized.md) | How do peers settle conflicting evidence? |
| [Centralized agents](architectures/centralized.md) | Who assigns work and accepts the combined result? |
| [Hybrid agents](architectures/hybrid.md) | When do workers need a direct exchange? |

[All topics](#engineering-notes)

## The model

[Open the chapter](model/README.md) · Plan a model call and the capacity behind it.

| Topic | Question |
| --- | --- |
| [Request contract](model/request-contract.md) | Which inputs and versions can be reconstructed? |
| [Response contract](model/response-contract.md) | What output can the application act on? |
| [Channels](model/channels.md) | What can each participant send or receive? |
| [Demand per run](model/demand-per-run.md) | How much model work does user traffic create? |
| [External endpoint](model/provider-capacity.md) | Which provider quota limits dispatch? |
| [Internal inference](model/self-hosted-capacity.md) | Which resource limits a self-hosted service? |
| [Latency and goodput](model/latency-and-usage.md) | How many verified tasks finish on time? |
| [Inference bottlenecks](model/inference-bottlenecks.md) | Which delay should change first? |
| [Hosting decision](model/hosting-decision.md) | Who should operate the serving capacity? |
| [Model inference overview](model/model-inference.md) | Who controls admission and which calls share capacity? |

[All topics](#engineering-notes)

## Context and knowledge

[Open the chapter](wrapping-layer/README.md) · Select evidence and establish what it means.

| Topic | Question |
| --- | --- |
| [Context](wrapping-layer/context.md) | What evidence reaches the current call? |
| [Ontology](wrapping-layer/knowledge/knowledge-contracts.md) | How do we know two identifiers refer to the same supplier? |
| [OWL and SHACL](wrapping-layer/knowledge/owl-and-shacl.md) | What can be inferred and what must be validated? |
| [Actions and permissions](wrapping-layer/knowledge/actions-and-permissions.md) | Who may change the record now? |
| [How a model uses domain rules](wrapping-layer/knowledge/model-consumption.md) | Which representation reaches the decision? |
| [Retrieval and RAG](wrapping-layer/knowledge/retrieval.md) | Which records are eligible and how should they be ranked? |
| [Multimodal retrieval](wrapping-layer/knowledge/multimodal-rag.md) | Which text, image or table supports the answer? |
| [Skill selection](wrapping-layer/knowledge/skill-context.md) | When does a procedure enter the request? |
| [Offloading and reload](wrapping-layer/knowledge/context-offloading.md) | What can leave the request and be restored later? |

[All topics](#engineering-notes)

## Tools and memory

[Open the chapter](wrapping-layer/README.md) · Choose actions and decide what carries forward.

| Topic | Question |
| --- | --- |
| [Tools](wrapping-layer/tools.md) | What can the model propose and the runtime execute? |
| [Tools and workflow contracts](wrapping-layer/agency-tools.md) | How much work belongs in one call and where should it run? |
| [Read and write permissions](wrapping-layer/read-and-write-tools.md) | Which operations change state? |
| [Read tools](wrapping-layer/read-tools.md) | What can a lookup expose? |
| [Compute tools](wrapping-layer/compute-tools.md) | What can be computed from supplied inputs? |
| [Write tools](wrapping-layer/write-tools.md) | Which effects can the service commit? |
| [Tool inputs](wrapping-layer/tool-input-shapes.md) | What can one call express? |
| [Tool reachability](wrapping-layer/reachability.md) | Can a legal sequence reach the goal? |
| [Tool exposure](wrapping-layer/tool-exposure.md) | Which tools are offered now? |
| [MCP tool exposure](wrapping-layer/mcp-tool-exposure.md) | Which definitions actually reach the model? |
| [Tool ergonomics](wrapping-layer/tool-ergonomics.md) | Can the model select the right action and recover? |
| [Tool controls](wrapping-layer/tool-controls.md) | What limits execution and access? |
| [Measuring tools](wrapping-layer/tool-measurement.md) | Which changes improve task completion? |
| [JSON](wrapping-layer/json-in-workflows.md) | Which checks permit the next step? |
| [Autonomy](wrapping-layer/autonomy.md) | Who decides what happens next and when to stop? |
| [Memory](wrapping-layer/memory.md) | What survives across runs and when does it expire? |

[All topics](#engineering-notes)

## Evals and guardrails

[Open the chapter](evals-and-guardrails/README.md) · Check outcomes and prevent invalid actions.

[Search measures](evals-and-guardrails/evaluation.md#did-search-supply-enough-evidence) · [Judge errors](evals-and-guardrails/evaluation.md#which-mistakes-can-we-afford)

| Topic | Question |
| --- | --- |
| [Evals](evals-and-guardrails/evaluation.md) | What would count as success and which check can establish it? |
| [Guardrails](evals-and-guardrails/guardrails.md) | Which component can still stop an invalid action? |
| [Checks around a model call](evals-and-guardrails/model-call-guardrails.md) | What should be checked before and after generation? |
| [Runtime gates](evals-and-guardrails/runtime-gate.md) | When should the system allow, deny or defer? |
| [Read and write authority](evals-and-guardrails/state-access.md) | Which state may the caller read or modify? |
| [Testing domain rules](evals-and-guardrails/ontology-evaluation.md) | Do definitions, presentation and enforcement each work? |
| [Scaling enforcement](evals-and-guardrails/scaling-enforcement.md) | How do checks hold up as the system grows? |
| [Network boundaries](evals-and-guardrails/vm-network-boundaries.md) | Which connections may an isolated worker use? |

[All topics](#engineering-notes)

## Production and ops

[Open the chapter](production-and-ops/README.md) · Resume, diagnose and serve a run.

| Topic | Question |
| --- | --- |
| [Agent harness](production-and-ops/harness.md) | How do two tool calls produce a verified answer? |
| [Multiple models](production-and-ops/multiple-models.md) | What must survive a model switch? |
| [State and checkpoints](production-and-ops/state.md) | Which decisions must persist? |
| [Recovery after dispatch](production-and-ops/recovery.md) | Did a timed-out operation take effect? |
| [Artifacts](production-and-ops/artifacts.md) | Which exact version did the reviewer see? |
| [Observability](production-and-ops/observability.md) | Where did the run first go wrong? |
| [Agent trajectories and invariants](production-and-ops/trajectories.md) | Can every step preserve the rules while the task still fails? |
| [Serving and scaling](production-and-ops/serving.md) | What waits for a worker and what saturates first? |

**Also in this chapter** · [One agent loop](production-and-ops/one-loop.md) · [Scaling under load](production-and-ops/scaling.md)

[All topics](#engineering-notes)

## Optimization

[Open the chapter](optimization/README.md) · Compare designs at the same quality bar.

| Topic | Question |
| --- | --- |
| [Model routing](optimization/model-routing.md) | Which model meets the bar for this task? |
| [Caching](optimization/caching.md) | When is reuse still valid? |
| [Latency and critical paths](optimization/latency-and-critical-paths.md) | Which dependencies determine how long users wait? |
| [Bilevel optimization](optimization/bilevel-optimization.md) | How does the inner search affect the outer decision? |
| [When to add another agent](optimization/multi-agent-coordination.md) | Do the verified gains justify coordination? |
| [Cost per successful task](optimization/cost-per-successful-task.md) | What did each accepted result cost, including failures? |
| [Optimization overview](optimization/optimization.md) | What must stay fixed in a fair comparison? |

[All topics](#engineering-notes)

## Problem-First

Define four things before choosing an architecture.

- **User and pain.** Name the role, the task, and where the current workflow gets stuck.
- **Outcome.** Define the measure of success and the cost of a wrong or missed result.
- **AI intervention.** Choose the smallest useful role for the model and define which decisions remain with people.
- **System and safety.** Identify the required evaluations, permissions, approvals, audit records, and recovery path.

State the data assumptions that would change the design, including access, freshness, and whether the needed evidence exists. [People and workflow](problem-first.md#people-and-workflow)

## The five layers

[The model](model/README.md) · [The wrapping layer](wrapping-layer/README.md) · [Evals and guardrails](evals-and-guardrails/README.md) · [Production and ops](production-and-ops/README.md) · [Optimization](optimization/README.md)

<details>
<summary>Sources, examples, and evidence policy</summary>

The original notes were checked on **2026-10-15**. Constructed cases, amounts, and event sequences are labelled illustrative, not measured runs. Project reports are attributed separately. Official links explain specific mechanisms, not proof of my results. The linked reports identify the separate experiments behind measured results.

Supporting evidence needs task, dataset/case, model, prompt, context, tool, policy, and grader versions. Keep observable decisions and source provenance, not hidden chain-of-thought, secrets, or gold labels in runtime context. Preserve access, privacy, retention, and deletion boundaries across derived copies.

A controlled comparison declares one independent variable, preserves conclusive failures, and reports missing, excluded, and inconclusive cells. Infrastructure failures remain inconclusive. Record model provenance as `live`, `cached-live`, `replayed-live`, or `not-a-model`; only live supports model-quality, model-latency, and model-cost conclusions. Cache benefits are separate system evidence.

Consequential authority needs stronger evidence than reversible assistance. One confirmed access violation can outweigh a favorable average; a small latency difference may need repeated observations. Choices remain revisable as conditions and evidence change.

</details>

## References

<details>
<summary>Reading by question</summary>

| Question | What to look for |
| --- | --- |
| What does this domain mean? | Define terms and relationships from the questions the system must answer. Use the graph to serve facts, apply explicit rules, retain memory, or supply state to an event-driven workflow. For each use, track where facts came from and when they applied. [Ontology Development 101](https://protege.stanford.edu/publications/ontology_development/ontology101.pdf) · [Cypher](https://neo4j.com/docs/getting-started/cypher/intro-tutorial/) · [Jena inference](https://jena.apache.org/documentation/inference/) · [OWL primer](https://www.w3.org/TR/owl2-primer/) · [Graphiti](https://help.getzep.com/graphiti/getting-started/quick-start) |
| What should the model see at each step? | Check exposed JSON schemas, available operations, loaded skill instructions, and retained evidence. Load procedures, scripts, and tool definitions when the task calls for them. [Skill triggers, reads, and context cost](wrapping-layer/knowledge/skill-context.md) · [JSON Schema](https://json-schema.org/learn/getting-started-step-by-step) · [Tool design](https://www.anthropic.com/research/writing-tools-for-agents) · [Skill scripts](https://agentskills.io/skill-creation/using-scripts) · [Context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) |
| What starts the work, and what owns its state? | An interactive request, a delegation, a schedule, or an event can start the loop. Define who owns the state, permissions, retries, and stopping. A delegated worker needs an outcome and evidence references. A handoff changes which workflow or agent owns the next step. [Agent harnesses](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness) · [Subagents](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents) · [Handoffs](https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs) · [A2A concepts](https://a2a-protocol.org/latest/topics/key-concepts/) |
| What happened, and did it work? | Trace observable steps and judge the outcome against the expected result. Start with exact checks where the answer is known. [Designing agent evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) · [LangSmith](https://docs.langchain.com/langsmith/evaluation-quickstart) · [Langfuse](https://langfuse.com/docs/evaluation/overview) · [Phoenix](https://arize.com/docs/phoenix) |

</details>
