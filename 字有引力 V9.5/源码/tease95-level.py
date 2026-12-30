"""Measure the decoded portrait master offline, independently of browser volume."""
from pathlib import Path
import numpy as np,json,bpy,aud
src=Path(__file__).resolve().parent
dir=src/'test'/'tease95'
audio=aud.Sound(str(src.parent/'分享'/'字有引力-竖屏预告.mp4'))
hz,channels=map(int,audio.specs)
assert (hz,channels)==(44100,2)
x=audio.data().astype(np.float64)[:round(17.6*hz)]
db=lambda p:round(float(10*np.log10(max(p,1e-15))),3)
# K-weighting filters applied to the entire zero-padded clip; no reset at gate boundaries.
n=2**int(np.ceil(np.log2(len(x)+2*hz)))
u=np.exp(-2j*np.pi*np.arange(n//2+1)/n)
def section(f,q,gain=0):
    k=np.tan(np.pi*f/hz)
    den=(1+k/q+k*k)+2*(k*k-1)*u+(1-k/q+k*k)*u*u
    if not gain:return (1+k/q+k*k)*(1-u)**2/den
    a=10**(gain/20)
    b=a**.4996667741545416
    return ((a+b*k/q+k*k)+2*(k*k-a)*u+(a-b*k/q+k*k)*u*u)/den
w=section(1681.974450955533,.7071752369554196,3.999843853973347)*section(38.13547087602444,.5003270373238773)
z=np.fft.irfft(np.fft.rfft(x,n=n,axis=0)*w[:,None],axis=0)[:len(x)]
power=(z*z).sum(axis=1)
gates=np.array([np.mean(power[i:i+hz*4//10]) for i in range(0,len(x)-hz*4//10+1,hz//10)])
gates=gates[gates>10**((-70+.691)/10)]
kept=gates[gates>gates.mean()*.1]
result={'integratedLUFS':round(db(kept.mean())-.691,2),'peakDBFS':db((x*x).max()),'rmsDBFS':db((x*x).mean()),'quietWindows':[]}
for a,b in [(0,.105),(3.2,4.65),(16.8,17.55)]:
    y=x[int(a*hz):int(b*hz)]
    result['quietWindows'].append({'start':a,'end':b,'peakDBFS':db((y*y).max()),'rmsDBFS':db((y*y).mean()),'nonzeroSamples':int(np.count_nonzero(y))})
print(result)
(dir/'level.json').write_text(json.dumps(result,indent=2),encoding='utf8')

