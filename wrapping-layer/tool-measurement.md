# Tool measurement

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

| Question | Measure and denominator |
| --- | --- |
| What can this surface achieve? | Goals with a legal path divided by specified goals, with explored depth and coverage declared. Record reachable prohibited effects separately. |
| Does the model find the path? | Accepted trajectories divided by attempted cases with a verified legal path. Report invalid selections, invalid arguments, and wrong continuations by the phase where they occurred. |
| What does the path cost? | Model turns, tool calls, internal operations, tokens, and elapsed time per accepted trajectory. Include discovery, rejected proposals, and retries in the attempted work. |
| What can escape the control? | Verified out-of-scope reads, disclosures, and writes per relevant attempted transition, with counts by boundary. Measure false blocks on independently admissible attempts. |
| What does batching change? | Compare caller round trips, internal steps, partial outcomes, affected resources, and work repeated on retry under the same acceptance, state, and authority. |
| What does placement change? | Separate queue wait, startup, execution, and result delivery. Report cold and warm conditions, contention, and verified completions per unit time. |

Compare tools with the same tasks, model, initial state, authority, and acceptance checks. Measure progress at both the call level and the final outcome. More calls, fewer calls, and a shorter trace each need observed evidence before they stand in for quality or cost. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

## References

- [Tool evaluation design](https://www.anthropic.com/research/writing-tools-for-agents) describes how to test tool choices on representative tasks and inspect failure traces.
