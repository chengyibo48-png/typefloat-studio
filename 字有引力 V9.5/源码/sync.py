"""Compare decoded AAC with the sample-clock reference at each recorded launch."""
from pathlib import Path
import os, json, sys, wave
import numpy as np
import bpy,aud
here=Path(__file__).resolve().parent
root=Path(os.getenv('TF_OUT',here.parent if here.name=='源码' else here.parents[2]/'字有引力 V8'))
dest=root/'展示'/'演示'
results=[]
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
    i=int(f.name[:2])-1
    src=Path(os.getenv('TF_FILM',here/'test'/'film'))/('sequence' if i==-1 else 'master'+str(i))
    take=json.loads((src/'take.json').read_text(encoding='utf8'))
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
    assert len(sounds)==len(events)==(16 if i!=-1 else 84)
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
for f in sorted(dest.glob('*.mp4')):check(f)
if 'partial' not in sys.argv:assert len(results)==7
(here/'test'/'sync.json').write_text(json.dumps(results,ensure_ascii=False,indent=1),encoding='utf8')
