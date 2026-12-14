# The agent harness

The agent asks the publisher to make revision B of a guide live. The request times out. Should the agent try again?

**Stop sending requests. Keep the publication ID.** The publisher may have made B live and lost the reply. If it can send confirmation later, the agent can recover the answer without publishing twice.

The **harness** is the software around the model that decides which actions can run, remembers what happened and checks whether the user’s goal was met. Here it has to make two decisions at different times. When should it stop acting? When can it report success?

## Who decides what happens next?

- **One run** starts when the harness accepts the user’s request and ends when it records an outcome. While it waits for evidence, the run stays open.
- **One publication** is the change the user requested. The harness gives it a unique ID before sending it. A **receipt** is the publisher’s confirmation that this ID made a particular revision live.

Revision A is live. The user has authorized B. The link checker says “All links passed.” Only the checker knows which revision it tested. The harness gives the model that message, the goal and a limit of **three tool calls**. The contents of both revisions stay fixed.

Each request the harness sends to a tool uses one call. Watch how the remaining budget changes as evidence comes in.

| Tool call | What the harness learns | Left |
| --- | --- | ---: |
| Fetch report | A passed. B still needs a check. | 2 |
| Check B | B passed. The release can proceed. | 1 |
| Publish B | The reply timed out. | 0 |

One model call can request the report. If the model must decide what to do with it, the harness puts “A passed” and the two remaining calls into its next input. That creates a loop. If the rule is simply “check B when the report covers A,” code can take that step directly. Once B passes, code can request publication too.

The publisher checks the report for B and the user’s permission again as it makes the change. If permission has been withdrawn, it refuses and A stays live. A failed check or a refusal ends the run. A publication attempt ends tool use even if a call remains.

The timeout leaves the harness with **zero calls and an open question**. For this example, success requires the harness to record a matching receipt for B **before 60 seconds** have elapsed since intake. At 60 seconds the harness closes any open run. If it never sent the request, the run is incomplete. If it sent the request but lacks a receipt, publication is unconfirmed.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/harness/01-dark.png">
  <img width="640" src="../assets/harness/01-light.png" alt="With a pass for A and two tool calls left, the model or a fixed rule can choose to check B. A pass for B lets the harness spend its final call on publication. The timeout leaves publication unconfirmed.">
</picture>

## What survives a change of worker?

Suppose one worker checks the links and another handles publication. The **handoff** succeeds when the worker responsible for publishing reads the passing report for B. Putting the report on a queue proves only that someone sent it.

The harness saves the assigned worker and a version number in the run record. Reassigning the work changes both together. What the replacement needs depends on whether publication has started.

**Before the send**, the replacement must read B’s report itself. Just before sending, the harness checks the assignment, the record version and the report that worker read. In the same step it checks that the deadline is still ahead, a call remains and nobody has started publication. If those checks pass, it saves publication ID `P8` as pending and spends the last call to send the request once. An old worker’s copy can no longer authorize a send.

**After the send**, the replacement inherits `P8`, zero calls and the original deadline. It waits for the publisher to confirm that specific request.

At 20 seconds the reply times out. The publisher later sends a separate notice confirming that `P8` made B live. At 35 seconds the harness records success. In that single update it checks the current worker and record version, the pending ID, the revision and the deadline. An immediate reply passes through the same check. Once the run closes, a second copy changes nothing. The previous worker cannot close the run, even with the right receipt. A receipt for another publication of B leaves `P8` pending.

This run took **35 seconds** from intake to confirmation. Recovering the answer took **15 seconds** after the timeout. Those 15 seconds are already in the 35.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/harness/02-dark.png">
  <img width="640" src="../assets/harness/02-light.png" alt="P8 times out at 20 seconds. The current worker can record the matching receipt at 35 seconds, before the 60-second deadline. The previous worker cannot close the run. The 15 seconds of waiting are included in the 35 seconds.">
</picture>

## Did waiting help?

Replay ten eligible requests, each starting with a fresh copy of the guide. These are scripted cases. Keep the requests, tool limits, publisher actions and 60-second deadline fixed. Change only whether the harness closes the run at timeout or keeps listening for receipts.

One request gets no worker. Of the nine runs that start, eight complete the handoff. The other run stalls because only the previous worker read the report. Of the eight requests sent, six get immediate confirmations and two time out. One is `P8`. The other never reaches the publisher and gets no receipt.

Start with all ten requests, then narrow the count to see where the two designs differ.

| What counts? | Close at timeout | Wait |
| --- | ---: | ---: |
| Verified per eligible request | 6/10 | **7/10** |
| Verified per run started | 6/9 | **7/9** |
| Handoffs completed | 8/9 | 8/9 |
| Timeouts resolved by a receipt | 0/2 | **1/2** |
| Publications still unconfirmed | 2 | 1 |

**Both designs made seven guides live.** Waiting lets the harness prove one more success. If the notice first arrives at second 60, both designs verify six. Dropping unconfirmed runs from the totals would hide the cost of missing evidence.

Check the publisher’s history separately. Two copies of the same receipt describe one change. Two distinct changes recorded for `P8` reveal a duplicate, even if the harness counted the run once.

How much extra work is that seventh confirmation worth? Suppose the first design spends 12 credits across all ten requests, including unsuccessful work. It spends **12 ÷ 6 = 2 credits per verified run**. At **14 ÷ 7 = 2 credits per verified run**, the waiting design breaks even. Above 14, it verifies more requests at a higher cost per verified run.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/harness/03-dark.png">
  <img width="640" src="../assets/harness/03-light.png" alt="Each row shows the same ten requests. Seven guides go live in both. The harness verifies six if it closes at timeout and seven if it accepts the delayed receipt for P8 before 60 seconds.">
</picture>

## References

- [Run the example and seven checks](check_harness.py) with `python3 check_harness.py` beside [the tool simulation](check_loop.py) on Python 3.10 or later. The checks cover reassignment, timeouts, stale receipts, duplicate changes and the ten-request comparison. [One agent loop](one-loop.md#what-counts-as-done) shows the original timeout from the model’s point of view.
- [Function calling, the tool calling flow](https://developers.openai.com/api/docs/guides/function-calling/#the-tool-calling-flow) shows how the application executes a model’s request and supplies the result to a later call.
- [gRPC status codes, version 1.75.1](https://raw.githubusercontent.com/grpc/grpc/v1.75.1/doc/statuscodes.md) explains why a timeout can follow a successful change.
- [etcd transactions, version 3.6](https://etcd.io/docs/v3.6/learning/api/#transaction) shows how to compare stored values and versions in the same update. The publisher’s receipts and the deadline are assumptions of this example.
- [The Site Reliability Workbook, What to Measure](https://sre.google/workbook/implementing-slos/#what-to-measure-using-slis) explains why a count taken only at the backend can miss requests.
