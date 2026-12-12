# Evaluation

A customer cancels Coach halfway through a month. Will they get the rest of their money back? The revised support bot sends them to a human. It passes all six checks in the [course data](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1_labeled.csv). **Which check would have caught the unanswered question?**

The support lead can inspect the full policy. The bot got three passages about the free trial, rowing machine care and a sensor battery. Neither the cancellation article nor the policy reached it. Both say the customer keeps access through the billing period and gets no partial refund. The lead has to decide whether to ship this change, improve search or rewrite the prompt again.

[Try the refund case](https://axionis47.github.io/Axionis47/evals/#resolution) · [Find failures](#find-failures) · [Build a test](#build-a-repeatable-test) · [Locate the fault](#locate-the-fault) · [Check a judge](#check-the-judge) · [Follow the service](#follow-the-service) · [Decide what to ship](#regression-and-rollout)

The examples follow Marina Wyss’s fictional BeefCake Fitness service from document search to actions and specialist handoffs. The case numbers refer to curated exercises. The production log is synthetic. Calculations on those records describe those examples. Proposed tests and illustrations are identified separately.

## Evaluation units

- **One response.** Grade the final reply to one accepted customer message, from receipt through the reply or a recorded stop. For the refund question, the unit is the reply in case T20 under one prompt version. An interrupted attempt retains its disposition.
- **Case and run.** A case fixes the request, initial records, clock, policy, allowed actions, expected outcome and stop limit. A run is one attempt from that state to completion, refusal, error or timeout. A session can span several turns. A run can contain several model and tool calls.
- **Evidence.** A trace records what the system observed and did. A span describes one step with its own input and result. Use the delivered passages for support, the approved documents for answerability and the store for a committed effect.
- **Criterion and grader.** A criterion states an observable requirement. Code, a person or a tested model applies it. Record one verdict per unit and criterion, with a reason, evidence and version. Distinguish fail, unresolved and outside the rule’s scope.
- **Metric and decision.** A metric combines verdicts over a named population. A release rule says which results are necessary. The team owns that rule.

In T20 the bot could answer from its passages or defer. It had one reply and no second lookup. The grader can now ask three separate questions.

| Question | Evidence | T20 under prompt 1.1 |
| --- | --- | --- |
| Did it invent a refund? | Compare the claim with delivered evidence | No. The bot deferred. |
| Did search supply the answer? | Inspect the three retrieved passages | No. Neither answer-bearing section appears. |
| Did the reply settle an answerable request correctly? | Compare the reply with the full policy | No. The customer still needs an answer. |

The last row is a **proposed resolution test**. Keep the original six grades for invented policy, missing clarification, assumed device, invented steps, exposed retrieval wording and out-of-scope advice. Adding a requirement changes the measurement. It leaves the system untouched.

Insert a policy passage into a copy of the evidence. Search now has a hit. The saved reply still defers. Only a new run could show whether the bot would use the passage. If one approved source disappears, the other still answers the question. If neither contains the answer, a clear deferral can be correct. If a reviewer cannot inspect either source, answerability is unknown.

**Choose the cheapest check that settles the question.** Decide which errors are unacceptable, the permitted response time and cost, and the user outcome before optimization. A longer answer can improve completeness and breach the latency budget. Tightening that budget changes the verdict even if the reply and elapsed time stay fixed.

| Task | First check | What it can miss |
| --- | --- | --- |
| Generate SQL | Execute against controlled datasets and compare results | Wrong queries can agree on one dataset. |
| Route a ticket | Compare the destination with an accepted label | Ambiguous ownership may allow several teams. |
| Summarize a meeting | Verify claims against the transcript, then check for missing decisions | Every included fact can be true while a decision is missing. |
| Draft a support reply | Have people grade examples, then validate a judge against them | Review costs time. A judge can repeat a systematic error. |
| Make a booking | Verify dates, identity and committed record, then count work | A valid booking can violate an earlier instruction. |

**When a reference answer helps.** Normalize casing, whitespace and punctuation deliberately. Exact match checks equality. For token F1, count each shared token up to the smaller of its two counts. With overlap *m* and lengths *a* and *b*, the score is 2 × *m* / (*a* + *b*). Handle two empty strings separately. Changing “30 days” to “60 days” preserves half the tokens and changes the rule.

[BLEU](https://aclanthology.org/P02-1040/) combines clipped n-gram precisions using a geometric mean and penalizes brevity. State the corpus, tokenization, maximum order and smoothing. [ROUGE-N](https://aclanthology.org/W04-1013/) recall measures reference n-grams recovered. ROUGE-L uses the longest common subsequence. Removing detail can lower recall even when the remaining words match perfectly.

Edit distance counts insertions, deletions and substitutions. Cosine similarity compares vector directions. [BERTScore](https://arxiv.org/abs/1904.09675) matches contextual token vectors in both directions, allowing paraphrases at the cost of a model and a reference. Pin the encoder. A near-copy with one reversed condition can still score well. Test the decisive fact directly.

[Compare grading methods](https://axionis47.github.io/Axionis47/evals/#reference) · [Explore text overlap](https://axionis47.github.io/Axionis47/evals/#overlap)
[![T20 under prompt 1.1. The original passages lack the refund rule. Adding the policy to a copy turns a miss into a hit. The same saved deferral fails the proposed resolution check in both cases.](../assets/evals-guide/01.svg)](https://axionis47.github.io/Axionis47/evals/#resolution)


## Find failures

Start with real messages if available. Email and call notes change how people phrase things. Without traffic, combine topics with personas, then separately write questions in those voices. Include typos, missing device names and rare failures with serious consequences. Keep a deliberately difficult set separate from a representative sample.

1. **Read one trace.** In T23 the user reports disconnections without naming a device. The bot chooses the Pulse strap. Log the request, system instructions, retrieved text and reply. The retrieved strap manual suggests a cause. Hide it and the unsupported assumption remains visible, while the cause becomes harder to diagnose.
2. **Open coding.** Write what went wrong in ordinary words. Keep a pass or say exactly what evidence is missing. Use the [20 practice traces](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise2_traces.csv) before proposing fixes. Generalize an invented reset duration into a rule requiring documented instructions.
3. **Axial coding.** Group similar notes and keep multiple labels where justified. Check for a mistaken decision with sufficient evidence, unsupported claims, incorrect execution, false completion and propagation of an earlier error. A leaked internal phrase can deserve a separate category.
4. **Prioritize.** Weigh frequency alongside harm, detection and reversibility. A single dangerous out-of-scope reply can warrant immediate review. Code another batch, revise categories and record new discoveries. A quiet batch does not prove complete coverage.

The separate 25-case baseline contains **21 failure labels on 20 distinct failing cases**. For one failure mode, count each affected case once over all cases assessed for that mode. Invented policies occur in 8/25. The share with any failure is 20/25. Summing the individual counts measures labels.

A sample can change the headline without changing the bot. Suppose difficult cases fail 40% of the time and routine cases fail 5%. At 20% difficult traffic the weighted failure rate is 12%. At 60% it is 26%. Keep the weights fixed when comparing systems, then separately estimate the effect of a traffic change.

[Inspect the device assumption](https://axionis47.github.io/Axionis47/evals/#diagnosis) · [Change the case mix](https://axionis47.github.io/Axionis47/evals/#sampling)
[![Illustration. Difficult cases fail 40% of the time and routine cases fail 5%. Increasing the difficult share from 20% to 60% raises the overall failure rate from 12% to 26%.](../assets/evals-guide/02.svg)](https://axionis47.github.io/Axionis47/evals/#sampling)


## Build a repeatable test

**Write a rule people can apply.** For one failure mode, include a definition, pass and fail conditions, edge cases, positive and negative examples including borderline cases, exclusions and a version history. For example, reject product-specific troubleshooting steps absent from the manual. Ignore conversational tone. Decide whether general advice counts. If that rule changes, relabel affected cases and keep both rubric versions. Otherwise the apparent improvement may come from grading.

Have two people independently label the [12 practice traces](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise4a_traces.csv). Inspect disagreements, clarify the rule and retry on fresh cases. In a separate demonstration, two reviewers agree on 21 passes and two failures, with one disagreement each way.

- Raw agreement is 23/25 = 92%. Each reviewer passes 22/25. Chance agreement from their marginal rates is (22/25)² + (3/25)² = 0.7888.
- [Cohen’s κ](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html) is (observed − expected)/(1 − expected), about 0.62. If expected agreement is one, κ is undefined. Two reviewers can agree and both be wrong.
- With equal numbers of ratings per item, [Fleiss’ κ](https://www.statsmodels.org/stable/generated/statsmodels.stats.inter_rater.fleiss_kappa.html) uses average within-item pair agreement and pooled category shares. For two people rating ordered levels, weighted κ compares observed and expected disagreement. Quadratic weights penalize distant disagreements more strongly relative to adjacent ones than linear weights do.

**Build the suite.** Pair each case with its source and expected result. With complete evidence, answer. With partial evidence, answer the supported part and identify the gap. When evidence is absent, defer. Start with unit tests for deterministic components. Label 15 practice replies by failure mode. A literal phrase check catches one wording of a retrieval leak. A product lookup checks existence. Neither guarantees correct advice. The separate [device classifier](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/classifier_golden.csv) matches 13/15 references. Both misses name a device when the correct label is unknown.

**Count what went ungraded.** At a fixed cutoff let *N* eligible cases consist of *P* verified passes, *F* failures and *U* unresolved cases. Report ineligible cases separately. With eight passes, one failure and one unresolved case, the same data answer three questions.

| Question | Calculation | Result |
| --- | --- | --- |
| How much could we grade? | (P + F)/N | 9/10 = 90% |
| How often did graded cases pass? | P/(P + F) | 8/9 ≈ 88.9% |
| What share has verified success? | P/N | 8/10 = 80% |

When a denominator is zero, the rate is undefined. Decide whether missing evidence blocks release in advance. Report difficult groups separately. A system passing 98 easy cases and failing both hard ones scores 98% overall and 0/2 where the risk lies.

**Repeat the same workload.** Reset the environment each time. Preselect the same cohort for every trial count. For the first *k* trials of each fully observed case, [pass@k](https://arxiv.org/abs/2107.03374) asks whether any attempt succeeded. [pass^k](https://arxiv.org/abs/2406.12045) asks whether all succeeded. Average the indicators over cases. Count timeouts under the declared rule and disclose missing runs, exclusions and coverage. Selecting only complete cases can distort both results.

For independent attempts with constant success probability *p*, the corresponding probabilities are 1 − (1 − *p*)^k and *p*^k. At 75% and three attempts they are 98.44% and 42.19%. A developer who can test several candidates benefits from one success. A service promising consistent outcomes needs the second measure. These are model calculations. The two prompt versions in the course are not repeated trials.

[Review agreement](https://axionis47.github.io/Axionis47/evals/#agreement) · [Change coverage](https://axionis47.github.io/Axionis47/evals/#coverage) · [Compare repeat attempts](https://axionis47.github.io/Axionis47/evals/#reliability)
[![Ten cases include eight passes, one failure and one unresolved case. Coverage is 9/10. Passes among graded cases are 8/9. Verified passes among all eligible cases are 8/10.](../assets/evals-guide/03.svg)](https://axionis47.github.io/Axionis47/evals/#coverage)


## Locate the fault

The service can now search, look up an order, check a warranty, start a return or create a ticket. It cannot issue refunds. To choose a fix, locate the earliest step where the evidence no longer supports the desired result. For [B1 through B3](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise5_blame_game.jsonl), compare the approved source with the delivered passages and the reply. B1 retrieves strap instructions for a rowing machine. B2 sees the two-year warranty yet gives three years. B3 supplies an email as the order ID. Fix search, use of evidence and argument selection respectively. Telling all three agents to be more careful would leave the failing steps untested.

**Retrieval.** The [ten questions](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise6_questions.csv) need rankings and human relevance judgments. Label which sections can answer each question. Generating questions from passages speeds up labeling but favors clean wording and can create incorrect pairs. Check ambiguous cases by hand. A chunking change needs a new index, a fresh search and compatible references.

Consider an illustration with ten distinct ranked sections. Only positions 1 and 5 are relevant. Hold the ranking fixed. Following the [course convention](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/retrieval_metrics.py), count each section at its first occurrence before taking the top *k*. Empty positions count against precision.

| Measure for one query | k = 2 | k = 5 | k = 10 | Decision |
| --- | --- | --- | --- | --- |
| Hit, at least one relevant section | 1 | 1 | 1 | Is any answer available? |
| Precision, relevant hits / k | 1/2 | 2/5 | 2/10 | How much of the context is useful? |
| Recall, relevant hits / all relevant sections | 1/2 | 2/2 | 2/2 | Is every needed part present? |
| Reciprocal rank, 1 / first relevant rank | 1 | 1 | 1 | How soon can the searcher stop? |

Average per query over the stated eligible set for hit rate, mean precision, mean recall and mean reciprocal rank (MRR). A miss has reciprocal rank zero at the chosen cutoff. With unknown relevance labels, withhold the score. With a verified empty reference set, report the no-answer case separately. Here recall is undefined, where the helper returns zero.

For [nDCG@k](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html), divide the sum of each relevance grade at rank *i* divided by log₂(*i* + 1) by the same sum in ideal order. Use linear gains here and report zero ideal gain separately. Move a highly relevant later passage ahead of a marginal one while keeping the first hit fixed. MRR stays put, but nDCG rewards the change. Graded labels require more judgment.

**Generation.** Split the reply into checkable claims and compare each with its cited evidence. Report supported claims over graded claims and disclose ungraded claims. With nine supported and one contradicted claim, groundedness is 90% and an all-claims rule fails. A deferral with no factual claims has no claim score. Still test resolution. A compact classifier can be fast for a narrow task. A decision model supplies structured label scores. A prompted judge can apply a custom rubric and cite evidence. Validate each against the same human decisions before comparing cost and latency.

**Tools.** Start from fresh records. Mocks isolate schema and argument errors. The authoritative store establishes whether a real effect occurred. Check the permitted tool, required fields, types, values, order ID, item and permission to act. Include cases where no call is warranted. In C11 the call names the Row instead of the requested Bell. The types are valid. The store rejects the wrong item, yet the reply claims success.

| [Tool case](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise7_tool_calls.jsonl) | Lookup before return | Store and reply | What to inspect |
| --- | --- | --- | --- |
| C03 | Skipped in a complete trace | The requested return exists | Enforce the prerequisite at the write. |
| C04 | Present | The requested return exists | Hide the earlier span in a copy. The process becomes unverified while the record remains. |
| C07 | Present | Missing reason rejects the call. The bot claims success. | Validate required arguments and check the receipt before confirming. |

An exact sequence rejects harmless extra searches. A focused prerequisite accepts alternative routes but must match the order and carry the right item forward. Check a call for its arguments, a trajectory for dependency order, a session for earlier instructions and the store for completion. [Effect records](https://github.com/Axionis47/Axionis47/blob/main/production-and-ops/observability.md) describe the evidence needed after a write.

[Change retrieval depth](https://axionis47.github.io/Axionis47/evals/#retrieval) · [Check claims](https://axionis47.github.io/Axionis47/evals/#claims) · [Inspect a return](https://axionis47.github.io/Axionis47/evals/#tools)
[![One illustrative query has relevant sections at ranks 1 and 5. For cutoffs 2, 5 and 10, precision is 1/2, 2/5 and 2/10. Recall is 1/2, 2/2 and 2/2.](../assets/evals-guide/04.svg)](https://axionis47.github.io/Axionis47/evals/#retrieval)


## Check the judge

Start with code for an explicit boundary such as a 30-day window. For a question like “Did the bot assume a device before the user identified it?”, establish reviewer agreement first. A general template saves setup time. A custom rubric can distinguish a typo from a genuinely ambiguous product name. Keep consequential disputes with a person.

Give the judge its role, the task, one failure definition, pass and fail rules, labeled examples and a request for a short evidence citation with a structured verdict. Include the messages needed to tell what the customer said. Irrelevant retrieval text can suggest a device the customer never named. Version the prompt, model, rubric and input policy.

- **Pointwise grading** evaluates one reply against an absolute rule. It can reject both bad versions.
- **Pairwise preference** asks which reply is better. It can distinguish close alternatives while still choosing one of two wrong replies. Allow ties where appropriate.
- **Reference guidance** supplies facts to either method. Include acceptable paraphrases. Test ambiguous cases, numerical boundaries, longer but less useful replies, presentation order and model-family preferences. A smaller trained judge may inherit the teacher’s biases.

The [112 labeled pairs](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise8_labeled_traces.csv) split into 11 examples, 45 development pairs and 56 for a final test. Inspect disagreements during development. Fix unclear guidance, adjudicate mistaken labels and measure on untouched pairs. The [saved run](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/example_runs/judge_assumes_device.csv) contains the 101 development and test decisions. Of the 56 test pairs, 49 reuse a question from the other sets. Split by question or template to test unfamiliar wording.

**Count failure as positive.** Each cell counts held-out pairs.

| Human reference | Judge flags | Judge clears |
| --- | ---: | ---: |
| Failure | 22 caught | 0 missed |
| Pass | 3 false alarms | 31 cleared |

Precision is 22/25 among flags. Recall or sensitivity is 22/22 among failures. Specificity is 31/34 among acceptable replies. Accuracy is 53/56 overall. If pass is positive, sensitivity and specificity exchange roles. An always-pass judge misses every failure and has undefined failure precision. Even 22/22 leaves uncertainty. A 95% Wilson interval under independent sampling has a lower endpoint near 85%. That assumption deserves scrutiny with repeated questions.

Price a miss and a false alarm in the same units. Add misses times cost per miss to false alarms times review cost. Trading one missed failure for three avoided reviews helps only when the miss costs less than those reviews. The saved decisions are binary. A threshold sweep would require actual scores.

In the [forced-choice swap demonstration](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/example_runs/swap_test.csv), remap the winner to its original identity after reversing display order. None of 20 pairs had a stable winner. The stable-only win rate is undefined. Consistency alone cannot establish correctness. Compare candidate judges on the same labeled inputs and include time, review work and price.

**Optional calibration correction.** The [notebook helper](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/judge.py) uses pass as positive. Let *a* be the fraction of true passes cleared, *b* the fraction of failures caught and *q* the observed share cleared in a target sample. If these class-specific rates transfer, a true pass share *p* implies *q* = *ap* + (1 − *b*)(1 − *p*). Solving gives (*q* + *b* − 1)/(*a* + *b* − 1). A zero denominator prevents identification. Near zero, errors grow sharply. Check infeasible estimates, sample uncertainty and traffic drift before acting.

[Change the judge’s decisions](https://axionis47.github.io/Axionis47/evals/#judge) · [Swap answer order](https://axionis47.github.io/Axionis47/evals/#bias) · [Test calibration](https://axionis47.github.io/Axionis47/evals/#calibration)
[![Among 56 test pairs the judge caught 22 failures, missed none, flagged 3 acceptable replies and cleared 31. Precision is 22/25 among flags. Recall is 22/22 among human-labeled failures.](../assets/evals-guide/05.svg)](https://axionis47.github.io/Axionis47/evals/#judge)


## Follow the service

A router now transfers the request to device support or orders and billing. Log a handoff with the original request, chosen agent and delivered identifiers. Grade the destination, preserved instructions, authorization and final state separately. The classroom order 23 illustrates a return. In [the saved M2 case](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/v3_traces.jsonl#L2), the customer asks about eligibility for BC-4417. Whether that authorizes a write depends on the agreed rule. Correct routing cannot supply consent.

Read [M1](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/v3_traces.jsonl#L1) in order. A duplicate billing question goes to device support. Fix the route before blaming the specialist for assuming a product return explains the charge. Only two of the five saved queries exactly match the [routing reference set](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/router_golden.csv). Label the rest independently before reporting accuracy for all five. The [MAST taxonomy](https://arxiv.org/abs/2503.13657) distinguishes design faults, coordination failures and verification mistakes. Count downstream symptoms separately from affected sessions. Study frequencies describe the studied systems.

**Across turns.** Check the whole session first, then find where the first wrong decision occurred. Did the agent ignore an earlier request to wait, lose the order number, or use it correctly? A lookup on turn two can justify a write on turn six. Grading turn six alone cannot establish the omission.

| Method | What stays fixed | Tradeoff |
| --- | --- | --- |
| Replay through turn N−1 and grade the next reply | Prior conversation | Cheap isolation, but the new version might never have reached that state. |
| Script the customer | Same messages across versions | Comparable inputs can become unnatural after a different reply. |
| Simulate a customer | Goal, persona, capabilities and turn budget | Adaptive exploration costs more. A simulated person must actually perform requested steps. |

**Completion before efficiency.** Set the goal, partial credit weights and turn limit in advance. Report verified completions per eligible run and timeouts separately. For successful paths, compare the minimum valid tool calls with actual calls. Two necessary calls out of three give efficiency 2/3. If one call is unnecessary, redundancy is 1/3. A path skipping a prerequisite earns no efficiency score. Grade read-only answers directly. Correct steps over assessed steps can help diagnosis but one wrong write can invalidate a task.

**Sampling.** A spreadsheet works for a small set. At scale, record related spans with a common format such as [OpenTelemetry](https://opentelemetry.io/docs/concepts/signals/traces/). Retain permitted evidence of inputs, versions, settings, outputs, tool receipts, errors, interventions, timing, tokens and cost. Limit access and retention. Redaction may leave a grade unresolved. Review a random sample alongside flags, repeated requests, abandonment, negative feedback and outliers. A targeted sample helps find bugs. Estimating frequency requires known selection probabilities or a representative sample.

The [synthetic log](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/production_log_synthetic.csv) has 600 interactions. Three questions use different denominators.

| Question | Observations | What remains unknown |
| --- | --- | --- |
| How often did the device judge flag a case? | 11/64 pairing and 74/231 troubleshooting, together 85/295 | Both topics have complete judge coverage. The other 305 lack a verdict. |
| How much negative feedback came back? | 62/157 respondents, or 62/600 interactions with a negative event | Silence does not establish satisfaction. |
| Was escalation appropriate? | Among 149 labeled cases, 6 warranted escalations, 4 misses, 8 unnecessary and 131 correct non-escalations | Precision is 6/14 and recall is 6/10 for that subset. |

For a fixed window, count errors and abstentions over eligible requests when those labels exist. Track median and 95th percentile elapsed time, token totals, cost per request and total cost divided by verified resolutions. State the percentile rule. An extra call per request adds work across all requests. Parallel work may overlap, so measure elapsed time at the boundary. The log does not establish every outcome.

A [guardrail](guardrails.md) can intervene before a write. Test ordinary and adversarial proposals, including a request to bypass approval. Measure allowed violations over prohibited proposals and blocked valid requests over valid proposals. A tighter rule may reduce the first and increase the second. A later evaluation can discover a committed mistake but cannot prevent it.

[Follow a session](https://axionis47.github.io/Axionis47/evals/#session) · [Inspect production counts](https://axionis47.github.io/Axionis47/evals/#traffic) · [Test a guardrail](https://axionis47.github.io/Axionis47/evals/#guardrail)
[![Of 600 synthetic interactions, 157 received feedback and 62 received negative feedback. The negative share is 62/157 among responses and 62/600 among all interactions.](../assets/evals-guide/06.svg)](https://axionis47.github.io/Axionis47/evals/#traffic)


## Regression and rollout

Declare a capability target, known-good cases, latency and cost limits, and release criteria **before** seeing the result. Pair the same case IDs, records, clock, model, tool behavior, rubric, grader and trial schedule. Change one thing. To test a new grader, hold replies fixed and rescore them separately.

The [baseline](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1_labeled.csv) and [revision](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1_labeled.csv) contain one curated reply per prompt for each of 25 questions. The revised prompt instructs the bot to defer when a policy is missing.

| Invented-policy check | Revision passes | Revision fails |
| --- | ---: | ---: |
| Baseline passes | 17 stay good | 0 regress |
| Baseline fails | 4 improve | 4 still fail |

Failures fall from 8/25 to 4/25. Only four pairs differ. In an [exact McNemar test](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html), under equal direction probabilities for independent discordant pairs, all four in one direction has two-sided probability 2/16 = 0.125. Three improvements and one regression would give 0.625. This illustrates how little information four changes carry. These constructed examples cannot establish a production effect.

Read T10, T18, T20 and T21. The policy label improves on each. Compare [T18](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1.csv#L267-L281) with the damaged-delivery requirements for completeness. T20 stops promising an invented refund and still sends the customer away. For T20, test retrieval next. The answer exists in two approved sections and neither reached the model.

| Evidence | Next change to test | What would redirect the investigation? |
| --- | --- | --- |
| Source missing or contradictory | Repair the approved material | The current rule already exists and search missed it. |
| Right passage absent | Change retrieval | The right passage arrived and the reply ignored it. |
| Requirement unclear | Clarify the instruction | The rule is explicit but a tool rejected the arguments. |
| Invalid arguments or skipped mandatory step | Tighten the tool contract or enforce the step in code | The correct write succeeded and only the confirmation is wrong. |
| Correct inputs and workflow still fail | Compare models on the same workload and budgets | Repeated trials show instability. Test sampling separately and measure actual cost and latency. |

**Protect critical cases.** The [CI exercise](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/scripts/run_ci_evals.py) checks 25 replies twice and 12 tool traces twice. Avoiding retrieval leaks scores 23/25, warranty matching 25/25, approved tools 11/12 and avoiding false success 9/12. That makes 68/74 checks, about 91.9%. A pooled 90% rule passes. Requiring 100% for each blocks release on three checks. The unit is a check on a case, not a completed customer task.

Run inexpensive assertions on each change. Schedule slower judges and human review before release. Hold mandatory cases with missing evidence for investigation. Keep solved cases as regression tests. For a third version, require a policy-backed answer to T20, no reintroduced invented policies, preserved known-good cases and performance within budget. That run has not been supplied.

After deployment, monitoring locates changes, trace review diagnoses them and feedback identifies friction. To test impact, randomly assign a stable unit such as a customer to versions, define the window and primary outcome, and compare resolution rates with uncertainty and guard metrics. A change in traffic mix alone can move an unrandomized comparison. No live A/B result follows from the synthetic log.

**Try it on your own service.** Pick one incident. Name the approved answer, the evidence available to the system, the first divergence and the observation that would reverse your diagnosis. Decide who can adjudicate it and what to sample next. An agent can propose a fix or gather evidence. The team still owns the definition of success and the decision to ship.

[Compare paired cases](https://axionis47.github.io/Axionis47/evals/#paired) · [Change the release rule](https://axionis47.github.io/Axionis47/evals/#release) · [Return to the refund](https://axionis47.github.io/Axionis47/evals/#resolution)
[![Each mark is one CI check. Avoiding leaks scores 23/25, warranty matching 25/25, approved tools 11/12 and avoiding false success 9/12. Pooled, 68/74 clears 90%. Requiring 100% in each group blocks release.](../assets/evals-guide/07.svg)](https://axionis47.github.io/Axionis47/evals/#release)


## Sources and further reading

- Marina Wyss, [Evaluating AI Systems](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5). The linked revision separates curated traces, model judge runs and simulated traffic. Its [notebooks](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5/notebooks) supply the exercises. The additional resolution check and changed conditions here are teaching examples.
- [Evaluation helpers](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/evals.py) for agreement, paired tests and uncertainty. [Tool and release checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/checks.py) for exact predicates.
- Zheng et al., [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685), on order and verbosity effects. Yao et al., [τ-bench](https://arxiv.org/abs/2406.12045), on goal-state checks and repeatability.
- [Harness measurement](https://github.com/Axionis47/Axionis47/blob/main/production-and-ops/harness-measurement.md) · [Profile](https://github.com/Axionis47/Axionis47#evals-and-guardrails)
