# Write tools

[Back to Tools](tools.md)

A write requests a state transition `s → s′` or causes an external effect. Its contract identifies the target, intended effect, and conditions under which the executor may commit it. A tool that can read and write is write-capable. Classify each operation by the effects available to its execution identity.

The model can propose an operation using a revision `v` observed earlier. The executor checks live authority and compares `v` with the target's current revision at the effect boundary. The operation can commit when those checks and its other preconditions hold. The receipt should identify the operation and the confirmed effect.

Distinguish a rejected proposal, a committed effect, and an unknown outcome after dispatch. For an unknown outcome, reconcile against authoritative state or the original operation ID before repeating the effect. [Effects and recovery](../04-production-and-ops/recovery.md)
