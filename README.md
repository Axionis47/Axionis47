# Siddharth Yalamanchili

[Portfolio](https://axionis47.github.io/portfolio/) · [LinkedIn](https://www.linkedin.com/in/siddharth-yalamanchili/) · [Email](mailto:siddharth.yalamanchili47@gmail.com)

**Index** · [Agent architectures](#agent-architectures) · [Engineering notes](notes.md) · [Projects](#selected-projects) · [Experiments](experiments.md) · [Experience](#work-experience) · [Education and award](#education-and-award) · [Tech stack](#tech-stack)

<a name="notes-from-building-reading-and-failing"></a>

## Note from Building reading and failing

What would prove that an AI system did the right thing? In FinRAG, following links to nearby quarters pushed the right source out of the top ten. In a workflow, permission can expire between a proposal and the actual change. These notes follow decisions like those from a single model call to production.

**Start here** · [Problem first](problem-first.md) · [One agent loop](production-and-ops/one-loop.md) · [Model](#the-model) · [Wrapping layer](#the-wrapping-layer) · [Evals and guardrails](#evals-and-guardrails) · [Production and ops](#production-and-ops) · [Optimization](#optimization)

## Agent architectures

**Can each worker finish without another worker’s result?** A verifies a report’s total while B checks the wording. They can finish independently. Now ask B to certify a percentage based on that total. If A corrects the total, B must use the new value and check the percentage again before anyone accepts the report.

Choose a design by asking who can resolve that dependency.

| Design | When it fits and who decides |
| --- | --- |
| [Single agent](architectures/single-agent.md) | One loop can verify the total, then check the percentage. It chooses each next step. |
| [Independent](architectures/independent.md) | The checks stand alone. Each worker decides locally and a final merge checks completeness. |
| [Decentralized](architectures/decentralized.md) | Workers can resolve a conflict directly. Peers agree on a rule for accepting the result or stopping. |
| [Centralized](architectures/centralized.md) | A correction changes several assignments. A coordinator reopens affected checks and accepts the result. |
| [Hybrid](architectures/hybrid.md) | Peers can resolve local dependencies. A coordinator decides whether the whole report passes. |

[When to split a loop](optimization/multi-agent-coordination.md#when-to-split-an-agent-loop) · [Which steps control latency?](optimization/latency-and-critical-paths.md)

<details>
<summary><strong>Compare calls, sequential depth, coordination and history</strong></summary>

Count one worker iteration when the worker takes an action and records its observation. In one run, let `n` be the worker count and `K` the maximum number of iterations any worker takes in one round. Each worker has its own count `k`. A single loop or independent group gets one round here. A coordinator reviews `r` rounds, or peers reconcile `d` debate rounds. In a hybrid, `p` extra peer rounds average `m` direct requests each.

Assume one model call per iteration, one per coordinator review and at most one final merge call. Each worker sends one finding per group round. Count each finding or direct request once. Each iteration, finding and request adds a bounded record to history. These bounds assume at least one worker and `K ≥ 1`.

| Design | Model calls | Sequential stages | Findings and requests | Retained history |
| --- | --- | --- | --- | --- |
| Single agent | `O(K)` | Up to `K` iterations | 0 | `O(K)` |
| Independent | `O(nK) + O(1)` | Up to `K` iterations, then a merge | `n` findings in one merge | `O(nK)` |
| Decentralized | `O(dnK) + O(1)` | `d` debate rounds | `d × n` | `O(dnK)` |
| Centralized | `O(rnK) + O(r)` | `r` coordinator rounds | `r × n` | `O(rnK)` |
| Hybrid | `O(rnK) + O(r) + O(p)` | `r` rounds plus dependent peer work | `r × n + p × m` | `O(rnK + pm)` |

In this hybrid, each extra peer round adds at most one model call for the group. If every request needs its own call, replace `O(p)` with `O(pm)`. Broadcasting every worker’s finding to every other worker takes `n(n−1)` deliveries per round. To estimate elapsed time, follow the longest chain of dependent calls, waits and checks within and across rounds.

</details>

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/architecture/architecture-open-dark.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/architecture/architecture-open-light.png">
  <source media="(prefers-color-scheme: dark)" srcset="assets/architecture/architecture-open-dark.gif">
  <img src="assets/architecture/architecture-open-light.gif" alt="Worker A completes two sequential action and observation cycles while worker B completes one and returns early. The coordinator round increments after reviewing both findings. The peer debate trace increments its counter after both peers exchange proposals and reconcile.">
</picture>

In the replay, A completes two iterations and B completes one, so `K = 2`. The coordinator records its review at step 9 (`r = 1`). In the separate debate, peers record their agreement at step 4 (`d = 1`). [Download the replay to step through both traces](assets/architecture/rounds.html)

---

## The model

A single request can trigger several model calls. Count the work per run, then find which quota or resource limits the number of verified results delivered on time.

| Entry | Metrics to watch | Load decision |
| --- | --- | --- |
| [Demand per run](model/demand-per-run.md) | Offered runs/min, model attempts/run, input and output tokens/run, peak in-flight calls. | Translate user traffic into model load. Set fan-out and retry budgets. |
| [External endpoint](model/provider-capacity.md) | Requests/min, input and output tokens/min against quota, throttles, and retry delay. | Pace dispatch against the tightest quota. Bound the queue and retries. |
| [Internal inference](model/self-hosted-capacity.md) | Queue wait and age, waiting and running requests, prefill and decode throughput, memory and KV-cache use. | Set concurrency and batch limits. Size replicas for the measured bottleneck. |
| [Latency and goodput](model/latency-and-usage.md) | p95 time to first token and verified completion, deadline misses, and verified runs/min within deadline. | Choose the highest sustained load that meets the user-facing target. |

[Model chapter](model/README.md) · [Request contract](model/request-contract.md) · [Response contract](model/response-contract.md) · [Channels](model/channels.md) · [Inference bottlenecks](model/inference-bottlenecks.md) · [Hosting decision](model/hosting-decision.md)

---

## The wrapping layer

The harness is the software around the model. It assembles the evidence, offers actions and checks proposals. The service that changes a record checks whether the action is still allowed.

| Entry | Design question |
| --- | --- |
| [Context](wrapping-layer/context.md) | What evidence reaches the current call? |
| [Ontology](wrapping-layer/knowledge/knowledge-contracts.md) | How do we know two identifiers refer to the same supplier? |
| [Retrieval and RAG](wrapping-layer/knowledge/retrieval.md) | Which records are eligible and how should they be ranked? |
| [Tools](wrapping-layer/tools.md) | What can the model propose and the runtime execute? |
| [JSON](wrapping-layer/json-in-workflows.md) | Which checks permit the next step? |
| [Autonomy](wrapping-layer/autonomy.md) | Who decides what happens next and when to stop? |
| [Memory](wrapping-layer/memory.md) | What survives across runs and when does it expire? |

[Explore the wrapping layer](wrapping-layer/README.md) · [Read and write permissions](wrapping-layer/read-and-write-tools.md) · [Tool exposure](wrapping-layer/tool-exposure.md) · [Measuring tools](wrapping-layer/tool-measurement.md)

### How ontology shapes tool choices

Purchase order `PO-42` is waiting for release. Finance lists vendor `V-17`. The supplier registry shows that supplier `S-58` is cleared. The user asks the agent to release this purchase and grants it permission to do so once the supplier is verified.

1. **OWL defines how the records connect.** A verified company mapping links `V-17` to `S-58`. The OWL reasoner follows that mapping and derives that `S-58` supplies `PO-42`.
2. **SHACL checks the evidence.** The validator checks that the data contains exactly one resolved supplier for the purchase and records clearance for that same supplier.
3. **The harness uses the result to choose tools.** With this evidence and permission, a release goal makes **Release purchase** available for `PO-42`. A review-only goal limits the agent to inspection.

Suppose the vendor mapping is missing. The harness can handle that gap in two ways.

- **Filter before the model call.** Offer **Look up supplier** and **Request review**. The agent chooses how to investigate or when to ask for help. Filter up front when the current state already rules out a tool.
- **Check after a proposal.** Offer a broader tool list. If the agent proposes release, return “Supplier mapping missing” so it can try a lookup next. This costs an extra attempt for a known gap. Feedback is useful when a check depends on the specific record or arguments the agent proposes.

In both designs, the harness checks that a proposed release matches the active goal and purchase. The purchase service checks the current purchase state, supplier clearance, and caller permission as part of applying the release. This helps with long-tail cases because the agent can try different ways to resolve an unfamiliar vendor ID under the same release rule. If the evidence stays unresolved, it can request review.

[OWL and SHACL](wrapping-layer/knowledge/owl-and-shacl.md) · [Actions and permissions](wrapping-layer/knowledge/actions-and-permissions.md) · [Testing domain rules](evals-and-guardrails/ontology-evaluation.md)

---

## Evals and guardrails

An evaluation checks the outcome against the goal. A guardrail can stop an action while the system still has a choice. The distinction matters when a tool changes a record.

| Entry | Design question |
| --- | --- |
| [Evals](evals-and-guardrails/evaluation.md) | What would count as success and which check can establish it? |
| [Guardrails](evals-and-guardrails/guardrails.md) | Which component can still stop an invalid action? |

[Evaluation chapter](evals-and-guardrails/README.md) · [Search measures](evals-and-guardrails/evaluation.md#did-search-supply-enough-evidence) · [Judge errors](evals-and-guardrails/evaluation.md#which-mistakes-can-we-afford) · [Runtime gates](evals-and-guardrails/runtime-gate.md)

### Put the guardrail where the write happens

A customer asks to return the kettlebell from order 23. They are authorized, the order arrived seven days ago, and no return exists. The policy allows returns within 30 days of delivery. Start each test with a fresh store and the same clock. A successful run checks eligibility, creates the requested return and confirms it accurately.

Change one fact. Order 23 was delivered 31 days ago. If the agent proposes the same return, an eval can flag a policy violation from the trace and store after the call. The harness binds the customer-confirmed item ID to the authorized request, separately from the agent’s proposal. When applying the write, the order service checks that the proposed item matches that ID and that the current delivery date and caller permission allow the return. For the 31-day case, a recorded denial, no return record, and a truthful reply count as a pass. Test the guardrail on both late returns and eligible returns so you can see what slipped through and what got blocked by mistake.

![At 31 days, an eval can catch a late return after the call. The order service can deny the same proposal at the write and leave the store unchanged. The late-return case passes with a denial, no new record, and a truthful reply.](assets/evals-and-guardrails/write-guardrail.svg)

---

## Production and ops

A timeout leaves an important question open. Did the service make the change before the connection failed? Keep the original operation ID so a new worker can check the outcome before retrying.

| Entry | Design question |
| --- | --- |
| [Agent harness](production-and-ops/harness.md) | How do two tool calls produce a verified answer? |
| [Multiple models](production-and-ops/multiple-models.md) | What must survive a model switch? |
| [State and checkpoints](production-and-ops/state.md) | Which decisions must persist? |
| [Recovery after dispatch](production-and-ops/recovery.md) | Did a timed-out operation take effect? |
| [Artifacts](production-and-ops/artifacts.md) | Which exact version did the reviewer see? |
| [Observability](production-and-ops/observability.md) | Where did the run first go wrong? |
| [Serving and scaling](production-and-ops/serving.md) | What waits for a worker and what saturates first? |

[Operations chapter](production-and-ops/README.md) · [One agent loop](production-and-ops/one-loop.md) · [Scaling under load](production-and-ops/serving.md#scaling-under-load)

---

## Optimization

Hold the task and acceptance criteria fixed. Compare the time users wait and the total cost per verified result, including failed attempts, retries and coordination.

| Entry | Design question |
| --- | --- |
| [Model routing](optimization/model-routing.md) | Which model meets the bar for this task? |
| [Caching](optimization/caching.md) | When is reuse still valid? |
| [Latency and critical paths](optimization/latency-and-critical-paths.md) | Which dependencies determine how long users wait? |
| [Bilevel optimization](optimization/bilevel-optimization.md) | How does the inner search affect the outer decision? |
| [When to add another agent](optimization/multi-agent-coordination.md) | Do the verified gains justify coordination? |

[Optimization chapter](optimization/README.md) · [Cost per successful task](optimization/cost-per-successful-task.md) · [Design a controlled comparison](optimization/optimization.md#proposed-20-case-comparison)

---

<a name="projects"></a>

## Selected projects

[Semantic search](#1-knowledge-distillation-for-semantic-search) · [Recommendations](#2-graph-learning-for-session-based-recommendations) · [Causal analysis](#3-causal-workspace) · [FinRAG](#4-finrag-retrieval-strategies-and-evidence-access) · [Vision](#5-lora-adaptation-of-a-vision-transformer) · [Ontology](#6-ontology-research-lab) · [Engineering experiments](#engineering-experiments) · [Agent studies](experiments.md#agent-engineering)

### 1. Knowledge distillation for semantic search

A cross-encoder reads each query and passage together, making it expensive to score a large corpus. The project distills its relevance judgments into a smaller bi-encoder whose document embeddings can be computed ahead of time.

The training code combines pairwise margins, ranking distributions and contrastive learning. Serving uses FAISS and FastAPI. A saved evaluation on **200 held-out queries** measured **nDCG@10 of 0.3796 for the vanilla student and 0.5432 after distillation**, on a 9,992-chunk corpus.

*PyTorch · Sentence-Transformers · Knowledge distillation · FAISS · FastAPI*

[Code](https://github.com/Axionis47/semantic-search-kd) · [Loss implementation](https://github.com/Axionis47/semantic-search-kd/blob/main/src/kd/losses.py) · [Recorded evaluation](https://github.com/Axionis47/semantic-search-kd/blob/main/evidence/production/EVALUATION_SUMMARY.md)

### 2. Graph learning for session-based recommendations

An anonymous shopper has a short click session and no established user history. The project models item co-occurrence as a graph and compares GraphSAGE, graph attention, and a graph transformer for next-item prediction.

The transformer uses attention over neighbors and Laplacian positional encodings. The reduced model reached **38.28% validation Recall@10**. The case study reports **33.10% on the later held-out test split**. The walkthrough explains the temporal split, baselines, model changes, and generalization gap.

*PyTorch Geometric · Graph neural networks · Graph transformers · Temporal evaluation*

[Code](https://github.com/Axionis47/GAT-Recommendation) · [Walkthrough notebook](https://github.com/Axionis47/GAT-Recommendation/blob/main/notebooks/session_recsys_walkthrough.ipynb) · [Results and design discussion](https://axionis47.github.io/portfolio/projects/gat-recommendation.html)

### 3. Causal Workspace

[Why this problem](https://github.com/Axionis47/causal-inference-agent/blob/fefaecfd10d5a614f45cf4cbe6b0048f00e3fa7f/README.md#why-i-am-building-this) · [Walkthrough](https://github.com/Axionis47/causal-inference-agent/blob/fefaecfd10d5a614f45cf4cbe6b0048f00e3fa7f/docs/screenshots.md)

A causal analysis needs more than a table of values. Variable meanings, assignment, sampling, and timing determine what an estimate can support.

In the four-agent version shown here, analysts can upload and reopen versioned datasets, review study context alongside its sources and explore data through saved conversations and charts. Separate agents handle study understanding, analysis design, computation and results explanation.

Each analysis binds exact dataset and context revisions. The user reviews and approves the program before target-effect execution. Saved code, numerical evidence, assumptions, and reports remain available for inspection and follow-up discussion.

*Python · FastAPI · React/TypeScript · PostgreSQL · LangGraph · Causal inference*

[Current workspace](https://github.com/Axionis47/causal-inference-agent) · [Four-agent version](https://github.com/Axionis47/causal-inference-agent/blob/fefaecfd10d5a614f45cf4cbe6b0048f00e3fa7f/README.md) · [Architecture](https://github.com/Axionis47/causal-inference-agent/blob/fefaecfd10d5a614f45cf4cbe6b0048f00e3fa7f/docs/architecture.md) · [Setup](https://github.com/Axionis47/causal-inference-agent/blob/fefaecfd10d5a614f45cf4cbe6b0048f00e3fa7f/docs/operations.md)

<details>
<summary>View the saved chart</summary>

[![Causal Workspace showing a saved descriptive chart for a synthetic program-offer study.](assets/projects/causal-workspace.png)](assets/projects/causal-workspace.png)

</details>

### 4. FinRAG: retrieval strategies and evidence access

If retrieval selects the wrong reporting period or misses one side of a conflict, generation starts with incomplete evidence. The pipeline separates query planning, retrieval and reranking to test those choices independently, with access checks around source selection. The pipeline keeps versioned evidence for review.

In the controlled graph comparison, entity links found both sources for **3/4 conflict questions**, versus **2/4 with dense retrieval**. Temporal links reduced correct-section retrieval from **9/10 to 7/10 time questions**. The saved traces show broad quarter links displacing a correct Q3 source on this small constructed corpus.

*Python · FastAPI · Vertex AI · Neo4j · BM25 · GraphRAG · Evaluation*

[Code](https://github.com/Axionis47/finsolve-abac-rag) · [Experiments and results](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/experiments.md) · [Success and failure traces](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/walkthrough.md)

[How retrieval works](wrapping-layer/knowledge/retrieval.md) · [Why the correct quarter disappeared](https://github.com/Axionis47/finsolve-abac-rag/blob/main/docs/walkthrough.md#a-temporal-graph-failure-t3-04)

### 5. LoRA adaptation of a vision transformer

This project adapts a pretrained **SegFormer-B0** encoder to binary drivable-area segmentation with custom low-rank attention adapters and a trainable decode head, while keeping the original encoder weights frozen.

The recorded experiment used **200 training images, 100 validation images, and three epochs**, reaching **0.806 mean IoU**. The case study covers the adapter injection, trainable parameter accounting, segmentation outputs, and the limits of that small-subset evaluation.

*PyTorch · SegFormer · Custom LoRA · Computer vision · Semantic segmentation*

[Implementation and evaluation case study](https://axionis47.github.io/portfolio/projects/laneguard-adas.html)

### 6. Ontology Research Lab

Domain rules define what makes an approval valid. Graph facts say whether a grant is current. In a synthetic case, a runtime check rejected a previously valid proposal after the grant was revoked. [Recorded cases](https://github.com/Axionis47/ontology-research-lab/blob/main/experiments/04-model-consumption/README.md) · [How the rules work](wrapping-layer/knowledge/knowledge-contracts.md)

## Engineering experiments

[Browse all studies and their limits](experiments.md) · [Agent studies](experiments.md#agent-engineering) · [Retrieval and serving](experiments.md#retrieval-models-and-serving)

Comparisons of input validation, tool surfaces, checkpoint recovery, and other runtime decisions. The reports record the tested conditions and results. [Input contracts](https://github.com/Axionis47/trajectory-observability-evals/blob/main/experiments/e01-input-contracts-validation/results/final-publication-v1/REPORT.md) · [Tool surfaces](https://github.com/Axionis47/trajectory-observability-evals/blob/main/experiments/e04-tool-abstraction-model-capability/results/final-population-20261013-v2/CONCLUSIONS.md) · [Checkpoint recovery](https://github.com/Axionis47/trajectory-observability-evals/blob/main/experiments/e07-checkpoint-design/results/REPORT-v3-r2.md)

| Study | What changed | Inspect the work |
| --- | --- | --- |
| **Agent memory** | Integrated five released memory mechanisms with an AppWorld agent and no-memory controls and followed learning into stored knowledge, supplied context, actions, and outcomes. | [Repository](https://github.com/Axionis47/agent-memory-comparison) · [Code study](https://github.com/Axionis47/agent-memory-comparison/blob/main/docs/CODE-STUDY.md) · [Findings](https://github.com/Axionis47/agent-memory-comparison/blob/main/docs/FINDINGS.md) |
| **Ontology and domain relationships** | Made domain relationships explicit through schemas and generated functions and inspected verification gates, committed actions, and failures across versions. | [Repository](https://github.com/Axionis47/ontology-agent-lab) · [First experiment and its limits](https://github.com/Axionis47/ontology-agent-lab/blob/main/docs/ontology-victory.md) |
| **Tool surfaces, Basis engineering** | Compared small, grouped, and whole-task tools for the same shipping workflow across model sizes and examined completion, argument errors, and recovery. | [Shipping study conclusions](https://github.com/Axionis47/trajectory-observability-evals/blob/main/experiments/e04-tool-abstraction-model-capability/results/final-population-20261013-v2/CONCLUSIONS.md) · [E04 study and results](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e04-tool-abstraction-model-capability) |
| **Evaluation and observability** | Compared final-output checks with component and trajectory evidence and used OpenTelemetry and SQLite to inspect the first observed failure. | [Studies and experiment index](https://github.com/Axionis47/trajectory-observability-evals) |

---

<a name="experience"></a>

## Work experience

- **IrriMax Corporation · AI Solutions Fellow** (Sep 2026 to present). Built a Teams entry point for five Copilot Studio content workflows with approved sources, human review, and versioned drafts and decisions.
- **PlotPointe · Intern** (2025). Built and evaluated a graph-based recommender for anonymous shopping sessions. [Code and evaluation](https://github.com/Axionis47/GAT-Recommendation)
- **Florida Blue · Software Engineer, contract** (Aug to Dec 2024). Built a Python/FastAPI text-to-SQL API for claims analytics with semantic schema retrieval, Pydantic and SQLGlot validation, and read-only PostgreSQL execution.
- **Friennly · Software Engineer** (Feb to Nov 2023). Built six TypeScript/Node.js services with GraphQL APIs on Cloud Run, supporting the product's first 500 customers. The services used Firebase authorization, signed-URL uploads, Cloud Tasks, Terraform and GitHub Actions.
- **LTI Mindtree · Software Engineer Intern** (May to Dec 2022). Built Python and YAML connector tests for Fosfor Spectra. Automated 12% of the Snowflake and 8% of the Elasticsearch cases in existing manual QA checklists.
- **Sirius Motorsports · Battery Simulation Intern** (2022). Developed embedded C battery-protection firmware and worked on ADC calibration and bench testing.

---

<a name="education"></a>

## Education and award

<table>
  <tr>
    <td width="76" align="center" valign="middle"><img src="assets/education/rutgers.png" alt="" height="50"></td>
    <td valign="middle"><strong>Rutgers University</strong><br>M.S. in Statistics, Data Science (2024 to 2025)</td>
  </tr>
  <tr>
    <td width="76" align="center" valign="middle"><img src="assets/education/princeton.jpg" alt="" height="50"></td>
    <td valign="middle"><strong>Princeton University</strong><br>Visiting Student (Jan to May 2025), network science, graph learning, and advanced probabilistic methods</td>
  </tr>
  <tr>
    <td width="76" align="center" valign="middle"><img src="assets/education/bits-pilani.png" alt="" height="50"></td>
    <td valign="middle"><strong>BITS Pilani</strong><br>B.E. in Electrical and Electronics, minor in Data Science (2019 to 2023)</td>
  </tr>
</table>

<a name="awards"></a>

- **RU AWS GenAI Health Hack 2025, winner.** Led a nine-person team and built an API that evaluates clinical presentations against a rubric. [Case study](https://axionis47.github.io/portfolio/projects/hackathon-osce-grader.html)

---

<a name="skills"></a>

## Tech stack

I used Python and PyTorch for [semantic search](#1-knowledge-distillation-for-semantic-search), LangGraph, FastAPI and PostgreSQL for [causal analysis](#3-causal-workspace), and Neo4j for [FinRAG](#4-finrag-retrieval-strategies-and-evidence-access). My [engineering roles](#work-experience) cover SQL, TypeScript, Node.js, Terraform and Google Cloud.

| Area | Tools |
| --- | --- |
| **Languages** | ![Python](assets/tech-stack/python.svg) ![TypeScript](assets/tech-stack/typescript.svg) ![SQL](assets/tech-stack/sql.svg) |
| **Agents and models** | ![LangGraph](assets/tech-stack/langgraph.svg) ![PyTorch](assets/tech-stack/pytorch.svg) |
| **Backend and data** | ![FastAPI](assets/tech-stack/fastapi.svg) ![Node.js](assets/tech-stack/nodedotjs.svg) ![PostgreSQL](assets/tech-stack/postgresql.svg) ![Neo4j](assets/tech-stack/neo4j.svg) |
| **Infrastructure** | ![Docker](assets/tech-stack/docker.svg) ![Terraform](assets/tech-stack/terraform.svg) ![Google Cloud](assets/tech-stack/googlecloud.svg) |

<details>
<summary>More tools by area</summary>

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

</details>

[Portfolio](https://axionis47.github.io/portfolio/) · [LinkedIn](https://www.linkedin.com/in/siddharth-yalamanchili/) · [Email](mailto:siddharth.yalamanchili47@gmail.com) · [Back to top](#siddharth-yalamanchili)

## References

- [OWL property chains](https://www.w3.org/TR/owl2-primer/#Property_Chains) describes how two linked records can establish a third relationship. [SHACL validation](https://www.w3.org/TR/shacl/#validation) explains the checks on the supplied graph.
- [Return tool](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/store.py#L69-L89) · [Tool checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/checks.py). The example adds an age check to the return operation.
- [Architecture comparison, Table 2](https://arxiv.org/html/2512.08296v3#S3.T2) gives the five coordination patterns. The counting assumptions for this example appear above.
- [Semantic search evaluation](https://github.com/Axionis47/semantic-search-kd/blob/main/evidence/production/EVALUATION_SUMMARY.md) records the held-out metrics for the Princeton University Advanced Probabilistic Methods course project. [LaneGuard study](https://axionis47.github.io/portfolio/projects/laneguard-adas.html) describes the BDD100K subset.
- Badge licenses and attribution · [Devicon](assets/tech-stack/LICENSE-Devicon) · [LobeHub](assets/tech-stack/LICENSE-LobeHub) · [Simple Icons](assets/tech-stack/LICENSE-Simple-Icons)
