# Self-hosted capacity

[Back to the model](../README.md#the-model)

## Decision map

Choose which resource to change by finding what first prevents an admitted request from advancing. Hold the request mix, cache state, and deadline fixed, then track the scheduler, service, and allocator decisions at increasing load.

- **Admission policy.** Choose **Queue eligible work** or **Decline work outside deadline**. Count queue growth and which requests still reach the target.
- **Stage placement.** Choose **Shared prefill and decode** or **Independent stage pools**. The workload can load prefill and decode differently. Verify where service time grows.
- **Dispatch capacity.** Choose **Reserve local KV blocks** or **Route to an eligible replica**. A request needs allocatable memory as well as a scheduler slot.

If the next step cannot reserve its required KV blocks, a free compute slot alone leaves it waiting. A route helps when another replica can fit the request and serve it in time. Distinguish queue delay from prefill service when first-output time rises.

![Decision map for self-hosted capacity, showing the immediate choices and their options.](../assets/decision-maps/self-hosted-capacity.png)

## References

- [PagedAttention, §§4.2–4.5](https://arxiv.org/pdf/2309.06180v1)
- [DistServe, §§2.3 and 6.3](https://arxiv.org/html/2401.09670v3)
