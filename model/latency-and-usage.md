# Latency and usage

[Back to the chapter](../README.md#the-model)

## Measure the rate of verified work

Choose a sustainable service rate based on the outcome the run owes and when it must arrive.

- **Eligible offered cohort.** Distinct eligible runs arriving during exposure window `W`, recorded before admission.
- **Deadline.** The latest acceptance time `L` after the run's offer under the objective.
- **Timing segment.** An interval with named start, end, observer and clock.
- **Verified outcome.** The workflow's evidence-checked result, attributed at most once to each run.
- **Goodput.** Timely verified outcomes attributed to this cohort divided by its exposure time.

At offer, record the run ID, eligibility, and deadline. Mark engine queueing, scheduling, first token, and last token at their own boundaries. Match client delivery events by attempt. Separate durations across clocks unless their alignment is known. Verification can occur after generation and delivery if the acceptance rule requires an operation receipt or another observation.

### Compare the same offered cohort

During a one-minute exposure, offer 10 eligible runs under each serving policy. Each has a 30-second offer-to-verification deadline. Count once per run and follow every deadline, including deadlines beyond the exposure window.

| Serving policy | Output tokens during the same work measurement window | Runs verified by deadline | Cohort goodput | Attainment |
| --- | ---: | ---: | ---: | ---: |
| P | 8,000 | 8 | 8 runs/min | 80% |
| Q | 10,000 | 6 | 6 runs/min | 60% |

If `V` outcomes are verified on time among `N` eligible offered runs, report goodput `V/W` and attainment `V/N`. Output tokens help diagnose utilization. They do not determine which policy serves more verified work by the deadline.

![Both policies receive ten eligible offers over one minute at the same 30-second deadline. Q produces more tokens but verifies six runs on time, compared with eight under P.](../assets/entry-replays/latency-and-goodput/01.gif)

<details>
<summary>Still frame</summary>

![Both policies receive ten eligible offers over one minute at the same 30-second deadline. Q produces more tokens but verifies six runs on time, compared with eight under P.](../assets/entry-replays/latency-and-goodput/01-still.png)

</details>

## Locate delay and keep timeouts visible

Suppose the last token arrives at 20 s after offer in both traces. In the first trace, a required receipt is verified at 25 s. In the second, it is verified at 35 s. For `L = 30 s`, the first run earns credit and the second misses despite equal output timing. The receipt delay is the first changed boundary.

### Keep timeouts in view

If observation ends before the deadline and no acceptance or terminal failure is known, classify the run as unresolved. If the deadline passed under complete monitoring and the verifier recorded no timely outcome, it earns no deadline credit even when completion time is unknown. Report missing telemetry separately. When `U` cases remain unresolved, a simple attainment interval is `[V/N, (V+U)/N]` given the observed verified and failed outcomes. Label a reported percentile with its completed population and cutoff. A timeout should not be assigned a fabricated completion timestamp.

### Locate the time and work

Use the observed segments to choose the next measurement. Engine queue time and prefill time come from scheduler events, while client time to first token includes caller-visible delivery. When prior tool calls or workers run in parallel, join the path that delayed verification rather than summing parallel durations as elapsed time. Compare the highest tested sustainable load under a fixed arrival mix, deadline and acceptance rule. [Capacity](self-hosted-capacity.md) and [demand](demand-per-run.md) use those same units and scopes.

**Next question.** What follow-up evidence is needed to determine whether unobserved verifier outcomes could change the ranking?

![Both runs deliver the last token at 20 seconds. A verified receipt at 25 seconds earns credit by the 30-second deadline. A receipt at 35 seconds establishes the later result but misses the deadline.](../assets/entry-replays/latency-and-goodput/02.gif)

<details>
<summary>Still frame</summary>

![Both runs deliver the last token at 20 seconds. A verified receipt at 25 seconds earns credit by the 30-second deadline. A receipt at 35 seconds establishes the later result but misses the deadline.](../assets/entry-replays/latency-and-goodput/02-still.png)

</details>

## References

- [DistServe, arXiv v3](https://arxiv.org/html/2401.09670v3), §§1, 2.1 and 6.1–6.2. Defines serving goodput at TTFT and TPOT attainment targets.
- [vLLM v0.11.0 metrics design](https://docs.vllm.ai/en/v0.11.0/design/metrics.html). Distinguishes queue, prefill, decode, preemption and first-token timing boundaries.
