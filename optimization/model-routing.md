# Model routing

[Back to Optimization](../README.md#optimization)

Assign the next call using the requirements of the decision it will make. Routing can trade call cost for verified quality only when each candidate can execute under the same acceptance contract.

## Filter before ranking

- **Decision input.** One task, its required capabilities, and the remaining budget at a call boundary.
- **Eligible set.** The models that can satisfy the required request and response contract at that boundary.
- **Routing signal.** An estimate computed from the request or, for cascade escalation, from an initial result.
- **Acceptance rule.** The common external rule that verifies the delivered outcome across assignments.
- **Cost.** The sum of charges for every attempt associated with a run, including failed attempts and escalation.

The runtime records the task, its evidence, its required response and tool modes, and the remaining budget. The router constructs the eligible set from those requirements and the current model registry. If the preferred model loses the required response mode, remove it before reading its score. Choose among the eligible models or record that none can take the call.

The router binds the selected model and registry revision to the request. A pre-call signal can use the task and available evidence. A cascade can instead start with one eligible model and use its returned candidate to decide whether a second call earns its cost. Each new dispatch repeats the eligibility check. The verifier applies the same acceptance rule to either model's result.

![A high score cannot make a model eligible after it loses a required response mode.](../assets/entry-replays/model-routing/01.gif)

<details>
<summary>Still frame</summary>

![A high score cannot make a model eligible after it loses a required response mode.](../assets/entry-replays/model-routing/01-still.png)

</details>

## Measure the cost of an assignment

Hold the tasks, models, output contracts, ceilings and verification fixed. A fixed assignment dispatches the designated eligible model. A request router can reserve the higher-cost alternative for inputs crossing a threshold. A cascade observes an initial result before it chooses whether to escalate, charging that first attempt on every run it sends down this path.

If escalation is triggered, charge the first attempt and dispatch a second eligible model only under the remaining budget. An unresolved result that cannot be retried stays incomplete. Give the paired trial the same horizon and label an escalation unnecessary only where the paired base outcome independently satisfies the same acceptance rule.

Report accepted tasks over all offered tasks. Compute spend per verified outcome as total spend, including failed calls, divided by verified outcomes when the count is positive. Compare that quantity alongside deadline coverage. Check whether the claimed improvement survives within the cases near the routing threshold and across capability-ineligible cases.

**Next question.** How should escalation be calibrated when coverage and unnecessary dispatch change around the threshold?

![The cascade adds a second eligible attempt only after the initial outcome triggers escalation, and pays for both.](../assets/entry-replays/model-routing/02.gif)

<details>
<summary>Still frame</summary>

![The cascade adds a second eligible attempt only after the initial outcome triggers escalation, and pays for both.](../assets/entry-replays/model-routing/02-still.png)

</details>

## References

- Request-based routing and the matched strong/weak model comparison, including fixed-model and random baselines. [Ong et al., RouteLLM, arXiv v3, §§2 and 4](https://arxiv.org/html/2406.18665v3)
- A cascade using self-verification after a candidate output. The results depend on the studied verifier and relative model costs. [Aggarwal et al., AutoMix, NeurIPS 2024, §§3–6](https://proceedings.neurips.cc/paper_files/paper/2024/file/ecda225cb187b40ea8edc1f46b03ffda-Paper-Conference.pdf)
