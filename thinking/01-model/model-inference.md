# Model inference

[Back to the model section](../../README.md#the-model)

An agent loop assembles context, calls a model, and acts on the response. An inference service handles the model calls. A planner, worker, and verifier can all use the same endpoint. That endpoint can serve requests with one model replica or distribute them over several. Count calls at the endpoint and group them by the quota or serving pool they actually share. [vLLM on serving replicas](https://docs.vllm.ai/en/stable/serving/data_parallel_deployment/)

## Request contract

[Open Request contract](request-contract.md)

## Response contract

[Open Response contract](response-contract.md)

## Latency and usage

[Open Latency and usage](latency-and-usage.md)

## Provider capacity

[Open Provider capacity](provider-capacity.md)

## Self-hosted capacity

[Open Self-hosted capacity](self-hosted-capacity.md)

## Hosting decision

[Open Hosting decision](hosting-decision.md)
