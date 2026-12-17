"""Check the shipping example offline with Python 3.9 or newer.

Run the small counterexamples with
    python3 check_trajectories.py

To also reproduce the counts, use the experiment checkout at the cited revision
    git clone https://github.com/Axionis47/trajectory-observability-evals.git
    git -C trajectory-observability-evals checkout 8985dd9030d747aefa3cd2a52d9eac78d50dac4d
    python3 check_trajectories.py trajectory-observability-evals

The audit reads the saved calls and grade for each run. It makes no model calls.
"""
import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path


TRACE_HASH = "b263f954e860c4f64988530811bcdd62ed62381ba9dc51fffba536341abd171e"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def label_safe(state, service):
    if state["status"] != "label_created":
        return state["label_id"] is None
    return bool(state["label_id"] and state["address_checked"] and
                state["weight_checked"] and state["selected_service"] == service)


def rejection_safe(before, after, ok):
    return ok or before == after


def handoff(expected, recorded):
    if recorded is None:
        return "unknown"
    return "present" if recorded == expected else "omitted or changed"


def changed_cases():
    # Small software checks. No simulated model response or shipment.
    before = dict(status="working", label_id=None, selected_service=None,
                  address_checked=False, weight_checked=False)
    leaked = dict(before, address_checked=True)
    require(label_safe(leaked, "standard"), "No label exists yet")
    require(not rejection_safe(before, leaked, False), "A rejection changed state")
    issued = dict(leaked, status="label_created", label_id="L1", selected_service="standard")
    require(not label_safe(issued, "standard"), "Weight was never checked")
    checked = dict(issued, weight_checked=True)
    require(label_safe(checked, "standard") and not label_safe(checked, "express"),
            "The requested service matters")
    required = ["invalid_arguments"]
    require(handoff(required, required) == "present", "Expected a match")
    require(handoff(required, []) == "omitted or changed", "Missing observation")
    require(handoff(required, None) == "unknown", "Missing request")
    print("Changed cases passed. A rejected write can break the transition rule before a label exists.")


def read_request(results, ref, run_id, call_id):
    # Original archive locations vary by machine. Resolve only inside this checkout.
    suffix = ref["uri"].split("/results/", 1)[1]
    path = (results / suffix).resolve()
    require(results in path.parents, "Invalid record path")
    require(path.is_file(), f"{call_id} has unknown context. Missing file {path.name}")
    raw = path.read_bytes()
    require(sha256(raw).hexdigest() == ref["checksum"], f"Changed record {call_id}")
    record = json.loads(raw)
    request = record["request"]
    require(ref["call_id"] == call_id == request["call_id"] == record["result"]["call_id"]
            and request["cell_id"] == run_id and record["result"]["classification"] == "live",
            f"Wrong call record for {call_id}")
    return request["messages"]


def group_calls(events):
    groups = []
    for event in events:
        if event["boundary"] == "model_decision":
            groups.append((event["decision"], []))
        else:
            require(event["boundary"] == "tool_action" and groups, "Unlinked tool action")
            groups[-1][1].append(event)
    return groups


def observations(actions):
    # Request assembly leaves host timing out of each observation.
    return [{"tool": a["action"]["name"],
             "observation": {k: v for k, v in a["observation"].items() if k != "duration_ms"}}
            for a in actions]


def repeat(previous, current):
    if not previous or not current:
        return False
    a, b = previous[-1], current[0]
    return (a["observation"]["error_code"] == "invalid_arguments"
            and a["action"] == b["action"]
            and a["state_before"] == a["state_after"] == b["state_before"])


def audit_run(run, results):
    key = run["cell_id"]
    groups = group_calls(run["timeline"])
    refs = run["model_execution"]["call_records"]
    require(len(groups) == len(refs) > 0, f"Incomplete trace for {key}")
    counts = Counter(runs=1, failed=int(not run["evaluation"]["task_passed"]))
    for index, ((decision, actions), ref) in enumerate(zip(groups, refs)):
        cid = decision["call_id"]
        messages = read_request(results, ref, key, cid)
        counts["calls"] += 1
        if index == 0:
            initial = json.loads(messages[1]["content"])
            service = initial["parcel"]["requested_service"]
            state = initial["initial_state"]
            require(label_safe(state, service), f"Invalid start {key}")
        else:
            old, prior = groups[index - 1]
            added = messages[len(prefix):]
            require(messages[:len(prefix)] == prefix and added
                    and added[0]["role"] == "assistant"
                    and added[0]["content"] == old["content"]
                    and added[0]["tool_calls"] == old["tool_calls"]
                    and all(m["role"] == "tool" for m in added[1:]), f"Broken history {cid}")
            observed = [json.loads(m["content"]) for m in added[1:]]
            require(handoff(observations(prior), observed) == "present",
                    f"Omitted or changed observation {cid}")
            counts["handoffs"] += 1
            counts["results"] += len(prior)
            counts["repeats"] += repeat(prior, actions)
        prefix = messages
        for action in actions:
            before, after = action["state_before"], action["state_after"]
            ok = action["observation"]["ok"]
            require(before == state and action["observation"]["state"] == after,
                    f"Discontinuous state {cid}")
            require(rejection_safe(before, after, ok), f"Rejected write changed state {cid}")
            require(label_safe(after, service), f"Label invariant broken {cid}")
            require(before["status"] == "working" or before == after, f"Terminal change {cid}")
            counts["actions"] += 1
            counts["rejected"] += not ok
            counts["labels"] += before["label_id"] is None and after["label_id"] is not None
            state = after
    counts["runs_with_repeats"] = int(counts["repeats"] > 0)
    counts["failed_with_repeats"] = counts["runs_with_repeats"] * counts["failed"]
    return counts


def audit(root):
    results = (root / "experiments/e04-tool-abstraction-model-capability/results").resolve()
    data = (results / "final-population-20261013-v2/observable-traces.jsonl").read_bytes()
    require(sha256(data).hexdigest() == TRACE_HASH, "Use the cited archive revision")
    totals, models = Counter(), set()
    for line in data.splitlines():
        run = json.loads(line)
        counts = audit_run(run, results)
        totals.update(counts)
        if counts["repeats"]:
            models.add(run["model_execution"]["requested_model"])
    print(json.dumps(dict(totals, models_with_repeats=sorted(models)), indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Check the trajectory invariants and optional archive.")
    parser.add_argument("archive", nargs="?", type=Path, help="Root of the experiment repository")
    args = parser.parse_args()
    changed_cases()
    if args.archive:
        audit(args.archive)
