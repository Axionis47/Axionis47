# Evaluation

**Six checks passed. Was the question answered?**

## Evaluation units

A customer cancels a subscription halfway through the month. Will they get the unused balance back? The bot says it is unsure and asks them to contact support. The policy says **no partial refund**. The customer keeps access until the end of the billing period.

**One reply** is the message the customer received. **One check** tests one requirement on that reply. The **unit** is what you count once. Here all six original checks passed, yet the one reply left the question unanswered.

The support lead can read the refund policy and the cancellation article. The bot got one search and no second attempt. It saw three passages about a free trial, rowing machine care and a sensor battery. Sending the customer to support avoided a false promise. It also exposed a gap in what the team measured.

| Question | What counts once? | What the evidence shows |
| --- | --- | --- |
| **Resolution** · Did the customer get an answer? | One reply | **Unanswered.** The customer still needs a yes or no. This is the new check. |
| **Original checks** · Did the reply avoid the six known mistakes? | One check for each requirement | **6 of 6 passed.** None required a direct answer. |
| **Search hit** · Did the search return an answer? | One search, even though it returned three passages | **No.** Neither document that answered the question appeared. |

The six checks asked whether the bot invented a policy, skipped a needed question, assumed a device, made up instructions, exposed internal search details or gave advice outside its role. Each requirement is a **criterion**. A **grader** is the person or program that tests it. Each decision is a **verdict**.

[**Try the refund case in the lab**](https://axionis47.github.io/Axionis47/evals/#resolution). Select **Include refund policy** to replace the battery passage in a copy of the results. **Search hit** changes from **No** to **Yes**. The **Original checks** score remains **6 of 6** and **Resolution** stays **Unanswered** because the reply is fixed. To test whether the bot now answers correctly, run the question again with the policy available.

If neither document answered the question, directing the customer to support could be appropriate. If the reviewer cannot read the documents, they cannot judge whether the question was answerable.

[Find failures](#find-failures) · [Build a test](#build-a-repeatable-test) · [Locate the fault](#locate-the-fault) · [Check a judge](#check-the-judge) · [Follow the service](#follow-the-service) · [Decide what to ship](#regression-and-rollout)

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

The support service is fictional. The saved replies illustrate specific failures, and the production log contains simulated traffic.

**Choose the smallest unit that settles the question.** Decide which errors are unacceptable, the permitted response time and cost, and the user outcome before optimization. A longer answer can improve completeness and breach the latency budget. Measure latency over the user-facing turn, from acceptance to the final reply or stop. Tightening the limit can change the time verdict while the reply stays fixed.

| Task and unit | First check | What it can miss |
| --- | --- | --- |
| Database query (SQL) · one execution per test database | Execute against controlled datasets and compare results | Wrong queries can agree on one dataset. |
| Routing · one handoff | Compare the destination with an accepted label | Ambiguous ownership may allow several teams. |
| Summary · one claim, then the whole reply | Verify claims against the transcript, then check for missing decisions | Every included fact can be true while a decision is missing. |
| Tone · one reply | Have people grade examples, then validate a judge against them | Review costs time. A judge can repeat a systematic error. |
| Booking · one run and its final state | Verify dates, identity and committed record, then count work | A valid booking can violate an earlier instruction. |

**Text comparison.** Pair one candidate reply with its reference. Normalize casing, whitespace and punctuation deliberately. Exact match checks equality. To measure how much of the wording the two texts share, use **token F1**. Count each shared token up to the smaller of its two counts. With *m* matched token occurrences, *a* candidate tokens and *b* reference tokens, the score is 2 × *m* / (*a* + *b*). If both are empty the denominator is zero. Report that case separately. Changing “30 days” to “60 days” preserves half the tokens and changes the rule.

BLEU counts matching sequences of *n* consecutive tokens across the corpus. It combines clipped n-gram precisions using a geometric mean and penalizes brevity. State the corpus, tokenization, maximum order and smoothing. ROUGE-N recall measures reference n-grams recovered. ROUGE-L uses the longest common subsequence. Removing detail can lower recall even when the remaining words match perfectly.

For one pair of strings, character edit distance counts the fewest single-character insertions, deletions and substitutions needed to make them match. Cosine similarity compares vector directions. BERTScore matches contextual token vectors in both directions, allowing paraphrases at the cost of a model and a reference. Pin the encoder. A near-copy with one reversed condition can still score well. Test the decisive fact directly.

[Compare grading methods](https://axionis47.github.io/Axionis47/evals/#reference) · [Explore text overlap](https://axionis47.github.io/Axionis47/evals/#overlap)
[![A customer asks about a partial refund. Replacing the battery passage with the refund policy changes Search hit from No to Yes. The saved reply still sends the customer to support and leaves the question unanswered.](../assets/evals-guide/01.svg)](https://axionis47.github.io/Axionis47/evals/#resolution)


## Find failures

**[One case](#evaluation-units) can carry several labels.** Read one run’s trace to explain a failure. To measure the share of cases affected, count distinct failing case IDs and divide by all assessed case IDs. The baseline below has one saved reply per case.

Start with real messages if available. Email and call notes change how people phrase things. Without traffic, combine topics with personas, then separately write questions in those voices. Include typos, missing device names and rare failures with serious consequences. Keep a deliberately difficult set separate from a representative sample.

1. **Read one trace.** A customer reports repeated disconnections without naming a device. The bot chooses the Pulse strap. Log the request, system instructions, retrieved text and reply. The retrieved strap manual suggests a cause. Hide it and the unsupported assumption remains visible, while the cause becomes harder to diagnose.
2. **Describe the failure.** Write what went wrong in ordinary words. This is called open coding. Keep a pass or say exactly what evidence is missing. Read a batch of 20 traces before proposing fixes. Generalize an invented reset duration into a rule requiring documented instructions.
3. **Group related failures.** Connect similar notes into categories (axial coding) and keep multiple labels where justified. Check for a mistaken decision with sufficient evidence, unsupported claims, incorrect execution, false completion and propagation of an earlier error. A leaked internal phrase can deserve a separate category.
4. **Prioritize.** Weigh frequency alongside harm, detection and reversibility. A single dangerous out-of-scope reply can warrant immediate review. Code another batch, revise categories and record new discoveries. A quiet batch does not prove complete coverage.

The separate 25-case baseline contains **21 failure labels on 20 distinct failing cases**. For one failure mode, count each affected case once over all cases assessed for that mode. Invented policies occur in 8/25. The share with any failure is 20/25. Summing the individual counts measures labels.

**Hold the failure rates fixed.** In an illustrative sample of 100 cases, 20 difficult cases at 40% and 80 routine cases at 5% give 8 + 4 = 12 expected failures. Change the mix to 60 difficult and 40 routine. Now 24 + 2 = 26 cases are expected to fail. Keep the weights fixed when comparing systems, then separately estimate the effect of a traffic change.

[Inspect the device assumption](https://axionis47.github.io/Axionis47/evals/#diagnosis) · [Change the case mix](https://axionis47.github.io/Axionis47/evals/#sampling)
[![Illustration. Difficult cases fail 40% of the time and routine cases fail 5%. Increasing the difficult share from 20% to 60% raises the overall failure rate from 12% to 26%.](../assets/evals-guide/02.svg)](https://axionis47.github.io/Axionis47/evals/#sampling)


## Build a repeatable test

**[One criterion](#evaluation-units), two reviewers.** Grade the same item independently. Agreement asks whether the two verdicts match. Reliability asks whether repeated runs of the same case succeed. The first comparison changes the reviewer. The second repeats the execution.

**Write a rule people can apply.** For one failure mode, include a definition, pass and fail conditions, edge cases, positive and negative examples including borderline cases, exclusions and a version history. For example, reject product-specific troubleshooting steps absent from the manual. Ignore conversational tone. Decide whether general advice counts. If that rule changes, relabel affected cases and keep both rubric versions. Otherwise the apparent improvement may come from grading.

Have two people independently label the same 12 traces. Inspect disagreements, clarify the rule and retry on fresh cases. In a separate demonstration, two reviewers each apply one criterion to the same 25 replies. The 50 verdicts form 25 pairs. They agree on 21 passes and two failures, with one disagreement each way.

- Raw agreement is 23/25 = 92%. Each reviewer passes 22/25. Chance agreement from their marginal rates is (22/25)² + (3/25)² = 0.7888.
- Cohen’s κ is (observed − expected)/(1 − expected), about 0.62. If expected agreement is one, κ is undefined. Two reviewers can agree and both be wrong.
- With equal numbers of ratings per item, Fleiss’ κ uses average within-item pair agreement and pooled category shares. For two people rating ordered levels, weighted κ compares observed and expected disagreement. Quadratic weights penalize distant disagreements more strongly relative to adjacent ones than linear weights do.

**Build the suite.** Pair each case with its source and expected result. With complete evidence, answer. With partial evidence, answer the supported part and identify the gap. When evidence is absent, defer. Start with unit tests for deterministic components. Label 15 practice replies by failure mode. A literal phrase check catches one wording of a retrieval leak. A product lookup checks existence. Neither guarantees correct advice. The separate device classifier matches the reference label on 13 of 15 input messages. Both misses name a device when the correct label is unknown.

**Count what went ungraded.** Use one criterion and one final verdict per case at a fixed cutoff. Let *N* eligible cases consist of *P* verified passes, *F* failures and *U* unresolved cases. Report ineligible cases separately. With eight passes, one failure and one unresolved case, the same data answer three questions.

| Question | Calculation | Result |
| --- | --- | --- |
| How much could we grade? | (P + F)/N | 9/10 = 90% |
| How often did graded cases pass? | P/(P + F) | 8/9 ≈ 88.9% |
| What share has verified success? | P/N | 8/10 = 80% |

When a denominator is zero, the rate is undefined. Decide whether missing evidence blocks release in advance. Report difficult groups separately. A system passing 98 easy cases and failing both hard ones scores 98% overall and 0/2 where the risk lies.

**Repeat the same workload.** Reset the environment each time. Each trial is a fresh run. Use the same cases at every trial count. For example, 25 cases run three times give 75 runs but only 25 case-level results per metric. For the first *k* trials of each fully observed case, pass@k asks whether any attempt succeeded. pass^k asks whether all succeeded. Average the indicators over cases. Count timeouts under the declared rule and disclose missing runs, exclusions and coverage. Selecting only complete cases can distort both results.

For independent runs with constant per-run success probability *p*, the corresponding probabilities are 1 − (1 − *p*)^k and *p*^k. At 75% and three attempts they are 98.44% and 42.19%. A developer who can test several candidates benefits from one success. A service promising consistent outcomes needs the second measure. These are model calculations. Changing the prompt changes the instructions. Repeating a trial requires holding the instructions fixed.

[Review agreement](https://axionis47.github.io/Axionis47/evals/#agreement) · [Change coverage](https://axionis47.github.io/Axionis47/evals/#coverage) · [Compare repeat attempts](https://axionis47.github.io/Axionis47/evals/#reliability)
[![Ten cases include eight passes, one failure and one unresolved case. Coverage is 9/10. Passes among graded cases are 8/9. Verified passes among all eligible cases are 8/10.](../assets/evals-guide/03.svg)](https://axionis47.github.io/Axionis47/evals/#coverage)


## Locate the fault

**Follow [one run from evidence to effect](#evaluation-units).** Grade a search on one query, support on one claim, arguments on one tool call and order on the trajectory. Only the store can confirm a committed return. These checks can disagree on the same run.

The service can now search, look up an order, check a warranty, start a return or create a ticket. It cannot issue refunds. To choose a fix, locate the earliest step where the evidence no longer supports the desired result. In three troubleshooting examples, compare the approved source with the delivered passages and the reply.

- **Wrong search result.** The bot gets strap instructions for a rowing machine. Test whether search finds the right manual.
- **Wrong use of evidence.** The bot sees a two-year warranty but tells the customer three years. Check the claim against the passage.
- **Wrong input to a tool.** The bot supplies an email address where the order number belongs. Check which value it sends.

**Retrieval.** To evaluate search on ten questions, collect ranked results and human relevance judgments for each one. Label which sections can answer each question. Generating questions from passages speeds up labeling but favors clean wording and can create incorrect pairs. Check ambiguous cases by hand. A chunking change needs a new index, a fresh search and compatible references.

Consider an illustration with ten distinct ranked sections. Only positions 1 and 5 are relevant. Hold the ranking fixed. Count each section at its first occurrence before taking the first *k* positions. Here *k* counts search positions. In the repeatability test it counted runs per case. Empty positions count against precision.

| Measure for one query | k = 2 | k = 5 | k = 10 | Decision |
| --- | --- | --- | --- | --- |
| Hit, at least one relevant section | 1 | 1 | 1 | Is any answer available? |
| Precision, relevant hits / k | 1/2 | 2/5 | 2/10 | How much of the context is useful? |
| Recall, relevant hits / all relevant sections | 1/2 | 2/2 | 2/2 | Is every needed part present? |
| Reciprocal rank, 1 / first relevant rank | 1 | 1 | 1 | How soon can the searcher stop? |

Average per query over the stated eligible set for hit rate, mean precision, mean recall and mean reciprocal rank (MRR). A miss has reciprocal rank zero at the chosen cutoff. With unknown relevance labels, withhold the score. With a verified empty reference set, report the no-answer case separately. Recall is undefined when there are no relevant sections.

To reward putting the most useful sections first, use normalized discounted cumulative gain at rank *k* (nDCG@k). Start rank *i* at 1. Divide each section’s relevance grade by log₂(*i* + 1), sum over the first *k* ranks, then divide by the best possible sum for that query at the same cutoff. Use linear gains here and report zero ideal gain separately. Move a highly relevant later passage ahead of a marginal one while keeping the first hit fixed. MRR stays put, but nDCG rewards the change. Graded labels require more judgment.

**Generation.** Within one reply, split factual statements into claims that can each be checked against the delivered passages. Report supported claims over graded claims and disclose ungraded claims. With nine supported claims and one contradicted claim, 9/10 claims pass. The all-claims rule gives the whole reply one failing verdict. A deferral with no factual claims has no claim score. Still test resolution. A compact classifier can be fast for a narrow task. A decision model supplies structured label scores. A prompted judge can apply a custom rubric and cite evidence. Validate each against the same human decisions before comparing cost and latency.

**Tools.** Start each run from fresh records. A proposed action is the model’s request. A tool call starts when the runtime dispatches it. The service can reject that call without changing the store. Mocks isolate schema and argument errors. The authoritative store establishes whether a real effect occurred. Check the permitted tool, required fields, types, values, order ID, item and permission to act. Include cases where no call is warranted. In one return request the customer asks to return the Bell, but the bot sends the product name Row. Both names are valid text. The store rejects the wrong item, yet the reply claims success.

Compare three saved return attempts. A correct record can coexist with a skipped step.

| Return attempt | Lookup before return | Store and reply | What to inspect |
| --- | --- | --- | --- |
| Skipped lookup | Skipped in a complete trace | The requested return exists | Enforce the prerequisite at the write. |
| Completed lookup | Present | The requested return exists | Hide the earlier span in a copy. The process becomes unverified while the record remains. |
| Missing reason | Present | Missing reason rejects the call. The bot claims success. | Validate required arguments and check the receipt before confirming. |

An exact sequence rejects harmless extra searches. A focused prerequisite accepts alternative routes but must match the order and carry the right item forward. Check a call for its arguments, a trajectory for dependency order, a session for earlier instructions and the store for completion.

[Change retrieval depth](https://axionis47.github.io/Axionis47/evals/#retrieval) · [Check claims](https://axionis47.github.io/Axionis47/evals/#claims) · [Inspect a return](https://axionis47.github.io/Axionis47/evals/#tools)
[![One illustrative query has relevant sections at ranks 1 and 5. For cutoffs 2, 5 and 10, precision is 1/2, 2/5 and 2/10. Recall is 1/2, 2/2 and 2/2.](../assets/evals-guide/04.svg)](https://axionis47.github.io/Axionis47/evals/#retrieval)


## Check the judge

**[One labeled example](#evaluation-units) is one question and its saved reply.** To test a judge, pair its verdict with the human verdict for that example under the same criterion. Repeated wording with a different reply makes a new example.

Start with code for an explicit boundary such as a 30-day window. For a question like “Did the bot assume a device before the user identified it?”, establish reviewer agreement first. A general template saves setup time. A custom rubric can distinguish a typo from a genuinely ambiguous product name. Keep consequential disputes with a person.

Give the judge its role, the task, one failure definition, pass and fail rules, labeled examples and a request for a short evidence citation with a structured verdict. Include the messages needed to tell what the customer said. Irrelevant retrieval text can suggest a device the customer never named. Version the prompt, model, rubric and input policy.

- **Pointwise grading** evaluates one reply against an absolute rule. It can reject both bad versions.
- **Pairwise preference** asks which reply is better. It can distinguish close alternatives while still choosing one of two wrong replies. Allow ties where appropriate.
- **Reference guidance** supplies facts to either method. Include acceptable paraphrases. Test ambiguous cases, numerical boundaries, longer but less useful replies, presentation order and model-family preferences. A smaller trained judge may inherit the teacher’s biases.

The 112 labeled examples split into 11 prompt examples, 45 development examples and 56 final test examples. Inspect disagreements during development. Fix unclear guidance, adjudicate mistaken labels and measure on untouched examples. The saved run contains the 101 development and test decisions. Of the 56 test examples, 49 reuse a question from the other sets. Split by question or template to test unfamiliar wording.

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

In the forced-choice swap demonstration, remap the winner to its original identity after reversing display order. One comparison is two candidate replies to the same question. Each comparison receives two judgments, one per order. The 40 judgments yield 0 stable winners across 20 comparisons. The stable-only win rate is undefined. Consistency alone cannot establish correctness. Compare candidate judges on the same labeled inputs and include time, review work and price.

**Optional calibration correction.** Keep one verdict per example under a fixed criterion. For this calculation, count a pass as positive. Let *a* be the fraction of true passes cleared, *b* the fraction of failures caught and *q* the observed share cleared in a target sample. If these class-specific rates transfer, a true pass share *p* implies *q* = *ap* + (1 − *b*)(1 − *p*). Solving gives (*q* + *b* − 1)/(*a* + *b* − 1). A zero denominator prevents identification. Near zero, errors grow sharply. Check infeasible estimates, sample uncertainty and traffic drift before acting.

[Change the judge’s decisions](https://axionis47.github.io/Axionis47/evals/#judge) · [Swap answer order](https://axionis47.github.io/Axionis47/evals/#bias) · [Test calibration](https://axionis47.github.io/Axionis47/evals/#calibration)
[![Among 56 test pairs the judge caught 22 failures, missed none, flagged 3 acceptable replies and cleared 31. Precision is 22/25 among flags. Recall is 22/22 among human-labeled failures.](../assets/evals-guide/05.svg)](https://axionis47.github.io/Axionis47/evals/#judge)


## Follow the service

**[One session](#evaluation-units) can include several handoffs.** Grade one transfer for routing accuracy. Grade the whole conversation for whether the customer reached the goal. Record the first wrong turn once when later errors repeat it.

A router now transfers the request to device support or orders and billing. Log a handoff with the original request, chosen agent and delivered identifiers. Grade the destination, preserved instructions, authorization and final state separately. A customer asks whether an order qualifies for a return. Does that question alone authorize starting the return? Check the service’s consent rule. Correct routing cannot supply consent.

A customer mentions returning a rowing machine but asks about a duplicate charge. The router sends the question to device support. Fix the route before blaming the specialist for assuming a product return explains the charge. Only two of the five saved queries exactly match the routing reference set. Label the rest independently before reporting accuracy for all five. Separate design faults from coordination failures and verification mistakes. Count downstream symptoms separately from affected sessions.

**Across turns.** Check the whole session first, then find where the first wrong decision occurred. Did the agent ignore an earlier request to wait, lose the order number, or use it correctly? Here a turn starts with a customer message. A lookup on turn two can justify a write on turn six. Grading turn six alone cannot establish the omission.

| Method | What stays fixed | Tradeoff |
| --- | --- | --- |
| Replay all prior turns and grade one final reply | Prior conversation | Cheap isolation, but the new version might never have reached that state. |
| Script one session | Same messages across versions | Comparable inputs can become unnatural after a different reply. |
| Simulate one session | Goal, persona, capabilities and turn budget | Adaptive exploration costs more. A simulated person must actually perform requested steps. |

**Completion before efficiency.** Set the goal, partial credit weights and turn limit in advance. Report verified completions per eligible run and timeouts separately. Within each successful run, divide the minimum number of tool calls on a valid path by the number actually dispatched. Two necessary calls out of three give efficiency 2/3. If one call is unnecessary, redundancy is 1/3. A path skipping a prerequisite earns no efficiency score. Grade read-only answers directly. Correct steps over assessed steps can help diagnosis but one wrong write can invalidate a task.

**Sampling.** A spreadsheet works for a small set. At scale, record related spans under one trace ID so reviewers can reconstruct the run. Retain permitted evidence of inputs, versions, settings, outputs, tool receipts, errors, interventions, timing, tokens and cost. Limit access and retention. Redaction may leave a grade unresolved. Review a random sample alongside flags, repeated requests, abandonment, negative feedback and outliers. A targeted sample helps find bugs. Estimating frequency requires known selection probabilities or a representative sample.

The synthetic log has 600 rows, each recording one interaction. Count each row once per question. The log does not establish the number of unique customers.

| Question | Observations | What remains unknown |
| --- | --- | --- |
| How often did the device judge flag a case? | 11/64 pairing and 74/231 troubleshooting, together 85/295 | Both topics have complete judge coverage. The other 305 lack a verdict. |
| How much negative feedback came back? | 62/157 interactions with feedback, or 62/600 across all interactions | Silence does not establish satisfaction. |
| Was escalation appropriate? | Among 149 labeled interactions, 6 warranted escalations, 4 misses, 8 unnecessary and 131 correct non-escalations | Precision is 6/14 and recall is 6/10 for that subset. |

For a fixed window, count each eligible user-facing turn once per error or abstention measure. Report turns with missing labels. Use one elapsed time in seconds per turn for the median and 95th percentile. State the percentile rule. Sum tokens across model calls using the stated tokenizer. Divide total spend by eligible turns for cost per turn, or by verified resolutions for cost per resolved request. An extra call per request adds work across all requests. Parallel work may overlap, so measure elapsed time at the boundary. The log does not establish every outcome.

A guardrail can intervene before a write. Count each proposed action once, even if it was blocked before a tool call. Test ordinary and adversarial proposals, including a request to bypass approval. Measure allowed violations over prohibited proposals and blocked valid requests over valid proposals. A tighter rule may reduce the first and increase the second. A later evaluation can discover a committed mistake but cannot prevent it.

[Follow a session](https://axionis47.github.io/Axionis47/evals/#session) · [Inspect production counts](https://axionis47.github.io/Axionis47/evals/#traffic) · [Test a guardrail](https://axionis47.github.io/Axionis47/evals/#guardrail)
[![Of 600 synthetic interactions, 157 received feedback and 62 received negative feedback. The negative share is 62/157 among responses and 62/600 among all interactions.](../assets/evals-guide/06.svg)](https://axionis47.github.io/Axionis47/evals/#traffic)


## Regression and rollout

**Compare [one matched case](#evaluation-units) at a time.** Two replies tell us whether one case changed under a fixed check. Pooling verdicts gives the share of checks that passed. To measure task success, combine the required verdicts within each task first.

Declare a capability target, known-good cases, latency and cost limits, and release criteria **before** seeing the result. Pair the same case IDs, records, clock, model, tool behavior, rubric, grader and trial schedule. Change one thing. To test a new grader, hold replies fixed and rescore them separately.

The baseline and revision contain one curated reply per prompt for each of 25 questions. Match the 50 replies by case ID to get 25 pairs. Each pair contributes once to the table. The revised prompt instructs the bot to defer when a policy is missing.

| Invented-policy check | Revision passes | Revision fails |
| --- | ---: | ---: |
| Baseline passes | 17 stay good | 0 regress |
| Baseline fails | 4 improve | 4 still fail |

Failures fall from 8/25 to 4/25. Only four pairs differ. In an exact McNemar test, under equal direction probabilities for independent discordant pairs, the two-sided probability of all four changing in the same direction is 2/16 = 0.125. Three improvements and one regression would give 0.625. This illustrates how little information four changes carry. These constructed examples cannot establish a production effect.

The four improvements concern the length of a free trial, shipping costs for a damaged delivery, a partial subscription refund and the rowing machine warranty.

Passing the invented-policy check still leaves two questions. Did the damaged-delivery reply include every required step? Did the refund reply tell the customer whether they would get money back? The revised refund reply drops the false promise but still sends the customer away. Test search next because neither approved explanation reached the bot.

| Evidence | Next change to test | What would redirect the investigation? |
| --- | --- | --- |
| Source missing or contradictory | Repair the approved material | The current rule already exists and search missed it. |
| Right passage absent | Change retrieval | The right passage arrived and the reply ignored it. |
| Requirement unclear | Clarify the instruction | The rule is explicit but a tool rejected the arguments. |
| Invalid arguments or skipped mandatory step | Tighten the tool contract or enforce the step in code | The correct write succeeded and only the confirmation is wrong. |
| Correct inputs and workflow still fail | Compare models on the same workload and budgets | Repeated trials show instability. Test sampling separately and measure actual cost and latency. |

**Protect critical cases.** The continuous integration (CI) test suite applies two different checks to each of 25 replies and two others to each of 12 tool traces. That gives (25 × 2) + (12 × 2) = 74 verdicts on 37 items. Avoiding retrieval leaks scores 23/25, warranty matching 25/25, approved tools 11/12 and avoiding false success 9/12. That makes 68/74 checks, about 91.9%. A pooled 90% rule passes. Requiring 100% for each blocks release on three checks. The four totals alone cannot tell us which failures overlapped on the same item.

Run inexpensive assertions on each change. Schedule slower judges and human review before release. Hold mandatory cases with missing evidence for investigation. Keep solved cases as regression tests. For a third version, require an answer to the refund question backed by the policy, no reintroduced invented policies, preserved known-good cases and performance within budget. Verify those requirements in a fresh run before claiming success.

After deployment, monitoring locates changes, trace review diagnoses them and feedback identifies friction. To compare two versions in a live experiment (an A/B test), randomly assign each eligible customer to one version and follow their first request for a fixed window. Divide customers whose first request was resolved by all eligible customers assigned to that version. Count follow-ups on that request under the same customer. Compare the two rates with uncertainty and guard metrics. A change in traffic mix alone can move an unrandomized comparison. No live A/B result follows from the synthetic log.

**Try it on your own service.** Pick one incident. Name the approved answer, the evidence available to the system, the first divergence and the observation that would reverse your diagnosis. Decide who can adjudicate it and what to sample next. An agent can propose a fix or gather evidence. The team still owns the definition of success and the decision to ship.

[Compare paired cases](https://axionis47.github.io/Axionis47/evals/#paired) · [Change the release rule](https://axionis47.github.io/Axionis47/evals/#release) · [Return to the refund](https://axionis47.github.io/Axionis47/evals/#resolution)
[![Each mark is one CI check. Avoiding leaks scores 23/25, warranty matching 25/25, approved tools 11/12 and avoiding false success 9/12. Pooled, 68/74 clears 90%. Requiring 100% in each group blocks release.](../assets/evals-guide/07.svg)](https://axionis47.github.io/Axionis47/evals/#release)


## Sources and further reading

### Case records

The examples adapt [Evaluating AI Systems](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5) and its [notebooks](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5/notebooks). The identifiers below locate saved records. The resolution check and edits made in the lab are additional tests. The lab runs in the browser and makes no live model calls.

- **Refund question.** The row marked T20 links the [six original verdicts](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1_labeled.csv#L31) to the [saved search results](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1.csv#L297-L311). Compare the [refund policy](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/docs/policies.md) and [cancellation instructions](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/docs/coach_help.md).
- **Failure analysis.** See [20 practice traces](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise2_traces.csv), the device assumption in [the baseline (T23)](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1_labeled.csv) and the [search, warranty and order examples (B1 to B3)](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise5_blame_game.jsonl).
- **Repeatable tests.** See the [12 practice traces](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise4a_traces.csv), [device classifier](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/classifier_golden.csv) and [agreement and uncertainty calculations](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/evals.py).
- **Search and routing.** See the [ten search questions](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise6_questions.csv), [ranking implementation](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/retrieval_metrics.py), [duplicate charge (M1)](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/v3_traces.jsonl#L1), [return eligibility (M2)](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/v3_traces.jsonl#L2) and [routing reference set](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/router_golden.csv). The ranking code returns zero for empty relevance sets. The note reports recall separately as undefined.
- **Judge quality.** Compare the [112 labeled examples](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise8_labeled_traces.csv), [saved judge decisions](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/example_runs/judge_assumes_device.csv), [order reversal results](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/example_runs/swap_test.csv) and [judge and calibration code](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/judge.py).
- **Monitoring and release.** See the [synthetic log](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/production_log_synthetic.csv) and [release suite](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/scripts/run_ci_evals.py). Match the [baseline](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1_labeled.csv) and [revision](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1_labeled.csv) by question. The changed cases are trial length (T10), [damaged delivery (T18)](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/traces_v1.1.csv#L267-L281), refund (T20) and warranty (T21).

### Tool calls and checks

| What to verify | Where to look |
| --- | --- |
| Which calls are allowed and how are arguments checked? | [Tool definitions](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/tools.py) and [validation and dispatch](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/tools.py#L72-L114) |
| Did the lookup happen, and was a return created? | [Store snapshot, order lookup and return creation](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/store.py#L51-L89) and [warranty and ticket operations](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/store.py#L91) |
| Which attempts does the lab replay? | [Recorded tool calls](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/data/exercise7_tool_calls.jsonl). Skipped lookup (C03), completed lookup (C04), missing reason (C07) and wrong item (C11). |
| What makes a check pass? | [Tool and release checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/checks.py), including the permitted tools, argument structure, action order, final records and false confirmations. |

### Evaluation and tracing tools

- **Trace collection.** [OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/), [trace records](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/traces.py) and the [Phoenix export script](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/phoenix_export.py).
- **Review and experiments.** [Arize Phoenix](https://arize.com/docs/phoenix), [Langfuse](https://langfuse.com/docs/evaluation/overview), [Braintrust](https://www.braintrust.dev/docs/evaluate) and [LangSmith](https://docs.langchain.com/langsmith/evaluation).
- **Model grading.** [Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev) and [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685). These are optional resources. The lab uses saved decisions and local calculations.

### Methods and related notes

- **Text and ranking.** [BLEU](https://aclanthology.org/P02-1040/), [ROUGE](https://aclanthology.org/W04-1013/), [BERTScore](https://arxiv.org/abs/1904.09675) and [nDCG@k](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html).
- **Agreement and paired comparisons.** [Cohen’s κ](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html), [Fleiss’ κ](https://www.statsmodels.org/stable/generated/statsmodels.stats.inter_rater.fleiss_kappa.html) and the [exact McNemar test](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html).
- **Repeated attempts and multi-agent failures.** [pass@k](https://arxiv.org/abs/2107.03374), [pass^k in τ-bench](https://arxiv.org/abs/2406.12045) and [MAST failure categories](https://arxiv.org/abs/2503.13657).
- **Related notes.** [Guardrails](guardrails.md) · [Effect records](https://github.com/Axionis47/Axionis47/blob/main/production-and-ops/observability.md) · [Harness measurement](https://github.com/Axionis47/Axionis47/blob/main/production-and-ops/harness-measurement.md) · [Profile](https://github.com/Axionis47/Axionis47#evals-and-guardrails)
