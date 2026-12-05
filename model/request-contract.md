# Request contract

[Back to the chapter](../README.md#the-model)

Record the model or deployment, context and tool schema versions, input tokens, output cap, and deadline. Include instructions, tool definitions, history, and tool results in the input count on every call that sends them. Track total input, provider-counted input, and billed input separately when cache accounting differs. Measure both per-call size and total demand per run, including worker calls, synthesis, and retries. Per-call size determines whether the request fits the context window. Per-run demand determines how much shared capacity one run needs. [Claude Messages API](https://platform.claude.com/docs/en/api/messages/create) · [Cache-aware rate limits](https://platform.claude.com/docs/en/api/rate-limits)
