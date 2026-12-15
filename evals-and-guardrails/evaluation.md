# Evals

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](README.md) · [Profile section](../README.md#evals-and-guardrails)

A shop charges $12 per notebook. Two notebooks should cost $24 before tax. A test can run the checkout and check whether the result equals $24. If it does, we know the total was right for that purchase.

Now ask the system to explain the charge. “Two items at $12 each cost $24” and “The $24 covers two items priced at $12 apiece” can both be useful answers. A test that accepts only the first sentence rejects the second. A test that merely looks for “$24” can accept an explanation that gives the wrong reason.

We can still check the arithmetic directly. To judge the explanation, we also need to decide what it must get right. Does it give the correct quantity and price? Does it explain how they produce the total? Does it invent a fee?

Each question gives us something to check. An **evaluation**, often shortened to *eval*, brings those checks together across a set of tasks so we can see how often the system meets the requirements and where it fails.

- **What to measure** · [Tests](#what-does-an-evaluation-add-to-a-standard-test) · [Evidence](#what-kind-of-evidence-would-settle-the-question) · [Text](#what-can-comparing-two-pieces-of-text-tell-us) · [Failures](#where-do-useful-tests-come-from)
- **How to measure it** · [Reviewers](#would-two-reviewers-give-the-same-verdict) · [Repeated trials](#how-much-confidence-should-we-put-in-a-pass) · [Search](#did-search-supply-enough-evidence) · [Actions](#did-the-answer-and-the-actions-follow-from-the-evidence)
- **How to use the results** · [Judges](#can-we-trust-a-model-that-grades-other-answers) · [Conversations](#what-changes-when-a-task-takes-several-turns) · [Production](#what-does-the-service-do-for-real-users) · [Release](#did-the-change-help-enough-to-release)

**Related checks** · [Testing domain rules](ontology-evaluation.md) · [Guardrails](guardrails.md) · [Measuring tools](../wrapping-layer/tool-measurement.md)

## What does an evaluation add to a standard test?

A test sets up conditions, runs the software and checks an expectation. The condition it verifies is called an **assertion**. In the checkout test, the assertion is that the total equals $24.

The same purchase can be tested at three different levels. What changes is how much of the system the test exercises.

| Scope | What the test verifies |
| --- | --- |
| Unit | The multiplication gives the right total. |
| Integration | The checkout uses the price returned by the catalogue. |
| End to end | Placing the order produces a correct receipt. |

All three tests can contribute to an evaluation.

Ordinary tests can check a range of acceptable results, a property that must hold across thousands of inputs, or the effect of a whole sequence of actions. Equally, some AI tasks have an exact answer. The useful distinction is **what we want to infer from the results**.

“Did this receipt give the right total?” can be settled by inspecting one purchase. “How often do customers get a correct explanation?” requires a choice of purchases, a standard for judging explanations and a way to count the results. If we select only disputed charges, we might uncover valuable failures. We would have little basis for estimating how often those failures occur across all purchases.

### Evaluation units

One **case** defines a task under specific conditions. It fixes the request, the information available at the start, the actions allowed, the time limit and the conditions for success.

A **run** is one attempt at that case, from the initial request until completion, refusal, error or timeout. Starting over from the same conditions gives us another run.

One **check** applies one requirement to one run. The person or program applying it is the **grader**. Its decision is the **verdict**. When the available evidence cannot settle the requirement, the grader can leave it unresolved and record what is missing.

Suppose two runs each require three checks. The first passes all three. The second passes two, with evidence missing for the last check. What fraction passed?

A **metric** summarizes a set of observations. For a rate, the *denominator* is the group we divide by. The *numerator* counts members of that group meeting the condition. Here we can count three different groups.

- **Coverage** counts graded checks out of all applicable checks.
- **Pass rate** counts passes out of graded checks.
- **Verified success** counts runs that passed every mandatory check out of all runs.

Now suppose the missing evidence arrives and the last check fails. The two columns show the same attempts before and after that verdict.

| Measure | Before | After |
| --- | ---: | ---: |
| Coverage | 5/6 ≈ **83.3%** | 6/6 = **100%** |
| Pass rate | 5/5 = **100%** | 5/6 ≈ **83.3%** |
| Verified success | 1/2 = **50%** | 1/2 = **50%** |

Coverage rises and the pass rate falls. Verified success stays the same. We now know that the second run failed. Previously its outcome was unknown.

Adding a fourth check to each run could tell us more about those two attempts. To learn how consistently the system behaves on another attempt, we have to run it again.

## What kind of evidence would settle the question?

Some requirements are known before the first run. A response must arrive before a deadline. A booking must have the requested dates. Other requirements emerge through use. A reply can be factually correct and still send someone through a long procedure they have already tried.

Quality has several dimensions. Does the system know the subject? Are its claims supported? Is the answer clear? Did it follow the instructions and stay within its permissions? A more complete answer might cost more to generate and take longer to read. A short answer might omit the condition that makes the advice safe to follow.

The evidence needed to settle a question determines how to grade it. When we have an independently prepared answer or source, we can use it as a **reference**. Other decisions require human judgment or observation over time.

| Question | Evidence to inspect |
| --- | --- |
| Did the system choose billing? | Compare the chosen destination with the expected one. |
| Is a meeting summary complete and accurate? | Check its claims against the record, then look for omitted decisions and assignments. |
| Was the reply dismissive? | Compare judgments from people who agree on the intended tone. |
| Did the booking work out? | Verify the reservation, then look for later requests to correct it. |

**Direct checks depend on the test data.** Two database queries can return the same rows for different reasons. If every customer in the test data has an order, a query that accidentally excludes customers without orders can still pass. Include a record that distinguishes the two behaviors.

**Language judgments depend on a shared standard.** People can establish where a direct reply becomes dismissive. A model can apply that standard to more replies at lower cost, but a mistake in its interpretation can then recur across thousands of grades.

**Later outcomes can have several causes.** Fewer support requests might reflect better bookings, a change in who traveled or a harder-to-find support channel.

During development, a few recorded attempts and inexpensive checks can expose a defect quickly. Before release, a fixed set of cases and independent review make comparisons more credible. Once the service is live, actual requests reveal what the fixed set left out.

The difficult part of automating a comparison is often deciding how much the wording itself tells us.

## What can comparing two pieces of text tell us?

### Exact wording and partial credit

Suppose the allowed destinations are *billing*, *shipping* and *returns*. If the expected label is *billing*, the comparison can ignore capitalization and surrounding spaces while preserving punctuation. Under that rule, “Billing” passes and “billing?” fails. Each equal pair scores 1 and each unequal pair scores 0. If three of four pairs match, the average is the exact match rate.

*Exact match* = (1 + 1 + 1 + 0) / 4 = **75%**

Now consider a short factual answer. Call the proposed answer the *candidate*. Split both texts into pieces called *tokens*. For the word counts below we use lowercase text, split at spaces, and keep any punctuation attached.

The reference is “stone bridge” and the candidate is “red stone bridge”. Two words match. Count each shared word up to the smaller of its two counts, so repeating “bridge” earns no extra match.

| What do the two matches cover? | Share |
| --- | ---: |
| Precision uses the three proposed words. | 2/3 ≈ **66.7%** |
| Recall uses the two expected words. | 2/2 = **100%** |

**Token F1** balances the two shares. Double the number of matches and divide by the sum of the two lengths.

*Token F1* = (2 × 2) / (3 + 2) = 4/5 = **0.80**

The score rewards the shared words. It leaves open whether the bridge was red.

With one empty text the score is zero. For two empty texts we report the case separately and check whether an empty reply was appropriate.

### How BLEU is calculated

When comparing translation systems, matching individual words rewards vocabulary. Matching adjacent words also rewards some of the order and phrasing. A system could still copy a few safe words and stop early. A useful comparison needs to account for length as well.

A group of *n* consecutive tokens is an *n-gram*. In “the cat sleeps” there are two overlapping pairs, “the cat” and “cat sleeps”. A seven-word sentence contains seven single words, six pairs, five triples and four groups of four. The groups stop at sentence boundaries.

#### Count matching phrases

Consider two invented translations into English. The first drops a word. The second repeats one. Each output is compared only with its own reference.

| Reference | Output |
| --- | --- |
| the small cat sleeps on the soft mat | the small cat sleeps on the mat |
| a red bird sits by the window | a red bird sits by the the |

In the first output all seven words match. Five of its six pairs match because “the mat” never occurs together in the reference. In the second output, “the” appears twice but the reference contains it once. It earns one match. This limit is called **clipping**. With several references for a sentence, the limit for each group is its largest count in any one reference.

Apply the limit within each sentence. Then add the matches across sentences and divide by the total number of groups the system produced at that length. For each length, the first number in each sum comes from the first sentence and the second from the other sentence.

| Group | Matches across both sentences |
| --- | ---: |
| One word | (7 + 6) / (7 + 7) = **13/14** |
| Two words | (5 + 5) / (6 + 6) = **10/12** |
| Three words | (4 + 4) / (5 + 5) = **8/10** |
| Four words | (3 + 3) / (4 + 4) = **6/8** |

#### Combine the four shares

Multiply the shares and take the fourth root, the positive number whose fourth power equals that product. This is their **geometric mean**. Each group length has equal weight.

1. *Product* = 13/14 × 10/12 × 8/10 × 6/8 = **13/28**
2. *Geometric mean* = ⁴√(13/28) ≈ **0.82546**

A very low share at one length pulls down the combination even if individual words match well.

#### Account for length

The outputs contain 14 words and the references contain 15. When there are several references, choose the length closest to the output for each sentence, taking the shorter one in a tie. Add those lengths across the collection.

If the output is at least as long as the reference total, the length factor is 1. For shorter outputs we use a **brevity penalty**. Here exp(*x*) means raising the number *e*, approximately 2.71828, to the power *x*.

*Length factor* = exp(1 − reference length / output length)

*Length factor for these translations* = exp(1 − 15/14) ≈ **0.93106**

#### Calculate the score

Multiplying the geometric mean by the length factor and scaling to 100 gives the **Bilingual Evaluation Understudy score (BLEU)**. The intermediate values below are rounded for display.

*BLEU* = 100 × 0.82546 × 0.93106 ≈ **76.86**

The score measures overlap across the collection. A score of 76.86 cannot be read as 76.86% of the meaning preserved. A translation can preserve nearly every phrase and reverse a decision by dropping “never”. A good paraphrase can score poorly because the references express the same idea differently.

Exact copies of these two references score 100. An entirely empty output scores zero. If any required group length has zero matches, the product is zero without an adjustment. A single short sentence might not even contain a group of four.

Some implementations adjust zero counts, called *smoothing*, or use only available lengths. Here we used neither adjustment. Compare systems on the same representative collection, with the same references, token splitting, case rules, group lengths, smoothing and software version.

### How much of a summary survived?

A summary has a different purpose. We want to know which parts of a reference it retains. Suppose the reference reads “board approved budget” and the proposed summary reads “board unanimously approved budget”.

All three reference words reappear. Of the two reference pairs, only “approved budget” stays together. The summary contains four words and three pairs. **ROUGE-1** counts individual words and **ROUGE-2** counts pairs.

What if the order matters but gaps are acceptable? The longest shared sequence is “board approved budget”, length three. **ROUGE-L** uses that length as its match count.

For all three measures, recall divides matches by the reference count, precision divides by the candidate count, and F1 divides twice the matches by the sum of the counts.

Here the longest shared sequence contains all three matching words, so ROUGE-L gives the same results as ROUGE-1. We can compare the scores for words and pairs side by side.

| Measure | Words | Pairs |
| --- | ---: | ---: |
| Recall | **3/3** | **1/2** |
| Precision | **3/4** | **1/3** |
| F1 | **6/7** | **2/5** |

For a collection we can calculate each summary’s score separately and average them, giving each summary equal weight.

The extra word lowers precision and F1 while single-word recall stays perfect. Whether the vote was unanimous still requires the meeting record.

### What if the wording changes completely?

“Trains halted” and “services stopped briefly” share no words. A trained language model can represent each token as a list of numbers that depends on the surrounding text. These lists are called *contextual embeddings*.

One way to compare two lists is to multiply corresponding entries, add the products and divide by the product of the lists’ lengths in geometric space. Each length is the square root of the sum of squared entries. This gives *cosine similarity*, a measure of how closely the two directions align.

Suppose a model produced the following similarities. These are illustrative values, with one token per word. Each row belongs to a candidate token and each column to a reference token. The best match in each row is in bold.

| Candidate | trains | halted |
| --- | ---: | ---: |
| services | **0.80** | 0.20 |
| stopped | 0.30 | **0.90** |
| briefly | 0.10 | **0.40** |

**BERTScore** compares the texts in both directions. For precision, average the best match in each row. For recall, average the best match in each column. Combine the two with their harmonic mean, twice their product divided by their sum.

1. *Precision* = (0.80 + 0.90 + 0.40) / 3 = **0.70**
2. *Recall* = (0.80 + 0.90) / 2 = **0.85**
3. *F1* = (2 × 0.70 × 0.85) / (0.70 + 0.85) ≈ **0.768**

This illustration gives tokens equal weight and uses the raw similarities. A reproducible comparison records the model, layer, tokenization, weighting and any rescaling.

The same reference token can be the best match for several candidate tokens. In particular, matching “briefly” to “halted” tells us nothing about the duration. Even “trains stopped for 50 minutes” can closely resemble “trains stopped for 5 minutes”. If the duration matters, compare the number and unit with the actual record. Which facts deserve checks in the first place?

## Where do useful tests come from?

A team reviewing travel questions notices an answer that confidently gives the last departure of the day. The timetable is correct for weekdays. The request was for Sunday.

A check for that particular departure time would catch one mistake. A more useful requirement is that the schedule must apply to the requested day. That covers the next timetable change as well. It also raises a question about the cause. Did the system select the wrong schedule, or did it have the right one and misread it?

### What was available when the system answered?

The final answer alone cannot distinguish those explanations. A **trace** is the recorded history of one run. Each recorded operation within it is a **span** with a start, an end and, where available, inputs and results. A search span can contain smaller spans for looking up documents and sorting the results.

For the Sunday request, inspect the original wording, the instructions in force, the search results, the passages actually delivered to the model and the reply. If the Sunday timetable appeared in search but never reached the model, the first place to investigate is how the system selected material for the answer. If the model received both timetables, inspect how it chose between them. A missing span could also mean that the operation went unrecorded.

The same distinction matters when selecting requests to review. Real messages preserve ambiguity and omissions that are easy to edit away. Support emails can reveal needs missing from chat logs, though the phrasing may differ. Without enough real requests, vary the subject and user’s circumstances independently, then turn those combinations into questions. Check generated questions for repetition, unusually tidy wording and incorrect assumptions.

### From individual observations to recurring failures

On a first reading, describe what happened in the language of the request. “Used a weekday schedule for a Sunday trip” is observable. “Search is broken” is a hypothesis. Record a pass when the requirement holds. Where the date is missing, record what would resolve the uncertainty. This first pass is called **open coding**.

A second reading might bring together the wrong weekday, a superseded timetable and a fare that expired last month. Each relies on information outside its period of validity. Grouping observations by that shared requirement is **axial coding**. The recurring way the system goes wrong is a **failure mode**.

Before settling on a list, look for gaps. Did the system make a poor decision despite having the relevant information? Did it make a claim without evidence, execute a step incorrectly or report success before the work was complete? Did an early error cause several later ones? These questions help locate failures that a review of the final wording can miss.

### How often did anything go wrong?

Suppose 40 runs were checked for both date and fare errors. Six used the wrong date, four quoted the wrong fare and two did both. Each rate uses all 40 runs, including successes.

| Failure | Share of runs |
| --- | ---: |
| Wrong date | 6/40 = **15%** |
| Wrong fare | 4/40 = **10%** |
| Both | 2/40 = **5%** |

Adding the first two rows counts the two runs with both errors twice. Subtract the overlap once.

*At least one error* = (6 + 4 − 2) / 40 = **20%**

Using only the eight affected runs as the denominator would answer a different question about the mix of failures.

Frequency helps decide what to repair. So do the harm, the chance someone will catch the error in time and the cost of reversing it. A single irreversible mistake can take priority over a common annoyance. Review another batch after grouping the first. If new categories stop appearing, the list may describe that traffic well while still missing a rare problem or an entire group of users.

## Would two reviewers give the same verdict?

“Uses the correct schedule” sounds precise until one reviewer accepts a journey departing just after midnight and another treats it as part of the previous service day. The decision turns on how the operator defines a service day.

A **rubric** is the written rule reviewers use to reach a verdict. For this requirement, the rule could specify the following boundaries.

- A time passes if the operator’s schedule covers the requested trip on the applicable service day. A time drawn from an inapplicable schedule fails, even if an identical departure happens to exist elsewhere.
- For an overnight service, use the operator’s published day boundary. If the source needed to verify it is missing from the review record, mark the result unresolved and request that source.
- If the user asks only about a fare, the schedule check does not apply. Ignore tone when judging the date.

Keep clear and borderline decisions with the rule. A previously unseen situation goes to review before anyone adds a new category midway through grading.

### How much agreement would we expect by chance?

Two reviewers independently grade the same 100 items as pass or fail. The rows show the first reviewer’s verdict, the columns the second’s. Agreement occurs where both pass an item or both fail it.

| First reviewer | Second passes | Second fails |
| --- | ---: | ---: |
| Passes | **85** | 5 |
| Fails | 5 | **5** |

*Raw agreement* = (85 + 5) / 100 = **90%**

Each reviewer passes 90 of the 100 items. How often would their decisions coincide if they kept those tendencies but assigned labels independently?

1. *Both pass* = 0.90 × 0.90 = **0.81**
2. *Both fail* = 0.10 × 0.10 = **0.01**
3. *Expected agreement* = 0.81 + 0.01 = **82%**

From 82% to perfect agreement there are 18 percentage points available. The reviewers achieved eight of them. **Cohen’s kappa** measures the fraction of that possible improvement they achieved.

*Cohen’s kappa* = (0.90 − 0.82) / (1 − 0.82) = 8/18 ≈ **0.44**

Zero means agreement at the calculated baseline. One means perfect agreement when the baseline is below one. A negative value means less agreement than the baseline predicts. If both people always assign the same single label, the baseline itself is one and the fraction is undefined.

### More reviewers and degrees of disagreement

#### When three people grade each item

Three reviewers form three pairs per item. Suppose four items receive three, two, one and zero pass votes respectively. The unanimous items have three agreeing pairs each. The split items have one each.

Across all 12 votes, half are passes. With the same number of ratings per item, **Fleiss’ kappa** uses these pooled label frequencies to calculate the chance baseline.

1. *Observed agreement* = (3 + 1 + 1 + 3) / 12 = **2/3**
2. *Expected agreement* = 0.5² + 0.5² = **1/2**
3. *Fleiss’ kappa* = (2/3 − 1/2) / (1 − 1/2) = **1/3**

#### When some disagreements matter more

On an ordered scale, confusing adjacent ratings may matter less than confusing the extremes. Suppose two reviewers give the same three items ratings of 1, 2, 3 and 1, 3, 2 respectively. Charge one point per rating level apart.

The observed distances are 0, 1 and 1. Under independent ratings with these frequencies, nine equally likely pairs include three exact matches, four one-level gaps and two two-level gaps. **Weighted kappa** measures the fraction of expected disagreement removed.

1. *Observed distance* = (0 + 1 + 1) / 3 = **2/3**
2. *Expected distance* = (3 × 0 + 4 × 1 + 2 × 2) / 9 = **8/9**
3. *Weighted kappa* = 1 − (2/3) / (8/9) = **0.25**

These penalties grow linearly with distance. Squaring the distances would give large gaps more influence. Choose the penalties based on the consequences of a disagreement.

Two reviewers can agree perfectly on a mistaken rule. Read the disputed items and check some agreements against independent evidence. If a rule changes, record the revision and why it changed, revisit affected labels and test the new rule on fresh items. Otherwise an improvement in the score might come entirely from moving the boundary for a pass.

## How much confidence should we put in a pass?

A **test suite** collects cases, starting conditions, expected outcomes and grading rules. For an answer that depends on supplied information, vary how much evidence is available.

- **Complete evidence.** The system should answer.
- **Partial evidence.** It should distinguish what is known from what remains open.
- **No evidence.** It should ask for what it needs or decline to guess.

If the expected behavior is unclear, a product decision is still open.

Suppose a suite contains 98 routine cases and two difficult ones. The system passes every routine case and fails both difficult ones. The same results tell two different stories depending on the denominator.

- *Overall pass rate* = 98/100 = **98%**
- *Difficult cases* = 0/2 = **0%**

Report both. Keep a case if it covers a distinct requirement, clarifies a boundary or protects behavior that has failed before. Save the starting records, grading rules, program revision, model, instructions and settings alongside the results. The original result under these conditions is the **baseline** for comparison.

### One good attempt or consistent performance?

Even with identical inputs, a language model can produce different answers. During generation, the model assigns scores to possible next tokens. Some settings deliberately allow variation by sampling from those possibilities. Even when the model always selects the highest-scoring next token, small numerical differences in how requests are processed together can change a close decision. That token becomes part of the input to the next step.

Suppose four cases get three fresh attempts each, resetting the starting state each time. They produce 3, 1, 0 and 2 successes. We can count individual attempts, cases with at least one success, or cases where every attempt worked.

| What counts as success? | Observed rate |
| --- | ---: |
| An attempt works | 6/12 = **50%** |
| A case succeeds at least once | 3/4 = **75%** |
| A case succeeds every time | 1/4 = **25%** |

The number of attempts per case is often written *k*. With three attempts, **pass@3** counts cases with at least one success. This matters when someone can select a working result, as when proposed programs can be run against a reliable test. **pass^3** counts cases with three successes. This matters when each attempt serves a different person who gets only that result.

#### What would we expect over repeated trials?

Increasing *k* gives more opportunities both to succeed once and to fail at least once. Assume attempts on a single case are independent with a stable 75% success probability. The chance of failure on each attempt is 25%. To succeed at least once, we need to avoid three failures.

- *At least one success* = 1 − 0.25³ ≈ **98.4%**
- *Three successes* = 0.75³ ≈ **42.2%**

Shared outages or a persistent misunderstanding can make those assumptions poor. The observed fractions in the table require no independence assumption.

#### What if we already have a pool of attempts?

Suppose two of five recorded attempts succeeded. We draw three uniformly without replacement. To find how often a group contains a success, count each distinct group once.

1. *Ordered selections* = 5 × 4 × 3 = **60**
2. *Orders per group* = 3 × 2 × 1 = **6**
3. *Distinct groups* = 60 / 6 = **10**

Only one group contains all three failures.

*At least one success in the draw* = (10 − 1) / 10 = **90%**

This probability describes draws from the five recorded attempts. It depends on which attempts are in the pool.

Set the trial schedule first. If the deadline is mandatory, a timeout fails it. If a recording was lost, report the incomplete group and how it affects the denominator. Dropping missing attempts can make consistency look better than it is.

### Did a change make a difference?

Suppose an earlier version passed 16 of 24 cases and a revision passed 20. That gain of four could mean four fixes and no losses, or eight fixes and four losses. Pairing the results by case tells us which happened. A newly broken case is called a **regression**.

In this comparison, 16 cases passed both times and four failed both times. The four remaining cases all improved.

*Gain in pass rate* = 20/24 − 16/24 ≈ **16.7 percentage points**

How much evidence is there that changes favor the revision? Suppose the four changed pairs are independent and either direction is equally likely for each. Two patterns are as one-sided as the result we saw, all improvements or all losses.

1. *Possible direction patterns* = 2 × 2 × 2 × 2 = **16**
2. *Patterns at least this extreme* = 1 + 1 = **2**
3. *Two-sided p-value* = 2/16 = **0.125**

This is the exact **McNemar test** for paired pass-or-fail outcomes. The p-value is the probability of a result at least this extreme in either direction under the equal-direction assumption.

The unchanged cases matter for the success rates. Only the changed pairs inform this test of direction. Four changes leave substantial uncertainty. The p-value gives no probability that the versions are equivalent. For repeated attempts, define one paired verdict per independent case in advance or use an analysis that keeps attempts from the same case together.

The paired results identify which cases changed. Finding out why requires looking inside the run.

## Did search supply enough evidence?

When a system answers from documents, it first selects passages to supply to the model. This step is called **retrieval**. A wrong answer can result from missing material, poor selection or a failure to use what was supplied. Each calls for a different repair.

Start with one search request, called a *query*. A reviewer identifies the passages that bear on it. Working backward from passages to possible questions can speed up this labeling, but generated questions often mirror the document’s wording. Compare them with real requests. Remove duplicates and filler, verify the labels and repeat the review if the documents are split differently.

### How many results should we keep?

Suppose three passages are relevant. Search returns five distinct passages in order, with useful ones second and fourth. Here *k* is the number of search positions we inspect. We are counting positions within a search, whereas the earlier *k* counted attempts at a task.

A single passage might suffice, or the answer might require several pieces. If space in the model’s input is scarce, every irrelevant passage has a cost. Each constraint suggests a different way of reading the same list.

| What matters? | Measure at five results |
| --- | --- |
| Any evidence | A **hit** scores **1** if any result is relevant and 0 otherwise. |
| Enough evidence | **Recall@5** counts relevant passages found out of all three. |
| Space used well | **Precision@5** counts useful positions out of five. |
| Early evidence | **Reciprocal rank** divides 1 by the first useful position. A miss scores 0. |

What changes if we keep three, four or five passages? The first useful passage stays in second place at every cutoff.

*Reciprocal rank* = 1/2 = **0.5**

Recall and precision both change when we include the fourth passage. The fifth adds no new evidence.

| Kept | Recall | Precision |
| ---: | ---: | ---: |
| 3 | 1/3 ≈ **33%** | 1/3 ≈ **33%** |
| 4 | 2/3 ≈ **67%** | 2/4 = **50%** |
| 5 | 2/3 ≈ **67%** | 2/5 = **40%** |

Four gives the same coverage as five while using less space. Other questions may need the fifth result.

Across queries, the average of the hit values is the **hit rate**. The average of the reciprocal ranks is the **mean reciprocal rank**. Suppose a second query has no hit within five results.

- *Hit rate* = (1 + 0) / 2 = **50%**
- *Mean reciprocal rank* = (1/2 + 0) / 2 = **0.25**

For these calculations, remove duplicate passages before taking the first *k* and count empty positions as unused. Average each share over eligible questions so one long list cannot dominate. A question with no relevant passages has no recall denominator. Report those questions separately and check whether the system recognized the absence of evidence. Incomplete relevance labels can make useful results look irrelevant.

### What if one passage is much more useful?

Suppose one passage directly answers the question and earns a grade of 3. Another gives background and earns 1. Putting either first gives a hit. To reward the stronger ordering, give the first position full weight and reduce the influence of later positions.

One convention divides the grade by the base-two logarithm of one plus its rank. A base-two logarithm asks what power of two produces a number. The divisors at positions one and two are therefore 1 and approximately 1.585. Add the adjusted grades for each ordering.

| First result | Total after discounting |
| --- | ---: |
| Background | 1 + 3 / 1.585 ≈ **2.893** |
| Direct answer | 3 + 1 / 1.585 ≈ **3.631** |

Divide the observed total by the best possible total at the same cutoff. This is **normalized discounted cumulative gain**, often written *nDCG*.

- *Background first* = 2.893 / 3.631 ≈ **0.797**
- *Direct answer first* = 3.631 / 3.631 = **1**

Here the grade itself is the gain. Other conventions give high grades extra weight. Average over tied positions when the ranking cannot distinguish them, and report a zero ideal total separately because the ratio is undefined.

Even a perfectly ranked list only establishes what search found. The next question is what the system did with it.

## Did the answer and the actions follow from the evidence?

A museum notice says that a new exhibition opens on Friday at noon in the west gallery. The reply says that it opens on Friday at noon in the west gallery and admission is free. Three claims follow from the notice. The fourth might be true, but the notice cannot establish it.

The share of assessed claims supported by the supplied material is called **groundedness** or *faithfulness*. Suppose the user asked about admission. Compare the reply with a shorter version that drops the unsupported claim.

- *With the claim about free entry* = 3/4 = **75%**
- *Without that claim* = 3/3 = **100%**

The shorter reply earns a perfect score and leaves the question unanswered. A second check should ask whether the reply addressed the request and acknowledged any missing information. A third might check whether the notice itself was current.

To make the score reproducible, separate independently verifiable claims, name the evidence allowed and distinguish unsupported claims from claims nobody has yet graded. Report ungraded claims separately. An answer with no factual claims has no claim-level score.

### Who decides whether the evidence supports a claim?

A **classifier** assigns an input to a category. A narrow classifier can take a passage and a claim and score whether the passage supports it. It can be efficient for repeated decisions of one kind. A language model can take the same material plus a written rule and return a verdict with a reason. That flexibility helps when the rule changes, though generating explanations adds time and cost.

A model designed to score a specified set of options can return numbers directly for “supported”, “contradicted” and “insufficient evidence”. A **threshold** is the cutoff that turns a score into a decision. Suppose automatic acceptance requires a support score of at least 0.90.

A score of **0.86** falls below that cutoff and goes to review. Raising the threshold can increase the review workload.

Check each method against independent human labels. If a score of 0.90 is meant to represent a probability, about nine in ten comparable claims receiving that score should actually be supported. Checking how closely those frequencies agree with the scores is called **calibration**. A model can rank claims well and still be overconfident.

### What proves that an action happened?

An **agent** can choose actions as it works toward a goal. A **tool** is a program it can ask to perform an operation. Suppose a user asks to move a calendar event from Tuesday to Thursday. A tool call begins when the agent sends the request and ends for the caller with a result, error or timeout.

Three pieces of evidence answer different questions.

1. **The request.** Did the agent choose an available, permitted operation? Did it supply all required fields, with valid types, the intended event and the right date? A request can have the correct structure and still point to someone else’s meeting. If the user asked only about availability, an edit would be unnecessary.
2. **The sequence.** Did the agent resolve which meeting the user meant before editing it? Did it carry the selected event identifier into the edit? The ordered actions and their results form the *trajectory*. Check required dependencies and prohibited actions while allowing equivalent valid paths.
3. **The resulting record.** Does the calendar show the intended event on Thursday, with attendees and other events intact? The answer “Done” provides no independent confirmation. If the calendar saved the change but the response timed out, the caller may be uncertain even though the work happened.

A simulated calendar can cheaply test which requests the agent sends. A controlled integration test can establish that the calendar actually applies them. Restore the starting state between trials so a previous edit cannot make a later test pass.

Keep separate verdicts for the process and the outcome. Moving the right event without required approval calls for a change to how the edit is authorized. Following all required steps but failing to save it calls for an investigation of the write. A single failure label loses that distinction.

## Can we trust a model that grades other answers?

A program can compare two event identifiers exactly. Deciding whether a message clearly distinguishes a proposed date from a confirmed one requires interpreting language. One **model call** consists of a request to a model and its response or recorded failure. A **model judge** uses a separate call to apply a grading rule to evidence such as the message and the calendar result.

If reviewers cannot agree on what counts as a confirmation, automating their rule will make that ambiguity harder to see. Settle the boundary first. A general template might cover clarity. A rule that requires explicit consent before confirming a change needs the actual conditions for consent.

### What should the judge see?

To decide whether a single response meets a standard, present it on its own. This is a *pointwise* judgment. To choose which of two versions communicates uncertainty better, present both. This is a *pairwise* judgment. Both replies might fall short of the minimum even if one is preferable. Either comparison can include a reference when the decision depends on facts outside the reply.

Tell the judge what the system does, which single failure to look for, what evidence it can use and what constitutes a pass or failure. Supply examples on both sides of the boundary, state what to ignore and ask for a short reason tied to the evidence with the verdict. If the question concerns an earlier promise, include that message. If it concerns a stored date, use the calendar record directly.

Split independently labeled items into three groups. Keep near-duplicates and turns from the same conversation together.

1. **Design.** Use the first group to write the instructions.
2. **Revision.** Study disagreements on the second group and revise the rule.
3. **Assessment.** Reserve the last group for testing the finished judge.

Once an item has influenced the wording of the rule, it can no longer demonstrate performance on unseen material.

### Which mistakes can we afford?

Suppose reviewers find 10 failures in 100 items. The judge flags eight of those and four acceptable items. Here the *positive* label means failure, whether a reviewer or the judge assigns it. A missed failure lets a problem through. A false alarm costs someone review time.

The rows group items by the reviewers’ verdict. The columns split each group by what the judge did.

| Reviewers found | Flagged | Cleared |
| --- | ---: | ---: |
| 10 failures | 8 | 2 |
| 90 acceptable items | 4 | 86 |
| **100 items** | **12** | **88** |

**Recall** measures the share of actual failures caught. **Precision** measures the share of flags that are genuine. **Specificity** measures the share of acceptable items cleared. **Accuracy** counts all decisions that match the reviewers.

Suppose a stricter threshold removes two correct flags and three false alarms. The judge now catches six failures, flags one acceptable item and clears the other 89. The denominators show which groups changed.

| Measure | Original | Stricter |
| --- | ---: | ---: |
| Recall | 8/10 = **80%** | 6/10 = **60%** |
| Precision | 8/12 ≈ **66.7%** | 6/7 ≈ **85.7%** |
| Specificity | 86/90 ≈ **95.6%** | 89/90 ≈ **98.9%** |
| Accuracy | 94/100 = **94%** | 95/100 = **95%** |

Accuracy rises even though the judge misses two more failures. The three extra correct clearances outweigh the two lost detections. When a miss is costly, recall matters even at the expense of more false alarms. When review time is scarce, precision tells us how much of the queue represents real problems.

A judge that clears everything would agree with reviewers on 90 of 100 items and catch no failures. With no flags, precision is undefined.

**Which label counts as positive?** With failure as positive, recall is the true positive rate and specificity is the true negative rate. If another report calls a pass positive, its true positive rate counts acceptable items cleared and its true negative rate counts failures caught. The decisions stay the same while the names switch.

#### How large will the review queue be?

With just ten failures, one more miss moves recall by ten percentage points. Deliberately adding failures gives more evidence about detection. It also changes the fraction of flags that are genuine.

Estimate workload from representative traffic. Suppose 12 of every 100 requests are flagged, 1,000 arrive daily and each flag triggers one review.

*Daily reviews* = 1,000 × 12/100 = **120**

If the original precision also holds in that traffic, we can estimate how many reviews will find a genuine failure.

*Genuine failures found per day* = 120 × 8/12 = **80**

### When the judge and the reviewer disagree

Read both decisions against the rule. A mistaken human label needs correction. An ambiguous rule needs a clearer boundary. A judge that repeatedly accepts confident wording despite contrary evidence needs a different check.

Reverse the order of the two answers in a comparison. If the preference changes, record the disagreement and report how often this happens. A preference tally that silently drops unstable comparisons can overstate reliability. Check whether extra length, formatting or familiar writing from the judge’s own model family changes the verdict. A smaller model trained on another judge’s decisions can inherit those preferences.

Keep the judge version, instructions, grading rule and cost alongside its scores. Compare a cheaper judge on the same independently labeled items, then confirm the chosen version on fresh data. If the judge changes between releases, grade both system versions with the same judge before attributing a score change to the product. Continue human review for consequential decisions.

## What changes when a task takes several turns?

“Use the earlier one” is almost meaningless in isolation. In a conversation about two trains, it may identify a departure exactly. A grader looking only at the final reply can miss both the choice and the evidence that made it valid.

A **user-facing turn** begins when the service accepts one message and ends with a delivered reply or a recorded stop. A **session** groups related turns until the conversation closes or reaches a stated cutoff. One task can span several turns.

Within that turn, the system might call a model, look up a timetable and call the model again before replying once. For tracing that repeated work, a *loop turn* runs from one usable model response to the next in the same sequence, including the lookup between them. The user experienced one turn. The service paid for two calls.

### How much conversation belongs in the test?

Grade completion across the task first. If it failed, locate the first decision that went wrong. Did the system stop following an earlier instruction, lose a fact or rely on a result from a different request? Did the grader overlook evidence from an earlier turn? Five later mistakes can be consequences of one wrong choice.

Try the last request alone. If the same failure occurs without history, a one-message test is easier to interpret. If the problem depends on the conversation, choose the comparison that preserves the relevant dependency.

- **Replay the history.** Present the real history up to the final request and grade the new response. This holds the earlier conversation fixed and tells us little about how the new system would have shaped it.
- **Compare fixed conversations.** Script the user’s messages so both versions receive identical inputs. A scripted reply can become implausible when the two versions ask different questions.
- **Explore diverging paths.** Give a simulated user a goal, facts it knows, actions it can actually perform and a turn limit. Grade the exchange and compare the simulator’s behavior with real interactions. An unusually cooperative user can hide a weakness.

When one agent transfers responsibility to another, the **handoff** is itself an action. Inspect the destination, what the receiving agent actually saw and which permissions and instructions carried across. A correct destination with a missing constraint is a different failure from a routing error. Separating who owned the task, what was communicated and who verified completion helps locate repeated work and premature stops.

### What did a successful run cost in actions?

First verify the required outcome and steps. Give partial credit only for independently useful goals. A run that skipped a prerequisite cannot establish a faster valid way to finish.

Suppose a task can be completed in four actions using a combined lookup. An alternative route needs five because it retrieves two records separately. The agent follows the second route and repeats one lookup unnecessarily, for six actions in total.

The shortest valid route gives us a baseline for **path efficiency**. **Redundancy** counts actions we could remove from the chosen route. **Step accuracy** depends on the rule we apply to each call. Each measure here uses the same six actions.

| What counts? | Share |
| --- | ---: |
| Shortest valid route | 4/6 ≈ **66.7%** |
| Unnecessary actions | 1/6 ≈ **16.7%** |
| Correct calls if inputs and results suffice | 6/6 = **100%** |
| Correct calls if each must also be necessary | 5/6 ≈ **83.3%** |

The separate lookups both do useful work. Only the repeat is redundant. A credible efficiency comparison requires the same permissions and available information on both routes.

Report how many runs succeeded alongside efficiency on those runs. A system that abandons difficult tasks can otherwise look unusually efficient.

## What does the service do for real users?

A fixed suite lets us compare versions on the same work. Live traffic tells us how often that work actually occurs. A rise in failures could reflect a change in the software, a shift toward harder requests or a new grading rule.

To distinguish them, connect each reviewed request to its code and model versions, instructions, settings, retrieved material, actions, results, errors and interventions. Spans show where the time went. Adding call durations counts overlapping time twice and can leave out time spent in a queue. Measure the user’s wait directly. Retain only the data needed for review, limit access and decide when records expire.

### Which interactions should we read?

For an estimate of everyday frequency, sample from the whole population of interest. Suppose 12 of 400 randomly selected sessions in a week contain a repeated request.

*Sessions with a repeated request* = 12/400 = **3%**

Reading 50 sessions chosen because the user complained can help explain the problem. Adding those sessions to the 400 without accounting for how they were selected would distort the estimate.

Review flags, high costs, repeated questions, abandoned sessions and requests for a person alongside a random sample. Watch for failures the judge never flags. A small service might review every interaction. At higher volume, choose enough cases to see the failures that matter, including separate checks for rare, consequential situations. Silence leaves satisfaction unknown.

### Reliability, time and cost

Suppose 100 requests were accepted. Three ended in a service error, two timed out and five received an explicit refusal. If these outcomes are distinct, each rate uses all accepted requests.

- *Service errors* = 3/100 = **3%**
- *Timeouts* = 2/100 = **2%**
- *Refusals* = 5/100 = **5%**

Assess refusals against the rule that should have prompted them. A necessary refusal can be a successful outcome.

#### How long did users wait?

Measure elapsed time from acceptance to the user-visible result. State which results are included and report unfinished requests separately. Suppose we sort 20 completed replies from fastest to slowest. The middle two positions determine the median. For the 95th percentile, use the first whole position at or above 95% of the count.

| Positions | Replies | Time each |
| --- | ---: | ---: |
| 1 to 10 | 10 | 1 s |
| 11 to 18 | 8 | 2 s |
| 19 | 1 | 5 s |
| 20 | 1 | 9 s |

The 10th and 11th replies took one and two seconds. The 19th took five seconds.

- *Median* = (1 + 2) / 2 = **1.5 seconds**
- *95th percentile* uses position 0.95 × 20 = 19, so the wait is **5 seconds**.

A different percentile convention can give a different answer on such a small sample.

#### What did each completion cost?

Sum input and output tokens across all calls, including retries, and apply their respective prices. Suppose ten requests used 30,000 input tokens at $2 per million and 5,000 output tokens at $8 per million.

| Model usage | Cost |
| --- | ---: |
| Input | 30,000 × $2 / 1,000,000 = **$0.06** |
| Output | 5,000 × $8 / 1,000,000 = **$0.04** |
| Total | $0.06 + $0.04 = **$0.10** |

Eight of the ten requests reached verified completion. The same ten cents of model spending answer two different cost questions.

- *Per request* = 10¢ / 10 = **1¢**
- *Per verified completion* = 10¢ / 8 = **1.25¢**

Include tool charges and human review when reporting the cost of the whole service.

### When should the system intervene?

A lower transfer rate can mean the system resolved more tasks or left more people without help. Suppose 20 sessions needed a person and 80 could be handled automatically. Five of the first group stayed automated. Eight of the second group went to a person.

- *Missed transfers* = 5/20 = **25%**
- *Unnecessary transfers* = 8/80 = **10%**

The first rate measures unmet need. The second measures avoidable demand on the team.

A **guardrail** applies a rule while there is still time to stop or change an action. A later evaluation can measure how well it worked. Test ordinary requests alongside deliberate attempts to violate the rule. Suppose two of 50 prohibited actions go through and nine of 150 permitted actions are blocked.

- *Prohibited actions allowed* = 2/50 = **4%**
- *Permitted actions blocked* = 9/150 = **6%**

A stricter threshold might lower the first rate while raising the second. Compare both on the same requests.

### Which failures should stop a release?

**Continuous integration** runs automatic checks when someone proposes a code change. A compact suite of direct checks for core behavior, past failures and boundary conditions gives rapid feedback. Slower model grading and human review can run on a schedule and before release.

Suppose 990 routine checks pass and all ten required approval checks fail. Compare the result under two release rules.

| Release rule | Result | Decision |
| --- | ---: | --- |
| At least 95% overall | 990/1,000 = 99% | **Allow** |
| Every approval check passes | 0/10 = 0% | **Block** |

The release rule determines which failures can be offset by successes elsewhere.

## Did the change help enough to release?

A team reviewing a document assistant notices a pattern. When the relevant policy is missing from the material the assistant receives, it sometimes gives an answer without evidence. They propose instructing it to say when the evidence is insufficient. The instruction is a hypothesis about a repair. It cannot tell us why the material was missing.

Before comparing versions, the team fixes the cases, initial state, grading rules, model and number of attempts. It also sets three conditions for release.

1. Unsupported answers must fall to at most one in 20 targeted cases.
2. All 30 previously successful cases must still pass.
3. Time and cost must stay within their existing limits.

The first group tests a **capability** the team wants to improve. The second protects against regressions. Suppose the new version gives fewer unsupported answers but refuses two questions it used to answer correctly.

| Outcome | Before | After |
| --- | ---: | ---: |
| Unsupported answers | 8/20 | **1/20** |
| Prior successes kept | 30/30 | **28/30** |

**The change fails the release rule.** The first group meets its target, but the second has two regressions. Even perfect time and cost results could not offset them.

### Where does the repair belong?

Read the changed results and find where the evidence or the behavior first went wrong.

- **Source data.** If the policy was never documented, correct the source.
- **Retrieval.** If it was documented but never reached the model, inspect search and passage selection.
- **Instructions.** If the policy arrived but the instruction was ambiguous, revise the instruction.
- **Tools and workflow.** If an operation failed, check which inputs the tool accepts, what it promises to return and how the system handled that result. Enforce a mandatory prerequisite where the action takes effect.
- **Model and settings.** Compare models when the necessary evidence and instructions are present and the task still appears to exceed the model’s ability. Change sampling settings separately when variability is the problem.

Suppose the two refusals came from missing passages. Keep the instruction, repair search and compare all three versions on the same cases. Does the assistant still avoid unsupported answers? Can it now answer the two questions from the right evidence? What happened to time and cost?

A known violation blocks release. If no violation is known but a mandatory result is missing, the decision stays open. Release once the evidence establishes all three conditions.

A case that once demonstrated a missing capability can become a regression test as soon as the system handles it reliably. The case stays the same. The reason to keep running it changes.

### What happens after release?

Monitoring shows where rates move. Reading individual runs can explain the movement. Direct feedback and behavior reveal problems the checks missed.

To estimate whether the change itself affected users, randomly assign eligible users to versions when feasible, keep each person on the same version and compare the same outcome over the same period. Check who actually received each version and how much uncertainty remains before attributing a difference to it.

Automated review can group similar failures, suggest a repair and rerun the suite. People still have to decide which outcome matters. A system that invents less because it answers less has improved one measured behavior. Whether it became more useful depends on what happened to the questions it could have answered.

## References

### Tests and evidence

- [Python’s unit testing framework](https://docs.python.org/3/library/unittest.html) defines cases, assertions, setup and suites. [Numerical variation in model inference](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) examines why batching can change repeated outputs.
- [AI Evals Full Course](https://www.marinawyss.com/blog/ai-evals-course) and the [companion notebooks](https://github.com/MarinaWyss/evaluating-ai-systems/tree/6fb332e5d6205f48414bf25bb905054be780b4c5/notebooks) connect error analysis, grading, component checks and release decisions. The numerical scenarios in this article are illustrative.

### Text and retrieval

- [The original BLEU paper](https://aclanthology.org/P02-1040.pdf) derives clipped counts and the brevity penalty. [Reporting BLEU scores](https://aclanthology.org/W18-6319/) explains why settings matter. The [SacreBLEU implementation](https://github.com/mjpost/sacrebleu/blob/master/sacrebleu/metrics/bleu.py) reproduces the calculation with version 2.6.0, one reference per sentence, pre-split text, case preserved, smoothing off and all four orders enabled.
- [ROUGE](https://aclanthology.org/W04-1013/) and its [scoring implementation](https://github.com/google-research/google-research/blob/master/rouge/rouge_scorer.py) describe word groups and shared sequences. [BERTScore](https://arxiv.org/abs/1904.09675) and the [reference implementation](https://github.com/Tiiiger/bert_score) describe contextual matching and weighting.
- [Retrieval checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/retrieval_metrics.py) show how to count distinct results. That implementation returns zero for recall with no relevant passages and for a zero ideal gain. This article reports those cases separately. [Normalized discounted cumulative gain](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html) covers position discounts, ideal order and ties.

### Agreement, consistency and uncertainty

- [Cohen’s kappa](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html) documents two-rater agreement and weighting. [Fleiss’ kappa](https://www.statsmodels.org/stable/generated/statsmodels.stats.inter_rater.fleiss_kappa.html) uses category counts across multiple ratings.
- [Evaluating code generation](https://arxiv.org/abs/2107.03374) derives the estimate for selecting a success from a larger pool. [τ-bench](https://arxiv.org/abs/2406.12045) describes consistency across repeated trials. [McNemar’s test](https://www.statsmodels.org/stable/generated/statsmodels.stats.contingency_tables.mcnemar.html) specifies the exact paired comparison.
- [Classification metrics](https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics) explains precision, recall and label conventions. [Calibration](https://scikit-learn.org/stable/modules/calibration.html) relates predicted probabilities to observed frequencies.

### Agents, judges and production

- [Tool definitions](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/tools.py), [stored records](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/store.py) and [automated checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/checks.py) show where to verify inputs, effects and required steps.
- [A model judge implementation](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/beefcake/judge.py) shows how a grading rule becomes a verdict. [Judge biases](https://arxiv.org/abs/2306.05685) examines order, length and model preferences. [Multi-agent failure analysis](https://arxiv.org/abs/2503.13657) distinguishes design, coordination and verification errors.
- [OpenTelemetry](https://opentelemetry.io/docs/concepts/signals/traces/) explains the structure of traces. [Phoenix](https://arize.com/docs/phoenix), [Langfuse](https://langfuse.com/docs/evaluation/overview), [Braintrust](https://www.braintrust.dev/docs/evaluate) and [LangSmith](https://docs.langchain.com/langsmith/evaluation) document how to review recorded runs and apply evaluators.
- [Continuous integration checks](https://github.com/MarinaWyss/evaluating-ai-systems/blob/6fb332e5d6205f48414bf25bb905054be780b4c5/scripts/run_ci_evals.py) show how to enforce separate release conditions for individual requirements.

---

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails)
