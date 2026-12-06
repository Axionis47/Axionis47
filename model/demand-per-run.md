# Demand per run

[Back to the model](../README.md#the-model)

## Decision map

Size dispatch against the work offered to each serving pool. A run begins at ingress. Each submitted attempt contributes calls and estimated input and output tokens to its applicable scopes. Count retries and fan-out when they dispatch, and record admission and actual use separately.

- **Measurement cohort.** Choose **All offered runs** or **Successful runs only**. The whole ingress cohort includes zero-attempt and abandoned runs. A success-only report describes the completed subset.
- **Release schedule.** Choose **Dispatch ready attempts** or **Pace eligible attempts**. Equal work totals can release different bursts and reach different in-flight occupancy.
- **Accounting boundary.** Choose **One named pool** or **Each overlapping quota scope**. Shared scope combines traffic, and separate scopes need their own counters.

For four equal calls with the same service times, simultaneous dispatch can leave four in flight while serial dispatch leaves one. The attempt total is four either way. A capacity limit can hold the extra calls in a queue, adding wait.

![Decision map for demand per run, showing the immediate choices and their options.](../assets/decision-maps/demand-per-run.png)

## References

- [DistServe, §§2.3 and 6.1](https://arxiv.org/html/2401.09670v3)
- [Claude API rate limits](https://platform.claude.com/docs/en/api/rate-limits)
