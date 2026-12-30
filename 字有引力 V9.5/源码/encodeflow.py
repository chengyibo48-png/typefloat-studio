"""Encode and verify the silent inspection reel captured by flowreel.cjs."""
import bpy
import json
import os
from pathlib import Path

here = Path(__file__).resolve().parent
src = Path(os.getenv("TF_FILM", here / "test" / "film")) / "flow"
out = Path(os.getenv("TF_OUT", here.parent)) / "展示" / "检视流光.mp4"
take = json.loads((src / "take.json").read_text(encoding="utf-8"))
frames = sorted(src.glob("shot*.jpg"))
w, h = take["output"]
n, fps = take["len"], take["fps"]
assert (w, h, n, fps) == (1136, 848, 1008, 30)
assert take["audio"] is False and len(take["times"]) == 12
assert [f.name for f in frames] == ["shot%04d.jpg" % i for i in range(n)]
out.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, n
render = scene.render
render.resolution_x, render.resolution_y = w, h
render.resolution_percentage = 100
render.fps, render.fps_base = fps, 1
scene.sequence_editor_create()
strip = scene.sequence_editor.strips.new_image("空仓检视", str(frames[0]), 1, 1)
for f in frames[1:]:
    strip.elements.append(f.name)
assert strip.frame_final_duration == n
render.use_sequencer = True
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.view_settings.exposure = 0
scene.view_settings.gamma = 1
render.image_settings.file_format = "FFMPEG"
ff = render.ffmpeg
ff.format, ff.codec = "MPEG4", "H264"
ff.constant_rate_factor, ff.ffmpeg_preset = "PERC_LOSSLESS", "GOOD"
ff.audio_codec = "NONE"
render.filepath = str(out)
bpy.ops.render.render(animation=True)
assert out.is_file() and out.stat().st_size > 0
clip = bpy.data.movieclips.load(str(out))
assert clip.frame_duration == n and list(clip.size) == [w, h] and abs(clip.fps-fps) < .005
handlers = [entry[8:12] for entry in out.read_bytes().split(b"hdlr")[1:]]
assert b"vide" in handlers and b"soun" not in handlers
print("Verified silent H.264", out, n, fps, n/fps, [w,h], out.stat().st_size, flush=True)
