// Dry foley design. Build short reusable mono voices at a fixed source rate.
// Browser playback resamples them for the actual output device.
import {grains,sampleRate} from './grain-bank.js'
const sr=24000,ms=t=>Math.round(t*sr/1000),pi=Math.PI,tau=2*pi
const decoded=new Map()
function grain(key){
  if(!decoded.has(key)){
    const bin=Uint8Array.from(atob(grains[key]),x=>x.charCodeAt(0))
    const bytes=new DataView(bin.buffer),a=new Float32Array(bin.length/2)
    for(let j=0;j<a.length;j++)a[j]=bytes.getInt16(2*j,true)/32768
    decoded.set(key,a)
  }
  return decoded.get(key)
}
const sources={
  page:'bookFlip1',leaf:'bookFlip2',book:'bookPlace1',fan:'card-fan-1',slip:'card-shove-2',
  silk:'cloth1',hem:'cloth2',wood:'impactWood_light_000',block:'impactWood_light_002',
  pad:'impactSoft_medium_000',felt:'impactSoft_medium_001',foot:'footstep_carpet_000',
  wet:'drop_001',drop:'drop_002'
}
const curve=x=>x*x*(3-2*x)
export function surface(ctx,e,take,group){
 let seed=716399+(take+7)*193337+(e+11)*56509+group*909283
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>8)/16777216
 const span=(lo,hi)=>lo+r()*(hi-lo)
 const x=new Float32Array(ms(group>2?1100:group?770:520)),tmp=new Float32Array(x.length)
 let end=0
 const quick=group===0||group===2||group===7
 const brushed=[.245,.269,.131,.205,.298,.27,.18,.23,.161,.189,.22,.201][e]
 const contact=[.68,.51,.32,.31,.62,.53,.44,.67,.41,.49,.47,.5][e]
 // Gain is relative energy. A very short layer never has the same peak
 // as a slow rub with the same setting. All grain cuts have two soft edges.
 function add(start,n,a,amp){
   let energy=0
   const at=Math.max(0,ms(start))
   n=Math.min(n,x.length-at)
   if(n<4||amp<=0)return
   const cut=Math.max(2,Math.min(Math.floor(n*.6),ms(a)))
   for(let j=0;j<n;j++){
     const env=j<cut?curve(j/cut):curve((n-1-j)/(n-cut))
     const v=tmp[j]*env
     tmp[j]=v;energy+=v*v
   }
   const gain=amp*Math.sqrt(Math.min(n,ms(135))/Math.max(energy,1e-6))
   for(let j=0;j<n;j++)x[at+j]+=tmp[j]*gain
   end=Math.max(end,at+n)
 }
 // Broadband brushes and narrow body resonances use a single stochastic
 // exciter. Their centre frequency stays mostly fixed. No oscillator sweep.
 function brush(start,dur,attack,hz,q,level,texture=0){
   const len=Math.min(ms(dur),tmp.length)
   const w=tau*Math.min(hz,6800)/sr,alpha=Math.sin(w)/(2*q)
   const b=alpha/(1+alpha),a1=2*Math.cos(w)/(1+alpha),a2=(1-alpha)/(1+alpha)
   let u=0,v=0,s=0,t=0,grain=1,target=1
   const softness=span(.005,.021)
   let change=0
   for(let j=0;j<len;j++){
     const n=r()*2-1
     const y=b*(n-t)+a1*u-a2*v
     if(texture){
       if(j>=change){target=1+texture*(r()*2-1);change=j+span(60,460)}
       grain+=softness*(target-grain)
     }
     tmp[j]=y*grain
     v=u;u=y;t=s;s=n
   }
   add(start,len,attack,level*brushed*(quick?.82:1))
 }
 // A struck shell decays in several non-harmonic modes. Give each its
 // own small random change in contact position, phase, decay and amplitude.
 function shell(start,hz,decay,level,ratios,attack=3){
   const len=ms(decay*4.7+attack)
   tmp.fill(0,0,len)
   let k=0
   for(const ratio of ratios){
     const omega=tau*hz*ratio*span(.987,1.013)/sr
     const loss=Math.exp(-1/(ms(decay)*span(.79,1.2)/(1+.32*k)))
     const c=2*loss*Math.cos(omega),d=loss*loss
     const ph=tau*r(),amp=span(.55,1.35)/(1+.48*k++)
     let u=Math.cos(ph)*amp,v=Math.cos(ph-omega)*amp/loss
     for(let j=0;j<len;j++){
       const y=c*u-d*v
       tmp[j]+=y;v=u;u=y
     }
   }
   add(start,len,attack,level*(quick?.51:.58))
 }
 // Pressure releases at a wet surface. A small satellite droplet can
 // follow the main one. Only liquid gestures have a fast rising pitch.
 function pearl(start,hz,dur,level,rise){
   let angle=0
   const len=ms(dur),v=tau*hz/sr
   for(let j=0;j<len;j++){
     const f=j/len
     angle+=v*(1+rise*f*(1.76-.76*f))
     tmp[j]=Math.sin(angle)+.12*Math.sin(angle*1.981+.63)
   }
   add(start,len,span(2,5.5),level)
 }
 function rub(key,start,rate,level,len=196,from=0,attack=5){
   const a=grain(sources[key]),step=rate*sampleRate/sr,first=Math.floor(a.length*from)
   const n=Math.min(ms(len),Math.floor((a.length-1-first)/step))
   for(let j=0;j<n;j++){
     const offset=first+j*step,i=offset|0
     tmp[j]=a[i]+(a[i+1]-a[i])*(offset-i)
   }
   add(start,n,attack,level*contact)
 }
 // Pitch bends only at the start, and partials damp separately. These
 // short, softly excited modes occupy the spaces left by the reduced air.
 function stroke(at,f,life,energy,bend,modes,attack){
   const len=Math.min(ms(life*4.3+attack),tmp.length)
   tmp.fill(0,0,len)
   for(let k=0;k<modes.length;k++){
     let phase=span(-.87,.87),speed=2*pi*f*modes[k]*span(.994,1.006)/sr
     let move=bend,level=[1,.39,.17][k]*span(.88,1.12)
     const relax=Math.exp(-1/ms(life*.55)),damp=Math.exp(-(1+k*.47)/ms(life))
     for(let j=0;j<len;j++){
        phase+=speed*(1+move)
        tmp[j]+=level*Math.sin(phase)
        move*=relax;level*=damp
     }
   }
   add(at,len,attack,energy)
 }
 function finish(energy,colour,room,space){
   // Short diffuse first reflections. Taps have independent absorption,
   // small time offsets and opposite signs, with no repeating delay line.
   const w=1-Math.exp(-tau*colour*.73/sr),length=Math.min(x.length,end+ms(room*3.6+20))
   const buffer=ctx.createBuffer(1,length,sr),out=buffer.getChannelData(0)
   out.set(x.subarray(0,length))
   for(let k=0;k<6;k++){
      const lag=ms(room*(.71+.48*k+span(-.1,.09)))
      const a=space*(k%2?-.63:1)/(1+.46*k),smooth=span(.11,.35)
      let wall=0
      for(let j=lag;j<length;j++){wall+=smooth*(x[j-lag]-wall);out[j]+=a*wall}
   }
   const release=ms(group===7?74:group===2?80:group===0?103:group===6?235:group===1?212:group===4?668:349)
   const fall=Math.exp(-1/ms(quick?42:61))
   let body=0,wool=0,drift=0,total=0,decay=1
   for(let j=0;j<length;j++){
     body+=w*(out[j]-body);wool+=w*(body-wool);drift+=.013*(wool-drift)
     if(j>release)decay*=fall
     out[j]=(wool-drift)*decay*Math.min(1,(length-1-j)/ms(14))*curve(Math.min(1,j/ms(group===0?16:12)))
     total+=out[j]*out[j]
   }
   // Smooth the envelope in both directions using a nine-millisecond
   // window. This rounds concentrated attacks without delaying playback.
   if(group===0||group===2||group===7){
     const normal=Math.sqrt(total/ms(group===7?128:99)),follow=1-Math.exp(-1/ms(8))
     let env=0
     for(let j=length-1;j>=0;j--){env+=(Math.abs(out[j])-env)*follow;tmp[j]=env}
     total=0;env=0
     for(let j=0;j<length;j++){
       env+=(Math.abs(out[j])-env)*follow
       const pressure=(tmp[j]+env)/(normal+.00001)
       out[j]/=Math.sqrt(.24+pressure*pressure*.38)
       total+=out[j]*out[j]
     }
   }
   const g=Math.sqrt(sr*energy/Math.max(total,.0001))
   // A soft material yields under sudden pressure. Round the very tallest
   // grains before interpolation, especially a paper edge or a trapped bubble.
   let held=0
   for(let j=0;j<length;j++){
      const v=out[j]*g
      held=Math.max(held*.9988,Math.abs(v))
      const push=v/(1+Math.max(0,held-.27)*.85)
      out[j]=.64*Math.tanh(push/.64)
   }
   return buffer
 }
 return {brush,shell,pearl,rub,r,span,finish,stroke}
}
