# Write tools

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

To save a $24 total for two $12 items, send the order ID and the price revision used in the calculation. If the unit price is now $13, reject the stale update. Fetch the current price and compute $26 before asking to save again.

A write requests a transition `s → s′` or causes an external effect. Its contract names the target, intended effect, conditions at commit, and evidence that confirms the outcome. A call can also read or compute along the way.

The model can propose a change using an earlier observation. The executor checks live authority and preconditions at the effect boundary, including any observed revision the proposal relies on. A receipt should identify the original operation and distinguish what was accepted from what actually committed.

Distinguish a confirmed rejection with no effect, a partial effect, a confirmed effect, and an unknown outcome. If the effect is uncertain, reconcile against authoritative state or use a retry guarantee tied to the original operation. A timeout or lost result alone gives no evidence that repeating the effect is safe. [Effects and recovery](../production-and-ops/recovery.md)
