# Tools and workflow contracts

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

## Thinking axes

[Open Tool design](tools.md)

## Read-only and write tools

[Open Read-only and write tools](read-and-write-tools.md)

## Decision allocation

[Open Autonomy](autonomy.md)

## Tool input shapes

[Open Tool input shapes](tool-input-shapes.md)

## Tool-set architectures

| Architecture | What one call can express | Who chooses the steps |
| --- | --- | --- |
| Composable primitives | One bounded operation. | The model or harness selects and orders calls. |
| Scoped query | A declarative expression over a defined dataset or state view. | The caller states selection or transformation. The service chooses the execution plan. |
| Workflow operation | A set of related steps behind one request and result. | The workflow owns internal transitions and reports its guarantees. |
| General execution | An executable program within a provisioned environment. | The caller supplies instructions and the executor enforces its capabilities. |
| Hybrid | Typed operations plus broader execution in selected scopes. | The harness decides which surfaces to expose and where to isolate them. |

Bundling can remove model turns and intermediate argument handoffs. It also moves branching, approval placement, instrumentation, and recovery into the bundled operation. Specify the transaction boundary and what a caller can inspect or resume after partial completion. If a separate control needs to observe each effect, preserve those decisions inside the workflow or retain separate calls.

## Combined action space

[Open Tool reachability](reachability.md)

## Tool exposure

[Open Tool exposure](tool-exposure.md)

## Tool ergonomics

[Open Tool ergonomics](tool-ergonomics.md)

## JSON in workflows

[Open JSON in workflows](json-in-workflows.md)

## Execution boundaries

| Boundary | What state execution can see | Operational cost and result path |
| --- | --- | --- |
| In-process function | Process memory, dependencies, and inherited credentials. | Dispatch and runtime share a failure and resource domain. The function returns directly. |
| Subprocess | Explicit inputs and inherited or configured environment, files, and permissions. | Account for process startup, output bounds, cancellation, and child lifetimes. |
| Isolated runner or VM | Assigned disks, credentials, services, and routes. | Account for image startup or pool wait, provisioning, storage, network, and cleanup. Return through the controlled runner interface. |
| Remote service | Service-owned data and the scoped identity resolved at its endpoint. | Account for connection, queue, quota, deadlines, and result integrity. |
| Queued worker | Durable task input plus state read when the worker executes. | Account for admission, queue delay, replay, cancellation, and result delivery. Correlate by operation ID. |

Measure queue delay and execution separately. Name who owns each worker pool, credential, data dependency, and lifecycle. Asynchronous dispatch and result collection can layer over multiple execution boundaries. [VM network boundaries](../evals-and-guardrails/vm-network-boundaries.md)

## Tool controls

[Open Tool controls](tool-controls.md)

## Failure and recovery

Distinguish invalid input, a proven absence of effect, a partial effect, and an unknown outcome. The first may be repaired and the others depend on the service's proof, retry contract, and receipt. Preserve the original operation ID where an effect may have started. [Effects and recovery](../production-and-ops/recovery.md)

## Tool measurement

[Open Tool measurement](tool-measurement.md)

---

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

## References

- [Writing tools for agents](https://www.anthropic.com/research/writing-tools-for-agents) discusses how choosing the scope of a tool changes the work left to the agent.
