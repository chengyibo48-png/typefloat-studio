"""Package the five portrait web captures and verify the decoded MP4."""
from pathlib import Path
import json,wave,time,sys
import numpy as np
import bpy,aud
here=Path(__file__).resolve().parent
src=here/'test'/'tease95'
dest=here.parent/'分享'
dest.mkdir(exist_ok=True)
name='字有引力-竖屏预告'
out=dest/(name+'.mp4')
take=json.loads((src/'take.json').read_text(encoding='utf8'))
results=[]
def encode():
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
    ff.constant_rate_factor='HIGH'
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

def stereo_audit(ref,decoded,offset):
    """Reject duplicated, swapped or lost channels even when mono timing passes."""
    src=ref[max(0,-offset):]
    dst=decoded[max(0,offset):]
    count=min(len(src),len(dst))
    src=src[:count];dst=dst[:count]
    def rms(x):
        return float(np.sqrt(np.mean(x*x)))
    def correlation(x,y):
        power=rms(x)*rms(y)
        assert power>0,'Silent stereo channel or missing side information'
        return float(np.mean(x*y)/power)
    # Mid/side are used for measurement only. The encoded program remains L/R.
    left=correlation(src[:,0],dst[:,0])
    right=correlation(src[:,1],dst[:,1])
    a=(src[:,0]-src[:,1])*.5
    b=(dst[:,0]-dst[:,1])*.5
    side=correlation(a,b)
    gain=20*np.log10(rms(b)/rms(a))
    assert min(left,right,side)>.72,('Stereo correspondence',left,right,side)
    assert abs(gain)<6,('Stereo side gain (dB)',gain)
    return dict(leftCorrelation=round(left,6),rightCorrelation=round(right,6),
                sideCorrelation=round(side,6),sideGainDb=round(float(gain),3),
                sourceSideDbfs=round(20*np.log10(rms(a)),3),decodedSideDbfs=round(20*np.log10(rms(b)),3))

def check(f):
    dur=take['len']/take['fps']
    clip=bpy.data.movieclips.load(str(f))
    assert clip.frame_duration==take['len'] and list(clip.size)==take['output'] and abs(clip.fps-30)<.001
    hz=44100
    with wave.open(str(src/'voice.wav'),'rb') as a:
        channels=a.getnchannels()
        assert channels in (1,2) and channels==take.get('channels',channels)
        assert a.getframerate()==hz and a.getsampwidth()==2 and abs(a.getnframes()-hz*dur)<1
        raw=np.frombuffer(a.readframes(a.getnframes()),dtype='<i2').reshape(-1,channels).astype(np.float64)/32768
    track=aud.Sound(str(f))
    assert track.specs==(hz,2)
    decoded=track.data().astype(np.float64)
    assert abs(len(decoded)/hz-dur)<.05 and np.max(abs(decoded))<.995
    # Keep the original per-event mono test over the same number of sample
    # frames. Interleaved L/R indices would put the second half out of sync.
    y=decoded.mean(axis=1)
    ref=raw.mean(axis=1)
    events=[x for x in take['actions'] if x['event']=='out']
    sounds=[x for x in take['fx'] if x[3]=='shot']
    assert len(sounds)==len(events)==18
    items=[]
    for e,s in zip(events,sounds):
        assert abs(e['frame']/take['fps']-s[0]*.001)<.00001
        j=int(round(hz*s[0]*.001))
        m,n=2205,2646
        x=ref[j:j+n]
        z=y[j-m:j+n+m]
        corr=np.correlate(z,x,'valid')
        peak=int(np.argmax(corr))
        part=z[peak:peak+n]
        confidence=float(corr[peak]/np.sqrt(x.dot(x)*part.dot(part)))
        assert confidence>.72,(f,confidence,e['frame'])
        offset=1000*(peak-m)/hz
        assert abs(offset)<40,(f,offset)
        items.append([e['frame'],round(offset,3),round(confidence,4)])
    rec=dict(file=f.name,size=f.stat().st_size,frames=take['len'],seconds=dur,dimensions=list(clip.size),launches=len(items),delay=[min(k[1] for k in items),max(k[1] for k in items)],minCorrelation=min(q[2] for q in items),peakDbfs=round(float(20*np.log10(np.max(np.abs(decoded)))),2),rows=items,sourceChannels=channels,decodedChannels=2)
    if channels==2:
        delay=round(float(np.median([t[1] for t in items]))*hz/1000)
        rec['stereo']=stereo_audit(raw,decoded,delay)
    results.append(rec)
    print(f.name,rec['delay'],rec['minCorrelation'],rec['peakDbfs'],flush=True)

if 'check' not in sys.argv:encode()
check(out)
result=results[0]
assert result['decodedChannels']==2 and result['frames']==528
(src/'sync.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
print('VERIFIED',result,flush=True)
