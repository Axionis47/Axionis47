# Model routing

[Back to the chapter](../README.md#optimization)

## Test the assignment without changing acceptance

Check eligibility before ranking. A candidate must support the stage's required input, tool, and result modes and accept the permitted data under current policy. A preferred model without a required mode leaves the candidate set. If an authorized adapter can preserve the same contract, validate that route separately. If no eligible route remains, pause the stage or surface the capability failure.

| Decision | What to keep visible |
| --- | --- |
| Eligibility | Required capabilities and data scope for the actual deployment. |
| First assignment | What features the router can see before dispatch. |
| Escalation | What changed after the first attempt, which outcome can still improve, and whether there is enough time to try. |
| Acceptance | The same outcome verifier, deadline, and permitted effects for every policy. |
| Accounting | Router work, all model attempts, retry and fallback work, verification, and human review. |

### Compare with a fixed assignment

Let policy `F` send each case to the same eligible model and policy `R` select from the eligible set. Use the same held-out cases, initial state, context requirements, tool scope, and outcome criteria. A route chosen before generation cannot use a later verifier result. When comparing both policies could duplicate an effect, use isolated state or an authorized replay.

For each policy let `V` count verified outcomes over the eligible offered cases and let `C` be total cost over those same cases, including failed attempts. Compare `V`, elapsed time, and `C/V` when `V > 0`. A lower cost per verified result earns the change only if the policy also meets the declared quality and deadline requirements. Report misses and the population used for latency. Keep the fixed assignment if the routed policy's benefit does not survive its overhead and recovery work.

### Check where escalation changes

Compare neighboring thresholds chosen on tuning data, using a separate held-out cohort and a score band declared in advance. For a probability score, compare predictions with observed first-attempt acceptance in that band. For either score type, verify paired outcomes, recoveries by the deadline, and the total cost under each policy. Define an escalation as unnecessary for this comparison when the first result would independently meet the same acceptance rule by the deadline and the second call serves no separate required purpose. Report the count over escalations whose first outcome can be assessed, with coverage. Count uncertainty separately before deciding whether to move the threshold.

Define the capabilities and data policy an eligible model needs for a decision. Compare a fixed assignment with a routing policy using the same acceptance criteria. Measure wrong routes, recoveries that required escalation, unnecessary escalation, and latency and cost per verified result. Count fallback calls and human review. [Multiple models](../production-and-ops/multiple-models.md)

## References

- First-call routing and benchmark-specific cost and performance comparisons. [RouteLLM, arXiv v3, §§2 and 4](https://arxiv.org/html/2406.18665v3)
- Post-result verification and escalation with evidence limitations in the studied workloads. [AutoMix, NeurIPS 2024, §§3–4](https://proceedings.neurips.cc/paper_files/paper/2024/file/ecda225cb187b40ea8edc1f46b03ffda-Paper-Conference.pdf)
