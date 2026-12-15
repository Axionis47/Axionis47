# Latency and critical paths

[Profile](../README.md) · [All notes](../notes.md) · [Optimization](README.md) · [Profile section](../README.md#optimization)

<details>
<summary>On this page</summary>

- [Define the run and its acceptance rule](#define-the-run-and-its-acceptance-rule)
- [Separate work, span, and elapsed time](#separate-work-span-and-elapsed-time)
- [Apply the same start and deadline rules](#apply-the-same-start-and-deadline-rules)
- [Move only eligible join work earlier](#move-only-eligible-join-work-earlier)
- [Controlled measurements](#controlled-measurements)

</details>

Which event can bring delivery of the same verified result forward? The workflow designer can move eligible join work earlier, and the resource owner can let ready branches overlap. The gain depends on whether a prerequisite, a shared slot, or a delay in handing off or acting on evidence controls acceptance.

## Define the run and its acceptance rule

- **Verified-delivery run.** One run ID identifies an execution from admission to its single terminal record of acceptance, failure, or expiry. An open run can have unmet obligations. Its terminal record names missing evidence and unsettled attempts when applicable.
- **Task graph and readiness.** Admission fixes one directed acyclic plan per run. A run ID and task ID identify a node. Incoming edges name the evidence that makes the task ready to request capacity.
- **Service attempt.** Run, task, and attempt IDs identify one execution of a task. Its service interval opens at authorized worker start and closes at completion or confirmed cancellation. An unused grant has no service interval.
- **Slot reservation.** One reservation ID binds an attempt to a pool slot from grant through release. The slot is occupied even before service starts. Cancellation of an unused grant or the matching end of running service releases it.
- **Receipt and verified acceptance.** A branch receipt ID identifies a result and its producing attempt. Consumer validation makes the receipt usable for the named dependency for the life of the run. Acceptance names the final attempt, both required receipt IDs, and the passing validation.
- **Prepared candidate.** One candidate ID identifies a private result from an optional attempt using B's usable receipt. It names that receipt and any assumption to check against A. Timely delivery, reported failure, or cutoff settles availability. Once both required receipts are usable and preparation has settled, the verifier chooses one path. A timely candidate compatible with the exact inputs named by both receipts enables the 1-second join. Unavailable or incompatible preparation leads to the full 2-second join.
- **Timing quantities and evidence.** Required work sums the fixed graph's service durations in slot-seconds. Span sums service durations along the longest dependency path, in seconds. Recorded work sums actual service, including discarded and post-closure service. Reservation occupancy runs from grant to release. Verified elapsed time runs from admission to acceptance.

Admission sets time zero on the controller's monotonic clock. A and B are independent, both ready, and two identical slots are free. The full join J waits for both usable receipts. A, B, and J require 6, 4, and 2 seconds of uninterrupted service, respectively. The scheduler gives A the first grant on a tie. In these schedules, the scheduler grants ready work as soon as a slot is free. Starts, handoffs, and eligible decisions are immediate except where a case changes their timing. In the reference, both branches start at zero, B is usable at 4 seconds, A is usable at 6, and J runs from 6 to acceptance at 8.

The controller owns the plan, receipt ledger, and disposition. The scheduler owns reservations, and workers report actual service events. The verifier binds the final-path selection and decides acceptance. The controller binds failure or expiry. One serialized authority checks live state and samples the controller clock at binding decisions, including grants, starts, cancellations, path selection, and terminal decisions.

Readiness changes, worker reports, deliveries, and timers prompt decisions. The run record retains task and prerequisite IDs, readiness, grants or blocks, attempt and reservation IDs, service endpoints, releases, artifact usability, preparation status, the selected path, and the deadline and disposition. Controller order resolves ties. At the 6-second tick, the controller processes candidate and receipt deliveries already present in the input phase, then closes that phase at cutoff. A candidate delivered after that phase is late even if its producer finished at 6. The controller records failure observation time separately from disposition bind time.

The budget is one admitted run on an otherwise idle pool, with one attempt per required task and no forecast-based admission check. The staged plan allows one optional 2-second preparation and one selected final join. Preparation grants and starts must bind strictly before 6 seconds. Candidate delivery can qualify in that tick's input phase.

To beat the reference, the verifier must commit the same valid result before 8 seconds using both required receipts and the same validation rule. Missing evidence keeps dependent work pending. Acceptance or confirmed terminal failure must bind before 15 seconds to close the run. An open run at or after 15 seconds can close only as incomplete due to expiry. Closure releases unused grants. Running reservations remain occupied until matching service end or confirmed cancellation.

![Both branches start at admission. B’s receipt leaves J pending at 4 seconds. A’s receipt completes the pair at 6, and the verifier accepts at 8 with the final attempt, both receipt IDs, and passing validation.](../assets/entry-replays/latency-and-critical-paths/01-8fc74b38b7.svg)

## Separate work, span, and elapsed time

The controller admits a fresh run and records its ID, plan, validation rule, clock origin, pool policy, and deadline. While the run is open and the applicable start limit permits it, the controller records readiness when admission, receipt usability, or staged path selection supplies the required evidence. The readiness record names the qualifying evidence and time. Admission qualifies A and B. In the full-join plan, the second usable receipt qualifies J. The staged plan also requires a selected path. Cilk-2 illustrates the distinction between readiness and scheduling. The last argument makes a closure ready, then a scheduler selects work from a ready deque. [Cilk-2 join counter and scheduler](https://www.usenix.org/legacy/publications/library/proceedings/ana97/full_papers/blumofe/blumofe_html/node2.html)

When work becomes ready or a slot is released, the scheduler checks eligibility and time limits against the live run. It atomically reserves a free slot for an eligible attempt without a reservation, records the grant, and dispatches it. A full pool leaves the attempt ready and records the capacity block. At the worker's start gate, the authority rechecks the open run, time limits, eligibility, and matching unused reservation. An authorized start opens service and marks the reservation running. A declined dispatch creates no service interval and issues no release.

A matching completion or confirmed cancellation closes service and releases the running reservation once, even after run closure. A successful end can produce a branch receipt, candidate, or join result. A delivered branch receipt becomes usable only in an open run before its deadline, after the controller matches it to the expected attempt and validates it. Usability satisfies the dependency and prompts a readiness or path decision. An invalid or undelivered receipt leaves its dependency pending. A first delivery after closure can inform diagnosis.

The verifier can bind acceptance before 15 seconds while the run is open if the legal final attempt used both required usable receipts and its result passes validation. It records those IDs, the attempt ID, validation result, controller time, and event order. After closure it declines a presented result under the recorded disposition.

For the fixed full-join graph, let W be required work in slot-seconds, S the service-only span in seconds, and P the number of identical slots. Successful elapsed time is at least `max(S, W/P)` seconds. Each dependency path executes in order, and P slots supply at most P slot-seconds of required service per elapsed second through acceptance. This is the weighted-duration derivation of the two lower bounds for a unit-time graph. [Blumofe and Leiserson, §2, p. 725](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf#page=6)

The reference requires 12 slot-seconds of service. Its span is `max(6, 4) + 2 = 8` seconds on A and J, and two slots attain it. B has 2 seconds of slack. Shortening B alone leaves acceptance at 8. Shortening A by up to 2 seconds advances acceptance by the same amount. Once A and B tie, shortening either alone leaves the other controlling.

The resource owner can configure two slots for the roots or make them share one. With one slot the first change is at admission. B stays ready without a grant. A's release at 6 permits B to serve from 6 to 10, then J accepts at 12. The service span stays at 8 seconds and the work at 12 slot-seconds. B's 6-second wait consumes 2 seconds of slack and adds 4 seconds to delivery. Match B's block to A's occupancy and release, then B's grant and start and J's acceptance. If overlap changes service durations, measure those durations before applying the fixed-duration comparison.

![Both schedules require 12 slot-seconds and have an 8-second service span along A and J. With two slots, J accepts at 8 seconds. With one slot, B’s 6-second capacity wait consumes 2 seconds of slack and moves acceptance to 12.](../assets/entry-replays/latency-and-critical-paths/02-a3ca1456f1.svg)

## Apply the same start and deadline rules

Admission starts with no reservations and no terminal record. Every actual start uses a live reservation for the eligible attempt within its time limits. Atomic grants cap live reservations at pool capacity, and each reservation releases at most once. Closure or preparation cutoff atomically cancels and releases matching unused reservations. Running reservations settle on matching end or confirmed cancellation.

The authority checks the live disposition and its clock at every terminal bind. Valid terminal failure from a required step or verification can bind before 15 seconds. If the run is still open at or after 15 seconds, the authority binds expiry before processing a competing action, even if the timer is pending. The authority binds at most one terminal record per run. That record fixes the disposition and names the reason, any missing evidence, and any outstanding attempts. An expiry record includes both the deadline and actual bind time.

Suppose the last receipt becomes usable at 14.9 seconds and the scheduler grants J a slot immediately. Change only J's start request from 14.9 to 15. Expiry binds first, releases the unused grant, and leaves the declined start with no service interval. Match cancellation, release, and decline to the original reservation ID. If the start binds before 15, the reservation stays occupied until matching end or confirmed cancellation. A join result presented at 15 also encounters expiry first if the run is still open.

Hold the observation of a valid terminal failure at 14.99 seconds and move only its bind to 15. A bind before 15 yields failure. At 15 the first different successor is incomplete due to expiry, even with the timer pending. The earlier observation cannot change the deadline rule. Check its timestamp, the bind time and order, the single terminal record, and any matching reservation settlements.

![J receives reservation rJ at 14.9 seconds. A start at 14.9 opens service and keeps the slot occupied until matching service end or confirmed cancellation. Moving only the request to 15 makes expiry bind first, release the unused reservation once, and leave the declined start without a service interval.](../assets/entry-replays/latency-and-critical-paths/03-3557a999f9.svg)

## Move only eligible join work earlier

The workflow designer can wait for both receipts to run the full join or allow private preparation from B's receipt alone. Private preparation can overlap A if B's receipt is usable and a slot is free.

With two slots, B's usable receipt first makes preparation ready at 4 seconds, and B's release allows it to start while A runs. While the run is open before its deadline and preparation is pending, a timely candidate matching its attempt and B's receipt settles preparation as available. A reported preparation failure or a cutoff with no qualifying candidate settles it as unavailable. In a start-gate check, suppose B's receipt first qualifies preparation for an immediate grant at 5.9 seconds. A start request at 6 is declined. The cutoff releases the unused reservation once. The grant, cutoff, release, and decline identify that reservation.

The verifier may bind one path only after both receipts are usable and preparation has settled, while the run is open before its deadline. If A's receipt becomes usable first at 6, the path remains unbound while preparation is pending. The selection names both receipt IDs and either the compatible candidate ID or the reason for choosing the full join. A late candidate leaves the settled status and selected path fixed.

| Two-slot schedule | Deciding event | Acceptance | Recorded work |
| --- | --- | ---: | ---: |
| Full join | A's receipt qualifies J at 6 seconds | 8 s | 12 slot-seconds |
| Timely compatible candidate | Settlement and compatibility qualify the short join at 6 seconds | 7 s | 13 slot-seconds |
| Only candidate delivery moves past cutoff | Cutoff first settles preparation as unavailable at 6 seconds, with its service complete and slot already released | 8 s | 14 slot-seconds |
| Timely candidate with an incompatible assumption about A | The verifier selects the full join at 6 seconds with the same receipt IDs and delivery times | 8 s | 14 slot-seconds |

A delay in the verifier's selection alone can erase the gain. If both receipts are usable and a timely candidate has settled preparation by 6 but the verifier selects at 7, the first change at 6 is settled preparation with the path still unbound. With the same compatible candidate, the short join first becomes eligible at 7 and accepts at 8. With one slot, B first becomes usable at 10, after cutoff, so preparation never starts and the full join accepts at 12. Check ordered receipt usability, candidate settlement, cutoff, selection, and readiness records. The final attempt and acceptance confirm the selected path and receipt IDs. Count any discarded preparation through its matching service end.

<a id="locate-the-controlling-wait"></a>

![Preparation runs from 4 to 6 seconds and releases its slot in both cases. At 6 seconds the controller processes deliveries already present in the input phase before cutoff closes it. With both receipts usable, a matching, compatible candidate processed in that phase enables acceptance at 7 seconds with 13 slot-seconds. Delivery after the phase closes leaves preparation unavailable. The full join accepts at 8 with 14 slot-seconds, including the completed preparation.](../assets/entry-replays/latency-and-critical-paths/04-3acca7c5d9.svg)

## Controlled measurements

Use work and span to bound the fixed service graph. To explain observed elapsed time, match admission and disposition with readiness and prerequisite IDs, grant or block, actual start, service end, release, and receipt usability. Every quantified wait needs matched endpoints on a comparable time basis. Capacity attribution also needs occupancy or a recorded block showing that the eligible attempt could not get a slot. Use one monotonic clock or verified alignment with uncertainty bounds. Causal order and clock alignment require different evidence. OpenTelemetry supports links within and across traces and named events with timestamps and optional attributes. Record the identities and clock provenance at the relevant boundaries. [Lamport, pp. 558–559 and 562–563](https://lamport.azurewebsites.net/pubs/time-clocks.pdf) · [OpenTelemetry links](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links) · [OpenTelemetry events](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#add-events)

Suppose a coarse trace shows B usable at 10 seconds and J accepted at 12. Correlating the boundary records distinguishes waits that the coarse trace combines. With one slot, B is ready at zero and stays blocked until A releases at 6. That evidence supports testing capacity. In a separate two-slot run where B needs A's receipt, B first becomes ready at 6 and gets an immediate grant. That evidence supports checking what B could legally do earlier. A grant-to-start gap locates dispatch delay. An end-to-usability gap locates handoff and consumer validation delay. Close the diagnosis with acceptance naming both receipts. Leave the cause unresolved when the records or clock bounds allow both explanations.

**Proposed handoff check.** Keep the two-slot full join and delay only B's receipt usability to 7. The first change is at 4, when B ends and releases its slot and the dependency stays pending. J is ineligible at 6, starts at 7, and accepts at 9. Required work stays at 12 slot-seconds and span at 8 seconds. Match B's end, release, and usability to J's readiness, start, and single acceptance naming both receipts. A start before B's receipt becomes usable would violate eligibility.

The illustrative schedules follow from the stated durations and rules. DistServe supplies a separate measured example. For OPT-175B on ShareGPT, Figure 10(a) reports shares of summed request time across prefill queueing, prefill execution, transmission, decoding queueing, and decoding execution. [DistServe v3, §6.3, Figure 10(a)](https://arxiv.org/html/2401.09670v3#S6.SS3)

In a proposed intervention comparison, hold offered inputs, load, admission policy, validation, and deadline fixed. Change the implicated boundary and report latency among verified runs, failure and expiry fractions over all offered runs, admission rejections, actual service consumed, and timing uncertainty.

![Both traces show B usable at 10 seconds and J accepted at 12. With one slot, B is ready at admission and waits for A’s slot release. With two slots and an A receipt prerequisite, B first becomes ready at 6 and gets an immediate grant. The earlier readiness, release, and receipt records distinguish the two waits.](../assets/entry-replays/latency-and-critical-paths/05-66b4bf0d63.svg)

## References

- Blumofe and Leiserson, *Scheduling Multithreaded Computations by Work Stealing*, JACM 46(5), 1999. Section 2 defines the unit-time graph and readiness on pp. 723–724 and gives both lower bounds on p. 725. [Section 2, p. 725](https://www.cs.utexas.edu/~venkatar/sys_perf_analysis/ws_theory.pdf#page=6)
- Blumofe and Lisiecki, *Adaptive and Reliable Parallel Computing on Networks of Workstations*, USENIX Annual Technical Conference, 1997, pp. 133–148. See the join counter and ready-deque selection. [The Cilk language and work-stealing scheduler](https://www.usenix.org/legacy/publications/library/proceedings/ana97/full_papers/blumofe/blumofe_html/node2.html)
- OpenTelemetry Specification v1.49.0, Tracing API. [Specifying links](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#specifying-links) · [Add Events](https://github.com/open-telemetry/opentelemetry-specification/blob/v1.49.0/specification/trace/api.md#add-events)
- Lamport, *Time, Clocks, and the Ordering of Events in a Distributed System*, CACM 21(7), 1978. See The Partial Ordering and Physical Clocks, conditions PC1 and PC2. [Paper](https://lamport.azurewebsites.net/pubs/time-clocks.pdf)
- Zhong et al., *DistServe*, arXiv:2401.09670v3, 6 June 2024. [Section 6.3, Figure 10(a)](https://arxiv.org/html/2401.09670v3#S6.SS3)

---

[Profile](../README.md) · [All notes](../notes.md) · [Optimization](../README.md#optimization)
