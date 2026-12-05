# Read tools

[Back to Tools](tools.md)

A read yields an observation of selected state. Given arguments `q` and state `s`, a read returns `o = read(q, s)` while leaving the task-relevant source state unchanged. Pure computation also yields an observation, derived from the supplied inputs.

The executor checks which objects and fields the caller may observe. If a query or result crosses a boundary, it also checks what may be disclosed and to whom.

The response should expose the scope and, when the next decision depends on freshness, the observed revision or timestamp. Distinguish an empty result within scope, an incomplete result, and a failed read. A later write can use the observed revision as a precondition and check it against live state. [Write tools](write-tools.md)
