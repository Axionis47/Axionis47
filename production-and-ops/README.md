# Production and ops

[Profile](../README.md) · [All notes](../notes.md) · [Production and ops](../README.md#production-and-ops)

A worker sends an authorized request and loses the connection before it receives a reply. The service may already have made the change. A checkpoint tells the next worker where execution stopped. Only evidence about the original operation can establish whether the change took effect.

Look up the operation before deciding whether to retry. If its outcome remains unknown, preserve that uncertainty for the next worker and the user. Follow the links below to distinguish what ran, what persisted and what the system can prove.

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
| [Serving and scaling](serving.md) | What waits for a worker and what saturates first? |

## Further reading

**Under load** · [Scaling under load](scaling.md) · [Demand per run](../model/demand-per-run.md) · [Latency and critical paths](../optimization/latency-and-critical-paths.md)
