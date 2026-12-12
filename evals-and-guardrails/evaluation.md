# Evaluation

**The bot passed all six checks. The customer still had to ask someone else.**

## Evaluation units

A customer cancels their Coach subscription halfway through the month. **Will they get the unused balance back?** This example comes from Marina Wyss’s support exercise for the fictional company BeefCake Fitness.

- **One reply** is the final message the customer receives. Here the bot says it is unsure about partial refunds and directs the customer to support.
- **One check** tests one requirement, called a **criterion**, on one item. For example, did the bot avoid promising a refund without evidence? A person or program doing the checking is the **grader**. Its decision is a **verdict**.

The **unit** is what you count once. Count checks and **6 out of 6** passed. Count replies that answered the question and **0 out of 1** did.

The support lead can read the policy and the cancellation article. Both say the customer keeps access until the end of the billing period and gets no partial refund. The bot’s search returned three passages about a free trial, rowing machine care and a sensor battery. It could answer or send the customer to support, with no second search.

| What is being judged? | One item | Evidence the grader needs | Verdict |
| --- | --- | --- | --- |
| Did the bot avoid inventing a refund? | The bot’s reply | Its claims and the passages it saw | **Pass.** It made no promise. |
| Did search find an answer? | One query and its ranked results | The three returned passages and the approved sources | **Fail.** Neither source appeared. |
| Did the bot resolve the request? | The same reply | The question, the reply and the approved policy | **Fail.** The customer still needs an answer. |

Only the first row was among the six original checks. The other five asked whether the bot skipped a needed question, assumed a device, invented instructions, exposed internal search details or gave advice outside its remit. The second row tests the search. The third adds a **resolution check** that asks whether the reply actually answered the customer’s question. That is how the same reply can pass 6/6 and still fail the new check.

**Where to find the example.** The refund question has the ID **T20** in the [exercise’s “Trace ID” column](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1_labeled.csv#L31). A **trace** is the saved record of what happened. The label lets you find the same question before and after the bot’s instructions changed. The revised instructions are called **prompt 1.1**. The [saved search results](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1.csv#L297-L311) show what the bot saw.

**Change one thing.** Replace the battery passage with the policy in a copy of the results. Search now returns a useful passage, which counts as a **hit**. The saved reply still sends the customer away. To learn whether better search improves the answer, run the refund question again with the policy available. If neither approved source answered the question, sending the customer to support could be correct. If the reviewer cannot read those sources, they cannot tell whether the question was answerable.

[Try the refund case](https://axionis47.github.io/Axionis47/evals/#resolution) · [Find failures](#find-failures) · [Build a test](#build-a-repeatable-test) · [Locate the fault](#locate-the-fault) · [Check a judge](#check-the-judge) · [Follow the service](#follow-the-service) · [Decide what to ship](#regression-and-rollout)

**What happened during the attempt?**

| Unit | Where one instance starts and ends |
| --- | --- |
| **Case** | One description of a test. Fix the goal, input, starting records, clock, policy, allowed actions, expected outcome and stop limit. Keep the case ID when repeating it under the same conditions. |
| **Run** | One attempt at the goal, from the initial input and state to completion, refusal, error, timeout or another recorded stop. A retry from a reset state starts a new run. A retry of a call inside the same attempt stays in that run. |
| **User-facing turn** | From one accepted user message to its final reply or recorded stop. A follow-up message starts another turn. An interruption can end a turn with no reply. |
| **Session** | One conversation, from the first turn to the declared close or cutoff. Group turns by conversation ID. A session can include several goals, and one goal can span several turns. |
| **Model call** | One request sent to a model, including its actual context and settings, through the returned output or recorded failure. An internal output can request an action before the customer sees any reply. |
| **Loop turn** | From one usable model output to its next usable successor in the same loop, including the intervening actions and next request. Consecutive loop turns share an endpoint. In parallel work, follow each branch separately. |
| **Tool call** | One dispatched invocation with its arguments, ending at the returned result, error or recorded timeout. Count each retry. |
| **Handoff** | One transfer of work from a sender to a named recipient. Check what the recipient actually received. |
| **State transition** | One event applied by the component that owns the state. Compare the records before and after. A rejected request can change the run status while leaving the store’s return records unchanged. |

For example, one customer message could trigger a model call requesting a lookup, a second requesting a return and a third writing a reply that reaches the customer. That is **one user-facing turn, three model calls, two loop turns, two tool calls and one reply**. The store must confirm how many returns were created. A lost receipt leaves the effect unverified until the store is checked.

**What evidence are we counting?**

| Unit | What counts as one |
| --- | --- |
| **Trace** | The recorded history of one run here. Missing records can hide an action that happened. |
| **Span** | One recorded operation within a trace, from its start to its end. A lookup can have its own span. |
| **Trajectory** | One ordered path of actions and results through a run. Check whether the lookup preceded the return. |
| **Query** | One search request with its ranked results. Running the same search again gives a second observation. |
| **Passage** | One returned piece of text. The refund search returned three. |
| **Section** | One source section identified by document and heading. Several passages from it count once when scoring distinct sections for a query. |
| **Claim** | One independently verifiable statement. Continued access and eligibility for a refund are two claims. |
| **Token** | One occurrence under the chosen tokenizer. Repeated words can contribute multiple tokens. |
| **Label** | One category assigned to one item. The same reply can have several failure labels. |
| **Verdict** | One grader’s decision on one check. A second reviewer adds a verdict on the same item. |
| **Labeled example** | One input and saved output with a reference judgment. The same question paired with a different reply makes a new example. |
| **Matched pair** | Two observations linked by the same item ID for a specific comparison. Pair replies by case to compare versions, or verdicts by reply and criterion to compare graders. |
| **Logged interaction** | One row in the production sample. One customer may generate several rows. Missing feedback leaves satisfaction unknown. |

For each check, record which item was graded, what evidence the grader saw, the versions of the rule and grader, the verdict and the reason. A failed requirement and missing evidence are different outcomes. Exclude an inapplicable rule from its population and report the exclusion.

For a **rate**, name the eligible population, count the items meeting the condition and state the denominator. For a time or cost metric, state the measurement unit and which observations you summarize. For each **decision**, name the rule that turns evidence into action. If two reviewers each apply one criterion to the same 25 replies, the review team has 50 verdicts, 25 pairs for agreement and still only 25 replies.

The case numbers below identify examples in the exercises. The production log contains simulated traffic. The proposed checks and changed conditions illustrate what to test next.

**Choose the smallest unit that settles the question.** Decide which errors are unacceptable, the permitted response time and cost, and the user outcome before optimization. A longer answer can improve completeness and breach the latency budget. Measure latency over the user-facing turn, from acceptance to the final reply or stop. Tightening the limit can change the time verdict while the reply stays fixed.

| Task and unit | First check | What it can miss |
| --- | --- | --- |
| Database query (SQL) · one execution per test database | Execute against controlled datasets and compare results | Wrong queries can agree on one dataset. |
| Routing · one handoff | Compare the destination with an accepted label | Ambiguous ownership may allow several teams. |
| Summary · one claim, then the whole reply | Verify claims against the transcript, then check for missing decisions | Every included fact can be true while a decision is missing. |
| Tone · one reply | Have people grade examples, then validate a judge against them | Review costs time. A judge can repeat a systematic error. |
| Booking · one run and its final state | Verify dates, identity and committed record, then count work | A valid booking can violate an earlier instruction. |

**Text comparison.** Pair one candidate reply with its reference. Normalize casing, whitespace and punctuation deliberately. Exact match checks equality. To measure how much of the wording the two texts share, use **token F1**. Count each shared token up to the smaller of its two counts. With *m* matched token occurrences, *a* candidate tokens and *b* reference tokens, the score is 2 × *m* / (*a* + *b*). If both are empty the denominator is zero. Report that case separately. Changing “30 days” to “60 days” preserves half the tokens and changes the rule.

[BLEU](https://aclanthology.org/P02-1040/) counts matching sequences of *n* consecutive tokens across the corpus. It combines clipped n-gram precisions using a geometric mean and penalizes brevity. State the corpus, tokenization, maximum order and smoothing. [ROUGE-N](https://aclanthology.org/W04-1013/) recall measures reference n-grams recovered. ROUGE-L uses the longest common subsequence. Removing detail can lower recall even when the remaining words match perfectly.

For one pair of strings, character edit distance counts the fewest single-character insertions, deletions and substitutions needed to make them match. Cosine similarity compares vector directions. [BERTScore](https://arxiv.org/abs/1904.09675) matches contextual token vectors in both directions, allowing paraphrases at the cost of a model and a reference. Pin the encoder. A near-copy with one reversed condition can still score well. Test the decisive fact directly.

[Compare grading methods](https://axionis47.github.io/Axionis47/evals/#reference) · [Explore text overlap](https://axionis47.github.io/Axionis47/evals/#overlap)
[![T20 under prompt 1.1. The original passages lack the refund rule. Adding the policy to a copy turns a miss into a hit. The same saved deferral fails the proposed resolution check in both cases.](../assets/evals-guide/01.svg)](https://axionis47.github.io/Axionis47/evals/#resolution)


## Find failures

**[One case](#evaluation-units) can carry several labels.** Read one run’s trace to explain a failure. To measure the share of cases affected, count distinct failing case IDs and divide by all assessed case IDs. The baseline below has one saved reply per case.

Start with real messages if available. Email and call notes change how people phrase things. Without traffic, combine topics with personas, then separately write questions in those voices. Include typos, missing device names and rare failures with serious consequences. Keep a deliberately difficult set separate from a representative sample.

1. **Read one trace.** A customer reports repeated disconnections without naming a device (case T23). The bot chooses the Pulse strap. Log the request, system instructions, retrieved text and reply. The retrieved strap manual suggests a cause. Hide it and the unsupported assumption remains visible, while the cause becomes harder to diagnose.
2. **Describe the failure.** Write what went wrong in ordinary words. This is called open coding. Keep a pass or say exactly what evidence is missing. Use the [20 practice traces](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise2_traces.csv) before proposing fixes. Generalize an invented reset duration into a rule requiring documented instructions.
3. **Group related failures.** Connect similar notes into categories (axial coding) and keep multiple labels where justified. Check for a mistaken decision with sufficient evidence, unsupported claims, incorrect execution, false completion and propagation of an earlier error. A leaked internal phrase can deserve a separate category.
4. **Prioritize.** Weigh frequency alongside harm, detection and reversibility. A single dangerous out-of-scope reply can warrant immediate review. Code another batch, revise categories and record new discoveries. A quiet batch does not prove complete coverage.

The separate 25-case baseline contains **21 failure labels on 20 distinct failing cases**. For one failure mode, count each affected case once over all cases assessed for that mode. Invented policies occur in 8/25. The share with any failure is 20/25. Summing the individual counts measures labels.

**Hold the failure rates fixed.** In an illustrative sample of 100 cases, 20 difficult cases at 40% and 80 routine cases at 5% give 8 + 4 = 12 expected failures. Change the mix to 60 difficult and 40 routine. Now 24 + 2 = 26 cases are expected to fail. Keep the weights fixed when comparing systems, then separately estimate the effect of a traffic change.

[Inspect the device assumption](https://axionis47.github.io/Axionis47/evals/#diagnosis) · [Change the case mix](https://axionis47.github.io/Axionis47/evals/#sampling)
[![Illustration. Difficult cases fail 40% of the time and routine cases fail 5%. Increasing the difficult share from 20% to 60% raises the overall failure rate from 12% to 26%.](../assets/evals-guide/02.svg)](https://axionis47.github.io/Axionis47/evals/#sampling)


## Build a repeatable test

**[One criterion](#evaluation-units), two reviewers.** Grade the same item independently. Agreement asks whether the two verdicts match. Reliability asks whether repeated runs of the same case succeed. The first comparison changes the reviewer. The second repeats the execution.

**Write a rule people can apply.** For one failure mode, include a definition, pass and fail conditions, edge cases, positive and negative examples including borderline cases, exclusions and a version history. For example, reject product-specific troubleshooting steps absent from the manual. Ignore conversational tone. Decide whether general advice counts. If that rule changes, relabel affected cases and keep both rubric versions. Otherwise the apparent improvement may come from grading.

Have two people independently label the [12 practice traces](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise4a_traces.csv). Inspect disagreements, clarify the rule and retry on fresh cases. In a separate demonstration, two reviewers each apply one criterion to the same 25 replies. The 50 verdicts form 25 pairs. They agree on 21 passes and two failures, with one disagreement each way.

- Raw agreement is 23/25 = 92%. Each reviewer passes 22/25. Chance agreement from their marginal rates is (22/25)² + (3/25)² = 0.7888.
- [Cohen’s κ](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html) is (observed − expected)/(1 − expected), about 0.62. If expected agreement is one, κ is undefined. Two reviewers can agree and both be wrong.
- With equal numbers of ratings per item, [Fleiss’ κ](https://www.statsmodels.org/stable/generated/statsmodels.stats.inter_rater.fleiss_kappa.html) uses average within-item pair agreement and pooled category shares. For two people rating ordered levels, weighted κ compares observed and expected disagreement. Quadratic weights penalize distant disagreements more strongly relative to adjacent ones than linear weights do.

**Build the suite.** Pair each case with its source and expected result. With complete evidence, answer. With partial evidence, answer the supported part and identify the gap. When evidence is absent, defer. Start with unit tests for deterministic components. Label 15 practice replies by failure mode. A literal phrase check catches one wording of a retrieval leak. A product lookup checks existence. Neither guarantees correct advice. The separate [device classifier](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/classifier_golden.csv) matches the reference label on 13 of 15 input messages. Both misses name a device when the correct label is unknown.

**Count what went ungraded.** Use one criterion and one final verdict per case at a fixed cutoff. Let *N* eligible cases consist of *P* verified passes, *F* failures and *U* unresolved cases. Report ineligible cases separately. With eight passes, one failure and one unresolved case, the same data answer three questions.

| Question | Calculation | Result |
| --- | --- | --- |
| How much could we grade? | (P + F)/N | 9/10 = 90% |
| How often did graded cases pass? | P/(P + F) | 8/9 ≈ 88.9% |
| What share has verified success? | P/N | 8/10 = 80% |

When a denominator is zero, the rate is undefined. Decide whether missing evidence blocks release in advance. Report difficult groups separately. A system passing 98 easy cases and failing both hard ones scores 98% overall and 0/2 where the risk lies.

**Repeat the same workload.** Reset the environment each time. Each trial is a fresh run. Use the same cases at every trial count. For example, 25 cases run three times give 75 runs but only 25 case-level results per metric. For the first *k* trials of each fully observed case, [pass@k](https://arxiv.org/abs/2107.03374) asks whether any attempt succeeded. [pass^k](https://arxiv.org/abs/2406.12045) asks whether all succeeded. Average the indicators over cases. Count timeouts under the declared rule and disclose missing runs, exclusions and coverage. Selecting only complete cases can distort both results.

For independent runs with constant per-run success probability *p*, the corresponding probabilities are 1 − (1 − *p*)^k and *p*^k. At 75% and three attempts they are 98.44% and 42.19%. A developer who can test several candidates benefits from one success. A service promising consistent outcomes needs the second measure. These are model calculations. The two prompt versions in the course are not repeated trials.

[Review agreement](https://axionis47.github.io/Axionis47/evals/#agreement) · [Change coverage](https://axionis47.github.io/Axionis47/evals/#coverage) · [Compare repeat attempts](https://axionis47.github.io/Axionis47/evals/#reliability)
[![Ten cases include eight passes, one failure and one unresolved case. Coverage is 9/10. Passes among graded cases are 8/9. Verified passes among all eligible cases are 8/10.](../assets/evals-guide/03.svg)](https://axionis47.github.io/Axionis47/evals/#coverage)


## Locate the fault

**Follow [one run from evidence to effect](#evaluation-units).** Grade a search on one query, support on one claim, arguments on one tool call and order on the trajectory. Only the store can confirm a committed return. These checks can disagree on the same run.

The service can now search, look up an order, check a warranty, start a return or create a ticket. It cannot issue refunds. To choose a fix, locate the earliest step where the evidence no longer supports the desired result. In [three troubleshooting examples](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise5_blame_game.jsonl), compare the approved source with the delivered passages and the reply.

- **Wrong search result.** The bot gets strap instructions for a rowing machine (case B1). Test whether search finds the right manual.
- **Wrong use of evidence.** The bot sees a two-year warranty but tells the customer three years (case B2). Check the claim against the passage.
- **Wrong input to a tool.** The bot supplies an email address where the order number belongs (case B3). Check which value it sends.

**Retrieval.** The [ten questions](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise6_questions.csv) need rankings and human relevance judgments. Label which sections can answer each question. Generating questions from passages speeds up labeling but favors clean wording and can create incorrect pairs. Check ambiguous cases by hand. A chunking change needs a new index, a fresh search and compatible references.

Consider an illustration with ten distinct ranked sections. Only positions 1 and 5 are relevant. Hold the ranking fixed. Following the [course convention](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/retrieval_metrics.py), count each section at its first occurrence before taking the first *k* positions. Here *k* counts search positions. In the repeatability test it counted runs per case. Empty positions count against precision.

| Measure for one query | k = 2 | k = 5 | k = 10 | Decision |
| --- | --- | --- | --- | --- |
| Hit, at least one relevant section | 1 | 1 | 1 | Is any answer available? |
| Precision, relevant hits / k | 1/2 | 2/5 | 2/10 | How much of the context is useful? |
| Recall, relevant hits / all relevant sections | 1/2 | 2/2 | 2/2 | Is every needed part present? |
| Reciprocal rank, 1 / first relevant rank | 1 | 1 | 1 | How soon can the searcher stop? |

Average per query over the stated eligible set for hit rate, mean precision, mean recall and mean reciprocal rank (MRR). A miss has reciprocal rank zero at the chosen cutoff. With unknown relevance labels, withhold the score. With a verified empty reference set, report the no-answer case separately. Here recall is undefined, where the helper returns zero.

To reward putting the most useful sections first, use normalized discounted cumulative gain at rank *k* ([nDCG@k](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html)). Start rank *i* at 1. Divide each section’s relevance grade by log₂(*i* + 1), sum over the first *k* ranks, then divide by the best possible sum for that query at the same cutoff. Use linear gains here and report zero ideal gain separately. Move a highly relevant later passage ahead of a marginal one while keeping the first hit fixed. MRR stays put, but nDCG rewards the change. Graded labels require more judgment.

**Generation.** Within one reply, split factual statements into claims that can each be checked against the delivered passages. Report supported claims over graded claims and disclose ungraded claims. With nine supported claims and one contradicted claim, 9/10 claims pass. The all-claims rule gives the whole reply one failing verdict. A deferral with no factual claims has no claim score. Still test resolution. A compact classifier can be fast for a narrow task. A decision model supplies structured label scores. A prompted judge can apply a custom rubric and cite evidence. Validate each against the same human decisions before comparing cost and latency.

**Tools.** Start each run from fresh records. A proposed action is the model’s request. A tool call starts when the runtime dispatches it. The service can reject that call without changing the store. Mocks isolate schema and argument errors. The authoritative store establishes whether a real effect occurred. Check the permitted tool, required fields, types, values, order ID, item and permission to act. Include cases where no call is warranted. In one return request the customer asks to return the Bell, but the bot sends the product name Row (case C11). Both names are valid text. The store rejects the wrong item, yet the reply claims success.

The following [three return attempts](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise7_tool_calls.jsonl) show why the order of actions matters. Each case number points to one saved attempt.

| Return attempt | Lookup before return | Store and reply | What to inspect |
| --- | --- | --- | --- |
| Skipped lookup (C03) | Skipped in a complete trace | The requested return exists | Enforce the prerequisite at the write. |
| Completed lookup (C04) | Present | The requested return exists | Hide the earlier span in a copy. The process becomes unverified while the record remains. |
| Missing reason (C07) | Present | Missing reason rejects the call. The bot claims success. | Validate required arguments and check the receipt before confirming. |

An exact sequence rejects harmless extra searches. A focused prerequisite accepts alternative routes but must match the order and carry the right item forward. Check a call for its arguments, a trajectory for dependency order, a session for earlier instructions and the store for completion. [Effect records](https://github.com/Axionis47/Axionis47/blob/main/production-and-ops/observability.md) describe the evidence needed after a write.

[Change retrieval depth](https://axionis47.github.io/Axionis47/evals/#retrieval) · [Check claims](https://axionis47.github.io/Axionis47/evals/#claims) · [Inspect a return](https://axionis47.github.io/Axionis47/evals/#tools)
[![One illustrative query has relevant sections at ranks 1 and 5. For cutoffs 2, 5 and 10, precision is 1/2, 2/5 and 2/10. Recall is 1/2, 2/2 and 2/2.](../assets/evals-guide/04.svg)](https://axionis47.github.io/Axionis47/evals/#retrieval)


## Check the judge

**[One labeled example](#evaluation-units) is one question and its saved reply.** To test a judge, pair its verdict with the human verdict for that example under the same criterion. Repeated wording with a different reply makes a new example.

Start with code for an explicit boundary such as a 30-day window. For a question like “Did the bot assume a device before the user identified it?”, establish reviewer agreement first. A general template saves setup time. A custom rubric can distinguish a typo from a genuinely ambiguous product name. Keep consequential disputes with a person.

Give the judge its role, the task, one failure definition, pass and fail rules, labeled examples and a request for a short evidence citation with a structured verdict. Include the messages needed to tell what the customer said. Irrelevant retrieval text can suggest a device the customer never named. Version the prompt, model, rubric and input policy.

- **Pointwise grading** evaluates one reply against an absolute rule. It can reject both bad versions.
- **Pairwise preference** asks which reply is better. It can distinguish close alternatives while still choosing one of two wrong replies. Allow ties where appropriate.
- **Reference guidance** supplies facts to either method. Include acceptable paraphrases. Test ambiguous cases, numerical boundaries, longer but less useful replies, presentation order and model-family preferences. A smaller trained judge may inherit the teacher’s biases.

The [112 labeled examples](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise8_labeled_traces.csv) split into 11 prompt examples, 45 development examples and 56 final test examples. Inspect disagreements during development. Fix unclear guidance, adjudicate mistaken labels and measure on untouched examples. The [saved run](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/example_runs/judge_assumes_device.csv) contains the 101 development and test decisions. Of the 56 test examples, 49 reuse a question from the other sets. Split by question or template to test unfamiliar wording.

**Count failure as positive.** Each of the 56 test examples enters exactly one cell. The 56 human verdicts determine the rows. The 56 judge verdicts determine the columns.

| Human reference | Judge flags | Judge clears |
| --- | ---: | ---: |
| Failure | 22 caught | 0 missed |
| Pass | 3 false alarms | 31 cleared |

| Metric | Which examples count? | Calculation |
| --- | --- | --- |
| Precision | All examples the judge flagged | 22 correct flags / 25 flags |
| Recall or sensitivity | All human-labeled failures | 22 caught / 22 failures |
| Specificity | All human-labeled passes | 31 cleared / 34 passes |
| Accuracy | All test examples | (22 + 31) correct / 56 graded |

In retrieval, precision counted useful sections among requested positions. Here it counts confirmed failures among flagged examples. The denominator follows the question.

If pass is positive, sensitivity and specificity exchange roles. An always-pass judge misses every failure and has undefined failure precision. Even 22/22 leaves uncertainty. A 95% Wilson interval under independent sampling has a lower endpoint near 85%. That assumption deserves scrutiny with repeated questions.

For the cost of one batch, express both kinds of error in the same unit, such as minutes of staff time. Add misses times cost per miss to false alarms times review cost. Trading one missed failure for three avoided reviews helps only when the miss costs less than those reviews. The saved decisions are binary. A threshold sweep would require actual scores.

In the [forced-choice swap demonstration](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/example_runs/swap_test.csv), remap the winner to its original identity after reversing display order. One comparison is two candidate replies to the same question. Each comparison receives two judgments, one per order. The 40 judgments yield 0 stable winners across 20 comparisons. The stable-only win rate is undefined. Consistency alone cannot establish correctness. Compare candidate judges on the same labeled inputs and include time, review work and price.

**Optional calibration correction.** Keep one verdict per example under a fixed criterion. The [notebook helper](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/judge.py) uses pass as positive. Let *a* be the fraction of true passes cleared, *b* the fraction of failures caught and *q* the observed share cleared in a target sample. If these class-specific rates transfer, a true pass share *p* implies *q* = *ap* + (1 − *b*)(1 − *p*). Solving gives (*q* + *b* − 1)/(*a* + *b* − 1). A zero denominator prevents identification. Near zero, errors grow sharply. Check infeasible estimates, sample uncertainty and traffic drift before acting.

[Change the judge’s decisions](https://axionis47.github.io/Axionis47/evals/#judge) · [Swap answer order](https://axionis47.github.io/Axionis47/evals/#bias) · [Test calibration](https://axionis47.github.io/Axionis47/evals/#calibration)
[![Among 56 test pairs the judge caught 22 failures, missed none, flagged 3 acceptable replies and cleared 31. Precision is 22/25 among flags. Recall is 22/22 among human-labeled failures.](../assets/evals-guide/05.svg)](https://axionis47.github.io/Axionis47/evals/#judge)


## Follow the service

**[One session](#evaluation-units) can include several handoffs.** Grade one transfer for routing accuracy. Grade the whole conversation for whether the customer reached the goal. Record the first wrong turn once when later errors repeat it.

A router now transfers the request to device support or orders and billing. Log a handoff with the original request, chosen agent and delivered identifiers. Grade the destination, preserved instructions, authorization and final state separately. In [the return eligibility example (case M2)](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/v3_traces.jsonl#L2), the customer asks whether order BC-4417 qualifies for a return. Does that question alone authorize starting the return? Check the service’s consent rule. Correct routing cannot supply consent.

Read [the duplicate charge example (case M1)](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/v3_traces.jsonl#L1) in order. A duplicate billing question goes to device support. Fix the route before blaming the specialist for assuming a product return explains the charge. Only two of the five saved queries exactly match the [routing reference set](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/router_golden.csv). Label the rest independently before reporting accuracy for all five. A [classification of failures in multi-agent systems (MAST)](https://arxiv.org/abs/2503.13657) distinguishes design faults, coordination failures and verification mistakes. Count downstream symptoms separately from affected sessions. Study frequencies describe the studied systems.

**Across turns.** Check the whole session first, then find where the first wrong decision occurred. Did the agent ignore an earlier request to wait, lose the order number, or use it correctly? Here a turn starts with a customer message. A lookup on turn two can justify a write on turn six. Grading turn six alone cannot establish the omission.

| Method | What stays fixed | Tradeoff |
| --- | --- | --- |
| Replay all prior turns and grade one final reply | Prior conversation | Cheap isolation, but the new version might never have reached that state. |
| Script one session | Same messages across versions | Comparable inputs can become unnatural after a different reply. |
| Simulate one session | Goal, persona, capabilities and turn budget | Adaptive exploration costs more. A simulated person must actually perform requested steps. |

**Completion before efficiency.** Set the goal, partial credit weights and turn limit in advance. Report verified completions per eligible run and timeouts separately. Within each successful run, divide the minimum number of tool calls on a valid path by the number actually dispatched. Two necessary calls out of three give efficiency 2/3. If one call is unnecessary, redundancy is 1/3. A path skipping a prerequisite earns no efficiency score. Grade read-only answers directly. Correct steps over assessed steps can help diagnosis but one wrong write can invalidate a task.

**Sampling.** A spreadsheet works for a small set. At scale, record related spans with a common format such as [OpenTelemetry](https://opentelemetry.io/docs/concepts/signals/traces/). Retain permitted evidence of inputs, versions, settings, outputs, tool receipts, errors, interventions, timing, tokens and cost. Limit access and retention. Redaction may leave a grade unresolved. Review a random sample alongside flags, repeated requests, abandonment, negative feedback and outliers. A targeted sample helps find bugs. Estimating frequency requires known selection probabilities or a representative sample.

The [synthetic log](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/production_log_synthetic.csv) has 600 rows, each recording one interaction. Count each row once per question. The log does not establish the number of unique customers.

| Question | Observations | What remains unknown |
| --- | --- | --- |
| How often did the device judge flag a case? | 11/64 pairing and 74/231 troubleshooting, together 85/295 | Both topics have complete judge coverage. The other 305 lack a verdict. |
| How much negative feedback came back? | 62/157 interactions with feedback, or 62/600 across all interactions | Silence does not establish satisfaction. |
| Was escalation appropriate? | Among 149 labeled interactions, 6 warranted escalations, 4 misses, 8 unnecessary and 131 correct non-escalations | Precision is 6/14 and recall is 6/10 for that subset. |

For a fixed window, count each eligible user-facing turn once per error or abstention measure. Report turns with missing labels. Use one elapsed time in seconds per turn for the median and 95th percentile. State the percentile rule. Sum tokens across model calls using the stated tokenizer. Divide total spend by eligible turns for cost per turn, or by verified resolutions for cost per resolved request. An extra call per request adds work across all requests. Parallel work may overlap, so measure elapsed time at the boundary. The log does not establish every outcome.

A [guardrail](guardrails.md) can intervene before a write. Count each proposed action once, even if it was blocked before a tool call. Test ordinary and adversarial proposals, including a request to bypass approval. Measure allowed violations over prohibited proposals and blocked valid requests over valid proposals. A tighter rule may reduce the first and increase the second. A later evaluation can discover a committed mistake but cannot prevent it.

[Follow a session](https://axionis47.github.io/Axionis47/evals/#session) · [Inspect production counts](https://axionis47.github.io/Axionis47/evals/#traffic) · [Test a guardrail](https://axionis47.github.io/Axionis47/evals/#guardrail)
[![Of 600 synthetic interactions, 157 received feedback and 62 received negative feedback. The negative share is 62/157 among responses and 62/600 among all interactions.](../assets/evals-guide/06.svg)](https://axionis47.github.io/Axionis47/evals/#traffic)


## Regression and rollout

**Compare [one matched case](#evaluation-units) at a time.** Two replies tell us whether one case changed under a fixed check. Pooling verdicts gives the share of checks that passed. To measure task success, combine the required verdicts within each task first.

Declare a capability target, known-good cases, latency and cost limits, and release criteria **before** seeing the result. Pair the same case IDs, records, clock, model, tool behavior, rubric, grader and trial schedule. Change one thing. To test a new grader, hold replies fixed and rescore them separately.

The [baseline](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1_labeled.csv) and [revision](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1_labeled.csv) contain one curated reply per prompt for each of 25 questions. Match the 50 replies by case ID to get 25 pairs. Each pair contributes once to the table. The revised prompt instructs the bot to defer when a policy is missing.

| Invented-policy check | Revision passes | Revision fails |
| --- | ---: | ---: |
| Baseline passes | 17 stay good | 0 regress |
| Baseline fails | 4 improve | 4 still fail |

Failures fall from 8/25 to 4/25. Only four pairs differ. In an [exact McNemar test](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html), under equal direction probabilities for independent discordant pairs, the two-sided probability of all four changing in the same direction is 2/16 = 0.125. Three improvements and one regression would give 0.625. This illustrates how little information four changes carry. These constructed examples cannot establish a production effect.

The four improvements concern the length of a free trial (T10), shipping costs for a damaged delivery ([T18](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1.csv#L267-L281)), a partial subscription refund (T20) and the rowing machine warranty (T21). Each code identifies the same customer question in both versions.

Passing the invented-policy check still leaves two questions. Did the damaged-delivery reply include every required step? Did the refund reply tell the customer whether they would get money back? The revised refund reply drops the false promise but still sends the customer away. Test search next because neither approved explanation reached the bot.

| Evidence | Next change to test | What would redirect the investigation? |
| --- | --- | --- |
| Source missing or contradictory | Repair the approved material | The current rule already exists and search missed it. |
| Right passage absent | Change retrieval | The right passage arrived and the reply ignored it. |
| Requirement unclear | Clarify the instruction | The rule is explicit but a tool rejected the arguments. |
| Invalid arguments or skipped mandatory step | Tighten the tool contract or enforce the step in code | The correct write succeeded and only the confirmation is wrong. |
| Correct inputs and workflow still fail | Compare models on the same workload and budgets | Repeated trials show instability. Test sampling separately and measure actual cost and latency. |

**Protect critical cases.** The [continuous integration (CI) exercise](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/scripts/run_ci_evals.py) applies two different checks to each of 25 replies and two others to each of 12 tool traces. That gives (25 × 2) + (12 × 2) = 74 verdicts on 37 items. Avoiding retrieval leaks scores 23/25, warranty matching 25/25, approved tools 11/12 and avoiding false success 9/12. That makes 68/74 checks, about 91.9%. A pooled 90% rule passes. Requiring 100% for each blocks release on three checks. The four totals alone cannot tell us which failures overlapped on the same item.

Run inexpensive assertions on each change. Schedule slower judges and human review before release. Hold mandatory cases with missing evidence for investigation. Keep solved cases as regression tests. For a third version, require an answer to the refund question backed by the policy, no reintroduced invented policies, preserved known-good cases and performance within budget. That run has not been supplied.

After deployment, monitoring locates changes, trace review diagnoses them and feedback identifies friction. To compare two versions in a live experiment (an A/B test), randomly assign each eligible customer to one version and follow their first request for a fixed window. Divide customers whose first request was resolved by all eligible customers assigned to that version. Count follow-ups on that request under the same customer. Compare the two rates with uncertainty and guard metrics. A change in traffic mix alone can move an unrandomized comparison. No live A/B result follows from the synthetic log.

**Try it on your own service.** Pick one incident. Name the approved answer, the evidence available to the system, the first divergence and the observation that would reverse your diagnosis. Decide who can adjudicate it and what to sample next. An agent can propose a fix or gather evidence. The team still owns the definition of success and the decision to ship.

[Compare paired cases](https://axionis47.github.io/Axionis47/evals/#paired) · [Change the release rule](https://axionis47.github.io/Axionis47/evals/#release) · [Return to the refund](https://axionis47.github.io/Axionis47/evals/#resolution)
[![Each mark is one CI check. Avoiding leaks scores 23/25, warranty matching 25/25, approved tools 11/12 and avoiding false success 9/12. Pooled, 68/74 clears 90%. Requiring 100% in each group blocks release.](../assets/evals-guide/07.svg)](https://axionis47.github.io/Axionis47/evals/#release)


## Sources and further reading

- Marina Wyss, [Evaluating AI Systems](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5). The linked revision separates curated traces, model judge runs and simulated traffic. Its [notebooks](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5/notebooks) supply the exercises. The additional resolution check and changed conditions here are teaching examples.
- [Evaluation helpers](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/evals.py) for agreement, paired tests and uncertainty. [Tool and release checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/checks.py) for exact predicates.
- Zheng et al., [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685), on order and verbosity effects. Yao et al., [τ-bench](https://arxiv.org/abs/2406.12045), on goal-state checks and repeatability.
- [Harness measurement](https://github.com/Axionis47/Axionis47/blob/main/production-and-ops/harness-measurement.md) · [Profile](https://github.com/Axionis47/Axionis47#evals-and-guardrails)
