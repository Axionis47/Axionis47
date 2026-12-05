# One agent loop

[Back to the chapter](../README.md#production-and-ops)

```text
Context assembly → Model proposal → Dispatch gate → Tool execution
        ↑                                            ↓
        └──────── Next decision ← Validated observation
                         └──────→ Verify, pause, or stop
```

A model result may also go directly to verification. At each return, the harness decides which evidence enters the next request, which state change to record, and whether the run can continue. Name the terminal evidence and the step, time, or resource limit that ends further work. See the [guardrail opportunities](../evals-and-guardrails/guardrails.md#guardrail-opportunities) for other enforcement points.
