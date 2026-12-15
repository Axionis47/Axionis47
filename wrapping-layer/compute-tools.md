# Compute tools

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

For two items at $12 each, multiply the quantity by the supplied unit price to get $24. If the catalog changes to $13, repeating the calculation with the original inputs still returns $24. A new lookup supplies the changed price, after which the same calculation gives $26.

A pure computation derives a result from supplied inputs under fixed semantics. The call contract specifies accepted inputs, the result, and conditions such as units, precision, termination limits, or represented errors that affect its use.

A computed result can satisfy an argument that a later operation requires without observing or changing external task state. Resolving a reference against live state adds a read. Storing the result or triggering an external action adds an effect.

Choose how much computation one call should express. A fixed operation is sufficient when it covers the task within its budget. A bounded expression or programmable tool can let the loop compose operations inside a call when that composition matters. Count internal operations separately from the number of calls. [Tool input shapes](tool-input-shapes.md)
