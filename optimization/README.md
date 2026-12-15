# Optimization

[Profile](../README.md) · [All notes](../notes.md) · [Optimization](../README.md#optimization)

Two reports can be prepared at the same time if neither changes what the other must do. With enough capacity, the slower report determines when the final check can begin. If the second needs a finding from the first, that dependency still makes it wait.

Keep the tasks and acceptance criteria fixed. Count retries, verification and coordination. Compare how many tasks succeed, how long people wait and what each accepted result costs. If none succeed, report the total cost and zero successes. A cost per success is then undefined.

## Decisions

| Topic | Question |
| --- | --- |
| [Model routing](model-routing.md) | Which model meets the bar for this task? |
| [Caching](caching.md) | When is reuse still valid? |
| [Latency and critical paths](latency-and-critical-paths.md) | Which dependencies determine how long users wait? |
| [Bilevel optimization](bilevel-optimization.md) | How does the inner search affect the outer decision? |
| [When to add another agent](multi-agent-coordination.md) | Do the verified gains justify coordination? |

## Further reading

**Comparison design** · [Cost per successful task](cost-per-successful-task.md) · [Optimization overview](optimization.md)

[Compare the five architectures](../README.md#agent-architectures)
