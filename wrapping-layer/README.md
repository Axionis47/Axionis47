# The wrapping layer

[Profile](../README.md) · [All notes](../notes.md) · [The wrapping layer](../README.md#the-wrapping-layer)

A purchase order identifies a vendor, but the clearance record names a supplier. Before a model can recommend release, the application needs evidence that the two identifiers refer to the same company. It also needs permission to act on that purchase.

If the mapping is missing, offer a lookup or a request for review. If the mapping exists, check the supplier’s clearance again when the service applies the change. The choices below separate what reaches the model, what the model can propose and what the service may do.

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
