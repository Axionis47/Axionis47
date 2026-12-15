# Optimization

[Profile](../README.md) · [All notes](../notes.md) · [Optimization](../README.md#optimization)

Two reports can be prepared at the same time if neither changes what the other must do. With enough capacity, the slower report determines when the final check can begin. If the second needs a finding from the first, that dependency still makes it wait.

Keep the tasks and acceptance criteria fixed. Count retries, verification and coordination. Compare how many tasks succeed, how long people wait and what each accepted result costs. If none succeed, report the total cost and zero successes. A cost per success is then undefined.

## Does a second worker help?

Consider two independent checks that take six and four seconds. The full review waits for both results and takes two seconds. Checking in sequence takes 12 seconds. If one loop can launch both checks at once, the same work takes eight seconds including review. A second worker would add coordination to a schedule that already overlaps the checks.

Now suppose only separate workers can run the checks concurrently. With capacity for both and two seconds of extra coordination on the critical path, the split takes ten seconds, saving two seconds over the serial schedule. At four seconds of coordination, that saving disappears. If the second check needs the first result before it can start, their durations add again.

Speed is only one part of the decision. For a separate cost example, suppose the same ten tasks cost $12 for one worker and $15 for two. If eight tasks pass in the first design and all ten pass in the second, both cost $1.50 per accepted task. Whether the two additional successes justify the extra $3 depends on the goal and the consequences of those failures. Include the cost of all attempts in both totals.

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
