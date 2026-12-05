# Tools

[Back to the chapter](README.md)

A tool gives an agent a way to observe or act beyond the information already in its context. A read can reveal current state. A computation can derive a value the next decision needs. A write can change what is possible next.

The agent requests an operation with arguments. The runtime checks whether it may run, then executes it and returns an observation. The agent uses that observation to decide what to do next.

A tool call takes an operation `a` and current state `s`, and returns an observation `o`. An effectful call can also produce a new state `s′`. The observation gives the agent evidence about what happened.

## Read and write tools

Classify each operation by its allowed effects on the task state. A tool with both kinds of operation is write-capable. Pure computation can sit with reads when it uses the supplied inputs and leaves the task state unchanged.

- [Read tools](read-tools.md) return evidence the next decision can use.
- [Write tools](write-tools.md) change state or cause an external effect.

## MCP and the agent loop

The host discovers what a server offers, selects which tool definitions reach a model request, and decides what result evidence reaches the next one. [What the model sees through MCP](mcp-tool-exposure.md)

## Tool design decisions

| Axis | What changes when it moves |
| --- | --- |
| [Input shape](tool-input-shapes.md) | The model supplies values, specifies a query or plan, or writes executable instructions. |
| [Composition](agency-tools.md#tool-set-architectures) | The caller orders primitive actions, delegates a workflow, or combines both. |
| [Reachability](reachability.md) | Different starting states, permissions, or operations change which outcomes have a legal path. |
| [Exposure](tool-exposure.md) | The model sees different portions of the registered catalog on each turn. |
| [Ergonomics](tool-ergonomics.md) | Names, required evidence, and result design change how reliably the model chooses and continues. |
| [Execution](agency-tools.md#execution-boundaries) | Placement changes what compute, network, and state the operation can reach. |
| [Authority](tool-controls.md) | The enforcing runtime changes which reads, disclosures, and writes may actually occur. |
| [Measurement](tool-measurement.md) | Count calls, verify the effect, and inspect what each call allowed the workflow to do. |
