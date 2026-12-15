# Model inference

[Profile](../README.md) · [All notes](../notes.md) · [The model](README.md) · [Profile section](../README.md#the-model)

An agent loop assembles context, calls a model, and acts on the response. The call may go to a managed provider or to an internal process or serving pool. An internal endpoint can still cross a network boundary. Identify who controls admission and capacity on the serving path. Count calls by the quota or replica pool they share, including planner, worker, and verifier calls. [vLLM on serving replicas](https://docs.vllm.ai/en/stable/serving/data_parallel_deployment/)

## Request contract

[Open Request contract](request-contract.md)

## Response contract

[Open Response contract](response-contract.md)

## Load planning

[Open Demand per run](demand-per-run.md)

## Latency and usage

[Open Latency and usage](latency-and-usage.md)

## Provider capacity

[Open Provider capacity](provider-capacity.md)

## Self-hosted capacity

[Open Self-hosted capacity](self-hosted-capacity.md)

## Inference optimization by bottleneck

[Open Inference optimization by bottleneck](inference-bottlenecks.md)

## Hosting decision

[Open Hosting decision](hosting-decision.md)
