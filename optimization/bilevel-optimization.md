# Bilevel optimization

[Back to Optimization](../README.md#optimization)

## When reoptimizing changes the outer choice

Decide which inner policy the outer comparison represents. A fixed-inner comparison evaluates each outer design at the same feasible setting. A bilevel comparison evaluates an inner solution selected for each design. A finite inner search instead yields a candidate under the specified procedure and budget. Call it an approximation unless optimality has been established.

Let `h` be the outer design, `x` the inner choice, `f(h,x)` the inner objective, and `F(h,x)` the outer objective. Minimize both in this trace. In the bilevel formulation, select `x*(h)` from the minimizers of `f(h,x)` over the allowed set `X(h)`. Evaluate `F(h,x*(h))` separately.

### Compare the same two designs

Let both designs `A` and `B` admit `x₀` and `x₁`. Assume the inner problem has the unique solution `x₀` under `A` and `x₁` under `B`. Hold the objectives and feasible sets fixed between the following comparison methods.

```text
Outer scores: F(B,x₁) < F(A,x₀) < F(B,x₀)
Fix x₀ for both designs      → prefer A
Solve the inner problem anew → prefer B
```

The score ordering shows why a fixed-setting result can reverse after reoptimization. The two comparisons answer distinct deployment questions. For a budgeted inner procedure, record the selected candidate, achieved inner score, stopping condition and actual work in named units.

### Control effort and ties

Compare `A` and `B` under the same inner procedure, initialization or seed policy, stopping rule, and resource cap. Record design-specific feasibility constraints and any unmatched work. If one design has more search resources, compare both designs again at a common budget. When operational loads justify it, vary budget for both designs and report the design difference within each budget. An unmatched winner may reflect search effort or an interaction between design and effort.

If tied inner optima have different outer scores, specify how the operational selector breaks the tie using the evidence it may see. With no fixed selector, report the possible outer outcomes or bounds and say whether the choice depends on the tie. Keep final acceptance evidence outside the editable procedure. Evaluate selected candidates on held-out cases with the same required effects, metrics, and cost accounting. Outer search over observed agent behavior can be useful even when the inner run has no specified optimization objective.

Use a bilevel formulation when the outer decision depends on the solution of an inner optimization problem. The outer decision `h` configures the inner problem. The inner decision `x` must minimize the inner objective `f(h, x)` over the allowed set `X(h)`. The outer objective `F(h, x)` evaluates the resulting pair. If several inner solutions are optimal, specify which one the outer evaluation uses. [Formal definition in Dempe, 2018](https://optimization-online.org/2018/08/6773/)

```text
Outer selects h
    ↓
Inner solves x*(h) ∈ argmin { f(h, x) | x ∈ X(h) }
    ↓
Outer evaluates F(h, x*(h))
    ↓
Outer retains h or proposes the next candidate
```

## When the inner loop is an agent

In harness search, `h` is a versioned agent configuration. An inner run takes a task and returns an outcome and trace under that configuration. The outer loop proposes a change, runs the candidate and baseline on matched tasks, and uses the observed outcomes to decide whether to retain the candidate. Call this outer-loop optimization when the inner agent is evaluated by its observed behavior. Use the formal bilevel formulation when the inner decision is specified as the solution of its own optimization problem. [Meta Agent Search in *Automated Design of Agentic Systems*, revision 2](https://arxiv.org/abs/2408.08435v2)

## Acceptance evidence

For a proposed comparison, hold the model, task set, permissions, and run budget fixed while varying one harness setting. Record the candidate revision, allowed edit, verified outcomes, and cost per accepted task. The evaluator and release decision stay outside the editable configuration. Retain the baseline if the candidate fails a required check or gains only on the tasks used to select it. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units) · [Controlled measurements](latency-and-critical-paths.md#controlled-measurements)

## References

- Formal inner-solution constraint and finite-iteration approximation. [Franceschi et al., ICML 2018, §§2–3](https://proceedings.mlr.press/v80/franceschi18a/franceschi18a.pdf)
- Agent design search evaluated by observed task outcomes. [Hu et al., Automated Design of Agentic Systems, arXiv v2, §§3–4](https://arxiv.org/html/2408.08435v2)
