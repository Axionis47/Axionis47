# VM network boundaries

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails) · [Guardrails](guardrails.md)

```text
Harness → Ingress and identity → VM workload
                                     ↓
                            Egress policy → Target service
                                     ↑              │
                                     └─ Response ───┘
                                     ↓
                        Result adapter → Harness or publisher
```

Separate direct inbound access, newly initiated outbound connections, response traffic on an existing connection, and results forwarded by the harness. A VM controls isolation from the host. Provision its credentials, mounts, and routes independently. Firewall policy controls connection scope. A service or application gateway can also enforce action and data scope when it can inspect the relevant request. In a stateful firewall, permitted connections can allow response traffic under connection tracking. Measure policy at the boundary where it actually takes effect.

### Policy distribution and egress enforcement

The control plane distributes the policy. The supervisor starts before the restricted workload and owns the permitted path to the network. For one request, check the trusted workload identity and intended destination. If the caller supplies a credential reference, check its binding to that destination and resolve it inside the trusted boundary. A permitted destination can still fail the credential-binding check. Keep the credential value outside model context and workload-visible fields. Record the policy revision, destination, and verdict for the attempt.

```mermaid
flowchart LR
    P[Policy owner] -->|Policy revision| G[Local supervisor]
    W[Restricted workload] -->|Destination and credential reference| G
    G -->|Authorized request| T[Target service]
    G -->|Denied attempt| R[Decision record]
    G -->|Applied revision and verdict| P
```

Distinguish the desired revision at the policy owner from the effective revision at each supervisor. A control plane can refresh network rules during execution. Launch-bound restrictions may require a new sandbox and a durable checkpoint. Specify when a revision takes effect, what happens if an enforcer is behind or unavailable, and what pending operations must be rechecked. This is a design contract for rollout and recovery. [Effects and recovery](../production-and-ops/recovery.md) · [Rollback](../production-and-ops/recovery.md#rollback)

---

[Profile](../README.md) · [All notes](../notes.md) · [Evals and guardrails](../README.md#evals-and-guardrails) · [Guardrails](guardrails.md)

## References

- [Firecracker design](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md) describes how isolation divides responsibilities between a workload and its host.
- [Connection tracking](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html) explains how connection state affects policy changes.
- [Reference architecture, v0.0.116](https://docs.nvidia.com/openshell/v0.0.116/about/how-it-works) documents the boundaries around the workload.
- [Credential providers](https://docs.nvidia.com/openshell/how-it-works/providers/overview) explains how credentials are supplied to authorized requests.
