# Hosting decision

[Profile](../README.md) · [All notes](../notes.md) · [The model](README.md) · [Profile section](../README.md#the-model)

A pool that handles a steady workload may still miss a short peak. Compare these options against the same arrival pattern and deadline.

| Option | What to compare |
| --- | --- |
| **Managed on-demand API** | Check available models, shared quotas, cost at actual input and output usage, and performance under peaks. |
| **Managed provisioned capacity** | Check whether available reserved capacity for the model covers sustained traffic and whether the commitment is justified by actual utilization. |
| **Self-hosted inference** | Check which model meets the task quality bar, whether it fits in available GPU memory, and how many replicas sustain the traffic target. Include GPU time during idle periods, serving infrastructure, and operations in the cost. One replica can span GPUs to fit a model. Multiple replicas can serve independent requests.|

Compare the options on the same tasks and traffic pattern. Check tool-call validity, verified outcome quality, p95 run latency, and verified runs per minute. Then compare inference cost per verified run, including retries and provisioned idle capacity, and apply any data or deployment requirements. If the hosting change also changes the model, run the same task evaluations so the quality difference is visible.

## References

- [Bedrock Provisioned Throughput](https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html) describes the capacity commitment for a managed deployment.
- [vLLM on scaling a replica](https://docs.vllm.ai/en/stable/serving/parallelism_scaling/) explains how a replica can span multiple GPUs.
- [vLLM on replica deployments](https://docs.vllm.ai/en/stable/serving/data_parallel_deployment/) shows how independent replicas share incoming requests.
