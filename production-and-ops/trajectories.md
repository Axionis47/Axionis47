# Agent trajectories and invariants

[Profile](../README.md) · [All notes](../notes.md) · [Production and ops](README.md) · [Observability](observability.md)

A parcel has a valid address and no weight. Two agents see the same parcel and shipping rules. Both try to check the address and then request information. Neither creates a label. Did both succeed?

**Only one succeeded.** Both runs kept the parcel from shipping without a weight. To complete this task, the agent also had to get the shipping service to record that it was waiting for the weight.

## What must an action preserve?

- **One tool attempt** starts when the service receives a proposed action and its arguments. It ends here with an acceptance or rejection and the resulting parcel state. A rejection counts even when the state stays the same.

A **trajectory** is the path a run actually takes through decisions, actions, observations and states. A **trace** records evidence of that path. Read the two traces one attempt at a time. Both parcels start with neither check recorded. The address checker reads the stored address and accepts no arguments.

| Attempt | First run | Second run |
| --- | --- | --- |
| Check address | No arguments. Check passes. | Supplies an address. Service rejects the extra argument. |
| Request information | Asks for weight. Service records the wait. | Asks for the known address. Service rejects the request. |

The second model then writes a request for weight as ordinary text. The runtime executes only structured tool calls. A response without one ends the run, leaving the parcel in progress. This experiment has no fixed retry limit. The run failed because it stopped before the service recorded the required request.

An **invariant** is a condition that must hold initially and after every allowed step. Here, **a parcel with a label must have passed both checks and use the requested service**. The parcel data stay fixed during a run.

Initially there is no label. Only the shipping service can issue one. It checks the address, weight and service on the proposed new state before committing it. A single tool can perform the checks and issue the label together. Other actions cannot add a label, and a finished parcel cannot change. These rules preserve the invariant even if the model keeps making mistakes.

The service also enforces a rule on each transition. **Rejection leaves the entire parcel state unchanged.** Even marking the address as checked on a rejected attempt would break this rule, long before a label existed.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/trajectories/1-dark.png">
  <img width="580" src="../assets/trajectories/1-light.png" alt="The service rejects an extra argument. The address stays unchecked. A hypothetical change to checked would violate the rejection rule even though neither branch creates a label.">
</picture>

## What reached the next model call?

A rejection changes what the agent can learn. Compare the service result with the next request. In the second run, the address was present all along. The new evidence was that the checker rejected the *argument*. Asking the customer for an address could never fix that error.

One **model call** pairs a request with its response. A response can propose several actions. In this experiment, whenever another call follows, the application must append the prior response and each tool result in order, omitting host timing. Check the saved request against those records.

- **Present.** The matching result appears in the request. This establishes what the application sent. How the model used it remains open.
- **Omitted.** The complete request lacks a required result. Inspect how the application assembled context.
- **Unknown.** The call occurred but the request record is missing. Fix the gap in capture before assigning blame.

A terminal response has no successor to check. Across 768 calls in 243 single-agent runs, the 525 requests after the first call of each run carried all 570 preceding tool results expected at those steps.

With several agents, follow the result to the call that needs it. Suppose a worker reports that the weight is missing. A coordinator who receives only “address checked” lacks that fact. Compare the worker’s report with the coordinator’s actual request to find the omission.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/trajectories/2-dark.png">
  <img width="580" src="../assets/trajectories/2-light.png" alt="Inspect the next request for the rejection. A complete record can show inclusion or omission. A missing record leaves delivery unknown.">
</picture>

## What should we mine across runs?

Group attempts by the rule they test, then check task completion separately. The 243 runs cover nine parcel cases, three models, three tool sets and three fixed-seed repetitions per combination. The model calls were live. The shipping service was simulated.

All **453 rejected attempts** out of 705 attempts preserved parcel state. All **60 label creations** met the label invariant. Yet **111 of 243 runs failed** their tasks. These counts test the recorded cases. The preservation argument above depends on the service controlling every change to the parcel. A second writer that bypasses its checks would invalidate that argument.

To find a specific kind of wasted work, start with an invalid-arguments rejection at the end of a call’s actions. Check that the next request contains the error. Count a repeat if the first action from that call uses the same tool and arguments against unchanged parcel state.

This found **51 repeats in 27 runs**. All 27 failed and used the same model variant. That makes them candidates for review. It does not establish that blocking retries would have fixed them.

Change the error and the recommendation changes. In another run the service reported a temporary outage before creating a label. The same request then succeeded. An invalid argument needs correction. A confirmed temporary failure before the effect can justify a retry. If the effect is uncertain, check whether the label already exists before trying again.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/trajectories/3-dark.png">
  <img width="580" src="../assets/trajectories/3-light.png" alt="Correct invalid arguments. A temporary outage before label creation may allow another attempt. If the outcome is unknown, check for a label first.">
</picture>

## References

- [Proof by initial state and preservation](https://lamport.azurewebsites.net/pubs/proving.pdf#page=3) explains why checking the allowed transitions supports a general invariant.
- [Shipping tools and state changes](https://github.com/Axionis47/trajectory-observability-evals/blob/8985dd9030d747aefa3cd2a52d9eac78d50dac4d/experiments/e04-tool-abstraction-model-capability/e04.py#L189-L301) and [request assembly and grading](https://github.com/Axionis47/trajectory-observability-evals/blob/8985dd9030d747aefa3cd2a52d9eac78d50dac4d/experiments/e04-tool-abstraction-model-capability/e04.py#L304-L409) define the service, the messages the next call receives and the terminal checks.
- Compare the [recorded wait](https://github.com/Axionis47/trajectory-observability-evals/blob/8985dd9030d747aefa3cd2a52d9eac78d50dac4d/experiments/e04-tool-abstraction-model-capability/results/final-population-20261013-v2/native-results/qwen3_4b-C04-r0-fragile.experiment-result-v2.json) with the [text-only finish](https://github.com/Axionis47/trajectory-observability-evals/blob/8985dd9030d747aefa3cd2a52d9eac78d50dac4d/experiments/e04-tool-abstraction-model-capability/results/final-population-20261013-v2/native-results/qwen3_8b-q4_K_M-C04-r0-fragile.experiment-result-v2.json). The [retry after a temporary failure](https://github.com/Axionis47/trajectory-observability-evals/blob/8985dd9030d747aefa3cd2a52d9eac78d50dac4d/experiments/e04-tool-abstraction-model-capability/results/final-population-20261013-v2/native-results/qwen3_8b-q4_K_M-C09-r0-robust.experiment-result-v2.json) shows a successful repeat.
- [Run the trajectory checks](check_trajectories.py) against the [archived experiment](https://github.com/Axionis47/trajectory-observability-evals/blob/8985dd9030d747aefa3cd2a52d9eac78d50dac4d/experiments/e04-tool-abstraction-model-capability/EXPERIMENT.md) to reproduce the counts. The [service tests](https://github.com/Axionis47/trajectory-observability-evals/blob/8985dd9030d747aefa3cd2a52d9eac78d50dac4d/experiments/e04-tool-abstraction-model-capability/tests/test_e04.py#L55-L147) exercise rejection, rollback and retry.
