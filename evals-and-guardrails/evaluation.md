# Evals

**An AI system scores higher after a change. How do we know whether to release it?**

To answer that, we need to know what the test measured, which tasks improved and whether anything that used to work now fails. Even a real improvement on the test may have little effect on the people using the system.

An **evaluation**, or **eval**, is a way of judging how well a system performs a task. It starts with a description of what the system should do. We observe what it actually did, compare the two and use the difference to decide what to change.

## Evaluation units

Start with **one case**. A case describes a task we want to test. It includes the request, the information available at the start, the actions the system may take and the conditions for success. We also decide how long the system has to finish.

A **run** is one attempt to complete that case. It starts when the system receives the request in the agreed starting state. It ends when the system finishes, declines, encounters an error or reaches the limit. Starting over from the same initial state gives us another run of the same case.

We can now judge what happened. A request may have completed without an error while still failing to achieve its goal. Each requirement we evaluate is a **criterion**. Applying one criterion to one result is a **check**. The person or program performing it is the **grader**, and the decision it records is a **verdict**.

These distinctions matter as soon as we count anything. A **unit** is the thing we count once. A **metric** summarizes a property of those units. In a success rate, an eligible run is one that falls within the scope we agreed to assess. For a rate, the denominator is the group we include and the numerator is the part of that group that met the condition.

The same collection of results can answer several questions. The question determines what belongs in each count.

| What do we want to know? | Count once per | How to calculate the rate |
| --- | --- | --- |
| How often did the system finish the task correctly? | Run | Verified successful runs divided by eligible runs |
| How often did a particular requirement hold? | Run where that requirement applies | Verified passes divided by applicable runs |
| How much could we actually grade? | Applicable check | Checks with a pass or fail divided by applicable checks |

Adding more checks to a run gives us more information about that attempt. It gives us no additional evidence about what would happen on another attempt. To measure task success, decide which requirements must hold together within each run before counting successes.

## What should count as success?

That decision about which requirements belong together is often the hardest part. A task can have many acceptable answers. The same answer can also be accurate, incomplete and expensive to produce. A single score hides which property changed.

Start with the outcome the user needs. Then specify what the system must get right about the subject, what information must support its claims, which instructions it must follow and which actions it may take. Set limits on response time and cost. Decide which requirements are mandatory and where a tradeoff is acceptable.

The next question is what evidence could settle each requirement. A **reference** is an independently established answer, fact or expected result. Some requirements can be checked against a reference directly. Others depend on human judgment or on what happened after the system acted.

| Evidence available | How to grade it | What remains uncertain |
| --- | --- | --- |
| An exact rule or expected result | Run the check in code and compare the result | Whether the rule captures everything that matters |
| Several acceptable ways to answer | Have reviewers assess content against explicit requirements | Whether reviewers interpret the requirements consistently |
| A record of completed work | Inspect the resulting state and any required steps | Whether the outcome helped the user over time |
| Outcomes observed after release | Compare results across comparable groups of users | Whether the change caused the difference without a controlled comparison |

Use the least expensive method that can establish the claim. Save human attention for decisions that require interpretation and for checking the methods used at scale.

**When wording matters.** Exact match asks whether two texts are identical after agreed formatting changes. A token is a piece of text produced by a chosen splitting rule. Token F1 balances how much of the proposed answer appears in the reference with how much of the reference the answer recovered. Count each shared token up to the smaller of its two counts. Double the number of matches and divide by the total tokens in both texts. If both are empty, report that separately.

BLEU emphasizes matching sequences of tokens and penalizes overly short output. ROUGE measures how much reference content reappears through matching sequences. BERTScore compares tokens in context, so it can recognize some paraphrases. All three depend on a reference. Similar wording can preserve a high score even when a decisive fact changes. Check that fact separately.

## Find failures before writing more tests

Some requirements are clear before the system runs. Others become visible only when we see how people actually use it. **Error analysis** is the process of reading individual attempts, identifying what went wrong and deciding which failures deserve a test.

Start with a sample of real requests that you have permission to review. Preserve the wording, ambiguity and missing information. When traffic is scarce, vary topics and user needs independently, then write requests in different voices. Keep deliberately difficult cases separate from the sample used to estimate everyday frequency.

To understand a failure, reconstruct what the system knew at the time. A **trace** is the recorded history of a run. A **span** records one operation within it, from start to finish. Read the request, instructions, information supplied to the model, actions, results and final reply in order. An incomplete trace can leave the cause unknown even when the failure is clear.

First describe each failure in ordinary language. Record what you saw and why it matters. This is **open coding**. Then group related observations by the requirement they reveal. This is **axial coding**. The recurring pattern is a **failure mode**.

A run can have several failure labels. To estimate how often one failure occurs, count affected runs once and divide by all runs assessed for that failure, including passes. To estimate how often anything went wrong, count each affected run once across all labels.

Frequency helps choose what to fix first. Also consider the harm, how easily someone could notice the error and whether its effects can be reversed. Review another batch after revising the categories. A new pattern may expose a requirement the original test suite never considered.

## Build a repeatable test

A failure description becomes useful for testing when two people can apply it independently. A **rubric** is the written rule they use. It defines the requirement, the evidence to inspect, what passes, what fails and when the rule does not apply. Specify what to do when the evidence is missing.

Have two reviewers grade the same items independently. For one criterion, each item gives a pair of verdicts. **Raw agreement** is the share of pairs that match. Reviewers can agree frequently simply because one verdict dominates.

**Cohen’s kappa** adjusts for the agreement expected by chance from two reviewers’ individual labeling rates. Fleiss’ kappa supports multiple ratings per item. Weighted kappa gives different penalties to disagreements on an ordered scale. Agreement measures consistency. Review the disagreements against independent evidence to find out who was right or where the rule was ambiguous.

When the rule changes, save its new version, revisit affected labels and test it on fresh items. Otherwise, a change in grading can look like an improvement in the system.

A **test suite** brings the cases, starting conditions, expected outcomes and grading rules together. Include cases with complete, partial and missing information. Keep difficult groups visible in the results. Report how much was graded alongside the pass rate among graded items. A high pass rate can hide a large group of unresolved cases.

**Repeat the execution as well as the grading.** The same input can produce different results across runs, even with fixed model settings. Reset the starting state and make the same number of attempts, called *k*, for each case.

Two measures answer different questions about those attempts. **pass@k** counts a case as successful if at least one attempt succeeds. **pass^k** requires every attempt to succeed. For each measure, divide qualifying cases by the cases evaluated under that trial schedule. Report missing runs and how timeouts were treated. Comparing two different versions of the system answers a separate question about the effect of the change.

More attempts give the system more chances to succeed once and more chances to fail once. Use the first measure when a successful result can be identified and selected. Use the second when users depend on consistent performance.

## Locate the fault

A failed run tells us that a requirement was missed. To choose a repair, find the earliest point where the system lacked what it needed or made a wrong decision with sufficient information.

A model can write a convincing reply even if it never received the information it needed. Begin by looking at what reached it.

**Retrieval** is the step that selects information for the model. Begin with one search request, or **query**. A reviewer identifies which document sections can answer it. Those relevance judgments let us compare the sections we needed with the ranked list we received. Generating questions from documents can speed up this work, but it can favor unusually clean wording. Check the judgments against real requests.

Here *k* means the number of ranked results we inspect. For these measures, count each document section at its first appearance and then take the first *k* sections. An empty position contributes no relevant result. The right measure depends on how much information the task requires.

| Question for one query | Measure | What it counts |
| --- | --- | --- |
| Did we find any useful evidence? | Hit at *k* | A yes if any of the first *k* results is relevant |
| How much of the available space was useful? | Precision at *k* | Relevant results divided by *k* requested positions |
| How much of the needed evidence did we find? | Recall at *k* | Distinct relevant sections found divided by all known relevant sections |
| How early did useful evidence appear? | Reciprocal rank | One divided by the position of the first relevant result, or zero for a miss |

Average each measure over eligible queries. The averages of hit and reciprocal rank are the **hit rate** and **mean reciprocal rank**. Report questions with no relevant sections separately because their recall has a zero denominator. Missing relevance judgments leave coverage uncertain.

Looking farther down a fixed list can recover more evidence while lowering precision. When some sections are more helpful than others, **normalized discounted cumulative gain** rewards useful results near the top and compares their ranked value with the best possible ordering. It can use yes-or-no relevance labels or give more credit to more useful sections. Changing how documents are split requires a fresh search and compatible judgments.

**Generation** is the step that produces the reply. Break it into claims that can be verified independently. The share of graded claims supported by the supplied information measures **groundedness**. Report ungraded claims separately. A reply with no factual claims has no claim score. Evaluate whether it answered the request even when every stated claim is supported.

Some systems can also act. An **agent** is a system that chooses what step to take next while working toward a goal. A **tool** is a program it can ask to perform a particular operation.

**Tool use** requires another kind of evidence. A tool call starts when the system sends a request to that program and ends with a result, an error or a timeout. Check whether the call was needed and permitted, whether it supplied the required values and whether those values referred to the intended records. A simulated tool can test inputs cheaply. A timeout may leave the effect unknown even though the caller has stopped waiting. To verify a real change, inspect the system that owns the affected records.

The ordered path of actions and results is the **trajectory**. Check that required steps happened in order and that later actions used the right earlier results. Requiring one exact path can reject valid alternatives. Checking only the final state can miss a skipped safeguard.

## Check the judge

Some decisions still require reading and interpreting language. A **model judge** is a language model that applies a rubric to an item. It can reduce the amount of manual review, but its own errors become part of the measurement.

Start with one requirement that human reviewers can apply consistently. Give the judge the relevant context, the rule, the evidence it may use and the verdicts it may return. Require a short reason tied to that evidence. A general template is easy to reuse. A custom rubric can resolve distinctions that depend on the task.

A **pointwise** judgment grades one reply against the rule. A **pairwise** judgment compares two replies. A preference can distinguish close alternatives even when neither is acceptable. Either method can use a reference. A specialized classifier can be faster for a narrow decision, while a prompted judge is easier to revise as the rule evolves.

Keep separate sets of human-labeled items for designing the instructions, improving them and making the final assessment. Keep closely related requests together when splitting the data. Otherwise the final test may reward familiarity with wording the judge has already seen.

To measure errors, decide which outcome the judge should flag. Here a flag means the judge found a failure. A **miss** is a failure it cleared. A **false alarm** is an acceptable item it flagged. For each question below, count the correct decisions in the named group and divide by the size of that group.

| Question | Measure | Group used as the denominator |
| --- | --- | --- |
| How many flags were justified? | Precision | All items the judge flagged |
| How many failures did it catch? | Recall, also called sensitivity | All failures identified by reviewers |
| How many acceptable items did it clear? | Specificity | All items reviewers accepted |
| How often did both verdicts match? | Accuracy | All items graded by both |

A judge that clears everything can have high accuracy when failures are rare. It catches no failures and has no flags from which to estimate precision. Include enough failures to test detection. If you deliberately increase their share, the precision you measure may differ from what reviewers will see in production. Compare the consequences of a miss with the work created by a false alarm before choosing a judge.

Read disagreements to distinguish a judge error from a mistaken human label or an unclear rule. Reverse answer order to test position bias. Check whether length, writing style or model family affects the verdict. A smaller judge can inherit the preferences of the model that trained it. Record the judge version, cost and response time, and repeat validation when the judge changes.

## Follow the service in production

Once a system serves real users, the question shifts from how it performs on selected cases to what happens across actual requests. A single reply rarely contains everything needed to judge a longer interaction. A **user-facing turn** starts when the system accepts one message and ends with a delivered reply or a recorded stop. A **session** groups related turns until the conversation closes or reaches a defined cutoff. The task can span several turns.

Inside a turn, each request to a model is a **model call**. Record the output or the failure of that request. In a system that repeatedly calls a model, a **loop turn** runs from one usable model output to the next in the same sequence, including the actions in between. These boundaries let us distinguish what the user experienced from the work the system performed.

When one agent passes work to another, the transfer is a **handoff**. Check the destination, the information received and whether earlier instructions and permissions survived. Judge completion across the whole task, then trace the first wrong decision. Count later consequences separately so a single routing error does not look like several independent failures.

To isolate a final reply, replay the previous turns and keep them fixed. To compare full conversations, a script gives both versions the same messages but can become unrealistic when replies diverge. An adaptive simulated user can respond to those differences. Its behavior needs validation against real interactions.

**Measure completion before efficiency.** Verify the final outcome and mandatory steps. Assign partial credit only to separable goals. Among successful runs, compare the number of actions on a shortest valid path with the number actually taken. Skipping a prerequisite cannot earn a better efficiency score.

Measure elapsed time from the user’s perspective. Report the median and the 95th percentile, the time by which about 95% of turns have ended. Sum the input and output tokens across model calls and relate the total cost to turns or verified completions. State which denominator you used. Track errors, timeouts, decisions to decline and transfers to human support separately.

Review a random sample alongside flagged, costly or abandoned sessions. Targeted review finds problems quickly. A representative sample helps estimate their frequency. Repeated requests and negative feedback are reasons to investigate. Missing feedback leaves satisfaction unknown. Collect only the records needed for review and restrict access to them.

A **guardrail** can intervene before an action takes effect. Evaluate it on both ordinary requests and deliberate attempts to bypass the rule. Among prohibited proposals, measure the share allowed through. Among permitted proposals, measure the share blocked. Tightening the rule can improve the first rate while making the second worse.

## Regression and rollout

The evidence gathered so far should point to a specific change. If the required information was missing from the approved material, correct that material. If it existed but never reached the model, investigate retrieval. If it arrived and the model ignored it, inspect the instructions and the model’s use of evidence. Enforce mandatory action prerequisites where the action takes effect.

If the required evidence and steps were available and the task still failed, compare models on the same workload. Test changes to how the model selects its output separately, since they can change consistency.

Write down the expected improvement and what must stay unchanged. A **regression** is a loss of behavior that previously worked. Test the targeted failure alongside known successes and critical requirements. Hold the cases, initial conditions, grading rules and trial schedule fixed while changing one part of the system.

Compare the two versions on the same cases. Count improvements, regressions and unchanged results. For paired pass or fail decisions, **McNemar’s test** asks whether changes in one direction outnumber changes in the other beyond what chance might explain under equal direction probabilities. Use independent pairs with one pass or fail per version for each case. Only the pairs that changed contribute evidence to this test. Few changed pairs leave considerable uncertainty even in a large suite.

Read the changed results. Eliminating a particular mistake can raise a score while leaving the task unfinished. Recheck completion, cost and response time before treating the change as an improvement.

Run fast, inexpensive checks on each code change. Schedule slower model grading and human review for broader comparisons and release decisions. Give critical requirements their own release conditions. A high average can coexist with a persistent failure on a mandatory check.

After release, monitor the behavior the change was intended to improve. If a controlled comparison is feasible, randomly assign eligible users to versions, keep each user on their assigned version and compare the same outcome over the same period. Changes in traffic alone can move an uncontrolled before-and-after comparison.

A higher test score supports release when the intended behavior improved, critical requirements still hold and the change stays within the agreed budgets. If evidence for a mandatory requirement is missing, keep that decision open.

When a new failure appears, preserve the evidence, decide what requirement it exposes and add a case that can detect it again. That is how the next evaluation begins. People remain responsible for deciding what counts as success and which risks justify holding back a release.

## References

- [Evaluating AI Systems](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5) and the [companion notebooks](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5/notebooks) cover the progression from failure analysis to release decisions.
- [BLEU](https://aclanthology.org/P02-1040/), [ROUGE](https://aclanthology.org/W04-1013/) and [BERTScore](https://arxiv.org/abs/1904.09675) describe how text comparisons treat overlap and context.
- [Cohen’s kappa](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html), [Fleiss’ kappa](https://www.statsmodels.org/stable/generated/statsmodels.stats.inter_rater.fleiss_kappa.html) and [McNemar’s test](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html) give the assumptions for agreement and paired comparisons.
- [Evaluating code generation](https://arxiv.org/abs/2107.03374) and [τ-bench](https://arxiv.org/abs/2406.12045) explain how repeated attempts measure capability and consistency.
- [Retrieval metrics](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/retrieval_metrics.py) and [ranked relevance](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html) show how cutoffs, ordering and relevance affect search scores.
- [Tool validation](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/tools.py), [stored state](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/store.py) and [automated checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/checks.py) separate permitted inputs, actual effects and grading.
- [Judge implementation](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/judge.py), [judge bias](https://arxiv.org/abs/2306.05685) and [multi-agent failure analysis](https://arxiv.org/abs/2503.13657) cover automated judgment and diagnosis.
- [OpenTelemetry](https://opentelemetry.io/docs/concepts/signals/traces/) explains how spans form a trace. [Arize Phoenix](https://arize.com/docs/phoenix), [Langfuse](https://langfuse.com/docs/evaluation/overview), [Braintrust](https://www.braintrust.dev/docs/evaluate) and [LangSmith](https://docs.langchain.com/langsmith/evaluation) document workflows for reviewing traces and running evaluations.
- [Release checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/scripts/run_ci_evals.py) show how automated tests can block a release.
