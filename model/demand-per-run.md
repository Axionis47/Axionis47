# Demand per run

[Back to the chapter](../README.md#the-model)

## Count work at each pool

Estimate which work reaches each serving resource before setting a quota, queue or replica target.

- **Offered cohort.** Eligible runs recorded at intake over a named window, including rejections.
- **Attempt.** One identified visit for a run and serving pool. Track its readiness, dispatch and terminal disposition. A retry gets its own attempt ID.
- **Demand vector.** Calls, input tokens and output tokens attributed to the same pool and accounting boundary.
- **Event clock.** Timestamps that locate readiness, dispatch and release, and let a reader distinguish cohort totals from simultaneous demand.

At intake, record the run before the admission decision. A branch becomes ready when its dependencies finish. If a retry becomes eligible, record a new attempt in the same run before applying the queue and dispatch policy. At dispatch, record the pool, attempt and input accounting basis. At termination, join the observed meter charges and disposition to that attempt. A canceled caller can leave service work in flight until the serving boundary observes release.

For pool `p`, let `Dₚ` be the vector summed per offered run at the chosen boundary. With representative joint counts and a stationary offered rate `λ` in runs per minute, the projected mean is `λ × E[Dₚ]` in calls, input tokens, and output tokens per minute. For classes with distinct traffic rates, sum `λₖ × E[Dₚ | k]` over the classes. This assigns retries and fan-out to the work they create. Blank meter records remain unknown, and capacity estimates for work that never admitted are projections.

![Record a run before admission, track each ready and submitted attempt by resource, and join observed charges before deriving per-pool mean work.](../assets/entry-replays/demand-per-run/01.gif)

<details>
<summary>Still frame</summary>

![Record a run before admission, track each ready and submitted attempt by resource, and join observed charges before deriving per-pool mean work.](../assets/entry-replays/demand-per-run/01-still.png)

</details>

## Locate the burst

Hold two attempts, their token work and their 20-second service residence fixed. Observe for 60 seconds from the first arrival. Both are admitted immediately in the first comparison.

| Ready and dispatched times | In flight | Work through 60 seconds |
| --- | --- | --- |
| 0 s, 30 s | Peak 1 | 2 attempts and the same token vector |
| 0 s, 0 s | Peak 2 | 2 attempts and the same token vector |

With one in-flight slot, the second burst attempt becomes ready at 0 s but waits until the first releases at 20 s. The active peak is one in both designs. The ready queue exposes the extra demand. The average vector still leaves these schedules indistinguishable.

Aggregate events by pool and by the meter's actual horizon. Separate eligibility, readiness, submission, admission, charges and billed usage. A ledger of successful runs cannot tell how much offered work was rejected before submission or how many attempts were throttled, retried or left unresolved. Use the intake and attempt records before choosing the [quota scope](provider-capacity.md) or [serving target](self-hosted-capacity.md).

**Next question.** What is the smallest observation window that preserves the bursts relevant to the meter's replenishment rule?

![With immediate admission, spaced starts at 0 and 30 seconds peak at one call. Both starts at 0 seconds peak at two. One service slot makes the second burst attempt wait until 20 seconds.](../assets/entry-replays/demand-per-run/02.gif)

<details>
<summary>Still frame</summary>

![With immediate admission, spaced starts at 0 and 30 seconds peak at one call. Both starts at 0 seconds peak at two. One service slot makes the second burst attempt wait until 20 seconds.](../assets/entry-replays/demand-per-run/02-still.png)

</details>

## References

- [DistServe, arXiv v3](https://arxiv.org/html/2401.09670v3), §§2.3 and 6.1. Uses arrival and request-size distributions in serving evaluation.
- [Claude API rate limits](https://platform.claude.com/docs/en/api/rate-limits). Documents request, input and output counters and cache-aware accounting.
- [OpenAI API rate limits](https://developers.openai.com/api/docs/guides/rate-limits). Describes unsuccessful attempts contributing to per-minute limits.
