# Model routing

[Back to the chapter](../README.md#optimization)

## Decision map

Which eligible model should handle a decision? Compare policies on the same offered cases and acceptance rule. Include all work and spend required to produce an accepted result.

- **Eligibility.** Use a fixed eligible set or Filter per case. A model must have the capability and authority the decision requires before it can be ranked.
- **Assignment policy.** Assign a fixed eligible model or Route or escalate by signal. A fixed assignment supplies a baseline. A routing signal may improve allocation, while extra calls and selection errors affect the result.
- **Evidence for switching.** Compare at fixed spend or Compare at a common quality floor. Measure verified outcomes under a matched budget, or measure spend and latency at a declared quality requirement.

If the signal favors a model that cannot return the required result type, exclude that model before ranking. Record a no-route outcome if the remaining set is empty.

![Decision map for model routing, showing the immediate choices and their options.](../assets/decision-maps/model-routing.png)

## Test the assignment without changing acceptance

Choose a routing policy when evidence available at the point of assignment predicts a better verified outcome or lower cost for the same stage. Eligibility comes first. At every dispatch, the selected deployment must support the stage's required input, tool, and result modes. The live grant must permit the exact data sent to that deployment and the operations exposed to it. An adapter belongs in the candidate set only after its representation and authority checks preserve the stage contract.

Let `E(s)` be the eligible set for the stage state `s`. The state contains the stage contract, the actual payload, the operation scope, and the current deployment and policy revisions. The router sees permitted features of the case and ranks candidates in `E(s)`. The runtime admits the selected route by checking that the exact deployment, payload, and scope still satisfy the contract and grant at dispatch. The same check applies to a fixed assignment, retry, fallback, and escalation.

The invariant holds before the first dispatch because there are no admitted attempts. A proposal or rejection adds no admitted attempt. An admitted assignment preserves the invariant when the check and dispatch are bound to the same payload, deployment, scope, and effective policy. If the payload, deployment, scope, or policy changes, the runtime repeats admission. If it cannot bind the resulting check to dispatch, it rejects the attempt. If the eligible set is empty, the runtime pauses the stage or reports the missing capability or grant. Record the attempted deployment, the checked revisions and scope, the admission decision, and whether dispatch occurred. Effects proposed after generation still pass the checks at their own boundaries. [Guardrails](../evals-and-guardrails/guardrails.md)

| Step | Grant still permits data item `d` | Grant changed before dispatch |
| --- | --- | --- |
| Propose | The router ranks deployment `M` first for payload `x`, which contains `d`. | The same proposal was made under policy revision `p`. |
| Admit | The runtime finds `d` permitted for `M` under the effective grant and binds the check to the send. | The effective revision changed to `p′`, which excludes `d` for `M`. The runtime rejects the same assignment for `x`. |
| Observe | The admission record and send receipt match. | The rejection identifies the grant change. Sending on the cached result under `p` would first violate the invariant at dispatch. |

### Compare with a fixed assignment

For a proposed comparison, take a held-out cohort of `N` offered cases whose stage contracts and grants admit the fixed model `F` at the start. Record the size and eligibility breakdown of the full offered population. Report rejected assignments over assignment proposals, by missing capability or permission. Run the fixed-assignment policy and a routed policy on the same cases, with matched initial state, context requirements, authority, verifier, deadline, and resource caps. Use isolated state or authorized replay when paired runs could duplicate an effect. Count each case once per policy, including a pause, an unverified result, or a deadline miss. Log the features available before the first call. A later result can inform escalation and belongs only in that decision.

Let `V` count cases verified by the deadline and `C` be the total cost in currency units across all `N` cases. Include routing, every model attempt, retry and fallback work, verification, and human review. Compare `V/N`, `C`, and `C/V` when `V > 0`. Measure elapsed time from the case’s arrival at the workflow to its terminal outcome or the deadline. Report the population used for elapsed-time percentiles and the number of deadline misses over `N`. Require the routed policy to meet the declared quality, deadline, and budget requirements before crediting a cost improvement.

#### Derive when routing errors erase the savings

Over one fixed cohort, assume the runtime can admit either model `L` or `H` on every case under the same capability and authority checks. Each policy dispatches one admitted attempt per case. A proposal missing a required capability stops at admission before dispatch, outside this calculation. The paired end-to-end verifier outcomes are stable under both policies and observed within the deadline. On `n_H` cases, the verifier accepts the result from `H` and rejects the result from `L`. It accepts either result on the remaining `n_B = N − n_H` cases. Both groups are nonempty. The fixed policy uses `H` on every case. Model and verification cost per case is `c_L` or `c_H`, with `c_L < c_H`, and routing adds `r` per case in the same currency units.

The routed policy dispatches `k` admitted attempts to `H`, with `n_H ≤ k < N`. Let `m` count admitted attempts to `L` on the `n_H` cases where its result fails verification. Let `u` count assignments to `H` on cases either model can pass. The missed assignment rate is `m/n_H`, and the rate of higher-cost assignments on cases either model passes is `u/n_B`. The quantities `k = n_H − m + u` and `V_R = N − m` follow by counting cases. The fixed policy verifies `V_F = N`.

```text
C_F = N c_H
C_R = k c_H + (N − k)c_L + N r
S   = C_F − C_R = (N − k)(c_H − c_L) − N r

C_R / (N − m) < C_F / N   exactly when   m < S / c_H
```

The last line follows by multiplying by the positive verified counts. `S/c_H` is the number of missed cases the savings can absorb before cost per verified outcome reaches the fixed policy's. A declared quality floor `q_min` also requires `m ≤ N(1 − q_min)`.

| Assignment at the same `k` and `C_R` | Evidence under the verifier | Decision |
| --- | --- | --- |
| All `n_H` cases receive `H`. | `m = 0` and `V_R = N`. | If `S > 0`, routing reduces cost per verified case at the same verified count. |
| Assign `L` to one of the `n_H` cases and move its `H` call to a case either model passes. | Both attempts clear admission. The first differing verification outcome is rejection of `L`’s result on the case that previously passed. Each such swap adds one to `m` and `u`. | Cost per verified case ties if the integer count `m` reaches `S/c_H` exactly. If enough swaps are possible to exceed it, the fixed policy has lower cost per verified case. The quality floor can rule out routing sooner. |

This derivation uses constant per-case costs, stable paired outcomes, and a fixed count of higher-cost calls. At most `min(n_H, N − k)` swaps are possible from the first row. For workloads with stochastic responses, variable costs, or escalation, measure paired outcomes and total costs under the proposed policies.

### Check where escalation changes

Escalation starts from the first attempt's result, verification evidence, and remaining time and budget. The router chooses whether another eligible assignment could still change the outcome by the deadline. The runtime checks eligibility again for the new payload, including any evidence added by the first attempt. If the first attempt may have changed external state, resume from reconciled state. [Multiple models](../production-and-ops/multiple-models.md)

Compare neighboring thresholds selected on tuning data in a score band declared before the held-out test. Keep the first assignment and verification rule fixed. For a probability score, compare predicted and observed first-attempt acceptance in the band. For either score type, compare paired verified outcomes, deadline misses, and total cost. Count recoveries that needed escalation over assessable escalations. Count an escalation as unnecessary if the first result independently meets the same acceptance rule by the deadline and the second call has no separate required purpose. Report unnecessary escalations over assessable escalations, coverage over all escalations, and cases where the first outcome remains unknown.

## References

- The dispatch invariant uses the initial-state and transition-preservation checks of the inductive assertion method. [Lamport, Proving the Correctness of Multiprocess Programs, 1977, §II](https://lamport.azurewebsites.net/pubs/proving.pdf)
- RouteLLM compares first-call routers using the same model pair and benchmark. In MT Bench, its augmented matrix-factorization router recovered half the gap between fixed-model scores while sending 13.40% of requests to the higher-cost model, compared with 49.03% for random routing. The benchmark score uses a model judge, and the call fraction is a cost proxy. [Ong et al., RouteLLM, arXiv v3, §§2 and 4, Table 1](https://arxiv.org/html/2406.18665v3)
- AutoMix uses a self-verification signal after an initial result. With the same prompts and model pair per comparison, Figure 4 reports higher incremental task performance per unit cost than random mixing on its context-grounded and dialogue datasets. The result depends on modeled relative call costs and the studied verification setting. [Aggarwal et al., AutoMix, NeurIPS 2024, §§3–6, Figure 4](https://proceedings.neurips.cc/paper_files/paper/2024/file/ecda225cb187b40ea8edc1f46b03ffda-Paper-Conference.pdf)
