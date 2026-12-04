# Siddharth Yalamanchili

I build AI systems across model training and application engineering: distilling retrieval models, learning over graphs, designing causal-analysis agents, testing retrieval, and adapting vision transformers.

My software engineering work includes six **TypeScript/Node.js services with GraphQL APIs at Friennly**, and **Python/FastAPI claims-analytics APIs at Florida Blue**. That work spans database integrations, authorization, background jobs, and cloud delivery.

[Projects](#selected-projects) · [Engineering experiments](#engineering-experiments) · [Skills](#skills) · [Experience](#work-experience) · [Agent architectures](#agent-architectures) · [Portfolio](https://axionis47.github.io/portfolio/) · [LinkedIn](https://www.linkedin.com/in/siddharth-yalamanchili/)

# Note from Building reading and failing

These notes distill lessons from building AI systems and working through their failures. The approach starts with the task, the evidence that would show it succeeded, and the requirements every design must satisfy. From there, the choices depend on the work. What does the model need to see? Which actions can it propose, and what can the runtime authorize? What has to survive a pause, and when does another loop earn its cost? The notes follow these decisions from one model call to production.

[Projects](#selected-projects) · [Work experience](#work-experience) · [Tech stack](#skills)

**Start here** · [Problem first](thinking/00-problem-first.md#people-and-workflow) · [One loop](thinking/04-production-and-ops/state-recovery.md#one-loop) · [Agent architectures](#agent-architectures)

## Agent architectures

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/architecture/architecture-taxonomy.png">
  <img src="assets/architecture/architecture-taxonomy.gif" alt="Animated comparison of five agent architectures. Running counters track model calls, sequential depth, coordination exchanges, and retained history. Scaling formulas and their symbols appear below the counters.">
</picture>

| Architecture | Model calls | Sequential depth | Coordination exchanges | Retained history |
| --- | --- | --- | --- | --- |
| [Single agent](thinking/architectures/single-agent.md) | `O(k)` | `k` iterations | `0` | `O(k)` |
| [Independent](thinking/architectures/independent.md) | `O(nk) + O(1)` | `k` worker iterations | `1` merge phase | `O(nk)` |
| [Decentralized](thinking/architectures/decentralized.md) | `O(dnk) + O(1)` | `d` debate rounds | `d × n` | `O(dnk)` |
| [Centralized](thinking/architectures/centralized.md) | `O(rnk) + O(r)` | `r` coordinator rounds | `r × n` | `O(rnk)` |
| [Hybrid](thinking/architectures/hybrid.md) | `O(rnk) + O(r) + O(p)` | `r` coordinator rounds | `r × n + p × m` | `O((r + p)nk)` |

<details>
<summary>Choose a loop</summary>

<details>
<summary>Single agent</summary>

![A single agent calls a tool, observes the result, and decides whether to continue or deliver.](assets/architecture/single-agent.gif)

</details>

<details>
<summary>Independent</summary>

![Independent workers act in parallel and send their findings to a merge.](assets/architecture/independent.gif)

</details>

<details>
<summary>Decentralized</summary>

![Peers exchange findings directly and finish under a shared stopping rule.](assets/architecture/decentralized.gif)

</details>

<details>
<summary>Centralized</summary>

![A coordinator assigns work, receives findings, and verifies the result.](assets/architecture/centralized.gif)

</details>

<details>
<summary>Hybrid</summary>

![A coordinator assigns and verifies work. Workers also exchange evidence directly.](assets/architecture/hybrid.gif)

</details>

[Browser explorer for a local checkout](assets/architecture/explorer.html) · Switch architectures, pause, or step through the flow.

</details>

Each animation replays a simulated run. The counters track calls started, sequential iterations or rounds completed, coordination exchanges, and entries retained in the trace. The formulas below them describe how each measure scales. A round can contain several dependent calls. [Architecture comparison in Table 2 of *Towards a Science of Scaling Agent Systems*](https://arxiv.org/html/2512.08296v3#S3.T2)

`k` is the iteration limit per agent, `n` the agent count, `d` the debate rounds, `r` the coordinator rounds, `p` the peer rounds, and `m` the average peer requests per round. [Latency and critical paths](thinking/05-optimization/optimization.md#latency-and-critical-paths) · [When to split an agent loop](thinking/05-optimization/optimization.md#when-to-split-an-agent-loop)

The [reading order](thinking/README.md#problem-first) starts with Problem-First scoping and follows the five layers from LevelUp Labs’ [*Cracking the AI System Design Interview*](https://maven.com/aishwarya-kiriti/o/a05048).

**Five layers** · [The model](#the-model) · [The wrapping layer](#the-wrapping-layer) · [Evals and guardrails](#evals-and-guardrails) · [Production and ops](#production-and-ops) · [Optimization](#optimization)

---

# THE MODEL

Inference is a backend service. The application sends context and tool definitions, then receives an answer, a proposed action, or a signal that generation stopped. Several agents can share an inference endpoint, so measure both individual calls and the total work per run.

| Entry | Design question |
| --- | --- |
| [Request contract](thinking/01-model/model-inference.md#request-contract) | What does a model call receive, and which inputs, versions, and limits matter? |
| [Response contract](thinking/01-model/model-inference.md#response-contract) | What can come back, and what must the application validate before using it? |
| [Channels](thinking/04-production-and-ops/state-recovery.md#channels) | What can each participant send or receive, and what does the receiver check? |
| [Latency and usage](thinking/01-model/model-inference.md#latency-and-usage) | Where does time go, and how much model work does one run consume? |
| [Provider capacity](thinking/01-model/model-inference.md#provider-capacity) | Which request or token quota limits throughput, and what happens when it is hit? |

---

# THE WRAPPING LAYER

What can the model observe, and what can it do next? The model reasons from the context it receives and can propose an action with arguments. The runtime checks that proposal against the current state and permissions. If a tool runs, its result gives the model new evidence for the next decision. [How decisions are allocated](thinking/02-wrapping-layer/agency-tools.md#decision-allocation)

| Entry | Design question |
| --- | --- |
| [Ontology](thinking/02-wrapping-layer/knowledge/knowledge-contracts.md#domain-meaning) · [OWL and SHACL](thinking/02-wrapping-layer/knowledge/knowledge-contracts.md#owl-and-shacl) | What do the facts mean, what reaches the model, and what checks the data? |
| [Retrieval](thinking/02-wrapping-layer/knowledge/retrieval.md#lookup-target) · [Multimodal RAG](thinking/02-wrapping-layer/knowledge/retrieval.md#multimodal-rag) | Who issues the query, and which evidence survives selection and delivery? |
| [Context](thinking/02-wrapping-layer/knowledge/context-management.md#assembly-and-dependencies) | What should this turn load, offload, or reconstruct? |
| [Thinking axes for tools](thinking/02-wrapping-layer/agency-tools.md#thinking-axes) · [Input shapes](thinking/02-wrapping-layer/agency-tools.md#tool-input-shapes) · [Reachability](thinking/02-wrapping-layer/agency-tools.md#combined-action-space) | What can one call express, and what can a legal sequence achieve? |
| [Tool exposure](thinking/02-wrapping-layer/agency-tools.md#tool-exposure) · [Ergonomics](thinking/02-wrapping-layer/agency-tools.md#tool-ergonomics) | What does the model see, and how reliably can it select, call, and continue? |
| [Tool controls](thinking/02-wrapping-layer/agency-tools.md#tool-controls) · [Tool measurement](thinking/02-wrapping-layer/agency-tools.md#tool-measurement) | What can execution reach, and how do we compare surfaces and trajectories? |
| [JSON in workflows](thinking/02-wrapping-layer/agency-tools.md#json-in-workflows) | How do fields, statuses, and evidence change the next transition? |
| [Autonomy](thinking/02-wrapping-layer/agency-tools.md#decision-allocation) | Who chooses the next step, supplies its arguments, and decides when to stop? |
| [Memory](thinking/02-wrapping-layer/memory.md#scope-and-lifetime) | What should survive across runs, and when should it expire or be checked again? |

---

# EVALS AND GUARDRAILS

Define what must be true at the end of a task and how to verify it. A recommendation needs evidence. A state change needs a check against the system that owns the record. Guardrails apply during the run, when the runtime decides whether an action can proceed.

| Entry | Design question |
| --- | --- |
| [Evals](thinking/03-evals-and-guardrails/evaluation.md#evaluation-units) | What behavior is measured, what evidence counts, and how is it graded? |
| [Guardrail opportunities](thinking/03-evals-and-guardrails/guardrails.md#checkpoints) · [Guardrail measurement](thinking/03-evals-and-guardrails/guardrails.md#guardrail-measurement) | Where can the system intercept each effect, and how can we verify that the check holds? |
| [Read and write authority](thinking/03-evals-and-guardrails/guardrails.md#state-access) · [VM network boundaries](thinking/03-evals-and-guardrails/guardrails.md#vm-network-boundaries) | What can cross each state or network boundary, and who enforces it? |

---

# PRODUCTION AND OPS

A run that can pause, retry, or move to a worker needs a record of what already happened, what can safely run again, and what evidence proves completion. Under load, trace which dependency is making users wait.

| Entry | Design question |
| --- | --- |
| [Harness shapes](thinking/04-production-and-ops/state-recovery.md#harness-shapes) · [Harness measurement](thinking/04-production-and-ops/state-recovery.md#harness-measurement) | What changes from one call to stages or multiple loops, and how do we measure that change? |
| [Multiple models](thinking/04-production-and-ops/state-recovery.md#multiple-models) | What must carry across stages, model switches, and fallbacks? |
| [State](thinking/04-production-and-ops/state-recovery.md#checkpoint-boundaries) · [Recovery after dispatch](thinking/04-production-and-ops/state-recovery.md#effects-and-recovery) | What must persist, and how does a resumed run determine whether an effect happened? |
| [Artifacts](thinking/04-production-and-ops/state-recovery.md#truth-and-representations) | What work product should remain inspectable, and how can a reviewer identify the exact version? |
| [Observability](thinking/04-production-and-ops/observability.md#instrumenting-the-harness) | What evidence is needed to reconstruct a run and locate a failure? |
| [Serving](thinking/04-production-and-ops/state-recovery.md#serving) | Which work finishes within the request, and which goes to a worker? |
| [Scaling](thinking/04-production-and-ops/state-recovery.md#scaling-under-load) | Which dependency saturates first as concurrent runs increase? |

---

# OPTIMIZATION

Hold the task and acceptance criteria fixed when comparing designs. Once each option meets the quality bar, compare the time users wait and the total cost of producing a verified result, including retries and coordination. [Cost per successful task](thinking/05-optimization/optimization.md#cost-per-successful-task)

| Entry | Design question |
| --- | --- |
| [Model routing](thinking/05-optimization/optimization.md#model-routing) | Which model meets the quality bar for each class of task? |
| [Caching](thinking/05-optimization/optimization.md#caching) | What work can be reused, and what invalidates it? |
| [Latency and critical paths](thinking/05-optimization/optimization.md#latency-and-critical-paths) | Which steps and waits determine completion time, and how much work can overlap? |
| [Multi-agent coordination](thinking/05-optimization/optimization.md#architecture-and-coordination) | What do extra workers buy in verified outcomes, latency, and cost? |

---

---

## Selected projects

### 1. Knowledge distillation for semantic search

A cross-encoder reads each query and passage together, making it expensive to score a large corpus. I distilled its relevance judgments into a smaller bi-encoder whose document embeddings can be computed ahead of time.

The training code combines pairwise margins, ranking distributions, and contrastive learning; serving uses FAISS and FastAPI. A saved evaluation on **200 held-out queries** measured **nDCG@10 of 0.3796 for the vanilla student and 0.5432 after distillation**, on a 9,992-chunk corpus.

*PyTorch · Sentence-Transformers · Knowledge distillation · FAISS · FastAPI*

[Code](https://github.com/Axionis47/semantic-search-kd) · [Loss implementation](https://github.com/Axionis47/semantic-search-kd/blob/main/src/kd/losses.py) · [Recorded evaluation](https://github.com/Axionis47/semantic-search-kd/blob/main/evidence/production/EVALUATION_SUMMARY.md)

### 2. Graph learning for session-based recommendations

An anonymous shopper has a short click session and no established user history. I modeled item co-occurrence as a graph, then compared GraphSAGE, graph attention, and a graph transformer for next-item prediction.

The transformer uses attention over neighbors and Laplacian positional encodings. The reduced model reached **38.28% validation Recall@10**; the case study reports **33.10% on the later held-out test split**. The walkthrough explains the temporal split, baselines, model changes, and generalization gap.

*PyTorch Geometric · Graph neural networks · Graph transformers · Temporal evaluation*

[Code](https://github.com/Axionis47/GAT-Recommendation) · [Walkthrough notebook](https://github.com/Axionis47/GAT-Recommendation/blob/main/notebooks/session_recsys_walkthrough.ipynb) · [Results and design discussion](https://axionis47.github.io/portfolio/projects/gat-recommendation.html)

### 3. Causal Workspace

A causal analysis needs more than a table of values. Variable meanings, assignment, sampling, and timing determine what an estimate can support.

I built a full-stack workspace for uploading and reopening versioned datasets, reviewing sourced study context, and discussing data through saved chat and visualizations. Four bounded agents handle study understanding, analysis design, computation, and results explanation.

Each analysis binds exact dataset and context revisions. The user reviews and approves the program before target-effect execution. Saved code, numerical evidence, assumptions, and reports remain available for inspection and follow-up discussion.

*Python · FastAPI · React/TypeScript · PostgreSQL · LangGraph · Causal inference*

[Code and walkthrough](https://github.com/Axionis47/causal-inference-agent) · [Architecture](https://github.com/Axionis47/causal-inference-agent/blob/main/docs/architecture.md) · [Setup](https://github.com/Axionis47/causal-inference-agent/blob/main/docs/operations.md)

[![Causal Workspace showing a saved descriptive chart for a synthetic program-offer study.](assets/projects/causal-workspace.png)](assets/projects/causal-workspace.png)

### 4. FinRAG: retrieval strategies and evidence access

If retrieval selects the wrong reporting period or misses one side of a conflict, generation starts with incomplete evidence. I separated query planning, retrieval, and reranking to test those choices independently, with access checks around source selection.

In the controlled graph comparison, entity links found both sources for **3/4 conflict questions**, versus **2/4 with dense retrieval**. Temporal links reduced correct-section retrieval from **9/10 to 7/10 time questions**. The saved traces show broad quarter links displacing a correct Q3 source on this small constructed corpus.

*Python · FastAPI · Vertex AI · Neo4j · BM25 · GraphRAG · Evaluation*

[Code](https://github.com/Axionis47/finsolve-abac-rag) · [Experiments and results](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/experiments.md) · [Success and failure traces](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/walkthrough.md)

### 5. LoRA adaptation of a vision transformer

I adapted a pretrained **SegFormer-B0** encoder to binary drivable-area segmentation with custom low-rank attention adapters and a trainable decode head, while keeping the original encoder weights frozen.

The documented BDD100K experiment used **200 training images, 100 validation images, and three epochs**, reaching **0.806 mean IoU**. The case study covers the adapter injection, trainable parameter accounting, segmentation outputs, and the limits of that small-subset evaluation.

*PyTorch · SegFormer · Custom LoRA · Computer vision · Semantic segmentation*

[Implementation and evaluation case study](https://axionis47.github.io/portfolio/projects/laneguard-adas.html)

## Engineering experiments

These studies examine how an agent's behavior changes when its memory, domain representation, or tool interface changes. Each links to the implementation and available evidence.

| Study | What I investigated | Inspect the work |
| --- | --- | --- |
| **Agent memory** | Integrated five released memory mechanisms with an AppWorld agent and no-memory controls; followed learning into stored knowledge, supplied context, actions, and outcomes. | [Repository](https://github.com/Axionis47/agent-memory-comparison) · [Code study](https://github.com/Axionis47/agent-memory-comparison/blob/main/docs/CODE-STUDY.md) · [Findings](https://github.com/Axionis47/agent-memory-comparison/blob/main/docs/FINDINGS.md) |
| **Ontology and domain relationships** | Made domain relationships explicit through schemas and generated functions; inspected verification gates, committed actions, and failures across versions. | [Repository](https://github.com/Axionis47/ontology-agent-lab) · [AppWorld experiment](https://github.com/Axionis47/ontology-agent-lab/tree/main/experiments/appworld-ontology) |
| **Tool surfaces, Basis engineering** | Compared small, grouped, and whole-task tools for the same shipping workflow across model sizes; examined completion, argument errors, and recovery. | [Original lab](https://github.com/Axionis47/agent-engineering-fp/blob/main/01-mcp-tool-gateway/SHIPPING-ACTION-SPACE-LAB.md) · [E04 study and results](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e04-tool-abstraction-model-capability) |
| **Evaluation and observability** | Compared final-output checks with component and trajectory evidence; used OpenTelemetry and SQLite to inspect the first observed failure. | [Studies and experiment index](https://github.com/Axionis47/trajectory-observability-evals) |

## Skills

### AI engineering

**Agent systems:** AI agents, context engineering, RAG, retrieval, LLM evaluations, and guardrails.

**Model work:** training, knowledge distillation, graph learning, and LoRA adaptation, demonstrated in the projects above.

![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat-square&logo=langgraph&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=flat-square&logo=langchain&logoColor=white)
![LangSmith](assets/tech-stack/langsmith.svg)
![MLflow](https://img.shields.io/badge/MLflow-0194E2?style=flat-square&logo=mlflow&logoColor=white)

### Software engineering

**Languages**

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![SQL](https://img.shields.io/badge/SQL-336791?style=flat-square)

**Backend and APIs:** REST APIs, structured request/response validation, and database-backed services.

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=flat-square&logo=graphql&logoColor=white)
![Pydantic](https://img.shields.io/badge/Pydantic-E92063?style=flat-square&logo=pydantic&logoColor=white)
![SQLGlot](https://img.shields.io/badge/SQLGlot-336791?style=flat-square)

**Data systems:** databases, search, and ETL/ELT.

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Snowflake](https://img.shields.io/badge/Snowflake-29B5E8?style=flat-square&logo=snowflake&logoColor=white)
![Elasticsearch](https://img.shields.io/badge/Elasticsearch-005571?style=flat-square&logo=elasticsearch&logoColor=white)
![Firestore](https://img.shields.io/badge/Firestore-DD2C00?style=flat-square&logo=firebase&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-FF4438?style=flat-square&logo=redis&logoColor=white)
![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-231F20?style=flat-square&logo=apachekafka&logoColor=white)
![PySpark](https://img.shields.io/badge/PySpark-E25A1C?style=flat-square&logo=apachespark&logoColor=white)
![pandas](https://img.shields.io/badge/pandas-150458?style=flat-square&logo=pandas&logoColor=white)
![NumPy](https://img.shields.io/badge/NumPy-013243?style=flat-square&logo=numpy&logoColor=white)

**Cloud platforms**

![Google Cloud](https://img.shields.io/badge/Google%20Cloud-4285F4?style=flat-square&logo=googlecloud&logoColor=white)
![Cloud Run](https://img.shields.io/badge/Cloud%20Run-4285F4?style=flat-square&logo=googlecloud&logoColor=white)
![Vertex AI](https://img.shields.io/badge/Vertex%20AI-4285F4?style=flat-square&logo=googlecloud&logoColor=white)
![AWS](assets/tech-stack/aws.svg)
![Amazon Bedrock](assets/tech-stack/amazon-bedrock.svg)
![Amazon S3](assets/tech-stack/amazon-s3.svg)

**Production engineering:** CI/CD, automated testing, and observability.

![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-844FBA?style=flat-square&logo=terraform&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white)

## Work experience

| Role | Dates | Work |
| --- | --- | --- |
| **Software Engineer (contract), Florida Blue** | Aug to Dec 2024 | Python/FastAPI text-to-SQL API, semantic schema retrieval, Pydantic and SQLGlot validation, and read-only PostgreSQL execution. |
| **Software Engineer, Friennly** | Feb to Nov 2023 | Built six TypeScript/Node.js services with GraphQL APIs on Cloud Run, supporting the product's first 500 customers. Firebase authorization, signed-URL uploads, Cloud Tasks, Terraform, and GitHub Actions. |
| **Software Engineer Intern, LTI Mindtree** | May to Dec 2022 | Python/YAML connector test flows for Fosfor Spectra. Automated 12% of the Snowflake and 8% of the Elasticsearch cases in the existing manual QA checklists. |
| **Battery Simulation Intern, Sirius Motorsports** | 2022 | Embedded C battery-protection firmware, ADC calibration, and bench testing. |

## Education

- **Rutgers University:** M.S. in Statistics - Data Science, 2024 to 2025.
- **Princeton University:** Visiting Student, Jan to May 2025. Coursework in graph learning and advanced probabilistic methods.
- **BITS Pilani:** B.E. in Electrical and Electronics, minor in Data Science, 2019 to 2023.

## Awards

**RU AWS GenAI Health Hack 2025, winner.** Led a nine-person team and built a rubric-based clinical-presentation evaluation API. [Case study](https://axionis47.github.io/portfolio/projects/hackathon-osce-grader.html).

Open to AI engineering and software engineering roles.

[Portfolio](https://axionis47.github.io/portfolio/) · [LinkedIn](https://www.linkedin.com/in/siddharth-yalamanchili/) · [Email](mailto:siddharth.yalamanchili47@gmail.com)
