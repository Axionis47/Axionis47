# Tool input shapes

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

What can the caller express in a single operation? As inputs become more expressive, the runtime must check more than the outer request format.

| Input shape | What one call can express | Control the runtime needs |
| --- | --- | --- |
| Fixed arguments | A single predefined computation, from a pure calculator through a typed operation over a specified target. | Validate types, ranges, references, and resource consumption. Bound state scope when the operation reads or writes. |
| Constrained query or declarative plan | Selection or a sequence within an operator vocabulary. | Check operators, access scope, result size, and execution cost. Check each effect in a multi-action plan. |
| Workflow request | A goal and options that select behavior inside a defined workflow. | Define supported branching, resolved targets, outcome statuses, partial effects, and retry boundaries. |
| Executable source or shell | A program that can compose the capabilities available to its executor. | Enforce identity, mounts, network, process and resource budgets outside the program. Count capabilities reached through dependencies or child processes. |

Input expressivity and authority are separate axes. A single fixed-argument write can have a large blast radius. A general shell in an isolated worker may have narrowly provisioned data and destinations. JSON can carry each input shape. If a string contains a query or program, the JSON schema can constrain its envelope and length. The executor must constrain the language and enforce its effects.

## References

- [Tool specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) documents how a tool declares its input schema.
- [Firecracker isolation design](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md) describes the isolation boundary around an execution environment.
