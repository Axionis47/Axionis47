"""Run python3 check_harness.py alongside check_loop.py. All cases and times are scripted."""
from dataclasses import dataclass, field
from fractions import Fraction
import unittest

from check_loop import Run


@dataclass(frozen=True)
class Receipt:
    """An authenticated notice from the publisher in this example."""
    operation: str
    revision: str
    commit: str


@dataclass
class Harness:
    case: int
    loop: Run = field(default_factory=Run)
    owner: str = "first"
    version: int = 1
    operation: str | None = None
    handoff: bool = False
    timed_out: bool = False
    outcome: str = "open"
    verified_at: int | None = None

    def transfer(self, worker):
        if self.outcome not in ("open", "ready", "pending"):
            return
        self.owner = worker
        self.version += 1

    def check_links(self):
        if self.outcome != "open":
            raise RuntimeError("Run already started")
        r = self.loop
        r.execute(r.generate("report"))
        r.execute(r.generate("check", "B"))
        self.outcome = "ready" if r.status == "open" and r.proof == "B" else "blocked"

    def submit(self, worker, expected_version, consumer, *, second=14, reply="ok", wait=True):
        """Check the worker and its handoff at the serialized decision to send."""
        r = self.loop
        if second >= 60:
            self.deadline()
            return False
        if (self.outcome != "ready" or self.operation is not None or r.slots < 1
                or (worker, expected_version) != (self.owner, self.version)
                or consumer != worker or r.proof != "B"):
            return False
        self.handoff = True
        self.operation = f"P{self.case}"
        self.outcome = "pending"
        self.version += 1
        r.execute({"name": "publish", "arguments": {"version": "B"}}, reply=reply)
        if r.status == "denied":
            self.outcome = "denied"
        elif r.status == "verified":
            self.confirm(Receipt(self.operation, r.receipt, "c1"), self.owner, self.version, second + 1)
        else:
            self.timed_out = True  # At second 20, no usable reply.
            if not wait:
                self.outcome = "unconfirmed"
        return True

    def start(self, *, consumer="first", reply="ok", wait=True):
        self.check_links()
        if not self.submit(self.owner, self.version, consumer, reply=reply, wait=wait):
            self.outcome = "blocked"

    def confirm(self, receipt, worker, expected_version, second):
        """One serialized store decision. No tool runs during confirmation."""
        if (self.outcome != "pending" or second >= 60
                or (worker, expected_version) != (self.owner, self.version)
                or (receipt.operation, receipt.revision) != (self.operation, "B")):
            return False
        self.outcome = "verified"
        self.verified_at = second
        self.version += 1
        return True

    def deadline(self):
        if self.outcome == "pending":
            self.outcome = "unconfirmed"
        elif self.outcome in ("open", "ready"):
            self.outcome = "incomplete"


def replay(wait, arrival=35):
    # Cases 1 to 6 get an immediate reply. Case 10 never gets a worker.
    cases = {i: Harness(i) for i in range(1, 10)}
    for i in range(1, 7):
        cases[i].start()
    cases[7].check_links()
    cases[7].transfer("replacement")
    if not cases[7].submit("replacement", cases[7].version, consumer="first"):
        cases[7].outcome = "blocked"
    cases[8].start(reply="lost", wait=wait)
    cases[9].start(reply="never reached publisher", wait=wait)
    late = cases[8]
    late.transfer("replacement")
    late.confirm(Receipt("P8", "B", "c1"), late.owner, late.version, arrival)
    for case in cases.values():
        case.deadline()
    return [cases.get(i) for i in range(1, 11)]


def counts(offers):
    runs = [r for r in offers if r is not None]
    verified = [r for r in runs if r.outcome == "verified"]
    return (len(offers), len(runs), sum(r.handoff for r in runs),
            sum(r.timed_out for r in runs), sum(r.timed_out for r in verified),
            len(verified), sum(r.outcome == "unconfirmed" for r in runs))


class HarnessTests(unittest.TestCase):
    def test_same_requests_same_writes(self):
        stop, wait = replay(False), replay(True)
        self.assertEqual(counts(stop), (10, 9, 8, 2, 0, 6, 2))
        self.assertEqual(counts(wait), (10, 9, 8, 2, 1, 7, 1))
        for runs in (stop, wait):
            self.assertEqual(sum(r.loop.live == "B" for r in runs if r), 7)
            self.assertEqual([r.loop.events.count("publish") for r in runs if r],
                             [1] * 6 + [0, 1, 1])
        self.assertEqual(wait[7].verified_at - 20, 15)
        self.assertEqual(Fraction(12, counts(stop)[5]), Fraction(14, counts(wait)[5]))

    def test_at_deadline_is_too_late(self):
        self.assertEqual(counts(replay(True, arrival=60)), counts(replay(False)))
        self.assertEqual(counts(replay(True, arrival=59))[5], 7)
        for expired in (False, True):
            r = Harness(7)
            r.check_links()
            if expired:
                r.deadline()
            self.assertFalse(r.submit("first", 1, "first", second=14 if expired else 60))
            self.assertEqual((r.outcome, r.operation, r.loop.live), ("incomplete", None, "A"))
        r = Harness(7)
        r.deadline()
        self.assertEqual(r.outcome, "incomplete")

    def test_same_timeout_different_live_revision(self):
        lost, missing = replay(False)[7:9]
        self.assertEqual((lost.outcome, missing.outcome), ("unconfirmed", "unconfirmed"))
        self.assertEqual((lost.loop.live, missing.loop.live), ("B", "A"))

    def test_only_current_worker_can_record_matching_success_once(self):
        r = Harness(8)
        r.start(reply="lost")
        old = r.version
        r.transfer("new")
        proof = Receipt("P8", "B", "c1")
        self.assertFalse(r.confirm(proof, "first", old, 35))
        self.assertFalse(r.confirm(proof, "new", old, 35))
        self.assertFalse(r.confirm(proof, "first", r.version, 35))
        for wrong in [Receipt("P6", "B", "c1"), Receipt("P8", "A", "c1")]:
            self.assertFalse(r.confirm(wrong, "new", r.version, 35))
        self.assertTrue(r.confirm(proof, "new", r.version, 35))
        self.assertFalse(r.confirm(proof, "new", r.version, 35))
        self.assertEqual(r.loop.slots, 0)

    def test_transfer_before_submission(self):
        r = Harness(7)
        r.check_links()
        old = r.version
        r.transfer("new")
        self.assertFalse(r.submit("first", old, "first"))
        self.assertFalse(r.submit("new", r.version, "first"))
        self.assertEqual(r.loop.slots, 1)
        self.assertTrue(r.submit("new", r.version, "new", reply="lost"))
        self.assertFalse(r.submit("new", r.version, "new"))
        self.assertEqual(r.loop.events.count("publish"), 1)

    def test_publisher_can_still_deny(self):
        r = Harness(1, Run(authorized=False))
        r.start()
        self.assertEqual((r.handoff, r.loop.live, r.outcome), (True, "A", "denied"))

    def test_duplicate_delivery_and_duplicate_publication(self):
        def commits(history, operation):
            return {event.commit for event in history if event.operation == operation}

        first = Receipt("P8", "B", "c1")
        second = Receipt("P8", "B", "c2")
        self.assertEqual(len(commits([first, first], "P8")), 1)
        self.assertEqual(len(commits([first, second], "P8")), 2)


if __name__ == "__main__":
    unittest.main(verbosity=2)
