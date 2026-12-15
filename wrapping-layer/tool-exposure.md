# Tool exposure

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

Keep three inventories distinct. The registered catalog lists known interfaces. The exposed catalog is the set of definitions sent on this turn. The executor's effective capabilities include what it can reach through its identity, mounts, dependencies, or delegation. Authorization is resolved against the current request and state at execution.

**Related decisions** · [MCP tool exposure](mcp-tool-exposure.md) · [Tool ergonomics](tool-ergonomics.md)

Full exposure removes discovery steps and adds definitions to each request. Stage-specific exposure narrows the selection problem and depends on accurate stage eligibility. On-demand exposure defers tokens until needed and adds a discovery decision. Compare catalog token count, required-tool omissions, discovery attempts, wrong selection, and allowed action reachability with the underlying authorities held fixed. [Request assembly](context.md#assembly-and-dependencies)
