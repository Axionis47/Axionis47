# Tool reachability

[Back to the chapter](README.md)

Fix the initial state, provisioned capabilities, actor, allowed transitions, and acceptance condition. Treat each permitted operation as a transition from a state under its actual preconditions. A goal is reachable when at least one legal trajectory reaches an accepted state. A bounded search can establish what was reachable within its bound. State any completeness assumption before reporting global reachability. Track outside actions and approvals as dependencies with their own eligibility and owner.

Compare reachability before model performance. A change in reachable outcomes calls for inspecting the tool vocabulary or authority. A change in path length can alter the number of round trips, intermediate writes, and opportunities for recovery. When paths stay available but accepted trajectories fall, inspect tool exposure, arguments, observations, and stopping. Compare both useful and prohibited reachable effects, including the effects of legal calls in sequence. [Tool measurement](tool-measurement.md) · [Authority and effects](../03-evals-and-guardrails/guardrails.md#authority-and-effects)
