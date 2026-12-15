# Read tools

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer) · [Tools](tools.md)

For two items priced at $12 each, a lookup should return the $12 unit price, currency and price revision. If the lookup cannot reach the catalog, leave the price unknown. An unavailable record is different from a price of zero.

A read returns evidence about state outside the supplied inputs. Given a request `q` and source state `s`, the observation is `o = read(q, s)`. The read leaves the named source state unchanged and can change what the loop knows or which action it can take next.

Check authority for the target and fields, then check where the query and returned evidence may go. Access to the source and permission to disclose the result are separate decisions.

Specify what a result establishes about scope, freshness, and completeness. An empty result within a known scope supports a different decision from a failed or incomplete read. Where revealing whether a resource exists would disclose protected information, return only the distinction the caller is allowed to use.

A later write may depend on the observed revision. Carry it into the next request and check it against live state at the effect boundary. [Write tools](write-tools.md)
