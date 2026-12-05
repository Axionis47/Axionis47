# Tools

[Back to the chapter](README.md)

A tool gives the model an operation it can request and the loop a result it can use. The model chooses the operation and its arguments. The runtime checks whether the call can run, executes it when allowed, and returns an observation for the next decision.

## What needs to be possible?

Start with the outcomes the loop must verify. Work backward from each outcome to the operations that can produce it and the evidence each operation requires. A toolset covers the task when it gives the loop a legal, usable sequence from the supported starting states within the run budget.

A sequence can break even when all its tools exist. An earlier result must supply the identity, version, or other fact the next call needs. When no legal operation can establish a required condition from any state the loop can reach, reasoning alone leaves that condition unresolved. When an allowed path exists but the loop cannot tell which step applies, inspect what evidence reaches the model. [Tool reachability](reachability.md)

## What capability does a call provide?

- [Read](read-tools.md) gives the loop evidence about state outside its supplied inputs. Check what it can observe, who can receive that evidence, and what the result establishes.
- [Compute](compute-tools.md) derives a result from supplied inputs under defined rules. Check the semantics, accepted inputs, and work the operation can perform.
- [Write](write-tools.md) changes state or causes an external effect. Check what the executor may change, what must be true at commit, and what proves the effect.

Classify each operation at the boundary that matters to the task. One call can read, compute, and write. Some calls also change how the loop proceeds, such as suspending it until a result arrives. The contract should say when the loop can make its next decision.

## How much discretion should the loop get?

A constrained tool implements a fixed operation. A bundle can carry out a known sequence and handle branches its code can resolve. A programmable tool such as a shell lets the model choose the procedure inside a call, within what the executor can do. Separate this choice from how many effects the executor is allowed to produce.

Keep a decision with the model when an intermediate observation can change the right action and the tool cannot apply that decision rule itself. Put the decision inside the tool when its code can apply the rule and return enough evidence for the next step. A bundle can reduce model turns, but its internal work still runs. Check whether bundling changes what can commit together, which intermediate effects can occur, and what remains recoverable. [Tool input shapes](tool-input-shapes.md) · [Tool-set architectures](agency-tools.md#tool-set-architectures)

## What should a call return?

Return the information the next decision depends on. Distinguish a rejected proposal with no effect, a partial effect, a confirmed effect, and an uncertain effect. A confirmed rejection can supply useful evidence when another attempt is allowed. An uncertain result needs a way to verify the original operation before repeating an effect. [Tool ergonomics](tool-ergonomics.md) · [Tool measurement](tool-measurement.md)

## What reaches the context window?

The host decides which tool definitions reach this call and which result fields reach the next call. The catalog and the actual execution permissions can differ from what the model sees. Follow the exposure, dispatch, and result boundaries to find where a usable path was lost. [What the model sees through MCP](mcp-tool-exposure.md) · [Tool exposure](tool-exposure.md)

[Execution boundaries](agency-tools.md#execution-boundaries) · [Tool controls](tool-controls.md)
