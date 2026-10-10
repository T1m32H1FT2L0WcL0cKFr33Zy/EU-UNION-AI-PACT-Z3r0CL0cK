# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""X-Graph Video Engine.

Timeline -> X-Graph time remapping -> virtual time -> 3D door state ->
frame renderer -> PNG/EXR frames -> FFmpeg -> MP4/WebM/MOV.

The X-Graph curve is the actual timeline: every output frame asks the
curve which *virtual* point in time to display, so easing, speed ramps
and holds are authored once and shared between the offline renderer and
the realtime browser preview.
"""

from xgraph_video.door_state import DoorController, DoorState, DoorStateResult
from xgraph_video.easing import Easing, apply_easing
from xgraph_video.engine import EngineConfig, XGraphVideoEngine
from xgraph_video.sampler import Sampler, SamplingProfile
from xgraph_video.time_mapper import TimeMapper
from xgraph_video.timeline import Timeline
from xgraph_video.xgraph import KeyPoint, XGraphCurve

__all__ = [
    "DoorController",
    "DoorState",
    "DoorStateResult",
    "Easing",
    "EngineConfig",
    "KeyPoint",
    "Sampler",
    "SamplingProfile",
    "TimeMapper",
    "Timeline",
    "XGraphCurve",
    "XGraphVideoEngine",
    "apply_easing",
]
