# Serving and scaling

[Back to the chapter](../README.md#production-and-ops)

Keep work in the request when it can reliably finish within the response deadline. Queue work that needs an approval, unpredictable tool waits, or recovery beyond the request lifetime. Assign run and task identities before dispatch. Define whether a user disconnect cancels work or only delivery. Measure time to first usable result and verified completion separately.

## Scaling under load

Increase concurrent runs with task mix, tools, and acceptance fixed. Attribute queue age, service time, retries, cancellations, and resource saturation to each dependency. Report offered load and verified completions before deadline per unit time. Measure placement effects by comparing cold start, warm capacity, and saturation at each worker or tool boundary. [Provider capacity](../model/provider-capacity.md)

Compare latency percentiles under matched arrival rate, task mix, and deadlines. Include retried attempts in load and keep incomplete or timed-out runs visible. [Observability](observability.md#metrics-and-alerts) records the telemetry needed for those comparisons.
