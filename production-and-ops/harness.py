"""Offline order tracking. Run 'python3 harness.py rule' or 'python3 harness.py model'.

The model and both services are scripted. The JSON messages, validation,
call counts and optional handoff to another Python process are real.
"""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile

CASES = ("normal", "item", "description", "ambiguous", "no-id", "wrong-id",
         "missing-order", "hidden", "one-read", "forbidden", "bad-proposal")
QUESTIONS = {
    "item": "Where is item B7 in order 42?",
    "description": "Where are the shoes for wet weather in order 42?",
    "ambiguous": "Where is my item in order 42?",
}
TOOLS = {
    "delivery_status": {"order_id": "integer"},
    "lookup_order": {"order_id": "integer"},
    "track": {"tracking_id": "string"},
}


class Stop(Exception):
    """The run cannot justify an answer."""


def require(condition, reason):
    if not condition:
        raise Stop(reason)


# These functions stand in for the model and the two external services.
# None can inspect the harness's run record or trace.
def scripted_model(request):
    tools = request["tools"]
    result = request.get("result", {})
    if not tools:
        if "status" not in result:
            return {"answer": "I don't have the shipment status."}
        return {"answer": f"Shipment {result['tracking_id']} is {result['status']}."}
    name = tools[0]["name"]
    if name != "track":
        return {"call_id": "C1", "tool": name, "args": {"order_id": 42}}

    packages = result["shipments"]
    if len(packages) > 1:
        # One scripted interpretation, not a test of language understanding.
        question = request["question"]
        if "wet weather" in question:
            packages = [p for p in packages if p["name"] == "Rain boots"]
        else:
            packages = [p for p in packages if p["item_id"] in question]
    if len(packages) != 1:
        return {"clarify": "Which item do you mean?"}
    return {"call_id": "C2", "tool": "track",
            "args": {"tracking_id": packages[0].get("tracking_id")}}


def orders(args, case):
    if args != {"account": "A7", "order_id": 42}:
        return {"error": "order access denied"}
    boots = {"item_id": "B7", "name": "Rain boots", "tracking_id": "T9"}
    if case == "no-id":
        del boots["tracking_id"]
    packages = [boots]
    if case in QUESTIONS:
        packages.insert(0, {"item_id": "S2", "name": "Socks", "tracking_id": "T4"})
    return {"order_id": 42, "shipments": packages}


def carrier(args, case):
    tracking = args["tracking_id"]
    status = {"T9": "in transit", "T4": "delivered"}[tracking]
    return {"tracking_id": "T8" if case == "wrong-id" else tracking, "status": status}


def spend(state, key):
    require(state[key] > 0, f"no {key.replace('_', ' ')}")
    state[key] -= 1


def ask(state, events, tool=None, call=None, evidence=None):
    request = {"question": state["question"], "tools": []}
    if tool:
        request["tools"].append({"name": tool, "args": TOOLS[tool]})
    if call:
        request["call"] = call
        request["result"] = {"call_id": call["call_id"], **evidence}
    spend(state, "calls_left")
    reply = scripted_model(request)
    if state["case"] == "bad-proposal" and tool and not call:
        reply["args"]["order_id"] = 43
    events.append({"model_input": request, "model_output": reply})
    return reply


def read(state, events, service, args):
    spend(state, "reads_left")
    request = {"service": service, "args": args}
    handlers = {
        "orders": orders,
        "carrier": carrier,
    }
    handler = handlers[service]
    case = state["case"]
    reply = handler(args, case)
    events.append({"service_request": request, "service_reply": reply})
    require("error" not in reply, reply.get("error"))
    return reply


def validate(call, expected, previous_id=None):
    if "clarify" in call:
        raise Stop(call["clarify"])
    call_id = call.get("call_id")
    require(isinstance(call_id, str) and call_id and call_id != previous_id, "bad call ID")
    require(call.get("tool") == expected, "tool unavailable")
    args = call.get("args")
    require(isinstance(args, dict) and args.keys() == TOOLS[expected].keys(), "bad arguments")
    for key, kind in TOOLS[expected].items():
        require(type(args[key]) is {"integer": int, "string": str}[kind], "bad argument type")
    return args


def start(state, events):
    if state["mode"] == "bare":
        ask(state, events)
        raise Stop("no order evidence")
    name = "delivery_status" if state["mode"] == "rule" else "lookup_order"
    call = ask(state, events, name)
    args = validate(call, name)
    require(args["order_id"] == state["order_id"], "order outside request")
    order = read(state, events, "orders", {"account": state["account"], **args})
    require(order["order_id"] == state["order_id"], "wrong order")
    state.update(first_call=call, order=order, next="select")


def select(state, events):
    packages = state["order"]["shipments"]
    first = state["first_call"]
    require(any(p.get("tracking_id") for p in packages), "missing tracking ID")
    if state["mode"] == "rule":
        candidates = packages
        if state.get("item_id"):
            candidates = [p for p in packages if p["item_id"] == state["item_id"]]
        require(len(candidates) == 1, "Which item do you mean?")
        return first, candidates[0].get("tracking_id")
    call = ask(state, events, "track", first, state["order"])
    return call, validate(call, "track", first["call_id"])["tracking_id"]


def complete(state, events):
    require(state.get("next") == "select", "unexpected step")
    order = state.get("order")
    require(order and order.get("order_id") == state["order_id"], "missing or wrong order")
    require(state["reads_left"] > 0, "no reads left")
    call, tracking = select(state, events)
    allowed = [p.get("tracking_id") for p in order["shipments"]
               if not state.get("item_id") or state["item_id"] == p["item_id"]]
    require(tracking and tracking in allowed, "tracking ID outside request")
    reply = read(state, events, "carrier", {"tracking_id": tracking})
    require(reply.get("tracking_id") == tracking, "wrong carrier reply")
    require(reply.get("status"), "missing shipment status")
    state["carrier"] = reply

    # Project only the facts needed for this answer into a new model input.
    evidence = {"order_id": state["order_id"], **reply}
    if state["case"] == "hidden":
        del evidence["status"]
    answer = ask(state, events, call=call, evidence=evidence)
    sent = events[-1]["model_input"]["result"]
    require(sent.get("status") == reply["status"] and sent["tracking_id"] == tracking
            and sent["call_id"] == call["call_id"], "missing or mismatched evidence")
    expected = f"Shipment {tracking} is {reply['status']}."
    require(answer.get("answer") == expected, "unsupported answer")
    return expected


def resume(run_id):
    # Private temporary directory, one writer, no concurrent consumers.
    state = json.loads(Path(run_id + ".json").read_text(encoding="utf-8"))
    events = []
    try:
        require(state.get("run_id") == run_id, "wrong run")
        return {"events": events, "answer": complete(state, events)}
    except Stop as exc:
        return {"events": events, "reason": str(exc)}


def handoff(state):
    with tempfile.TemporaryDirectory() as directory:
        path = Path(directory, state["run_id"] + ".json")
        path.write_text(json.dumps(state), encoding="utf-8")
        data = subprocess.check_output(
            [sys.executable, str(Path(__file__).resolve()), "_resume", state["run_id"]],
            cwd=directory, text=True)
        return json.loads(data)


def run(mode, case="normal", switch=False):
    state = {"run_id": "R1", "mode": mode, "case": case,
             "question": QUESTIONS.get(case, "Where is order 42?"),
             "account": "A8" if case == "forbidden" else "A7", "order_id": 42,
             "calls_left": 3, "reads_left": 1 if case == "one-read" else 2}
    if case == "item":
        state["item_id"] = "B7"  # Exact item supplied by the application.
    events = []
    try:
        start(state, events)
        if case == "missing-order":
            del state["order"]
        events.append({"checkpoint": state.copy()})
        if switch or case == "missing-order":
            result = handoff(state)
            events.extend(result["events"])
            if "reason" in result:
                raise Stop(result["reason"])
            answer = result["answer"]
        else:
            answer = complete(state, events)
        outcome = {"verified": True, "answer": answer}
    except Stop as exc:
        outcome = {"verified": False, "reason": str(exc)}
    return {"events": events, "model_calls": sum("model_input" in e for e in events),
            "service_reads": sum("service_request" in e for e in events), **outcome}


if __name__ == "__main__":
    if sys.argv[1:] == ["_resume", "R1"]:
        print(json.dumps(resume("R1")))
    else:
        parser = argparse.ArgumentParser(description=__doc__)
        parser.add_argument("mode", nargs="?", default="rule", choices=["bare", "rule", "model"])
        parser.add_argument("--case", choices=CASES, default="normal")
        parser.add_argument("--handoff", action="store_true", help="resume in a fresh process")
        options = parser.parse_args()
        print(json.dumps(run(options.mode, options.case, options.handoff), indent=2))
