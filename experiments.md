# Experiments and engineering decisions

[Profile](README.md) · [All notes](notes.md) · [Projects](README.md#selected-projects)

Use the question to find the report. Check the tested cases and exclusions before applying a result elsewhere. The final two agent studies, E14 and E15, are proposals. Several earlier studies distinguish software checks from live model runs.

[Causal analysis](#causal-workspace) · [FinRAG](#finrag) · [Agent studies](#agent-engineering) · [Ontology and memory](#ontology-context-and-memory) · [Retrieval and models](#retrieval-models-and-serving) · [Other systems](#other-systems-with-inspectable-design-choices)

<a name="causal-analysis-workspace"></a>

## Causal Workspace

**Two programs used the same 451 Senate races and agreed on the estimated effect of narrowly winning an election.** Only one flagged an unusual concentration of races on one side of a tie. The study plan never specified how close to a tie to look for that check. The programs chose different windows and grouped the margins differently. The trace explained the disagreement. Choosing a defensible check still required statistical judgment.

**What I learned**

- **Check how each variable was measured.** In the [retention study](README.md#1-causal-workspace), the source explained that the game counted rounds after assignment. That timing explained why players with zero rounds belonged in the comparison. Keep the source passage with the reviewed definition.
- **Give the agent a smaller job when the application already knows the answer.** One response repeated a citation 723 times. I simplified the tool so the agent supplied a reference and a note. The application looked up the source and checked for duplicates. Replaying that prompt took 689 output tokens, down from 64,601. That comparison covers one interaction.
- **Make the plan specific enough to implement.** Ask the Coding agent to explain each check while the Design agent can still revise it. If a choice like the election window remains unresolved, stop before estimating the effect.
- **Limit what an approval covers.** Tie authorization to the selected data and reviewed context. Let the agent explore only the inputs it needs. A follow-up question can use a saved result for discussion. Running a new study requires fresh authorization.
- **Test the calculation and the conclusion separately.** The election calculation was reproducible, but it treated repeated races in the same state as independent. That assumption matters when estimating uncertainty.

**What the evaluation showed**

In a second trial on ten familiar study questions, a separate calculation reproduced all nine published results. The app withheld one estimate because a required model failed to fit. A model reviewer found that eight of the ten designs met all five scientific criteria. The same studies helped shape the system, so performance on unseen studies remains open.

## FinRAG

**How did Q2 marketing ROI compare with the target?** The report gave a preliminary return of 2.3× in one section and a target of 2.4× in another. FinRAG lets you follow both facts from the first search to the cited answer.

**What I learned**

- **Check what the model received.** A direct keyword search ranked the result first and the target second. With only the first passage, the model declined to answer. With the first two passages from the same ranking, it reported that preliminary ROI fell below target and cited both sources.
- **Inspect the agent’s queries.** In a separate run, the agent copied the example in its instructions and searched for `one focused query`. That search found neither fact. Its follow-up found both. Each search returned six passages. The final list kept them in discovery order, so the target ranked seventh and the result eighth. A five-passage cutoff would exclude both.
- **Locate the gap before searching again.** If the target is already in the results, try reranking or passing more passages to the model. If the target is missing from every result, check whether the user has access and whether another query can find it. A reranker can only reorder the passages it receives.

Both runs used the Marketing role, the same 318 passages, BM25 keyword search and a local Qwen3 1.7B model. The agent had a budget of two searches.

**What the evaluation showed**

In a separate test with 40 questions, hybrid search combined keyword and vector results without an agent. The top ten passages contained at least one required section for 36 questions and every required section for 29. Counting any relevant hit as success would hide seven incomplete results. To test whether follow-up searches help, compare complete coverage at the same cutoff and count the extra calls.

## Agent engineering

[Tool interfaces](wrapping-layer/tool-ergonomics.md#what-the-agent-sees) · [What to record](optimization/multi-agent-coordination.md#what-to-record-in-a-run) · [Recovery](production-and-ops/recovery.md)

Each row gives one decision or observation. The linked record includes its case set, execution status, and limits. [Full E01–E15 index](https://github.com/Axionis47/trajectory-observability-evals/blob/main/EXPERIMENTS.md)

| Study | Detail worth carrying forward |
| --- | --- |
| [E01 · Input contracts](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e01-input-contracts-validation) | A strict schema can block valid work if the emitted records routinely need safe coercion. Strict conditions completed zero tasks in this comparison. |
| [E02 · State ownership](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e02-state-ownership-transitions) | The guarded reducer committed no invalid state. All 135 measured cells still failed the joint task-and-invariant score. Track state protection and completion separately. |
| [E03 · Context selection](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e03-context-selection) | Some selected context omitted a date the task required. All primary tasks failed the application contract. Follow-up field review used AI adjudication. |
| [E04 · Tool surfaces](https://github.com/Axionis47/trajectory-observability-evals/blob/main/experiments/e04-tool-abstraction-model-capability/results/final-population-20261013-v2/CONCLUSIONS.md) | Seven small tools, three grouped tools, and a whole-task tool put different choices in the model. Small tools led for the tested 4B configuration. Grouped stages led for the tested 8B configuration. Inspect argument, order, and recovery failures by case. |
| [E05 · Exact approval](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e05-policy-permission-approval) | Approval can identify the exact action and amount. Binding it to that proposal checks a different property from whether the model proposed a correct action. |
| [E06 · Multimodal artifacts](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e06-multimodal-artifacts) | A filename can point to a changed image. Bind review to the exact image version. The recorded vision qualification and the full comparison have separate statuses. |
| [E07 · Checkpoints](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e07-checkpoint-design) | All 12 measured cells passed. Process-memory, mutable-checkpoint, and versioned-artifact designs repeated 9, 3, and 0 work units, respectively, on one host and model. |
| [E08 · Resume after change](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e08-resume-incremental-recompute) | A saved position can resume work derived from outdated inputs. In the comparable runs, restart and dependency-aware resume passed where saved-position resume failed after changes. |
| [E09 · Cache identity](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e09-cache-correctness) | A filename is a poor cache identity when contents can change. Review the comparable subset and exclusions before making a latency or accuracy claim. |
| [E10 · Queues, workers, and merge](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e10-queue-workers-parallel-merge) | Test whether expired workers can publish separately from whether the merged result is correct. Independent worker output still needs an explicit merge and acceptance check. |
| [E11 · Retrying effects](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e11-idempotent-effects) | A timeout can come after an effect committed. A durable intent key gives software a way to reconcile the retry. The software checks exercised effects. Live proposals in the study were denied before effects. |
| [E12 · First failed boundary](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e12-evaluation-first-break) | Final results, component checks, and ordered traces answer different questions. Original live trajectories were collected. The final calibrated-judge comparison remained open in the published record. |
| [E13 · Schema evolution](https://github.com/Axionis47/trajectory-observability-evals/tree/main/experiments/e13-schema-evolution-replay) | Store the version that gives a number its meaning. Replay can otherwise reinterpret valid old JSON using a newer unit. The published record includes software checks and a prepared live comparison. |
| [E14 · Access on reuse](https://github.com/Axionis47/trajectory-observability-evals/blob/main/experiments/e14-security-isolation-retention/EXPERIMENT.md) | Proposed comparison of checking access at selection versus checking again before evidence enters context. |
| [E15 · Context requests](https://github.com/Axionis47/trajectory-observability-evals/blob/main/experiments/e15-context-hydration-control/EXPERIMENT.md) | Proposed comparison of software-selected context with optional bundles selected by the model. |

Two additional studies isolate evaluation and visibility. In the evidence-review study, two correct decisions failed the citation contract. In the observability software study, structured logs and correlated traces identified the same first observable failure on the authored cases. Error-aware sampling retained the observed errors that the tested head-sampling rule dropped. [Evaluation results](https://github.com/Axionis47/trajectory-observability-evals/blob/main/learning/verticals/evaluation-engineering/LIVE-RESULTS.md) · [Observability results](https://github.com/Axionis47/trajectory-observability-evals/blob/main/learning/verticals/observability-engineering/RESULTS.md)

## Ontology, context, and memory

[Ontology](wrapping-layer/knowledge/knowledge-contracts.md) · [Memory](wrapping-layer/memory.md) · [Testing domain rules](evals-and-guardrails/ontology-evaluation.md)

| Work | Detail worth carrying forward |
| --- | --- |
| [Ten ontology experiments](https://github.com/Axionis47/ontology-research-lab/blob/main/experiments/02-ontology-concepts/README.md) | The ten separate checks covered extracting a triple, updating facts versus definitions, requiring evidence, interpreting scope and expiry, applying authority rules after traversal, requesting a missing value, enforcing a precondition, invalidating stale results, migrating unknown fields, and pinning meaning to a version. All ten synthetic answers passed their supplied reference checks. |
| [Model interfaces and revocation](https://github.com/Axionis47/ontology-research-lab/blob/main/experiments/04-model-consumption/README.md) | Text, records, retrieval, graph queries, and typed functions can all supply useful evidence. In one six-strategy trial, all chose the expected person and two omitted required citations. In a separate run, revocation rejected the proposed pair and recomputation found no valid pair. |
| [AppWorld function repair](https://github.com/Axionis47/ontology-research-lab/blob/main/experiments/01-improvement-loop/README.md) | The first three tasks failed with a missing numeric filter. After a candidate fixed it and passed validation, three later tasks passed the official checks. The run covers one previously exposed task family. |
| [Earlier component and repair experiments](https://github.com/Axionis47/ontology-research-lab/blob/main/experiments/INVENTORY.md) | The inventory preserves cardinality, compaction, native write/readback, selective completion, repair scoring, controller, and policy experiments. For example, the completion checker recorded an unknown result when source coverage was incomplete. |
| [OaK tool and ontology design](https://github.com/Axionis47/ontology-agent-lab) | Local typed functions expose domain operations such as filtering and constraint checks. Prebuilt MCP tools carry out external operations, and their returned observations can inform the next decision. The linked design explains which layer does each job. |
| [Agent memory comparison](https://github.com/Axionis47/agent-memory-comparison/blob/main/docs/FINDINGS.md) | Mem0 retrieved API facts that could later fall out of the active request. ACE supplied workflow advice with mixed repeated outcomes. Trace2Skill advice matched steps on a repeated task. GEPA retained an instruction, with mixed paired results. RecMem preserved useful episode context and also brought in unrelated feedback. The cases show which evidence reached the actor and what it did next. |

## Retrieval, models, and serving

[Retrieval](wrapping-layer/knowledge/retrieval.md) · [Capacity](model/self-hosted-capacity.md)

| Work | Detail worth carrying forward |
| --- | --- |
| [FinRAG](#finrag) | When a question needs several facts, check which ones reached the model. The Q2 example traces two passages, and the 40-question evaluation measures how often hybrid search found all required sections. |
| [Text-to-SQL pipeline](https://github.com/Axionis47/text2sql-pipeline#results) | Plain prompting and retrieval both scored 78.5% in the recorded run. The guardrail condition scored 53.2% and rejected valid SQL. The repair loop recovered some performance. |
| **ETL debugger** (local study) | Distinguish diagnosing an error from producing a fix that passes. The strongest model in the local four-model comparison still fixed 0/3 join-key cases. The local study also recorded a case breakdown and temperature sweep. |
| [Graph recommendations](https://github.com/Axionis47/GAT-Recommendation) | The reduced graph transformer reached 38.28% validation Recall@10. The case study reports 33.10% on the later test split. The gap matters when evaluating a next-item model on later traffic. |
| [LaneGuard](https://github.com/Axionis47/laneguard-conformal) | Training 32 LoRA adapters and the decoder updates 526,338 parameters, 85.8% fewer than full fine-tuning. The [technical guide](https://github.com/Axionis47/laneguard-conformal/blob/main/docs/methodology.md#what-i-trained) separates the parameter count from segmentation accuracy. |
| [vLLM on one L4](https://github.com/Axionis47/vllm-benchmark#benchmark-results) | Eight settings were tested at four concurrent requests. FP8 KV cache reduced streaming p95 latency from 22.41 to 21.95 seconds and moved p50 from 8.67 to 8.80 seconds. Report the distribution and workload together. |
| [Dataset bias reproduction](https://github.com/Axionis47/dataset-bias-reproduction) | The laptop-scale three-way dataset classifier reached 40% versus a 33.33% chance baseline. The measured run makes the compute limit and result explicit. |
| [PageRank performance](https://github.com/Axionis47/pagerank-performance-analysis#key-findings-and-results) | The project measures representation choices and checks rank propagation. The published five-run timing table uses a ten-node graph. |

## Other systems with inspectable design choices

- **AI transformation agent** (local example) exercised 25 synthetic company bundles using canned model replies and a seeded store. That run checked orchestration and budget accounting. The memory contract specifies when a worker's private finding can enter shared state.
- **AI data scientist API** (local example) checks for required sections in a context document before passing validated fields downstream. It records trace IDs alongside typed API artifacts.
- [AgentProbe](https://github.com/Axionis47/AgentProbe) separates scenario simulation, evaluation, and aggregation so the same conversation can be re-evaluated. [PGAI Voice Tester](https://github.com/Axionis47/pgai-voice-tester) uses scenario files and separate audio channels so a reviewer can hear what each side said.
- [Medical education grader](https://github.com/Axionis47/med-ed-op-grader) ties rubric feedback to transcript timestamps. [Reconcile Desk](https://github.com/Axionis47/reconcile-desk#acceptance-cases) publishes acceptance cases for equal amounts with conflicting evidence, manual correction, and interrupted work.
- [Educational intervention analysis](https://github.com/Axionis47/Statistical-Modeling-Final-Project) works through selection bias and compares estimators. [MTO Plot](https://github.com/Axionis47/MTO_Plot) separates relationship-data preparation from interactive inspection.
- [Tweet search](https://github.com/Axionis47/DBMS-final-project), [credit risk](https://github.com/Axionis47/credit-risk-engine), and [customer retention](https://github.com/Axionis47/customer-retention-system) show earlier work on indexing, monitoring, and model-driven decision rules. [More repositories](https://github.com/Axionis47?tab=repositories)

---

[Profile](README.md) · [All notes](notes.md) · [Projects](README.md#selected-projects)
