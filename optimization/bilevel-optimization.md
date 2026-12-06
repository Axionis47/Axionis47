# Bilevel optimization

[Back to Optimization](../README.md#optimization)

## Decision map

Which outer design is best after accounting for the inner result it induces? Define the inner objective, constraints and procedure before evaluating its result against the outer acceptance rule.

- **Inner result.** Use an exact feasible minimizer or Use a budgeted solver result. The outer evaluator receives the candidate produced by the stated procedure. Mark a finite-search result as such.
- **Comparison control.** Match inner budgets or Charge a deliberate budget difference. Compare under the same resource contract, or include the budget difference in the outer design and its cost.
- **Equal inner objectives.** Declare a tie policy or Report ranking sensitivity. Two inner results may score equally under the lower objective and produce different upper outcomes.

If the outer ranking reverses when an inner tie is broken differently, state the chosen tie policy or leave the ranking conditional.

![Decision map for bilevel optimization, showing the immediate choices and their options.](../assets/decision-maps/bilevel-optimization.png)

## When reoptimizing changes the outer choice

Use bilevel optimization when the deployed design will run a separate optimization to choose its settings and the outer decision depends on those settings. Compare each design at the setting its inner solver would return. A comparison at a shared setting answers the deployment question for a setting that stays fixed.

- **Inner objective.** The inner solver receives the outer design `h`, its feasible settings `X(h)`, and a fixed calibration set. It chooses a setting `x` to minimize `f(h,x)`, mean loss in loss units per calibration case. The deployed tie rule selects `x*(h)` from the minimizers in `X(h)`.
- **Outer objective.** The outer solver chooses among allowed designs `h` using `F(h,x)`, the number of failed cases divided by the number of cases in a fixed, nonempty evaluation set `P`. The independent evaluator scores each case once per pair and applies the same hard constraints to every pair. The outer solver compares `F(h,x*(h))` among designs whose induced pair passes those constraints.

The exact comparison requires the reported setting to be feasible, minimize the inner objective, and follow the tie rule. A search capped at `K` inner evaluations per design induces a setting `x_K(h)` instead. Its outer score is the score of the specified procedure at that cap. Claim exactness when there is evidence that the selected setting satisfies the exact requirements.

### Compare the same two designs

In this symbolic trace, `X(A) = {x₀, x₂}` and `X(B) = {x₀, x₁}`. The same deterministic solver evaluates feasible settings in index order and returns the lowest-loss setting it has evaluated after exhausting the set or reaching the cap. The lowest index breaks any inner tie. One evaluation scores one setting over the calibration set. The loss ranks settings in the order `x₂ ≺ x₁ ≺ x₀` from lowest to highest for both designs, wherever feasible. That ranking is fixed across all rows.

Assume every evaluated pair passes the same hard constraints. Consider two possible outcomes of evaluating the pairs on `P` with the same scoring rule. The second lowers only `F(A,x₂)` enough to change its rank. Both use the same caps and induced settings in each row.

- **First score order.** `F(B,x₁) < F(A,x₂) < F(A,x₀) < F(B,x₀)`
- **Second score order.** `F(A,x₂) < F(B,x₁) < F(A,x₀) < F(B,x₀)`

| Inner evaluation cap | Setting and score for `A` | Setting and score for `B` | Choice with first order | Choice with second order |
| --- | --- | --- | --- | --- |
| One per design | `x₀ → F(A,x₀)` | `x₀ → F(B,x₀)` | `A` | `A` |
| Enough to exhaust both sets | `x₂ → F(A,x₂)` | `x₁ → F(B,x₁)` | `B` | `A` |
| Enough to exhaust only `A`, one for `B` | `x₂ → F(A,x₂)` | `x₀ → F(B,x₀)` | `A` | `A` |

The first two rows change only the shared cap. The first differing transition is the solver continuing after scoring `x₀`. The next evaluation supplies a lower-loss feasible setting for each design. Under the first score order, this changes the outer choice from `A` to `B`, and the win for `A` under unequal caps disappears at the shared larger cap. Under the second order, the chosen design stays `A` in every row even though its selected setting changes when its cap increases. A deployment that can afford one evaluation per design should use the first row.

### Control effort and ties

Compare designs at each relevant shared cap. Hold the inner procedure, initialization or seed policy, stopping rule, calibration set, outer cases, evaluator, and constraints fixed. Record the feasible set, selected setting, inner score, stop reason, and actual work per design. Report evaluation counts and any other binding resource in its own units, such as model tokens or elapsed seconds.

When several settings minimize `f(h,x)`, specify a selector that the inner solver can implement using its available evidence. If the selector is unspecified, assess the possible constraint results and outer score range across the tied settings. A choice that depends on a tie needs the deployed selector or evidence of which settings it actually returns.

## When the inner loop is an agent

A task-running agent can supply outcomes and traces for the outer evaluator even when its run has no specified inner objective or solution criterion. That supports outer-loop search over observed behavior. A model that searches settings against an explicit inner objective under a defined stop rule supplies an inner search procedure.

Enumerate a small finite setting space deterministically when the budget covers it. With deterministic scores and a fixed tie rule, reordering the same exhaustive search returns the same setting. Under a tighter cap, a model can propose which permitted `x` to evaluate next from observed inner scores. It can also propose outer designs `h` using earlier outer results. To test either proposal method, vary that method alone against deterministic search over the same admissible candidates, with common evaluation and resource limits. Count proposal work as part of the search.

## Acceptance evidence

In a proposed test, lock the selected and baseline pairs and the release rule before opening a disjoint held-out sample from the target population. If deployment reruns the inner search, lock the procedure and cap and obtain each pair on matched calibration inputs first. Give the independent verifier the same held-out cases and run budget for both pairs. Record configuration and evaluator revisions, case-level outcomes, constraint checks, work consumed, and cost per verified success when at least one case succeeds. Keep the held-out results outside the search loop. The release owner retains the baseline if the candidate ties it on held-out failure rate, fails a hard constraint, or falls short of the predeclared improvement threshold. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units) · [Controlled measurements](latency-and-critical-paths.md#controlled-measurements)

## References

- Dempe, *Bilevel optimization: theory, algorithms and applications*, preprint 2018-11, §§1 and 4.1.1. Describes the lower-level solution constraint and multiple-minimizer interpretations. [Preprint and PDF](https://optimization-online.org/2018/08/6773/)
- Franceschi et al., *Bilevel Programming for Hyperparameter Optimization and Meta-Learning*, ICML 2018, §§2–3. Defines a finite-iteration inner approximation and gives sufficient conditions for convergence to the exact problem. [Paper](https://proceedings.mlr.press/v80/franceschi18a/franceschi18a.pdf)
- Hu et al., *Automated Design of Agentic Systems*, arXiv v2, §§3–4. Describes model-generated configurations scored by an external evaluator and experiments with distinct validation and test cases. [Revision 2](https://arxiv.org/abs/2408.08435v2) · [Full text](https://arxiv.org/html/2408.08435v2)
- [Franceschi et al., Bilevel Programming for Hyperparameter Optimization and Meta-Learning, §2](https://proceedings.mlr.press/v80/franceschi18a.html)
