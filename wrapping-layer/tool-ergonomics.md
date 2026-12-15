# Tool ergonomics

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

| Phase | Model-visible contract | Diagnostic |
| --- | --- | --- |
| Select | Names and descriptions identify scope, effect, prerequisites, and overlapping alternatives. | Measure eligible selection among decisions with the required tool exposed. |
| Call | Fields express identifiers, units, defaults, and preconditions the caller can establish. Errors identify fields and which repair is possible. | Measure first-attempt argument validity and semantic correctness separately. |
| Observe | Stable statuses distinguish completion, absence, denial, partial effects, and uncertainty. Results carry usable evidence and authorized references to detail. | Measure correct next action given a fixed result and evidence, then measure it again in full trajectories. |

## Feedback that changes the next decision

Return enough evidence for the loop to choose its next legal action. Two outcomes can share a status when they support the same safe continuation. If the caller needs to recover differently, preserve the distinction.

| What the result establishes | What the loop can do next |
| --- | --- |
| Input was rejected before any effect | Repair the arguments if the response identifies a correctable field. |
| A required observation is stale | Read current state and derive the proposal again. |
| Some effects are confirmed | Inspect the recorded effects and continue from the proven state. |
| The operation may have committed | Verify the original operation or follow its documented retry guarantee. |
| The required effect is confirmed | Use the receipt as evidence for the next decision or acceptance check. |

For a bundled tool, return the last verified transition and enough evidence about any effects that occurred. The model needs those facts even when the intermediate procedure runs entirely inside the tool.

## What the agent sees

The model consumes the exposed tool definitions and the structured or textual observation the harness inserts into the next request. It can reason only from the state identifiers, timestamps, effect status, and evidence that are sent or can be looked up. A stateless operation computes from supplied inputs. A session-bound or live-state operation depends on external state even if its call has no explicit state fields. Surface the applicable revision or session identity where it changes the next step. [State and representations](../production-and-ops/artifacts.md)

---

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

## References

- [MCP tool results and errors](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) distinguishes a tool execution error from a protocol failure.
