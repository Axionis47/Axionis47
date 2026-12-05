# Evaluation

A fluent answer can conceal an early contract failure. The revenue and multimodal cases below are constructed illustrations, not model outputs, evaluator scores, or measured runs.

Use an exact assertion when the outcome is observable and the criterion can be computed. For semantic claims, use a rubric that defines what evidence supports the conclusion and how to handle ambiguity. Both kinds of checks need an explicit acceptance criterion. The checks specific to a runtime gate are covered in [Guardrail measurement](guardrails.md#guardrail-measurement).

## Evaluation units

```text
Task REV-42: Q3 requested; selected source S-Q2-v1
One node: retrieve + assemble + answer + validate
```

Retrieval eligibility fails first in this fixture; acceptance later fails to catch it. Those are distinct contracts even when one final score says “wrong.” One LangGraph node could own all four operations; separate nodes could expose meaningful contracts at each transition. A single node with internal tool spans can preserve operational detail without turning every function into a workflow boundary. The choice depends on independent retries, ownership, and the failure question.

Node-level success can hide a bad retrieval; excessive splitting can add state and coordination overhead. Versioned datasets and cases need entity, quarter, source eligibility, and critical slices. Fault-localization accuracy, missing observations, retry behavior, and end-to-end acceptance would show whether finer granularity helps. Good local checks cannot establish that the entire path respected permissions.

## Rubrics and multimodal evidence

```text
Image INV-42: total legible; vendor stamp ambiguous
Audio A42: words clear; speaker identity disputed
```

An image invoice has a legible total but an ambiguous vendor stamp. Exact amount matching can check extraction; a human-calibrated rubric can assess whether vendor identity is supported. In audio, correct words do not guarantee correct speaker attribution. A model judge may favor a plausible description while humans mark the identity uncertain.

[Google's evaluation overview describes managed evaluation mechanisms](https://cloud.google.com/vertex-ai/generative-ai/docs/models/evaluation-overview), not validation of a task-specific rubric. Human review and model judging can complement each other, but shared bias or unclear criteria can make both wrong. Source-region references, calibration labels, disagreement by slice, and grader versions would indicate whether to revise the rubric before trusting aggregate scores.

## Regression and rollout

```text
Release R8: aggregate acceptance rises
Critical slice: tenant A answer cites tenant B source
```

A new release improves most revenue cases but exposes another tenant's source in one answer. An overall acceptance threshold can track broad change; a separate access invariant should block that release regardless of the average. CI can preserve the leaking case and contract check. Staged rollout can reveal workload and operational failures absent from the dataset.

CI success is bounded by coverage; a quiet rollout can reflect limited exposure. Versioned critical-slice results, access-denial evidence, observed workload, rollback readiness, and reported missing or inconclusive cells would change confidence. Trace redaction, access, retention, and deletion also need checks, since diagnostic evidence can itself leak sensitive information.
