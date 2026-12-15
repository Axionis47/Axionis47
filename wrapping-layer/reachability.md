# Tool reachability

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

The state space is the set of states being considered. The reachable set contains the states the specified loop can get to from its starting state using its allowed operations. Define the starting state, available evidence, tool contracts, execution authority, and run budget. Define acceptance using the required outcome and the evidence that confirms it.

## Follow the dependencies

The authoritative state determines which effects can occur. The model's current observations determine which action it can choose and which arguments it can supply. A read can add evidence without changing the source. A computation can make a required argument available. A write can cause an effect that changes which operations are enabled next.

Check the full sequence. A result that produces a reference can only enable a later call if the later call accepts that reference under its target, revision, and scope rules. A catalog that contains both operations does not establish that their preconditions compose.

## Separate path existence from execution

- **Legal path.** Given the actual starting state, there is at least one permitted sequence that reaches acceptance within the stated bound.
- **Usable decision rule.** The loop can choose legal next steps using only observations it receives. If several starting states look identical to the model, a guaranteed result requires a rule that works across those states, or a legal way to distinguish them in time.
- **Observed success.** Under a given workload and budget, the actual loop finds a path, executes it, and produces the required evidence.

If two continuations require different choices, the deciding step needs evidence to distinguish them. A read can supply it, a confirmed rejection with no effect can supply it within the remaining attempt budget, or an executor can choose internally when its contract permits that.

## Diagnose a missing path

If a required condition is false initially and every legal transition preserves its falsity, no composition can reach the goal. Identify the precise obstacle. The loop may lack an operation, authority, a usable input, evidence for the choice, or enough remaining time or calls. An exhaustive check can establish impossibility in a complete finite model. A bounded search only supports a claim about paths within its explored bound and coverage.

Compare alternate toolsets on the same starting conditions and acceptance rule. Measure verified outcomes separately from model turns, tool calls, internal work, and elapsed time. [Tool measurement](tool-measurement.md)

---

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)
