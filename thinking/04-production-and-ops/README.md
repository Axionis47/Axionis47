# Production and ops

[Back to the profile](../../README.md#production-and-ops)

| Entry | Design question |
| --- | --- |
| [Harness](harness.md) | Who owns each transition, and how well does the run complete, hand off, and recover? |
| [Multiple models](multiple-models.md) | What must carry across stages, model switches, and fallbacks? |
| [State](state.md) | Which pending decisions and effects must be checkpointed? |
| [Recovery after dispatch](recovery.md) | What proves whether an interrupted operation took effect? |
| [Artifacts](artifacts.md) | What work product should remain inspectable, and how can a reviewer identify the exact version? |
| [Observability](observability.md) | What evidence is needed to reconstruct a run and locate a failure? |
| [Serving and scaling](serving.md) | What runs in the request, and which dependency saturates as load increases? |
