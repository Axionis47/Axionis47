# Request contract

[Back to the chapter](../README.md#the-model)

## What can the caller reconstruct?

Decide which boundary a later reader must reconstruct before treating two model attempts as equivalent. Record these building blocks.

- **Submission.** Attempt ID, endpoint, requested model, ordered input, response mode, tool declarations, and explicit settings.
- **Preparation.** The endpoint resolves references, model aliases, defaults, and overflow policy into the request used for generation.
- **Capability contract.** The effective rules for modalities, response modes, tools, and input and output limits under the resolved model revision.
- **Admission.** The endpoint's authoritative decision to admit the prepared request or report a rejection.
- **Manifest.** Attempt-bound evidence of the submission, effective preparation fields when known, and admission disposition.

The caller binds the ordered instructions, history, evidence, and declarations to a new attempt ID before sending. The endpoint can then expand referenced inputs, resolve a model alias, and apply defaults. Two identical submissions can point to different effective inputs if the reference can change. An identifier can stand in for the content when it resolves to the exact authorized version and preserves order. Top-level fields may have continuation rules of their own.

The endpoint checks the prepared request against the capability and size limits. The manifest keeps the exact submitted representation or immutable references that reproduce it, plus exposed or deterministically recoverable preparation details. Record whether any input was dropped and keep the response and disposition joined to the attempt. Where only the submission is visible, reconstruction stops at the submission boundary.

![The caller retains the submitted envelope, the endpoint prepares and admits it, and the manifest records effective fields as far as the evidence permits.](../assets/entry-replays/request-contract/01.gif)

<details>
<summary>Still frame</summary>

![The caller retains the submitted envelope, the endpoint prepares and admits it, and the manifest records effective fields as far as the evidence permits.](../assets/entry-replays/request-contract/01-still.png)

</details>

## What changes admission or replay?

### Route an input that will not fit

Let `n` be the token count after input expansion and before any trimming. Let `L` be the effective maximum for input with the output reservation fixed. Both attempts use the same model revision, tool definitions, and supported response mode. Assume the contract rejects overflow.

| Prepared size | Endpoint decision | Caller continuation |
| --- | --- | --- |
| `n = L` | Size check passes. Other admission rules still apply. | Wait for the response if the endpoint admits the attempt. |
| `n = L + 1` | Size check fails before generation. | Inspect the rejection cause and build a smaller request under a new attempt ID if the required evidence still fits. |

If the contract trims input instead, inspect which evidence survived preparation before relying on the result. If the evidence cannot fit, record the unmet requirement.

### Record what an alias leaves open

Hold the submitted alias and the actual prepared input fixed. With an attempt-bound revision receipt `v`, a reader can check the effective version and capability contract. Without it, the same retained record can be consistent with revisions `v` and `w`. The caller can reconstruct what it sent while effective model equality remains unresolved. A dated identifier on a later request cannot resolve the original alias by itself.

Preserve the original response to show what the caller received. Repeating the same effective input only reproduces that response under a separate execution and sampling guarantee.

**Next question.** Can the manifest still recover the exact authorized content after a linked history item expires?

![The same output reservation and supported mode remain fixed. Size L passes the fit check, while size L plus one fails before generation and can lead to a new attempt if evidence still fits.](../assets/entry-replays/request-contract/02.gif)

<details>
<summary>Still frame</summary>

![The same output reservation and supported mode remain fixed. Size L passes the fit check, while size L plus one fails before generation and can lead to a new attempt if evidence still fits.](../assets/entry-replays/request-contract/02-still.png)

</details>

## References

- [OpenAI Python v2.0.0 response creation parameters](https://raw.githubusercontent.com/openai/openai-python/v2.0.0/src/openai/types/responses/response_create_params.py). Defines continuation, instructions, defaults and overflow parameters.
- [GPT-4.1 model reference](https://developers.openai.com/api/docs/models/gpt-4.1). Lists dated model snapshots, aliases, and capabilities.
- [OpenAI Cookbook, reproducible outputs with seed](https://developers.openai.com/cookbook/examples/reproducible_outputs_with_the_seed_parameter). Describes best-effort consistency for the example API and models.
