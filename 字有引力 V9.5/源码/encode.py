"""Package instrumented browser performances into H.264/AAC in Blender VSE."""
from pathlib import Path
import json,os,wave,sys,time
import bpy
here=Path(__file__).resolve().parent
base=Path(os.getenv('TF_FILM',here/'test'/'film'))
root=Path(os.getenv('TF_OUT',here.parent if here.name=='源码' else here.parents[2]/'字有引力 V8'))
dest=root/'展示'/'演示'
dest.mkdir(parents=True,exist_ok=True)
spec=json.loads((here/'series.json').read_text(encoding='utf8'))
args=sys.argv[1:]
if '--' in args: args=args[args.index('--')+1:]
indices=[int(v) for v in args if v in '0123456' and len(v)==1] or list(range(7))
def encode(i):
    compare=i==6
    src=base/('sequence' if compare else 'master'+str(i))
    if not (src/'take.json').exists() and 'available' in args:return
    take=json.loads((src/'take.json').read_text(encoding='utf8'))
    name='00-十二款同句对照' if compare else '0'+str(i+1)+'-'+spec[i]['name']
    out=dest/(name+'.mp4')
    if 'resume' in args and out.exists() and out.stat().st_mtime>(src/'take.json').stat().st_mtime:
        return
    frames=sorted(src.glob('shot*.jpg'))
    w,h=take['output']
    n,fps=take['len'],take['fps']
    assert [x.name for x in frames]==['shot%04d.jpg'%j for j in range(n)]
    sound=src/'voice.wav'
    with wave.open(str(sound),'rb') as a:
        channels=a.getnchannels()
        assert channels in (1,2) and channels==take.get('channels',channels)
        assert a.getsampwidth()==2 and a.getframerate()==44100
        assert abs(a.getnframes()/44100-n/fps)<1/44100
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    start=time.time()
    s.frame_start=1
    s.frame_end=n
    s.render.resolution_x=w
    s.render.resolution_y=h
    s.render.resolution_percentage=100
    s.render.fps=fps
    s.render.fps_base=1
    s.sequence_editor_create()
    strips=s.sequence_editor.strips
    track=strips.new_image('字有引力 09 · '+name,str(frames[0]),1,1)
    for file in frames[1:]:track.elements.append(file.name)
    foley=strips.new_sound('机械音效 · '+name,str(sound),2,1)
    # Preserve the engine's L/R placement. Do not repan the strip in the VSE.
    foley.sound.use_mono=False
    print('Track',track.frame_final_duration,foley.frame_final_duration,flush=True)
    s.render.use_sequencer=True
    s.render.use_overwrite=True
    s.view_settings.view_transform='Standard'
    s.view_settings.look='None'
    s.view_settings.exposure=0
    s.view_settings.gamma=1
    s.render.image_settings.file_format='FFMPEG'
    ff=s.render.ffmpeg
    ff.format='MPEG4'
    ff.codec='H264'
    ff.constant_rate_factor='PERC_LOSSLESS'
    ff.ffmpeg_preset='GOOD'
    ff.audio_codec='AAC'
    ff.audio_bitrate=256 if channels==2 else 192
    ff.audio_mixrate=44100
    ff.audio_channels='STEREO'
    s.render.filepath=str(out)
    bpy.ops.render.render(animation=True)
    assert out.exists()
    clip=bpy.data.movieclips.load(str(out))
    print('H264 check',name,clip.frame_duration,list(clip.size),clip.fps,out.stat().st_size,'%.2fs'%(time.time()-start),flush=True)
    assert clip.frame_duration==n and list(clip.size)==[w,h] and abs(clip.fps-fps)<.005
for i in indices:encode(i)
