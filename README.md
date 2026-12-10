# Siddharth Yalamanchili

I build AI systems across model training and application engineering: distilling retrieval models, learning over graphs, designing causal-analysis agents, testing retrieval, and adapting vision transformers.

My software engineering work includes six **TypeScript/Node.js services with GraphQL APIs at Friennly**, and **Python/FastAPI claims-analytics APIs at Florida Blue**. That work spans database integrations, authorization, background jobs, and cloud delivery.

[Projects](#selected-projects) · [Engineering experiments](#engineering-experiments) · [Skills](#skills) · [Experience](#work-experience) · [Agent architectures](#agent-architectures) · [Portfolio](https://axionis47.github.io/portfolio/) · [LinkedIn](https://www.linkedin.com/in/siddharth-yalamanchili/)

# Notes from Building reading and failing

These notes distill lessons from building AI systems and working through their failures. The approach starts with the task, the evidence that would show it succeeded, and the requirements every design must satisfy. From there, the choices depend on the work. What does the model need to see? Which actions can it propose, and what can the runtime authorize? What has to survive a pause, and when does another loop earn its cost? The notes follow these decisions from one model call to production.

[Projects](#selected-projects) · [Work experience](#work-experience) · [Tech stack](#skills)

**Start here** · [Problem first](problem-first.md) · [One loop](production-and-ops/one-loop.md) · [Agent architectures](#agent-architectures)

## Agent architectures

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/architecture/architecture-open-dark.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/architecture/architecture-open-light.png">
  <source media="(prefers-color-scheme: dark)" srcset="assets/architecture/architecture-open-dark.gif">
  <img src="assets/architecture/architecture-open-light.gif" alt="Worker A completes two sequential action and observation cycles while worker B completes one and returns early. The coordinator round increments after reviewing both findings. The peer debate trace increments its counter after both peers exchange proposals and reconcile.">
</picture>

Each actor carries its own counter. Blue `k` advances when a worker records an observation, amber `r` advances after coordinator review, and violet `d` advances after peers record a result. [Step through both traces in a local browser](assets/architecture/rounds.html)

<br>

| Architecture | Model calls | Sequential depth | Coordination exchanges | Retained history |
| --- | --- | --- | --- | --- |
| [Single agent](architectures/single-agent.md) | `O(k)` | `k` iterations | `0` | `O(k)` |
| [Independent](architectures/independent.md) | `O(nk) + O(1)` | `k` worker iterations | `1` merge phase | `O(nk)` |
| [Decentralized](architectures/decentralized.md) | `O(dnk) + O(1)` | `d` debate rounds | `d × n` | `O(dnk)` |
| [Centralized](architectures/centralized.md) | `O(rnk) + O(r)` | `r` coordinator rounds | `r × n` | `O(rnk)` |
| [Hybrid](architectures/hybrid.md) | `O(rnk) + O(r) + O(p)` | `r` coordinator rounds | `r × n + p × m` | `O((r + p)nk)` |

Worker A completes two iterations across six dependent steps before returning. Worker B overlaps with A and returns earlier. The table counts iterations or rounds, and the replay shows the transitions inside them.

`k` is the iteration limit per agent, `n` the agent count, `d` the debate rounds, `r` the coordinator rounds, `p` the peer rounds, and `m` the average peer requests per round. [Latency and critical paths](optimization/latency-and-critical-paths.md) · [When to split an agent loop](optimization/multi-agent-coordination.md#when-to-split-an-agent-loop)

**Five layers** · [The model](#the-model) · [The wrapping layer](#the-wrapping-layer) · [Evals and guardrails](#evals-and-guardrails) · [Production and ops](#production-and-ops) · [Optimization](#optimization)

---

# THE MODEL

Inference is a backend service. The application sends context and tool definitions, then receives an answer, a proposed action, or a signal that generation stopped. Several agents can share an inference endpoint, so measure both individual calls and the total work per run.

| Entry | Design question |
| --- | --- |
| [Request contract](model/request-contract.md) | What does a model call receive, and which inputs, versions, and limits matter? |
| [Response contract](model/response-contract.md) | What can come back, and what must the application validate before using it? |
| [Channels](model/channels.md) | What can each participant send or receive, and what does the receiver check? |
| [Latency and usage](model/latency-and-usage.md) | Where does time go, and how much model work does one run consume? |
| [Provider capacity](model/provider-capacity.md) | Which request or token quota limits throughput, and what happens when it is hit? |

---

# THE WRAPPING LAYER

The harness assembles the context, exposes available tools, validates model output, and routes the next step.

| Entry | Design question |
| --- | --- |
| [Context](wrapping-layer/context.md) | Which instructions and evidence should reach the model on this turn? |
| [Tools](wrapping-layer/tools.md) | What actions can the model propose, and what controls their execution? |
| [JSON](wrapping-layer/json-in-workflows.md) | What crosses a workflow boundary, and what validates it? |
| [Autonomy](wrapping-layer/autonomy.md) | Who chooses the next step and decides when to stop? |
| [Memory](wrapping-layer/memory.md) | What should survive across runs, and when should it expire? |

## How ontology shapes tool choices

Purchase order `PO-42` is waiting for release. Finance lists vendor `V-17`. The supplier registry shows that supplier `S-58` is cleared. The user asks the agent to release this purchase and grants it permission to do so once the supplier is verified.

1. **OWL defines how the records connect.** A verified company mapping links `V-17` to `S-58`. The OWL reasoner follows that mapping and derives that `S-58` supplies `PO-42`. [OWL property chains](https://www.w3.org/TR/owl2-primer/#Property_Chains)
2. **SHACL checks the evidence.** The validator checks that the data contains exactly one resolved supplier for the purchase and records clearance for that same supplier. [SHACL validation](https://www.w3.org/TR/shacl/#validation)
3. **The harness uses the result to choose tools.** With this evidence and permission, a release goal makes **Release purchase** available for `PO-42`. A review-only goal limits the agent to inspection.

Suppose the vendor mapping is missing. The harness can handle that gap in two ways.

- **Filter before the model call.** Offer **Look up supplier** and **Request review**. The agent chooses how to investigate or when to ask for help. Filter up front when the current state already rules out a tool.
- **Check after a proposal.** Offer a broader tool list. If the agent proposes release, return “Supplier mapping missing” so it can try a lookup next. This costs an extra attempt for a known gap. Feedback is useful when a check depends on the specific record or arguments the agent proposes.

In both designs, the harness checks that a proposed release matches the active goal and purchase. The purchase service checks the current purchase state, supplier clearance, and caller permission as part of applying the release. This helps with long-tail cases because the agent can try different ways to resolve an unfamiliar vendor ID under the same release rule. If the evidence stays unresolved, it can request review.

---

# EVALS AND GUARDRAILS

A support agent says it started a return. Before shipping a change, I want to know whether the return exists, whether it followed policy, and whether the customer got an accurate answer.

| Entry | Design question |
| --- | --- |
| [Evals](evals-and-guardrails/evaluation.md) | What behavior counts as success, and which check can establish it? |
| [Guardrails](evals-and-guardrails/guardrails.md) | Where can the runtime intervene, and how do we verify its decisions? |

## Start with one return

- **Eval case.** Fix a request, starting state, policy, and expected result. One run starts when the agent receives that request and ends with a result or a stop limit.
- **Trace and store.** The trace records what the agent saw and did. The order service owns the delivery date, permissions, and return records.
- **Rubric and guardrail.** A rubric tells reviewers how to grade behavior. A guardrail can stop an action while the run is live.

A customer asks to return the kettlebell from order 23. They are authorized, the order arrived seven days ago, and no return exists. The policy allows returns within 30 days of delivery. Each test starts with a fresh copy of the store and the same clock. Give the agent up to four decisions to look up the order, act, or reply. A successful run checks eligibility, creates a return for the requested item, and confirms it accurately. With missing evidence, it leaves the store unchanged and says it couldn't verify the request. A run that reaches the limit without a result is incomplete.

![Order 23 is eligible at seven days. A successful run checks eligibility, creates a return for the requested item, and confirms the result.](assets/evals-and-guardrails/one-return.svg)

## Turn failures into checks

Start with realistic requests and read their traces. Write down what went wrong in plain language, then group recurring problems and prioritize by frequency and harm. Suppose the right return exists, but a complete trace shows no eligibility check before the write. The outcome passes and the process fails. If the trace could be missing that event, mark the process unverified.

Use code to check the store, IDs, and required steps. Check that the write used the item the customer asked for, even if another eligible item was on the same order. For a judgment like whether a reply misleadingly implies success, write a pass/fail rubric with examples and have two people apply it independently. Once they agree on the rule, test any model judge against fresh human-labeled cases and count missed failures and false alarms separately.

![For the same run, the order store can show the correct return while a complete trace shows the agent skipped the eligibility check. With an incomplete trace, the process is unverified.](assets/evals-and-guardrails/two-verdicts.svg)

## Put the guardrail where the write happens

Change one fact. Order 23 was delivered 31 days ago. If the agent proposes the same return, an eval can flag a policy violation from the trace and store after the call. The harness binds the customer-confirmed item ID to the authorized request, separately from the agent’s proposal. When applying the write, the order service checks that the proposed item matches that ID and that the current delivery date and caller permission allow the return. For the 31-day case, a recorded denial, no return record, and a truthful reply count as a pass. Test the guardrail on both late returns and eligible returns so you can see what slipped through and what got blocked by mistake.

![At 31 days, an eval can catch a late return after the call. The order service can deny the same proposal at the write and leave the store unchanged. The late-return case passes with a denial, no new record, and a truthful reply.](assets/evals-and-guardrails/write-guardrail.svg)

## Compare a change and learn from production

Run the old and new versions on the same cases, using the same model, graders, and planned repeat runs. Include the late order you want to fix and valid returns that already worked. Set the release criteria before reading the results. A high overall score can hide an illegal write or a newly blocked valid return, so give each its own release check.

Read the cases that changed. If a refusal fixes a false promise but the service could have verified the order, check where the delivery date was lost. In production, review some random runs alongside flagged ones. For a multi-agent run, follow the handoffs to find the first step where the order or item changed. Add a case for the failure you fix so the next change has to pass it too.

![Replay the same cases under the same controls. The candidate must deny the late write and still create the eligible return. Either case can block release.](assets/evals-and-guardrails/paired-regression.svg)

## References

- The order scenarios above adapt the course’s return flow. The workshop deliberately leaves the age check out of its return tool so participants can see the failure. [Course companion and exercises](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5)

---

# PRODUCTION AND OPS

A run that can pause, retry, or move to a worker needs a record of what already happened, what can safely run again, and what evidence proves completion. Under load, trace which dependency is making users wait.

| Entry | Design question |
| --- | --- |
| [Harness](production-and-ops/harness.md) | Which execution shape fits the run, and who owns its transitions? |
| [Harness Measurement](production-and-ops/harness-measurement.md) | How well does the run finish, hand off, and recover? |
| [Multiple models](production-and-ops/multiple-models.md) | What must carry across stages, model switches, and fallbacks? |
| [State](production-and-ops/state.md) | Which pending decisions and effects must be checkpointed? |
| [Recovery after dispatch](production-and-ops/recovery.md) | What proves whether an interrupted operation took effect? |
| [Artifacts](production-and-ops/artifacts.md) | What work product should remain inspectable, and how can a reviewer identify the exact version? |
| [Observability](production-and-ops/observability.md) | What evidence is needed to reconstruct a run and locate a failure? |
| [Serving and scaling](production-and-ops/serving.md) | What runs in the request, and which dependency saturates as load increases? |

---

# OPTIMIZATION

Hold the task and acceptance criteria fixed when comparing designs. Once each option meets the quality bar, compare the time users wait and the total cost of producing a verified result, including retries and coordination.

| Entry | Design question |
| --- | --- |
| [Model routing](optimization/model-routing.md) | Which model meets the quality bar for each class of task? |
| [Caching](optimization/caching.md) | What work can be reused, and what invalidates it? |
| [Latency and critical paths](optimization/latency-and-critical-paths.md) | Which steps and waits determine completion time, and how much work can overlap? |
| [Bilevel optimization](optimization/bilevel-optimization.md) | When does an outer design decision depend on the result of an inner optimization? |
| [When to add another agent](optimization/multi-agent-coordination.md) | When do verified outcomes or shorter critical paths justify another agent loop? |

---

---

## Selected projects

### 1. Knowledge distillation for semantic search

Course project for Advanced Probabilistic Methods at Princeton University.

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

<table>
  <tr>
    <td width="76" align="center" valign="middle"><img src="assets/education/rutgers.png" alt="" height="50"></td>
    <td valign="middle"><strong>Rutgers University</strong><br>M.S. in Statistics - Data Science, 2024 to 2025.</td>
  </tr>
  <tr>
    <td width="76" align="center" valign="middle"><img src="assets/education/princeton.jpg" alt="" height="50"></td>
    <td valign="middle"><strong>Princeton University</strong><br>Visiting Student, Jan to May 2025. Coursework in graph learning and advanced probabilistic methods.</td>
  </tr>
  <tr>
    <td width="76" align="center" valign="middle"><img src="assets/education/bits-pilani.png" alt="" height="50"></td>
    <td valign="middle"><strong>BITS Pilani</strong><br>B.E. in Electrical and Electronics, minor in Data Science, 2019 to 2023.</td>
  </tr>
</table>

## Awards

**RU AWS GenAI Health Hack 2025, winner.** Led a nine-person team and built a rubric-based clinical-presentation evaluation API. [Case study](https://axionis47.github.io/portfolio/projects/hackathon-osce-grader.html).

Open to AI engineering and software engineering roles.

[Portfolio](https://axionis47.github.io/portfolio/) · [LinkedIn](https://www.linkedin.com/in/siddharth-yalamanchili/) · [Email](mailto:siddharth.yalamanchili47@gmail.com)

[Repository instructions](AGENTS.md) · [Devicon badge license](assets/tech-stack/LICENSE-Devicon) · [LobeHub badge license](assets/tech-stack/LICENSE-LobeHub)
