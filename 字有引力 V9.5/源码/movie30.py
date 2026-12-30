"""Encode the continuous 16:9 launch demo into H.264/AAC."""
from pathlib import Path
import json, wave, time
import bpy

here=Path(__file__).resolve().parent
src=here/'test'/'film'/'launch30'
dest=here.parent/'分享'; dest.mkdir(exist_ok=True)
out=dest/'字有引力-发布会式横屏-30秒.mp4'
take=json.loads((src/'take.json').read_text(encoding='utf8'))
frames=sorted(src.glob('shot*.jpg'))
w,h=take['output']; n,fps=take['len'],take['fps']
assert [x.name for x in frames]==['shot%04d.jpg'%j for j in range(n)]
with wave.open(str(src/'voice.wav'),'rb') as a:
    channels=a.getnchannels(); assert channels==2 and a.getsampwidth()==2 and a.getframerate()==44100
    assert abs(a.getnframes()/44100-n/fps)<1/44100

bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene; start=time.time()
s.frame_start=1; s.frame_end=n; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100
s.render.fps=fps; s.render.fps_base=1; s.sequence_editor_create(); strips=s.sequence_editor.strips
track=strips.new_image('字有引力 · 发布会式实机演示',str(frames[0]),1,1)
for file in frames[1:]: track.elements.append(file.name)
foley=strips.new_sound('Web Audio · 连续空间声场',str(src/'voice.wav'),2,1); foley.sound.use_mono=False
s.render.use_sequencer=True; s.render.use_overwrite=True
s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.view_settings.exposure=0; s.view_settings.gamma=1
s.render.image_settings.file_format='FFMPEG'; ff=s.render.ffmpeg
ff.format='MPEG4'; ff.codec='H264'; ff.constant_rate_factor='HIGH'; ff.ffmpeg_preset='GOOD'
ff.audio_codec='AAC'; ff.audio_bitrate=256; ff.audio_mixrate=44100; ff.audio_channels='STEREO'
s.render.filepath=str(out); print('Track',track.frame_final_duration,'frames /',foley.frame_final_duration,'audio',flush=True)
bpy.ops.render.render(animation=True); assert out.exists()
clip=bpy.data.movieclips.load(str(out)); print('H264 check',clip.frame_duration,list(clip.size),clip.fps,out.stat().st_size,'%.2fs'%(time.time()-start),flush=True)
assert clip.frame_duration==n and list(clip.size)==[w,h] and abs(clip.fps-fps)<.005
