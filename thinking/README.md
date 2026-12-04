# My engineering reasoning notes

Start with the user’s task and what would count as success. Then work through the five-layer spine from Chapter 1 of LevelUp Labs’ [*Cracking the AI System Design Interview*](https://maven.com/aishwarya-kiriti/o/a05048). The [profile](../README.md#note-from-building-reading-and-failing) links to the individual decisions under each layer.

[One loop](04-production-and-ops/state-recovery.md#one-loop) · [Agent architectures](../README.md#agent-architectures) · [Experiment reports and engineering decisions](experiments.md)

## Problem-First

Define four things before choosing an architecture.

- **User and pain.** Name the role, the task, and where the current workflow gets stuck.
- **Outcome.** Define the measure of success and the cost of a wrong or missed result.
- **AI intervention.** Choose the smallest useful role for the model and define which decisions remain with people.
- **System and safety.** Identify the required evaluations, permissions, approvals, audit records, and recovery path.

State the data assumptions that would change the design, including access, freshness, and whether the needed evidence exists. [People and workflow](00-problem-first.md#people-and-workflow)

## The five layers

| Layer | Design decision | Notes |
| --- | --- |
| **1. The model** | What does each call receive, what can it return, and what meets the task’s quality bar? | [Model contracts, latency, and capacity](01-model/model-inference.md#request-contract) · [Channels](04-production-and-ops/state-recovery.md#channels) |
| **2. The wrapping layer** | What knowledge can the agent use, what actions can it take, and what should it remember? | **Knowledge** · [Context](02-wrapping-layer/knowledge/context-management.md#evidence-selection) · [Retrieval](02-wrapping-layer/knowledge/retrieval.md#lookup-target) · [Multimodal RAG](02-wrapping-layer/knowledge/retrieval.md#multimodal-rag) · [Ontology](02-wrapping-layer/knowledge/knowledge-contracts.md#domain-meaning)<br>**Tools** · [Thinking axes](02-wrapping-layer/agency-tools.md#thinking-axes) · [Input shapes](02-wrapping-layer/agency-tools.md#tool-input-shapes) · [Tool measurement](02-wrapping-layer/agency-tools.md#tool-measurement) · [JSON in workflows](02-wrapping-layer/agency-tools.md#json-in-workflows)<br>**Memory** · [Scope and lifetime](02-wrapping-layer/memory.md#scope-and-lifetime) |
| **3. Evals and guardrails** | What evidence verifies the outcome, and what condition must the runtime enforce before proceeding? | [Evaluation units](03-evals-and-guardrails/evaluation.md#evaluation-units) · [Guardrail opportunities](03-evals-and-guardrails/guardrails.md#checkpoints) · [State access](03-evals-and-guardrails/guardrails.md#state-access) · [VM network boundaries](03-evals-and-guardrails/guardrails.md#vm-network-boundaries) |
| **4. Production and ops** | How is work served, observed, resumed, and rolled back? What stays accessible for review or continuation? | [Harness shapes](04-production-and-ops/state-recovery.md#harness-shapes) · [Harness measurement](04-production-and-ops/state-recovery.md#harness-measurement) · [Effects and recovery](04-production-and-ops/state-recovery.md#effects-and-recovery) · [Artifacts](04-production-and-ops/state-recovery.md#truth-and-representations) · [Observability](04-production-and-ops/observability.md#tracing-and-causality) · [Rollback](04-production-and-ops/state-recovery.md#rollback) |
| **5. Optimization** | What measurable bottleneck justifies changing routing, caching, or the number of loops? | [Model routing](05-optimization/optimization.md#model-routing) · [Caching](05-optimization/optimization.md#caching) · [Latency and critical paths](05-optimization/optimization.md#latency-and-critical-paths) · [When to split an agent loop](05-optimization/optimization.md#when-to-split-an-agent-loop) · [Cost per successful task](05-optimization/optimization.md#cost-per-successful-task) |

[Run measurements](05-optimization/optimization.md#what-to-record-in-a-run) describe how to compare designs with fixed acceptance criteria.

<details>
<summary>Reading by question</summary>

| Question | What to look for |
| --- | --- |
| What does this domain mean? | Define terms and relationships from the questions the system must answer. Use the graph to serve facts, apply explicit rules, retain memory, or supply state to an event-driven workflow. For each use, track where facts came from and when they applied. [Ontology Development 101](https://protege.stanford.edu/publications/ontology_development/ontology101.pdf) · [Cypher](https://neo4j.com/docs/getting-started/cypher/intro-tutorial/) · [Jena inference](https://jena.apache.org/documentation/inference/) · [OWL primer](https://www.w3.org/TR/owl2-primer/) · [Graphiti](https://help.getzep.com/graphiti/getting-started/quick-start) |
| What should the model see at each step? | Check exposed JSON schemas, available operations, loaded skill instructions, and retained evidence. Load procedures, scripts, and tool definitions when the task calls for them. [JSON Schema](https://json-schema.org/learn/getting-started-step-by-step) · [Tool design](https://www.anthropic.com/research/writing-tools-for-agents) · [Skill loading](https://agentskills.io/client-implementation/adding-skills-support) · [Skill scripts](https://agentskills.io/skill-creation/using-scripts) · [Context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) |
| What starts the work, and what owns its state? | An interactive request, a delegation, a schedule, or an event can start the loop. Define who owns the state, permissions, retries, and stopping. A delegated worker needs an outcome and evidence references. A handoff changes which workflow or agent owns the next step. [Agent harnesses](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness) · [Subagents](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents) · [Handoffs](https://docs.langchain.com/oss/python/langchain/multi-agent/handoffs) · [A2A concepts](https://a2a-protocol.org/latest/topics/key-concepts/) |
| What happened, and did it work? | Trace observable steps and judge the outcome against the expected result. Start with exact checks where the answer is known. [Designing agent evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) · [LangSmith](https://docs.langchain.com/langsmith/evaluation-quickstart) · [Langfuse](https://langfuse.com/docs/evaluation/overview) · [Phoenix](https://arize.com/docs/phoenix) |

</details>

<details>
<summary>Sources, examples, and evidence policy</summary>

Checked: **2026-10-15**. Constructed cases, amounts, and event sequences are labelled illustrative, not measured runs. Project reports are attributed separately. Official links explain specific mechanisms, not proof of my results. No experiments or model calls were run for these notes.

Supporting evidence needs task, dataset/case, model, prompt, context, tool, policy, and grader versions. Keep observable decisions and source provenance, not hidden chain-of-thought, secrets, or gold labels in runtime context. Preserve access, privacy, retention, and deletion boundaries across derived copies.

A controlled comparison declares one independent variable, preserves conclusive failures, and reports missing, excluded, and inconclusive cells. Infrastructure failures remain inconclusive. Record model provenance as `live`, `cached-live`, `replayed-live`, or `not-a-model`; only live supports model-quality, model-latency, and model-cost conclusions. Cache benefits are separate system evidence.

Consequential authority needs stronger evidence than reversible assistance. One confirmed access violation can outweigh a favorable average; a small latency difference may need repeated observations. Choices remain revisable as conditions and evidence change.

</details>
