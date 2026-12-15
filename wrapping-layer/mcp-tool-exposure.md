# What the model sees through MCP

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tool exposure](tool-exposure.md)

An MCP connection gives the host a way to discover tools and request their execution. On any given model call, the host chooses the tool definitions and result evidence that enter the request.

## Before the call

The host's MCP client gets the server's catalog through `tools/list`. A descriptor gives the server tool name, input JSON Schema, and any supplied description or metadata. The host may expose a subset for the current stage, translate definitions to the model interface, and assign aliases to avoid collisions across servers. The runtime retains the alias-to-server mapping. The selected definitions may travel as structured tool fields alongside messages.

## During execution

The model can propose an exposed name and arguments. The host resolves the mapping, validates the proposal, and applies its dispatch policy. When the host dispatches, its MCP client sends the server name for the tool and the arguments in `tools/call`. The server and downstream executor enforce their own access and effect checks. A descriptor or behavior annotation describes an operation. Live execution authority comes from the enforcing system.

## On the next model call

The server can return content blocks, optional structured data, or a tool error. The host decides what to deliver, such as selected fields, a summary, or a reference. A reference carries only the information in the reference itself until the underlying data is loaded. The host correlates the returned observation with the model's proposal and assembles the next request with the evidence and tool definitions that turn needs. It may keep, replace, or omit earlier observations.

The model needs different evidence to continue after a rejected proposal, a tool execution error, or an uncertain write outcome. The host can also wait for approval or stop the run before assembling another request. To reconstruct a decision, inspect the actual tool definitions and observations delivered on that call, then follow the proposal through dispatch and the raw result. [Observability](../production-and-ops/observability.md)
