# Production and ops

[Profile](../README.md) · [All notes](../notes.md) · [Production and ops](../README.md#production-and-ops)

A worker sends a reservation request and times out. A second worker opens the checkpoint. It can see the request and its operation key, but no reply. Did the reservation happen?

Keep the original caller, service, key and intended change together. The checkpoint tells the next worker where the run stopped. Ask the reservation service for the outcome under that identity. A trace can help find the request, but the service owns the reservation.

Decide what to do with the evidence the second worker actually has.

| What the service can establish | Next decision |
| --- | --- |
| A matching receipt proves the reservation committed. | Record the receipt. Verify that the reservation is still active and current permission allows fulfillment before proceeding. |
| No record is visible yet. The first request could still arrive. | Keep the outcome unresolved. Wait or check again within budget. Repeat delivery only if the service protects the same operation against duplicate effects and the worker has fresh authority to retry. |
| The service rules out any earlier or future commit under that key. | Record that the attempt had no effect. If the reservation is still required, obtain authority for a new operation. |

Changing workers cannot renew a spent attempt or grant. If the outcome is still unknown at the deadline, report that uncertainty and preserve the key for reconciliation.

**Start with** · [One agent loop](one-loop.md)

## Decisions

| Topic | Question |
| --- | --- |
| [Agent harness](harness.md) | How do two tool calls produce a verified answer? |
| [Multiple models](multiple-models.md) | What must survive a model switch? |
| [State and checkpoints](state.md) | Which decisions must persist? |
| [Recovery after dispatch](recovery.md) | Did a timed-out operation take effect? |
| [Artifacts](artifacts.md) | Which exact version did the reviewer see? |
| [Observability](observability.md) | Where did the run first go wrong? |
| [Agent trajectories and invariants](trajectories.md) | Can every step preserve the rules while the task still fails? |
| [Serving and scaling](serving.md) | What waits for a worker and what saturates first? |

## Further reading

**Under load** · [Scaling under load](scaling.md) · [Demand per run](../model/demand-per-run.md) · [Latency and critical paths](../optimization/latency-and-critical-paths.md)
