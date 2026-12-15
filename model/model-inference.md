# Model inference

[Profile](../README.md) · [All notes](../notes.md) · [The model](README.md) · [Profile section](../README.md#the-model)

An agent loop assembles context, calls a model, and acts on the response. The call may go to a managed provider or to an internal process or serving pool. An internal endpoint can still cross a network boundary. Identify who controls admission and capacity on the serving path. Count calls by the quota or replica pool they share, including planner, worker, and verifier calls.

## Request contract

Record the submitted inputs and any known changes the endpoint makes before admission. A request ID alone cannot reconstruct a resolved model alias. [Open Request contract](request-contract.md)

## Response contract

Bind the response to its attempt and check that it is complete before using a proposed action. [Check how channels carry each result](channels.md). [Open Response contract](response-contract.md)

## Load planning

Count each attempt against the resource it actually uses. Two workers calling the same endpoint share its capacity even if they start at the same time. [Open Demand per run](demand-per-run.md)

## Latency and usage

Measure how long users wait for verified results. A faster first token can leave the final completion time unchanged. [Open Latency and usage](latency-and-usage.md)

## Provider capacity

Compare demand with each enforced request or token limit over its own window. The first exhausted allowance can delay the next call. [Open Provider capacity](provider-capacity.md)

## Self-hosted capacity

Separate waiting for a slot from processing the input and generating the output. Check memory pressure before increasing concurrency. [Open Self-hosted capacity](self-hosted-capacity.md)

## Inference optimization by bottleneck

Hold the workload fixed and change the resource suspected of causing the delay. Recheck both latency and correctness. [Open Inference optimization by bottleneck](inference-bottlenecks.md)

## Hosting decision

Compare the same acceptance rule and arrival pattern across hosting options. Include retries and unused reserved capacity in the cost. [Open Hosting decision](hosting-decision.md)

## References

- [vLLM on serving replicas](https://docs.vllm.ai/en/stable/serving/data_parallel_deployment/) explains how separate replicas serve independent requests.
