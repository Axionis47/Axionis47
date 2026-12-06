# Bilevel optimization

[Back to Optimization](../README.md#optimization)

Use a nested optimization when each outer design can reasonably be tuned before comparison. Decide whether the question is performance with shared settings or performance after a matched amount of search.

## Fix the inner problem for each design

- **Outer choice.** The design variable x whose candidate designs are compared.
- **Inner candidate.** A configuration y feasible for a fixed outer choice x.
- **Inner procedure.** A budgeted method that improves the inner objective for one x and records its resulting candidate.
- **Outer evaluation.** A separate validation function that scores an outer choice with the selected inner candidate.
- **Test set.** An independent holdout reserved for evaluating the selected pair.

The outer controller chooses x and records the feasible settings, inner data, budget, and selection rule for that design. The inner procedure starts from a declared configuration and searches for ŷ(x) under the recorded allowance. Treat ŷ(x) as the procedure's result at that budget. Claiming it solves the exact inner problem would require additional evidence.

When a shared y₀ is feasible for both designs, first compare (x₁,y₀) with (x₂,y₀) to isolate a design change at that setting. The reoptimized comparison scores (x₁,ŷ(x₁)) and (x₂,ŷ(x₂)). It answers what each design achieves with the declared inner procedure. Hold the search allowance and validation criterion constant. Charge model calls, tokens, or experiments in a unit appropriate to the optimizer.

![A frozen feasible setting isolates x at one setting. A matched inner procedure asks what each x achieves after the same search effort.](../assets/entry-replays/bilevel-optimization/01.gif)

<details>
<summary>Still frame</summary>

![A frozen feasible setting isolates x at one setting. A matched inner procedure asks what each x achieves after the same search effort.](../assets/entry-replays/bilevel-optimization/01-still.png)

</details>

## Bind selection before independent testing

If two inner candidates tie, the declared inner tie rule selects one or the comparison reports sensitivity to the tie. Treat an outer-aware choice among inner ties as a different specified optimization problem. Choosing the validation winner after inspecting a tie changes the selection rule.

The outer evaluator scores each selected pair on the same validation cases. The outer controller chooses a pair from that evidence. An independent evaluator then tests the selected pair on cases withheld from search and selection. If x₂ only wins with more inner work, rerun both designs on matching search allowances or report their cost–quality curves.

**Next question.** When does an inner budget produce a stable outer ranking across repeat searches?

![The predeclared inner tie rule produces a candidate. Validation chooses a pair and independent test cases stay withheld until then.](../assets/entry-replays/bilevel-optimization/02.gif)

<details>
<summary>Still frame</summary>

![The predeclared inner tie rule produces a candidate. Validation chooses a pair and independent test cases stay withheld until then.](../assets/entry-replays/bilevel-optimization/02-still.png)

</details>

## References

- Finite-iteration approximations of lower-level optimization and the conditions for convergence to an exact problem. [Franceschi et al., ICML 2018, §§2–3](https://proceedings.mlr.press/v80/franceschi18a.html)
- Lower-level solution constraints and multiple-minimizer interpretations. [Dempe, 2018 preprint, §§1 and 4.1.1](https://optimization-online.org/2018/08/6773/)
