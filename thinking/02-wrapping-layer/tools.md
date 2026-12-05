# Tools

[Back to the chapter](README.md)

Choose what an operation can express, what a sequence can achieve, and where the system enforces its effects. These decisions can move independently.

| Axis | What changes when it moves |
| --- | --- |
| [Input shape](tool-input-shapes.md) | The model supplies values, specifies a query or plan, or writes executable instructions. |
| [Composition](agency-tools.md#tool-set-architectures) | The caller orders primitive actions, delegates a workflow, or combines both. |
| [Reachability](reachability.md) | Different starting states, permissions, or operations change which outcomes have a legal path. |
| [Exposure](tool-exposure.md) | The model sees different portions of the registered catalog on each turn. |
| [Ergonomics](tool-ergonomics.md) | Names, required evidence, and result design change how reliably the model chooses and continues. |
| [Execution](agency-tools.md#execution-boundaries) | Placement changes what compute, network, and state the operation can reach. |
| [Authority](tool-controls.md) | The enforcing runtime changes which reads, disclosures, and writes may actually occur. |
| [Measurement](tool-measurement.md) | Count calls, verify the effect, and inspect what each call allowed the workflow to do. |
