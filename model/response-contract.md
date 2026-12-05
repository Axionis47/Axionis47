# Response contract

[Back to the chapter](../README.md#the-model)

Record actual output tokens and the stop reason. Distinguish a final answer, a tool proposal, and a response cut short by an output limit. Validate expected fields and tool arguments before use. Count attempts separately so latency or token usage from a retry remains visible. Raising the output cap can help when valid responses are truncated. A repeated argument error gives you a reason to inspect the tool schema or the model's behavior. [Claude response fields](https://platform.claude.com/docs/en/api/messages/create)
