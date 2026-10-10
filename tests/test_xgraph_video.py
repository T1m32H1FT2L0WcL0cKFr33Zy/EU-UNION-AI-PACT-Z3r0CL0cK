# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Unit tests for the X-Graph video engine core."""

from __future__ import annotations

import pytest

from xgraph_video.door_state import DoorController, DoorState
from xgraph_video.engine import EngineConfig, XGraphVideoEngine
from xgraph_video.sampler import Sampler
from xgraph_video.srt import Cue, parse_srt
from xgraph_video.time_mapper import TimeMapper
from xgraph_video.timeline import Timeline
from xgraph_video.xgraph import KeyPoint, XGraphCurve


class TestXGraphCurve:
    def test_endpoints(self) -> None:
        c = XGraphCurve.from_pairs([(0.0, 0.0), (1.0, 1.0)])
        assert c.evaluate(0.0) == pytest.approx(0.0)
        assert c.evaluate(1.0) == pytest.approx(1.0)

    def test_linear_midpoint(self) -> None:
        c = XGraphCurve([KeyPoint(0.0, 0.0, "linear"), KeyPoint(1.0, 1.0)])
        assert c.evaluate(0.5) == pytest.approx(0.5)

    def test_clamps_outside_domain(self) -> None:
        c = XGraphCurve.from_pairs([(0.2, 0.4), (0.8, 0.9)])
        assert c.evaluate(-1.0) == pytest.approx(0.4)
        assert c.evaluate(5.0) == pytest.approx(0.9)

    def test_hold_is_step(self) -> None:
        c = XGraphCurve([KeyPoint(0.0, 0.5, "hold"), KeyPoint(1.0, 1.0)])
        assert c.evaluate(0.9) == pytest.approx(0.5)
        assert c.evaluate(1.0) == pytest.approx(1.0)

    def test_unsorted_points(self) -> None:
        c = XGraphCurve.from_pairs([(1.0, 1.0), (0.0, 0.0)])
        assert c.evaluate(0.5) == pytest.approx(0.5)

    def test_ease_in_out_endpoints_match(self) -> None:
        c = XGraphCurve.from_pairs([(0.0, 0.2), (0.5, 0.8)])
        assert c.evaluate(0.49) > c.evaluate(0.2)


class TestTimeMapper:
    def test_identity(self) -> None:
        m = TimeMapper(XGraphCurve.linear(), duration_s=10.0)
        assert m.virtual_time(5.0) == pytest.approx(0.5)

    def test_remap_holds_end(self) -> None:
        c = XGraphCurve(
            [KeyPoint(0.0, 0.0, "linear"), KeyPoint(0.9, 1.0, "hold"), KeyPoint(1.0, 1.0)]
        )
        m = TimeMapper(c, 10.0)
        assert m.virtual_time(9.5) == pytest.approx(1.0)


class TestDoorController:
    d = DoorController()

    def test_states(self) -> None:
        assert self.d.state_at(0.0) is DoorState.CLOSED
        assert self.d.state_at(0.30) is DoorState.OPENING
        assert self.d.state_at(0.50) is DoorState.OPEN
        assert self.d.state_at(0.75) is DoorState.HOLD
        assert self.d.state_at(0.90) is DoorState.CLOSING
        assert self.d.state_at(1.0) is DoorState.CLOSED

    def test_open_amount_bounds(self) -> None:
        for i in range(101):
            r = self.d.evaluate(i / 100)
            assert 0.0 <= r.open_amount <= 1.0
        assert self.d.evaluate(0.30).open_amount > 0
        assert self.d.evaluate(0.60).open_amount == 1.0
        assert self.d.evaluate(0.95).open_amount < 1.0


class TestSampler:
    tl = Timeline(10.0, 60)

    def test_normal_full_fps(self) -> None:
        times = Sampler.normal().sample_times(self.tl)
        assert len(times) == 600
        assert times[0] == 0.0
        assert times[-1] == pytest.approx(599 / 60)

    def test_interval_repeats(self) -> None:
        times = Sampler.interval(6).sample_times(self.tl)
        assert len(times) == 600
        assert times[0] == times[5]
        assert times[6] != times[5]
        assert len(set(times)) == 100

    def test_variable_count(self) -> None:
        s = Sampler.variable([(60, 1), (30, 1), (15, 1), (30, 1), (60, 1)])
        times = s.sample_times(self.tl)
        assert len(times) == 600
        assert times[0] == 0.0
        assert times[-1] <= 10.0


class TestSrt:
    def test_parse(self) -> None:
        cues = parse_srt(
            "1\n00:00:00,400 --> 00:00:02,200\nX-Graph Video Engine\n\n"
            "2\n00:00:02,600 --> 00:00:04,400\nLine one\nline two\n"
        )
        assert cues == [
            Cue(0.4, 2.2, "X-Graph Video Engine"),
            Cue(2.6, 4.4, "Line one line two"),
        ]


class TestEngine:
    def test_frame_plan_monotonic_vt(self) -> None:
        eng = XGraphVideoEngine(
            EngineConfig(
                duration_s=1.0,
                fps=10,
                width=320,
                height=180,
                remap_curve=XGraphCurve.linear(),
            )
        )
        plan = eng.frame_plan()
        assert len(plan) == 10
        assert [p.vt for p in plan] == sorted(p.vt for p in plan)
        assert plan[0].vt == 0.0

    def test_preview_spec_shape(self) -> None:
        eng = XGraphVideoEngine(EngineConfig(duration_s=1.0, fps=10, width=320, height=180))
        spec = eng.preview_spec()
        assert spec["fps"] == 10
        assert spec["door"]["opening_start"] == 0.20
        assert spec["remap_keys"]

    def test_renders_a_frame(self) -> None:
        eng = XGraphVideoEngine(EngineConfig(duration_s=0.5, fps=4, width=320, height=180))
        plan, img = next(iter(eng.iter_frames()))
        assert img.size == (320, 180)
        assert plan.index == 0
