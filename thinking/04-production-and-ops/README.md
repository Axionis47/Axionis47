# Production and ops

[Back to the profile](../../README.md#production-and-ops)

| Topic | Design question |
| --- | --- |
| [Harness shapes](harness.md) | Which component owns progression through one call, one loop, or several stages? |
| [Harness measurement](harness-measurement.md) | Which observations explain correctness, recovery, and waiting? |
| [Multiple models](multiple-models.md) | What must carry across stages, model switches, and fallbacks? |
| [State](state.md) | Which pending decisions and effects must be checkpointed? |
| [Recovery after dispatch](recovery.md) | What proves whether an interrupted operation took effect? |
| [Artifacts](artifacts.md) | What work product should remain inspectable, and how can a reviewer identify the exact version? |
| [Observability](observability.md) | What evidence is needed to reconstruct a run and locate a failure? |
| [Serving](serving.md) | Which work finishes within the request, and which goes to a worker? |
| [Scaling](scaling.md) | Which dependency saturates first as concurrent runs increase? |

## Further reading

- [One agent loop](one-loop.md)
