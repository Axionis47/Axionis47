# One agent loop

[Profile](../README.md) · [All notes](../notes.md) · [Production and ops](README.md) · [Profile section](../README.md#production-and-ops)

<details>
<summary>On this page</summary>

- [What can the model tell from its input?](#what-can-the-model-tell-from-its-input)
- [Which paths can still reach the goal?](#which-paths-can-still-reach-the-goal)
- [What can another generation settle?](#what-can-another-generation-settle)
- [When does the next decision need the model?](#when-does-the-next-decision-need-the-model)
- [Which path costs less?](#which-path-costs-less)
- [What counts as done?](#what-counts-as-done)

</details>

“All links passed.” A language model sees that message alongside a request to publish revision B of a guide. Revision A is still live.

**Continue** · [Problem first](../problem-first.md) · [Agent harness](harness.md) · [Tools](../wrapping-layer/tools.md)

**Which revision passed?** One missing letter changes the next decision. If the report covers B, the agent can use it. If it covers A, publishing B would put an unchecked guide in front of readers.

## What can the model tell from its input?

The agent combines a large language model (LLM) with software that can act on its requests. The software gives the model the goal, the live revision, the short message and three available actions. It can fetch the report, check the links in a named revision, or request publication. The model can ask for one action at a time.

- **One turn of the loop** begins with a model response and ends with the next response. The work in between includes handling the first response and preparing the next input. Without a second response, the turn is incomplete.
- **One model call** pairs an input with the response the model generates. A single user request can take several model calls.
- **One tool call** counts here when the application sends a request to a function. Generating the request alone spends no tool call.
- **The state** includes which revision is live, which report the checker holds, what the application has learned, how many calls remain, whether publication is allowed and whether it has been confirmed.

In this case, the link checker holds a passing report for A. The links in B work too, but nobody has checked them yet. The two revisions and their internal links stay fixed, so a report for the right revision remains valid.

The application has permission to publish B. It tells the model it has **three tool calls** left. It must obtain a passing report for B before it can ask the publisher to act. A refusal, a failed check, the call limit or a publication attempt ends further action. The model can still give a final answer. Success requires confirmation from the publisher that this request made B live.

Now suppose the report already covers B. The first model input would be identical. The difference exists in the link checker’s records, outside the model’s view. Even a model that interprets every word correctly has no way to recover that missing letter from the message alone.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/one-loop/01-still.svg">
  <img src="../assets/one-loop/01.svg" alt="The checker could hold a pass for A or a pass for B. Both give the model the message “All links passed.” Only a report for B can support publishing B.">
</picture>

## Which paths can still reach the goal?

The **state space** is the set of possible situations. A can still be live while the application knows nothing about B, while it holds a passing report for B, or even after it has run out of calls. A description that records only the live revision would collapse those situations into one.

The model can generate a request to publish even when the evidence is missing. The application can refuse. Even a valid action can leave the goal out of reach.

With the old report for A, spending one call to fetch it leaves two. Checking B uses one. Publishing B uses the other. That sequence of states and actions is one **trajectory**, the path the agent actually takes.

Cut the limit to two calls and keep everything else fixed. Fetching the report and checking B now leave the agent holding exactly the evidence it needs, with **no call left to use it**. Checking B first preserves a path to publication in either case.

The starting input can shorten the path too. If the application already holds a trusted pass for B and includes it from the start, one call is enough.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/one-loop/02-still.svg">
  <img src="../assets/one-loop/02.svg" alt="Two tool calls with an old report for A. Fetching it then checking B leaves A live with zero calls left. Checking B first leaves one call to publish. B goes live on the second call.">
</picture>

## What can another generation settle?

With “A passed” in the input, the model can compare A with the target B. With only “passed,” it needs a way to find out more. Asking the same model to reconsider the same words gives it no new evidence about the report. Asking to check B settles the question that matters even if the old report stays unread.

**A tool request is itself generated output.** For these application functions, the developer supplies the names, descriptions and allowed inputs. The model generates small pieces of output, called tokens. Those pieces can form a sentence or a request to use a function.

Here is the first turn when the agent takes the longer path with three calls available. The function requests are shown in compact form.

| Step | What happens |
| --- | --- |
| First model response | The model generates `report()`. The report is still with the checker. |
| Application | The application allows the request, runs the function and receives “A passed.” Two calls remain. |
| Next model input | The application includes the goal, the earlier request, its result and the remaining allowance. |
| Second model response | The model generates `check(version="B")`. The check has yet to run. |

The developer chose the parameter name `version`. The model supplied the value `"B"` from the goal. The checker supplies the result only when the application runs the function. A model could also generate the words “B passed.” Those words carry no authority to publish.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/one-loop/03-still.svg">
  <img src="../assets/one-loop/03.svg" alt="The goal is to publish B. With three tool calls left, the model writes report(). The application runs it, leaving two. The checker returns “A passed.” The next input includes the goal, the request, that result and two remaining calls. The model writes check(version=&quot;B&quot;). That check has yet to run. Token groupings are illustrative.">
</picture>

## When does the next decision need the model?

The response asking to check B closes the first turn and opens the next. The application runs the check. This time the checker returns “B passed.” The model receives that result and proposes `publish(version="B")`.

This repeated use of reasoning, action and new observations is the idea behind **ReAct**. One way to test the model’s choice is to change just the result it receives. Return a pass for B on the first lookup and the model can skip the check. Return a pass for A and the same shortcut is unjustified.

Once a trusted pass for B is in hand, what judgment remains? The user already chose B and authorized publication. A fixed rule can request publication directly, saving one model call. It still spends a tool call. If the user instead asked whether the edits change the meaning of the guide, a link check would leave a question for the model to examine.

Both routes need the same safeguard. At the moment of release, the publisher checks that the report covers B and permission still holds. Revoke permission after the check and A stays live, whoever requested the release.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/one-loop/04-still.svg">
  <img src="../assets/one-loop/04.svg" alt="With a trusted pass for B and user authorization, either one model call or a fixed rule can request publication. Both spend one tool call. The publisher checks the report and permission at release. If both hold, B goes live. If permission was revoked, A stays live.">
</picture>

## Which path costs less?

With three calls available, both paths can finish. Looking up a report first buys a chance to skip an expensive check. How often does that bet need to pay off?

Suppose each model call takes one second, a report lookup takes one, a fresh link check takes ten and publication takes one. Nothing overlaps. In this comparison, each tool request comes from a separate model call. One final call reports the outcome. These are example times for successful runs.

| Path | Model calls | Tool time | Total |
| --- | ---: | ---: | ---: |
| Fetch a pass for B, publish | 3 | 2 s | **5 s** |
| Check B, publish | 3 | 11 s | **14 s** |
| Fetch a pass for A, check B, publish | 4 | 12 s | **16 s** |

Compared with checking immediately, each reusable report saves nine seconds. Each miss costs two. Across eleven requests, two hits save eighteen seconds and nine misses cost eighteen. **Looking first wins on average when more than two reports in eleven are reusable.**

That average matters only when both paths can finish. With two calls and an old report, inspection spends the last chance to check and publish. The cost of the wrong choice is a missed release.

<details>
<summary>Where the numbers come from</summary>

The path with the old report uses four model calls. They generate the lookup, the check, the publication request and the final answer. That is three completed loop turns, since adjacent turns share a response.

- **Reusable report** takes 3 + 1 + 1 = 5 seconds.
- **Fresh check** takes 3 + 10 + 1 = 14 seconds.
- **Old report** takes 4 + 1 + 10 + 1 = 16 seconds.

If a fixed rule requests publication on every successful path, each total falls by one second. The differences stay the same. To apply this comparison to a running system, measure the actual time of each step and how often the report can be reused.

</details>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/one-loop/05-still.svg">
  <img src="../assets/one-loop/05.svg" alt="Example times with up to three tool calls. Fetching a pass for B and publishing takes 5 seconds. Checking B and publishing takes 14. Fetching a pass for A, checking B and publishing takes 16. Each path includes one final model call. Looking first wins on average when more than two in eleven reports cover B.">
</picture>

## What counts as done?

Suppose the model asked to publish B, the publisher made it live, and the reply never arrived. The model’s next input says only that the request timed out.

The same input could follow a request that never reached the publisher. In one case readers see B. In the other they still see A. The agent has to stop in both cases with publication **unconfirmed**.

A confirmed refusal is different. It rules out a change by that request. A matching confirmation that B went live establishes success. If the reply is missing, a later check must identify what happened to that particular request before anyone decides to repeat it.

The first missing fact was which revision passed. The last is whether B went live. In both places, the best next step depends on who can supply the missing evidence. More confident wording from the model changes neither answer.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="../assets/one-loop/06-still.svg">
  <img src="../assets/one-loop/06.svg" alt="A starts live. In one possible run the publisher makes B live, but its reply is lost. In the other the request never reaches the publisher and A stays live. The model sees the same timeout in either case. Stop with publication unconfirmed and check that specific request before any retry.">
</picture>

## References

- [Executable example and six checks](check_loop.py) reproduce the possible paths, counts, timing assumptions, permission change and lost reply. Run `python3 check_loop.py` with Python 3.10 or later. Model responses are scripted.
- [ReAct, section 2](https://arxiv.org/html/2210.03629v3#S2) explains the connection between reasoning, actions and observations. The turn boundaries and action limits here are conventions for this example.
- [Tool use in Transformers](https://huggingface.co/docs/transformers/en/chat_extras) shows the generated tokens, the decoded request, the function result and the next generation. [Function calling](https://developers.openai.com/api/docs/guides/function-calling/) describes the division of work between the model and the application.
- [Status codes, version 1.75.1](https://raw.githubusercontent.com/grpc/grpc/v1.75.1/doc/statuscodes.md) explains how an operation can complete even if its caller receives a timeout.

---

[Profile](../README.md) · [All notes](../notes.md) · [Production and ops](../README.md#production-and-ops)
