# Autonomy

[Back to the chapter](../README.md#the-wrapping-layer)

## Who can advance the loop?

Start with run state `S = (q, E, b)`, where `q` is the phase, `E` is the evidence available to the runtime, and `b` is the unreserved continuation budget. The selector sees observation `O` and the permitted operations. The runtime owns binding admission and acceptance. The executor owns effect checks and returns a result.

```text
O → select operation → supply arguments → runtime admits → executor result
                                           ↳ pause or stop        ↓
                                                       verify evidence → accept
```

| Choice | What changes the decision |
| --- | --- |
| Action selection | Assign a route to a transition function when its branches cover the deciding observations. Test a model selector when the observations require interpretation. |
| Argument selection | Bind values from verified state when they are predetermined. Validate any proposed values against live scope and prerequisites. |
| Adaptation | Re-evaluate a selected route when a new observation can invalidate it. |
| Escalation | Suspend only when an authorized actor can resolve the gap and the runtime has a defined wake condition. |
| Completion | Require the runtime to test the acceptance predicate against outcome evidence. Record an unresolved stop separately from acceptance. |

### Hold the effect boundary fixed

For one observation `O`, hold the allowed operation set, argument provider, preconditions, and acceptance rule fixed. A transition function `f(q,O)` can choose a known branch or fall back. A model conditioned on the same evidence can propose a permitted action `a` when the explicit route falls back. In that derived trace the runtime can admit `a` and use its result. If a revised transition function also selects `a`, both reach the same next step. This comparison identifies a possible adaptive path. A measured comparison needs verified outcomes over the same eligible observations.

### Check budget and evidence separately

At admission, compare an otherwise valid continuation before and after its budget expires. Before expiry, reserve the budget and dispatch when the remaining conditions hold. After expiry, an unadmitted proposal cannot start the operation. Pause for a defined authorized event or record an unresolved stop. Account separately for effects already dispatched under valid admission.

When the model proposes completion, test `V(E)`, the required outcome predicate. If a dependency `D` is missing, seek it only through a permitted observation within the current budget. If another authorized actor can supply it, suspend with the missing evidence and a wake condition. Otherwise stop unresolved. Recheck the predicate and any live conditions when new evidence arrives.

The harness or model can choose the next operation and supply its arguments. The executor owns its guarantees and the harness owns acceptance and stopping. Record which of those decisions are fixed, delegated, or subject to approval before comparing degrees of autonomy. [Harness shapes](../production-and-ops/harness.md)

## References

- [ReAct](https://arxiv.org/html/2210.03629v3), arXiv v3, §2. Defines observation-conditioned action selection and interleaved model reasoning and action.
- [State Chart XML](https://www.w3.org/TR/2015/REC-scxml-20150901/), W3C Recommendation, 1 September 2015, §3.7 and Appendix D. Specifies explicit final states and event-driven transition selection. The budget and acceptance checks above are application design choices.
