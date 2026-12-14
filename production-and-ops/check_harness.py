"""Run python3 check_harness.py beside harness.py using Python 3.10 or later."""
import json
from pathlib import Path
import re
import unittest
from unittest.mock import patch

import harness as h


class HarnessTests(unittest.TestCase):
    def test_bare_call(self):
        r = h.run("bare")
        self.assertEqual((r["model_calls"], r["service_reads"], r["verified"]), (1, 0, False))
        self.assertEqual(r["events"][0]["model_input"]["tools"], [])

    def test_same_services_and_matched_results(self):
        for mode, calls, pairs in [("rule", 2, ["C1"]), ("model", 3, ["C1", "C2"])]:
            r = h.run(mode)
            self.assertEqual((r["model_calls"], r["service_reads"]), (calls, 2))
            self.assertTrue(r["verified"])
            self.assertEqual(r["answer"], "Shipment T9 is in transit.")
            requests = [e["service_request"] for e in r["events"] if "service_request" in e]
            self.assertEqual(requests, [
                {"service": "orders", "args": {"account": "A7", "order_id": 42}},
                {"service": "carrier", "args": {"tracking_id": "T9"}}])
            models = [e for e in r["events"] if "model_input" in e]
            for i, call_id in enumerate(pairs):
                sent = models[i+1]["model_input"]
                self.assertEqual(sent["call"], models[i]["model_output"])
                self.assertEqual(sent["call"]["call_id"], call_id)
                self.assertEqual(sent["result"]["call_id"], call_id)
                self.assertNotIn("account", json.dumps(sent))

    def test_process_replacement_preserves_results_and_limits(self):
        for mode in ("rule", "model"):
            r = h.run(mode, switch=True)
            self.assertEqual(r, h.run(mode))
            saved = r["events"][2]["checkpoint"]
            self.assertEqual((saved["calls_left"], saved["reads_left"]), (2, 1))
            self.assertEqual(saved["order"]["shipments"][0]["tracking_id"], "T9")
            self.assertEqual(h.run(mode, "one-read", True)["service_reads"], 1)

    def test_missing_order_blocks_resume(self):
        for mode in ("rule", "model"):
            r = h.run(mode, "missing-order", True)
            self.assertEqual((r["model_calls"], r["service_reads"]), (1, 1))
            self.assertEqual(r["reason"], "missing or wrong order")

    def test_missing_and_mismatched_tracking_ids(self):
        for mode in ("rule", "model"):
            self.assertEqual(h.run(mode, "no-id")["service_reads"], 1)
            r = h.run(mode, "wrong-id")
            self.assertEqual(r["reason"], "wrong carrier reply")
            self.assertEqual(r["model_calls"], 1 if mode == "rule" else 2)
            self.assertEqual(r["events"][-1]["service_reply"]["tracking_id"], "T8")

    def test_status_omitted_even_if_the_model_guesses_correctly(self):
        original = h.scripted_model

        def guess(request):
            if request["tools"]:
                return original(request)
            return {"answer": "Shipment T9 is in transit."}

        with patch.object(h, "scripted_model", guess):
            for mode in ("rule", "model"):
                r = h.run(mode, "hidden")
                self.assertEqual(r["events"][-2]["service_reply"]["status"], "in transit")
                self.assertNotIn("status", r["events"][-1]["model_input"]["result"])
                self.assertEqual(r["reason"], "missing or mismatched evidence")

    def test_split_order(self):
        for mode in ("rule", "model"):
            self.assertEqual(h.run(mode, "item")["answer"], "Shipment T9 is in transit.")
            self.assertEqual(h.run(mode, "ambiguous")["service_reads"], 1)
        self.assertEqual(h.run("rule", "description")["reason"], "Which item do you mean?")
        self.assertEqual(h.run("model", "description")["answer"], "Shipment T9 is in transit.")

    def test_proposal_and_service_denial(self):
        for mode in ("rule", "model"):
            self.assertEqual(h.run(mode, "bad-proposal")["service_reads"], 0)
            denied = h.run(mode, "forbidden")
            self.assertEqual((denied["service_reads"], denied["reason"]), (1, "order access denied"))
        for change in ({"tool": "unknown"}, {"args": {"order_id": True}}, {"call_id": ""}):
            call = {"call_id": "C1", "tool": "lookup_order", "args": {"order_id": 42}, **change}
            with self.assertRaises(h.Stop):
                h.validate(call, "lookup_order")

    def test_wrong_shipment_proposal_never_reaches_the_carrier(self):
        original = h.scripted_model

        def wrong(request):
            proposal = original(request)
            if proposal.get("tool") == "track":
                proposal["args"]["tracking_id"] = "T4"
            return proposal

        with patch.object(h, "scripted_model", wrong):
            for scenario in ("normal", "item"):
                r = h.run("model", scenario)
                self.assertEqual((r["service_reads"], r["reason"]), (1, "tracking ID outside request"))

    def test_unsupported_answer_is_blocked(self):
        original = h.scripted_model

        def incorrect(request):
            if request["tools"]:
                return original(request)
            return {"answer": "Shipment T9 is delivered."}

        with patch.object(h, "scripted_model", incorrect):
            for mode in ("rule", "model"):
                self.assertEqual(h.run(mode)["reason"], "unsupported answer")

    def test_trace_examples_match_the_page(self):
        page = Path(__file__).with_name("harness.md")
        if not page.is_file():
            self.skipTest("Download harness.md beside these scripts to compare its JSON.")
        blocks = re.findall(r"```json\n(.*?)\n```", page.read_text(encoding="utf-8"), re.S)
        self.assertEqual(len(blocks), 6)
        examples = []
        for mode in ("bare", "rule", "model"):
            for event in h.run(mode)["events"]:
                examples.extend([event, *event.values()])
        for block in blocks:
            self.assertIn(json.loads(block), examples)


if __name__ == "__main__":
    unittest.main(verbosity=2)
