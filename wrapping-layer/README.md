# The wrapping layer

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer)

Purchase order `PO-42` is waiting for release. Finance names vendor `V-17`. The registry shows that supplier `S-58` is cleared. The caller authorizes release once the supplier is verified. Can the agent use this clearance?

A verified mapping from `V-17` to `S-58` connects the clearance to this purchase. Without it, the model has two identifiers and no proof they refer to the same company. A narrow tool list offers **Look up supplier** and **Request review**. A broader list can allow the model to propose release, but the harness must reject that proposal while the mapping is missing.

Even after a valid proposal, the purchase service checks the order, mapping, clearance and permission when it applies the change. If clearance was revoked, the order remains pending. A review-only request never authorizes release.

Follow the [worked example](../README.md#how-ontology-shapes-tool-choices) or choose the decision you need below.

## Decisions

| Topic | Question |
| --- | --- |
| [Context](context.md) | What evidence reaches the current call? |
| [Ontology](knowledge/knowledge-contracts.md) | How do we know two identifiers refer to the same supplier? |
| [Retrieval and RAG](knowledge/retrieval.md) | Which records are eligible and how should they be ranked? |
| [Tools](tools.md) | What can the model propose and the runtime execute? |
| [JSON](json-in-workflows.md) | Which checks permit the next step? |
| [Autonomy](autonomy.md) | Who decides what happens next and when to stop? |
| [Memory](memory.md) | What survives across runs and when does it expire? |

## Further reading

**Knowledge** · [Actions and permissions](knowledge/actions-and-permissions.md) · [OWL and SHACL](knowledge/owl-and-shacl.md) · [How a model uses domain rules](knowledge/model-consumption.md) · [Multimodal retrieval](knowledge/multimodal-rag.md) · [Skill selection](knowledge/skill-context.md) · [Offloading and reload](knowledge/context-offloading.md)

**Operations** · [Read and write permissions](read-and-write-tools.md) · [Read tools](read-tools.md) · [Compute tools](compute-tools.md) · [Write tools](write-tools.md)

**Tool design** · [Tools and workflow contracts](agency-tools.md) · [Tool inputs](tool-input-shapes.md) · [Tool reachability](reachability.md)

**Discovery** · [Tool exposure](tool-exposure.md) · [MCP tool exposure](mcp-tool-exposure.md) · [Tool ergonomics](tool-ergonomics.md)

**Execution** · [Tool controls](tool-controls.md) · [JSON](json-in-workflows.md) · [Measuring tools](tool-measurement.md)

[Follow the purchase order](../README.md#how-ontology-shapes-tool-choices)
