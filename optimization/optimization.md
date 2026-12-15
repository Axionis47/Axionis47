# Optimization

[Profile](../README.md) · [All notes](../notes.md) · [Optimization](README.md) · [Profile section](../README.md#optimization)

## Feasible trade-offs

Set the quality, authority, and reliability requirements before ranking eligible designs by latency, cost, or review burden. Hold these requirements fixed across variants. Unsupported acceptances, unauthorized effects, and unresolved obligations affect whether an option qualifies. Compare available trade-offs with the same definition of verified completion. [Evaluation units](../evals-and-guardrails/evaluation.md#evaluation-units)

## Model routing

When a cheaper model needs a second attempt, include both calls and the check that triggered the retry. [Open Model routing](model-routing.md)

## Caching

If a policy change invalidates the earlier result, a fast cache hit still fails the task. [Open Caching](caching.md)

## Latency and critical paths

Reducing a four-second branch to three seconds cannot shorten a join that still waits six seconds for the other branch. [Open Latency and critical paths](latency-and-critical-paths.md)

## Architecture and coordination

Keep the two check durations and final review fixed. Splitting independent checks beats a serial schedule only if extra coordination on the critical path takes less time than the shorter check. [Open Multi-agent coordination](multi-agent-coordination.md)

## Cost per successful task

Count all the work in the numerator and only verified successes in the denominator. [Open Cost per successful task](cost-per-successful-task.md)

## Controlled measurements

Declare the variable under comparison and hold the cases, model, evidence, tools, authority, acceptance, and budget constant where they are compatible with the question. Use serial execution to measure isolated performance. Use a declared arrival profile for capacity measurements. Record workload, warm state, versions, trace provenance, sample counts, and which runs were incomplete or inconclusive. Keep replays separate from live model latency, cost, and quality results.

## Proposed 20-case comparison

This is a test design. The counts below describe planned cases.

Use a versioned fixture with suppliers, components, products, recall records, and effective dates. Write the expected answer and supporting facts before testing. Start with one dated recall and one missing recall status. Those two cases make it possible to check both following the rule and handling missing evidence.

| Operation | Cases | What the check expects |
| --- | ---: | --- |
| Lookup | 3 | Correct entity ID |
| Traversal | 3 | Correct product IDs and supporting relationships |
| Deduction | 3 | Correct review decision, rule ID, and facts used |
| Time | 3 | Fact valid as of the requested date |
| Missing information | 3 | Explicit unknown result and the fact needed to resolve it |
| Synthesis | 3 | Supported claims and coverage of the requested evidence |
| Planning | 2 | A valid sequence that satisfies the required checks before a recommendation |

Compare the same cases in four configurations. First run one agent with the baseline context. Then give one agent selective context. Then add a skill to that setup. Finally give the same setup one bounded worker who returns evidence IDs and findings to the coordinator. Each adjacent comparison changes one feature. Use the same graph, domain tools, model settings, acceptance rules, per-request budget, and one admitted request at a time. Share the budget across the coordinator and worker. Run three interleaved passes and retain every outcome.

Use code checks for exact answers, paths, and rule outcomes. Use a rubric checked against human ratings for explanation coverage. Report results by operation with sample counts, timeouts, and inconclusive runs. Compare success, handoff fidelity where applicable, communication tokens, elapsed time, and cost per accepted task. Treat the latency distribution as exploratory at this sample size.

Use separate harness cases for skill and deferred tool discovery, schema rejection, compaction that preserves a correction and open question, worker handoff fidelity, duplicate event delivery, and completed versus partial work. Inspect recorded state and effect receipts. One event delivered twice should produce one intended effect.

---

[Profile](../README.md) · [All notes](../notes.md) · [Optimization](../README.md#optimization)

## References

- [Evaluation design](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) explains how to define tasks, graders and representative cases.
- [Idempotent retries](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) shows how a repeated delivery can preserve a single intended effect.
