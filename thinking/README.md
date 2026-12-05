# My engineering reasoning notes

Start with the user’s task and what would count as success. Then work through the five-layer spine from Chapter 1 of LevelUp Labs’ [*Cracking the AI System Design Interview*](https://maven.com/aishwarya-kiriti/o/a05048). The [profile](../README.md#notes-from-building-reading-and-failing) links to the individual decisions under each layer.

[One loop](04-production-and-ops/one-loop.md) · [Agent architectures](../README.md#agent-architectures) · [Experiment reports and engineering decisions](experiments.md)

## Problem-First

Define four things before choosing an architecture.

- **User and pain.** Name the role, the task, and where the current workflow gets stuck.
- **Outcome.** Define the measure of success and the cost of a wrong or missed result.
- **AI intervention.** Choose the smallest useful role for the model and define which decisions remain with people.
- **System and safety.** Identify the required evaluations, permissions, approvals, audit records, and recovery path.

State the data assumptions that would change the design, including access, freshness, and whether the needed evidence exists. [People and workflow](00-problem-first.md#people-and-workflow)

## The five layers

- [The model](01-model/README.md)
- [The wrapping layer](02-wrapping-layer/README.md)
- [Evals and guardrails](03-evals-and-guardrails/README.md)
- [Production and ops](04-production-and-ops/README.md)
- [Optimization](05-optimization/README.md)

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
