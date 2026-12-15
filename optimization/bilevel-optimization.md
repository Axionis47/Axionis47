# Bilevel optimization

[Profile](../README.md) · [All notes](../notes.md) · [Optimization](README.md) · [Profile section](../README.md#optimization)

<details>
<summary>On this page</summary>

- [Define the comparison before running it](#define-the-comparison-before-running-it)
- [Compare designs under the intended search budget](#compare-designs-under-the-intended-search-budget)
- [Turn inner outcomes into one nomination](#turn-inner-outcomes-into-one-nomination)
- [Use independent evidence to decide whether to replace R](#use-independent-evidence-to-decide-whether-to-replace-r)

</details>

The decision owner must decide whether to keep incumbent R or replace it with a specific design and setting from A or B. If deployment tunes each design, compare the pairs its inner procedure produces under the intended work contract. Use a common feasible setting when the decision concerns that operating point. Development scores nominate a pair. Independent evidence determines whether it can replace R.

## Define the comparison before running it

- **Outer comparison.** One decision over declared design arms, identified by a comparison ID. It starts when the owner binds the manifest and ends with one accepted, rejected or incomplete disposition. An incomplete disposition names the missing prerequisite.
- **Comparison manifest.** One versioned contract per comparison. It pins the designs, feasible sets, case roles, objectives, scorers, search and selection rules, authorizations, effort accounting, result standard, acceptance predicate and exclusive receipt admission cutoff D.
- **Design and setting pair.** One versioned design x and one setting y in its feasible set Y(x), written (x, y). The pair identifies an exact artifact. Inner loss f(x, y) orders settings for fixed x. Development loss F(x, y) ranks eligible pairs on a common workload. A separate scorer compares the frozen candidate with R.
- **Per-design inner search.** One run for a fixed design under one comparison, arm and run authorization. The first authorized start binds one search ID and ledger. One seal ends the run.
- **Charged trial attempt.** One dispatch of a feasible setting on the pinned inner workload, identified by search and attempt IDs. It starts at charge and ends with a score or recorded failure. A retry is a new attempt.
- **Sealed inner outcome.** One terminal search record binding the ledger, stop reason and result scope. It carries a pair, a set scoped to selection or diagnosis, or a missing result. S(x) is the set of global minimizers of f over Y(x). Write y*(x) for the member chosen by a declared exact rule and ŷ(x) for the setting returned by a declared finite procedure.
- **Development evaluation.** One authorized scoring attempt for an admitted artifact and purpose, identified by its evaluation ID. It starts at charge and ends in failure or a receipt identifying the artifact, workload, scorer, F, work and allowed uses.
- **Operational arm result.** One pair eligible for ranking in an arm, backed by a feasible fixed-setting finding, a single-pair seal or a selector binding. The binding identifies the set, rule, required member receipts and selected artifact.
- **Frozen selection.** One committed nomination per comparison, identified by a freeze ID. It binds the exact candidate and R, the arm admissions and ranking evidence required for that choice, the isolation record and one acceptance authorization.
- **Acceptance evaluation.** One paired assessment for a freeze, identified by its authorization and evaluation ID. It runs from the independent evaluator's atomic claim and charge to one scored receipt or explicit failure.
- **Acceptance receipt.** The sole scored terminal result, identified by receipt, evaluation and freeze IDs and committed contents. It records the artifacts, cases, losses, constraints and custody observed during scoring. Delivery copies refer to that result.
- **Acceptance admission.** One journal record linking the canonical receipt to the comparison. Its first commit at journal time t < D establishes timeliness. The admission remains on record if it loses decision eligibility.
- **Isolation record.** One versioned record for the acceptance case bundle and selection lineage. It covers custody of cases and feedback from their first possible influence on search, tie resolution or ranking through closure. It records the initial custody finding and any committed quarantine.
- **Custody generation.** One fenced interval of authority identified by the isolation record ID and an increasing generation number. Supersession ends the interval. The evaluator's live gate grants authority to a verified current generation. A recovery generation starts unverified.

At manifest binding, the comparison is pending, A and B both admit y₀, y₁ and y₂, and all authorizations are unused. The independent evaluator verifies custody and provenance before enabling the first generation. The runner visits the first two feasible settings in order y₀, y₁, y₂ and breaks inner ties by that order. The losses below are stipulated. Lower values are better.

| Design | y₀ (f, F) | y₁ (f, F) | y₂ (f, F) |
| --- | --- | --- | --- |
| A | (2, 5) | (3, 7) | (1, 7) |
| B | (4, 8) | (1, 6) | (0, 3) |

Each arm has two equal-cost trial dispatches, including the initial setting. A failed trial spends a slot and a retry spends another. The runner stops dispatch at the cap or declared stop and settles pending attempts by the settlement deadline before sealing. Development uses one evaluation per arm here and allows up to two per arm in the tie probe. First claim consumes the freeze's one paired evaluation, including if it fails.

The runner sees its authorization, ledger and scores. The owner sees arm admissions, permitted development receipts, the freeze and delivered acceptance evidence. The independent evaluator holds the acceptance cases and custody evidence. The runner commits attempts and seals, and each evaluator commits its own results. The journal orders admissions, withdrawals, quarantine and dispositions on a nondecreasing clock. The journal establishes receipt timeliness at admission. The evaluator supplies the live custody decision at commitment.

With successful trials the seals yield (A, y₀) and (B, y₁). The owner admits the pairs, ranks them by F and freezes (A, y₀) against R after a 5 to 6 development win. The independent evaluator settles the authorized test once, including on timeout. The owner submits the canonical scored result for admission before D, then requests closure.

The journal checks the timely canonical admission, the exact freeze and its required ranking evidence, and the evaluator’s live verified custody for the same case bundle and selection lineage in the operation that commits a receipt-based disposition. While the comparison is pending, a new generation verified by evidence of continuous isolation for that same unquarantined scope can restore eligibility to the original timely admission if the freeze and its required evidence remain current.

With eligible evidence, the journal accepts if all hard constraints pass and the candidate's acceptance loss is at least one point below R's. An eligible receipt that fails either test yields rejection. Both decisions can commit after D. The reference stipulates an acceptance loss of 5 for (A, y₀) and 6 for R, with all constraints passing. If an evidence gap remains, the comparison waits before D or closes as incomplete at or after D and names the gap. A journal outage leaves closure uncommitted. Rejection and incomplete closure retain R.

![A and B use the same two-dispatch procedure. Common development scoring nominates (A, y₀), and a separate paired test supplies the evidence the journal uses to replace R.](../assets/entry-replays/bilevel-optimization/01-bbf2f79b35.svg)

## Compare designs under the intended search budget

The owner binds the controls before authorizing work. A material change starts a linked comparison with a new manifest and authorizations. In a fixed-setting comparison, the owner checks the shared setting against each pinned feasible set at zero search charges. At y₀, A wins 5 to 8. Remove y₀ from Y(B) in a fresh comparison and B's first fixed-setting finding is infeasible, leaving the ranking pending. With retuning, B first dispatches y₁, then y₂, and wins 3 to 5. The feasible-set version and finding or first dispatch identify the divergence. The settled two-charge ledgers, seals and common development receipts establish the tuned ranking.

A matching start replay returns the same search and ledger or its seal. The runner refuses a conflicting or unauthorized start. It charges one dispatch for a feasible proposal on a matching open search with allowance remaining and a stop rule that permits it. A matching pending attempt settles once as a score or charged failure. Usable scores can change the provisional best set. Late results leave the settlement intact. The ledger connects each proposal and guard decision to any charge, setting, workload, scorer and settlement.

Fixed enumeration uses the pinned order. An adaptive rule can use settled scores if its proposal work fits the same accounting. In a linked comparison, send y₂ after a first loss above 3 and y₁ otherwise, with equal total work stipulated. B's second dispatch changes first, to y₂ after a loss of 4. A still sends y₁ after a loss of 2. B seals y₂ and wins 3 to 5. The policy, first scores, dispatch records, work and development receipts identify what changed. DSPy illustrates candidate generation followed by search over parameters such as demonstrations and instructions. [Khattab et al., arXiv v1, §4, Stages 1 and 2](https://arxiv.org/html/2310.03714v1#S4)

After stop and settlement, a finite seal identifies the result supported by the ledger and its observed scope. An exact seal requires global optimality evidence and coverage for the declared selector or diagnostic claim. Require exactness with the same two trials and proof allowance. A's seal first changes to missing proof because feasible y₂ is untested and unbounded. Its arm remains unresolved and the gap yields incomplete closure at expiry if it persists. Full enumeration would certify y₂ at inner loss 1. The ledger and seal distinguish those results. Franceschi et al. specify initialization and finite updates separately from the exact objective. Their convergence theorem is asymptotic and assumes, among other conditions, unique inner minimizers, uniform iterate convergence and uniform Lipschitz continuity of the outer objective in the inner variable. [Franceschi et al., ICML 2018, §§2–3](https://proceedings.mlr.press/v80/franceschi18a/franceschi18a.pdf)

Each arm and run authorization binds at most one search ledger, and every ranked arm must satisfy the bound work contract. Compare both designs at each shared cap. Pin the design-specific feasible sets and hold the case roles, objectives, scorers, initialization, proposal and randomness policies, stop rule apart from the cap, result standard and selectors fixed. Report actual trial, proposal, proof and selection work in the declared units where applicable. Replaying B's sealed two-slot search returns its existing two-charge ledger. A third dispatch to that search is refused, and a fresh three-slot seal fails the old comparison's lineage check.

| Shared cap | A's sealed setting and F | B's sealed setting and F | Winner |
| --- | --- | --- | --- |
| Two dispatches per arm | y₀, 5 | y₁, 6 | A |
| Three dispatches per arm | y₂, 7 | y₂, 3 | B |

At three slots, the first added event is a charged y₂ dispatch in each arm after the same first two trials. A's inner loss improves from 2 to 1 while F rises from 5 to 7. Matched ledgers and development receipts establish the cap-specific reversal. Giving only B a third trial compares design and budget packages, with B at 3 and A at 5. Under a predeclared price of three loss points per dispatch, A at two scores 11 and B at three scores 12. A new nominee needs its own independent evidence. A proposed stability test would repeat both designs at each shared cap on pinned workloads with paired seeds and record differences in F, actual work, failures and reversals. [Lindauer and Hutter, JMLR 2020, §§3–4, practices 6, 7, 9 and 11–13](https://jmlr.org/papers/volume21/20-056/20-056.pdf)

![A wins at two dispatches per arm. At three, y₂ lowers the best observed inner loss for both designs, so both seal y₂. Common development scoring then gives B the win, 3 to 7.](../assets/entry-replays/bilevel-optimization/02-82513854c6.svg)

## Turn inner outcomes into one nomination

On delivery, the owner checks authorization, lineage, work, scope and artifact version. It admits a pair for ranking, admits a set for a specified purpose or records a gap. Every admitted pair must be feasible and supported at the declared result standard and scope. At first start, the development evaluator checks the authorization, the artifact's admitted purpose, the pinned workload and scorer, and the remaining allowance. It binds one evaluation ID and one charge. A request replay with the same authorization and inputs returns that evaluation ID, charge and current state, including while the score is pending. The evaluator settles that charge once as a score receipt or failure. Authorized ranking reuse of a matching current receipt adds zero evaluations.

In the tie probe, A's y₀ and y₁ both score 2 on inner loss and score 7 and 5 on development, respectively. B's pair scores 6. Canonical order chooses A's y₀, so B wins 6 to 7. A predeclared development selector is viable if deployment can realize its choice and the work allowance covers every required score. Its first changed record is A's selection-scoped set seal. The owner binds y₁ from both current member receipts, using canonical order for residual ties. A wins 5 to 6. Replay A's first member request while its score is pending. The replay returns the pending evaluation with the same ID and charge, leaving a slot for the second member. A spends two development evaluations and B spends one. Ranking reuses the selected receipt if authorized. The seal, evaluation IDs, charges, receipts and binding establish the choice. For a complete exact minimizer set S(x), the attained minimum and maximum of F give the optimistic and pessimistic values, respectively. [Dempe, 2018 preprint, §§1 and 4.1.1](https://optimization-online.org/wp-content/uploads/2018/08/6773.pdf#page=4) [Dempe, Mordukhovich and Zemkoho, arXiv v1, Eqs. (1.3) and (1.4)](https://arxiv.org/pdf/1711.11127v1#page=2)

A diagnostic set supports conditional rankings or robustness only over its documented coverage. In this probe the ranking depends on which member of A's tie is used. Nomination stays pending until an operational rule supplies one. A selector binding requires every current member result specified by its rule. Withdrawal of even a losing member's required receipt blocks binding or removes its derived eligibility if already bound. Decision-eligible evidence must trace to current authorized dependencies. The journal records the withdrawal sequence and affected IDs. If tied artifacts differ on acceptance, the bound selector determines which faces the independent test. Keep acceptance cases and feedback out of selector choice and artifact substitution.

A proxy can determine ranking if current evidence establishes the required ordering and eligibility for the specified pairs and selection workload. Otherwise use common development scoring. In the reference f favors B 1 to 2, while F ranks A first. Lower only the stipulated F for (B, y₁) to 4. B's development receipt changes first and the signals agree on these pairs on this workload. If required alignment evidence is withdrawn, nomination waits unless another authorized current signal supplies the order. The pair and workload IDs, receipt or alignment evidence, and nomination record settle the comparison.

When all required arms supply eligible pairs and the ranking rule yields one exact winner, the owner freezes that artifact against R with its ranking dependencies, isolation record and one evaluation authorization. A matching repeat returns the existing freeze.

![Canonical order nominates B. A deployable selector with allowance for both required scores nominates (A, y₁). Withdrawing A’s losing y₀ receipt makes the selector binding ineligible.](../assets/entry-replays/bilevel-optimization/03-3838f96f61.svg)

## Use independent evidence to decide whether to replace R

The independent evaluator checks the unused authorization, exact artifacts, plan, allowance and live verified custody before atomically claiming and charging the paired evaluation. A matching replay returns existing state at zero added charge. A conflicting request is refused. Each freeze permits one claim, one charge and one terminal settlement at most. The evaluator settles the matching running evaluation with complete paired scores, constraints and scoring-time custody observations, or with explicit failure. If timeout settles first, a late passing result leaves that failure in place. Repeated assessment requires a linked contract binding repeat identities, charges, aggregation and missing-result handling before scores are viewed.

For a pending comparison, first receipt admission requires exact canonical correspondence, a current freeze and dependencies, live verified custody for the same scope, and journal commit time t < D. A conflicting delivery fails the identity check. First admission at D is too late even if expiry has yet to run. A replay can return the prior admission with its current eligibility.

The reference receipt passes the one-point margin and all hard constraints. With timely admission and current prerequisites, the journal accepts. Change only the candidate's acceptance loss to 5.5. The first different successor is the canonical settlement showing a half-point improvement. With timely admission and current prerequisites, the journal rejects even if closure first runs at D. Keep the passing scores and instead withdraw a required ranking receipt after admission. The withdrawal first removes eligibility, so closure at D records incomplete if the gap persists. The scores, admission time, withdrawal sequence where applicable and live eligibility checks determine the outcome. The journal commits one disposition at most. A timely eligible admission can support it after D, and incomplete closure requires an evidence gap at or after D. A replay returns the existing disposition.

The proposed custody contract requires a live verified generation for the same case bundle and selection lineage inside the receipt-based commit. The independent evaluator suspends the gate on a lapse or credible exposure issue before attempting quarantine. Managed work that would expose cases or feedback to selection waits for committed quarantine. A successful write binds quarantine in journal order regardless of when the owner receives notice. With asynchronous reports alone, scores and known custody facts support a conditional assessment. Authorizing use then requires a separate authoritative process that establishes continuous isolation through commitment.

Take the timely passing receipt under isolation version v1. Interrupt the evaluator's custody write path as it observes a lapse. The first change is gate suspension, and the failed quarantine write can leave v1 stored. If the journal stays reachable, expiry at D records incomplete for missing live custody. During a journal outage no disposition commits. Before receipt-based writes resume, recovery fences old sessions and advances to an unverified generation. Stored v1 and stale-session requests grant no authority in that generation. At or after D, closure first records incomplete for missing verified continuity. If quarantine commits first, closure records incomplete for quarantine. Both orders retain R.

A clean recovery can verify the new generation only with positive evidence covering the entire interruption for the same scope, a current unquarantined record and resolved custody concerns. A current access check leaves earlier coverage unresolved. If verification comes before terminal closure and other dependencies remain current, the original timely admission can support a disposition. The journal checks the live gate, isolation record, generation, continuity and dependencies atomically with the receipt-based disposition. The scope, suspension, write outcome, fence, coverage finding and terminal sequence are the closing evidence for these symbolic cases. Commitment through a suspended or unverified generation would falsify the contract. The independence claim also depends on actual isolation across the stated scope. Exposure discovered after commitment can defeat that interpretation in a later incident review.

Published measurements illustrate the risk of letting selection influence evaluation. Across 1,000 synthetic kernel ridge regression realizations of 64 samples each, Cawley and Talbot found that the four-fold cross-validation estimate of mean squared error fell on average, while its numerically estimated test counterpart rose after an initial decline. In all thirteen benchmarks, selecting on the full design set before cross-validation yielded a lower mean error estimate than selecting within each fold. [Cawley and Talbot, JMLR 2010, §4 Figure 2(a) and §5.3 Table 8](https://jmlr.org/papers/volume11/cawley10a/cawley10a.pdf)

![At D, eligible evidence supports acceptance with the reference one-point gain and rejection with a half-point gain. Withdrawing a required ranking receipt after timely admission leaves the comparison incomplete at D if the gap persists, even with the passing gain.](../assets/entry-replays/bilevel-optimization/04-a9d6ab9a79.svg)

## References

- Exact and finite formulations in Eqs. (1)–(2) and (5)–(6), unequal outer losses among tied minimizers in Figure 2, and convergence in Theorem 3.2. [Franceschi et al., ICML 2018, PMLR 80, §§2–3](https://proceedings.mlr.press/v80/franceschi18a/franceschi18a.pdf)
- Constrained lower problem, solution set and optimistic value in Eqs. (1.1)–(1.3) and (4.1). [Dempe, preprint 2018-11, §§1 and 4.1.1](https://optimization-online.org/wp-content/uploads/2018/08/6773.pdf#page=4)
- Optimistic and pessimistic exact values in Eqs. (1.3) and (1.4). [Dempe, Mordukhovich and Zemkoho, arXiv:1711.11127v1, §1](https://arxiv.org/pdf/1711.11127v1#page=2)
- Common evaluation, resource curves, repeated seeds, confounder controls and end-to-end work. [Lindauer and Hutter, JMLR 21(243), 2020, §§3–4](https://jmlr.org/papers/volume21/20-056/20-056.pdf)
- Candidate generation and search in Stages 1 and 2. [Khattab et al., DSPy, arXiv:2310.03714v1, §4](https://arxiv.org/html/2310.03714v1#S4)
- Measurements of selection overfitting and evaluation bias. [Cawley and Talbot, JMLR 11, 2010, §4 Figure 2(a) and §5.3 Table 8](https://jmlr.org/papers/volume11/cawley10a/cawley10a.pdf)

---

[Profile](../README.md) · [All notes](../notes.md) · [Optimization](../README.md#optimization)
