# VM network boundaries

[Back to the chapter](README.md)

```text
Harness → Ingress and identity → VM workload
                                     ↓
                            Egress policy → Target service
                                     ↑              │
                                     └─ Response ───┘
                                     ↓
                        Result adapter → Harness or publisher
```

Separate direct inbound access, newly initiated outbound connections, response traffic on an existing connection, and results forwarded by the harness. A VM controls isolation from the host. Provision its credentials, mounts, and routes independently. Firewall policy controls connection scope. A service or application gateway can also enforce action and data scope when it can inspect the relevant request. In a stateful firewall, permitted connections can allow response traffic under connection tracking. Measure policy at the boundary where it actually takes effect. [Firecracker design](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md) · [Connection tracking](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-connection-tracking.html)
