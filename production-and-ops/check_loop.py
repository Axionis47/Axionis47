"""Small deterministic model of the paths in One agent loop. Run with python3 check_loop.py.

Model outputs here are scripted. Times are assumptions, never measurements.
"""
from dataclasses import dataclass, field
import unittest

SECONDS = {"model": 1, "report": 1, "check": 10, "publish": 1}


@dataclass
class Run:
    slots: int = 3
    report: str = "A"
    links_ok: bool = True
    authorized: bool = True
    live: str = "A"
    proof: str | None = None
    receipt: str | None = None
    status: str = "open"
    events: list[str] = field(default_factory=list)

    @property
    def seconds(self):
        return sum(SECONDS[e] for e in self.events)

    def generate(self, name, version=None):
        # A scripted stand-in for the output of one generation.
        self.events.append("model")
        return {"name": name, "arguments": {} if version is None else {"version": version}}

    def execute(self, proposal, *, reply="ok"):
        if self.status != "open" or self.slots == 0:
            raise RuntimeError("No further actions")
        name = proposal["name"]
        args = proposal["arguments"]
        if name not in ("report", "check", "publish") or args != (
            {} if name == "report" else {"version": "B"}
        ):
            self.status = "blocked"
            return
        if name == "publish" and self.proof != "B":
            self.status = "blocked"
            return
        self.events.append(name)
        self.slots -= 1
        if name == "report":
            self.proof = self.report
        elif name == "check":
            self.report = "B"
            self.proof = "B" if self.links_ok else None
            if not self.links_ok:
                self.status = "failed check"
        else:
            # The publisher checks its own records and live authority at the change.
            if not (self.authorized and self.report == "B" and self.links_ok):
                self.status = "denied"
                return
            if reply != "never reached publisher":
                self.live = "B"
            if reply == "ok":
                self.receipt = "B"
            self.status = "verified" if self.receipt == "B" else "unknown"
        if self.status == "open" and self.slots == 0:
            self.status = "incomplete"

    def follow(self, *, inspect=True, automatic=False, reply="ok"):
        if inspect:
            self.execute(self.generate("report"))
        if self.status == "open" and self.proof != "B":
            self.execute(self.generate("check", "B"))
        if self.status == "open":
            proposal = ({"name": "publish", "arguments": {"version": "B"}}
                        if automatic else self.generate("publish", "B"))
            self.execute(proposal, reply=reply)
        self.generate("answer")
        return self


class LoopTests(unittest.TestCase):
    def test_generation_does_not_execute(self):
        r = Run()
        proposed = r.generate("check", "B")
        self.assertEqual((r.slots, r.report, r.live), (3, "A", "A"))
        r.execute(proposed)
        self.assertEqual((r.slots, r.report, r.live), (2, "B", "A"))

    def test_serial_paths(self):
        for report, inspect, seconds, calls in [
            ("A", True, 16, 4), ("B", True, 5, 3),
            ("A", False, 14, 3), ("B", False, 14, 3)
        ]:
            r = Run(report=report).follow(inspect=inspect)
            self.assertEqual((r.seconds, r.events.count("model")), (seconds, calls))
            self.assertEqual((r.live, r.status), ("B", "verified"))

    def test_two_slots(self):
        slow = Run(slots=2).follow()
        self.assertEqual((slow.live, slow.status, slow.proof), ("A", "incomplete", "B"))
        self.assertEqual(Run(slots=2).follow(inspect=False).status, "verified")
        self.assertEqual(Run(slots=2, report="B").follow().status, "verified")

    def test_no_release_without_proof(self):
        r = Run()
        r.execute(r.generate("publish", "B"))
        self.assertEqual((r.live, r.status, r.slots), ("A", "blocked", 3))
        self.assertEqual(Run(links_ok=False).follow().status, "failed check")

    def test_automatic_release_still_checks_permission(self):
        self.assertEqual(Run().follow(automatic=True).seconds, 15)
        for automatic in (True, False):
            r = Run(authorized=False).follow(automatic=automatic)
            self.assertEqual((r.status, r.live), ("denied", "A"))

    def test_reply_missing(self):
        for reply, live in (("lost", "B"), ("never reached publisher", "A")):
            r = Run(slots=2).follow(inspect=False, reply=reply)
            self.assertEqual((r.status, r.receipt, r.live), ("unknown", None, live))
            with self.assertRaises(RuntimeError):
                r.execute({"name": "publish", "arguments": {"version": "B"}})


if __name__ == "__main__":
    unittest.main(verbosity=2)
