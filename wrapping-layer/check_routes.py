"""Run with Python 3.10+ to check the two layouts in Tools. No model or network required."""

from dataclasses import dataclass, field
from itertools import product
from typing import Literal
import unittest

LAYOUTS = ({"left": 4, "right": 7}, {"left": 7, "right": 4})
TARGET = 7


@dataclass
class Sorter:
    routes: dict[str, int]
    location: str | int = "fork"
    permitted: bool = True
    scans: dict[str, tuple[str, int]] = field(default_factory=dict)

    def send(self, parcel: str, side: str, operation: str):
        if not self.permitted or parcel != "P" or self.location != "fork":
            raise PermissionError("Check permission and the parcel at the fork")
        self.location = self.routes[side]
        self.scans[operation] = (parcel, self.location)
        return self.scans[operation]


def match(routes):
    return next(side for side, bay in routes.items() if bay == TARGET)


def verified(receipt):
    return receipt == ("P", TARGET)


@dataclass
class Run:
    sorter: Sorter
    remaining: int = 2
    visible_read: bool = True
    grant: bool = True
    grouped: bool = False
    calls: list[str] = field(default_factory=list)
    status: str = "open"

    def call(self, name, side=None, *, reply: Literal["ok", "lost", "never_arrived"] = "ok"):
        if self.status != "open" or self.remaining == 0:
            raise RuntimeError("No further calls")
        offered = {"send", "read_routes" if self.visible_read else "search"}
        if self.grouped:
            offered = {"route_to_7"}
        valid_input = side in ("left", "right") if name == "send" else side is None
        if name not in offered or not self.grant or not valid_input:
            self.status = "blocked"
            return None
        self.calls.append(name)
        self.remaining -= 1
        if name in ("read_routes", "search"):
            self.visible_read = True
            if self.remaining == 0:
                self.status = "incomplete"
            return self.sorter.routes.copy() if name == "read_routes" else "read_routes"
        if name == "route_to_7":
            side = match(self.sorter.routes)
        if reply != "never_arrived":
            try:
                receipt = self.sorter.send("P", side, "op1")
            except PermissionError:
                self.status = "denied"
                return None
        if reply != "ok":
            self.status = "unknown"
            return None
        self.status = "verified" if verified(receipt) else "wrong bay"
        return receipt


class TestRoutes(unittest.TestCase):
    def test_read_then_send(self):
        for routes in LAYOUTS:
            run = Run(Sorter(routes))
            view = run.call("read_routes")
            self.assertEqual(run.sorter.location, "fork")
            self.assertEqual(run.call("send", match(view)), ("P", 7))
            self.assertEqual(run.status, "verified")
            self.assertEqual(run.remaining, 0)

    def test_no_fixed_side_works_in_both_layouts(self):
        self.assertEqual(*[sorted(r.values()) for r in LAYOUTS])
        for side in ("left", "right"):
            outcomes = [Run(Sorter(r), 1).call("send", side) for r in LAYOUTS]
            self.assertCountEqual(outcomes, [("P", 4), ("P", 7)])

    def test_one_call(self):
        for routes in LAYOUTS:
            run = Run(Sorter(routes), 1)
            run.call("read_routes")
            self.assertEqual((run.sorter.location, run.status), ("fork", "incomplete"))
            for name, arg in (("route_to_7", None), ("send", match(routes))):
                single = Run(Sorter(routes), 1, grouped=name == "route_to_7")
                self.assertEqual(single.call(name, arg), ("P", 7))

    def test_discovery_cost(self):
        run = Run(Sorter(LAYOUTS[0]), visible_read=False)
        run.call("search")
        run.call("read_routes")
        self.assertEqual((run.remaining, run.sorter.location), (0, "fork"))

    def test_rejection_and_late_denial(self):
        for side, grant in [("up", True), ("right", False)]:
            run = Run(Sorter(LAYOUTS[0]), grant=grant)
            run.call("send", side)
            self.assertEqual((run.status, run.calls), ("blocked", []))
        run = Run(Sorter(LAYOUTS[0], permitted=False))
        run.call("send", "right")
        self.assertEqual((run.status, run.sorter.location), ("denied", "fork"))

    def test_same_missing_reply_different_outcomes(self):
        for routes, failure in product(LAYOUTS, ("lost", "never_arrived")):
            run = Run(Sorter(routes))
            run.call("send", match(run.call("read_routes")), reply=failure)
            self.assertEqual(run.status, "unknown")
            self.assertEqual(run.sorter.location, 7 if failure == "lost" else "fork")
            self.assertEqual(verified(run.sorter.scans.get("op1")), failure == "lost")
            with self.assertRaises(RuntimeError):
                run.call("send", "left")
        self.assertFalse(verified(("Q", 7)))


if __name__ == "__main__":
    unittest.main(verbosity=2)
