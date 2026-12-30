// Gesture voices and action foley use the same player in the toy and the films.
import {gestures} from './gestures'
import {resonances} from './resonance'
const calibrate={
 shot:[.978,1.014,.936,1.015,1.026,1.018,.991,1.001,.998,1.017,1.01,1.011],
 land:[.92,.99,.908,.962,.992,1.004,.931,.966,.97,.971,.983,.956],
 fill:[1.05,1,.968,.96,1.056,1.012,1.144,.989,.995,1.01,.938,1.012],
 story:[.97,1,.96,.953,1.02,1.025,1.013,1.04,.979,1.012,.953,1],
 empty:[1.165,.889,.983,.811,1.306,.901,1.224,.82,.906,.93,.762,1.08]
}
export function instrument(ctx){
 const glyph=gestures(ctx),material=resonances(ctx),realtime=typeof ctx.startRendering!=='function'
 const master=ctx.createGain()
 let seed=971625
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>9)/8388608

 const busses=[.49,.91,1.092,.75].map(x=>{const b=ctx.createGain();b.gain.value=x;b.connect(master);return b})
 const curve=new Float32Array(4097),clip=ctx.createWaveShaper()
 for(let i=0;i<curve.length;i++)curve[i]=.931*Math.tanh(1.24*(i/2048-1))
 // Take the edge off the tiny springs when a long line is played on phone speakers.
 const warmth=ctx.createBiquadFilter()
 warmth.type='lowshelf';warmth.frequency.value=230;warmth.gain.value=-.46
 const soft=ctx.createBiquadFilter()
 soft.type='highshelf';soft.frequency.value=2560;soft.gain.value=-9.1
 const air=ctx.createBiquadFilter()
 air.type='lowpass';air.frequency.value=7250;air.Q.value=.42
 const sub=ctx.createBiquadFilter()
 sub.type='highpass';sub.frequency.value=69;sub.Q.value=.65
 clip.curve=curve;master.gain.value=1.06;master.connect(sub);sub.connect(warmth);warmth.connect(soft);soft.connect(air);air.connect(clip)
 const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-4;limiter.knee.value=10;limiter.ratio.value=3.2;limiter.attack.value=.007;limiter.release.value=.24
 const outlet=ctx.createGain()
 clip.connect(limiter);limiter.connect(outlet);outlet.connect(ctx.destination)
 let silent=false
 function gate(value){
    if(silent===!value)return
    silent=!value
    const g=outlet.gain,t=ctx.currentTime
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t)
    else{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t)}
    g.linearRampToValueAtTime(value,t+(value?.004:.014))
 }
 // Short-term memory prevents both consecutive and every-other repeats.
 const recent=new Map(),pool=new Set()
 let highWater=0,phrase=0,contour=0,run=0,lastCue='',lastTime=-10,wake=-10,lastHit=-10,marks=0
 function draw(key,count){
    if(!recent.has(key))recent.set(key,[])
    const prior=recent.get(key)
    let index=0,k=Math.floor(rand()*(count-prior.length))
    for(;index<count;index++){
       if(prior.includes(index))continue
       if(k===0)break
       k--
    }
    prior.push(index)
    if(prior.length>Math.floor(count*.5))prior.shift()
    return index
 }
 // A separate release envelope lets future starts be cancelled without an audio
 // click and without muting the first sound of the newly selected skin.
 function release(node){
    if(!node||!pool.delete(node))return
    const at=ctx.currentTime,g=node.cut.gain
    g.setValueAtTime(1,at);g.linearRampToValueAtTime(0,at+.009)
    try{node.stop(at+.011)}catch{}
 }
 function stop(tag){
    for(const node of pool)if(!tag||node.tag===tag)release(node)
    if(realtime&&!pool.size)gate(0)
 }
 function voice(src,end,bus,name,clean){
    if(realtime&&pool.size>=52){
      if(bus===3)return false
      let old
      for(let v of pool)if(v.tail){old=v;break}
      release(old||pool.values().next().value)
    }
    const cut=ctx.createGain()
    src.cut=cut;src.tag=name;src.tail=bus===3
    end.connect(cut);cut.connect(busses[bus])
    pool.add(src);highWater=Math.max(highWater,pool.size)
    src.onended=()=>{pool.delete(src);cut.disconnect();clean?.();src.disconnect()}
    return true
 }
 function play(time,i,skin,name,id=0,kind='',gap=150,cue='',fromPan,toPan,ms=400){
   if(silent)gate(1)
   const e=i*2+skin,rest=['ask','pop','rest','comma'].includes(cue)
   const fresh=name==='shot'&&(!id||time-lastTime>.6)
   if(fresh){phrase=rand()*6.28;contour=0;run=0;marks=0;lastCue='';lastHit=wake=-10}
   const elapsed=time-lastHit
   // Give a run of single-character "words" accents at human-sized
   // intervals. Long Latin words need an occasional fresh onset as well.
   const link=name==='shot'&&!rest&&!fresh&&cue!=='lead'&&(
     cue==='join'?elapsed<.43+.16*rand():cue==='release'?elapsed<.4:elapsed<.182+.107*rand())
   const mode=rest?'pause':link?'link':name
   const bore=e===9&&(mode==='shot'||link)?(id&1):-1
   const count=link?(bore>=0?4:8):bore>=0?6:mode==='shot'?12:mode==='pause'?5:3
   const take=draw(e+'-'+mode+'-'+bore,count)
   const travel=name==='shot',park=name==='land'
   const side=(a,fallback)=>Number.isFinite(a)?Math.max(-.65,Math.min(.65,a)):fallback
   const start=side(fromPan,travel?-.12:park?-.39:0)
   const end=side(toPan,travel?-.42:start)
   const seconds=Math.max(.12,Math.min(.81,ms*.001||.4))
   const strike=(buffer,strength,rate,delay=0,bus=2)=>{
     // A single mono emitter with equal-power pan. No interaural delays,
     // feedback or polarity swaps. A phone's mono downmix remains intact.
     const stage=ctx.createStereoPanner(),s=time+delay
     const width=bus===3?.84:1
     const path=stage.pan,a=start*width,b=end*width
     path.setValueAtTime(a,s)
     if(a!==b){
       path.linearRampToValueAtTime(a+(b-a)*.39,s+seconds*.187)
       path.linearRampToValueAtTime(a+(b-a)*.83,s+seconds*.524)
       path.linearRampToValueAtTime(b,s+seconds*.94)
     }
     strength*=1.375
     const src=ctx.createBufferSource(),g=ctx.createGain()
     src.buffer=buffer;src.playbackRate.value=rate
     g.gain.value=strength
     // A switch should be fully at rest before the next action. The slow
     // speaker membrane can otherwise outlast a quick inspection gesture.
     if(bus===0){
       const held=name==='click'?.039:name==='press'?.053:.074
       g.gain.setValueAtTime(0,s)
       g.gain.linearRampToValueAtTime(strength,s+(name==='press'?.006:.004))
       g.gain.setValueAtTime(strength,time+delay+held)
       g.gain.linearRampToValueAtTime(0,time+delay+held+.035)
     }
     src.connect(g);g.connect(stage)
     const clean=()=>{g.disconnect();stage.disconnect()}
     if(voice(src,stage,bus,name,clean)){
       src.start(time+delay)
       if(bus===0)src.stop(time+delay+.115)
     }else{clean();src.disconnect()}
   }
   // All intensity changes are inside a gesture. Never retime the visual launch.
   const gapScale=Math.min(1,Math.max(.46,gap/161))
   if(name==='shot'){
      if(!link&&!rest)lastHit=time
      marks=rest?marks+1:0
      contour=.51*contour+.49*(2*rand()-1)
      const arc=Math.sin(phrase+run*.82+.43*contour)
      const stress=marks>1?(marks===2?.42:.18):cue==='lead'?1.13:cue==='release'?.78:link?.71:
        cue==='word'?.91:cue==='pop'?.95:cue==='ask'?.95:cue==='rest'?.66:cue==='comma'?.63:kind==='beat'?.8:1
      const density=(.6+.4*gapScale)*(1-.14*Math.min(1,id/24))
      const press=(.94+.14*arc+.083*contour)*density*stress*(.92+.16*rand())
      const slope=cue==='ask'?1.14:cue==='release'?.91:cue==='rest'?.82:cue==='lead'?1.034:1
      const speed=slope*(1+.073*arc+.069*contour+(.5-rand())*.078+.075*(1-gapScale))
      // Dual bamboo bores follow the actual port even after a skin switch.
      const variant=e===9&&!rest?take*2+bore:take
      // When a wrist changes pressure, the hard part and the friction part
      // overlap for different amounts of time. Allow a fresh pickup after
      // a mid-line pause without putting a tap on every single letter.
      const carry=!fresh&&!rest&&!link&&elapsed<.68
      const overlap=carry?.18+rand()*.23:0
      strike(glyph(e,mode,variant),press*calibrate.shot[e]*Math.sqrt(1-overlap*overlap),speed)
      if(carry){
        const v=bore>=0?draw(e+'-link-'+bore,4)*2+bore:draw(e+'-link--1',8)
        strike(glyph(e,'link',v),press*overlap*calibrate.shot[e],.86+rand()*.29,.005+.017*rand(),3)
      }
      if(!rest&&!link&&(!id||time-wake>.68+.23*rand())){
        const v=draw(e+'-air',3)
        strike(glyph(e,'trail',v),(.61+.11*gapScale)*(id?.76:1)*(.89+.16*rand()),.94+.18*rand(),.004,3)
        wake=time
      }
      run=rest?0:run+1
      lastTime=time
      if(marks<2||cue==='ask'||(cue==='pop'&&lastCue!=='ask'))lastCue=cue
      return
   }
   if(name==='land'){
      const scale=lastCue==='ask'?1.085:lastCue==='rest'?.924:1
      const softness=lastCue==='pop'?.99:lastCue==='rest'?.76:.88
      strike(glyph(e,'land',take),calibrate.land[e]*softness,scale*(.944+.103*rand()))
      // Lift the reflection after a question, give exclamations a short
      // answering flutter. A full stop settles without a second knock.
      if(lastCue==='ask'||lastCue==='pop'){
         const ask=lastCue==='ask'
         strike(glyph(e,'link',draw(e+'-answer',8)),ask?.34:.27,
           ask?1.11+rand()*.09:.88+rand()*.12,ask?.138:.065,3)
      }
      return
   }
   if(name==='fill'||name==='story'||name==='egg'){
      strike(glyph(e,name,take),(.949+.105*rand())*(calibrate[name]?.[e]??.8),.932+.125*rand())
      return
   }
   // The trigger and latch are deliberately quieter than the first letter.
   // Pad the metal contact with material from the current skin.
   const speed=.83+.09*rand(),level=calibrate.empty[e]*(.91+.16*rand())
   const touch=(at,amount,rate)=>strike(material(e,take),level*amount,speed*rate,at,0)
   if(name==='empty'){
      touch(0,.32,.98);strike(glyph(e,'pause',take),.52*calibrate.empty[e],.895,.009);return
   }
   if(name==='press'){touch(0,.156,.96);return}
   if(name==='arm'){strike(glyph(e,'link',take),.135,.91,.009);return}
   if(name==='lock'){touch(0,.204,.88);strike(glyph(e,'pause',take),.5,.95,.006);return}
   if(name==='skin'||name==='pick'||name==='click'){
      touch(0,name==='click'?.18:.21,1.11)
      if(name!=='click')strike(glyph(e,'pause',take),.61,1.045,.011)
   }
 }
 return {play,stop,stats:()=>({active:pool.size,highWater})}
}
export function sound(){
 let ctx,player,on=false
 function toggle(){
   if(!on){
     try{ctx??=new AudioContext({latencyHint:'interactive'});player??=instrument(ctx);ctx.resume().catch(()=>{});on=true}catch{on=false}
   }else{player?.stop();on=false}
   return on
 }
 return {toggle,stop:tag=>player?.stop(tag),get on(){return on},
   play(...args){if(on&&!document.hidden){if(ctx.state==='suspended')ctx.resume().catch(()=>{});player.play(ctx.currentTime,...args)}},
   latency:()=>ctx?{sampleRate:ctx.sampleRate,base:ctx.baseLatency,output:ctx.outputLatency,...player?.stats()}:null}
}
export async function soundtrack(events,seconds,channels=1){
 const ctx=new OfflineAudioContext(2,Math.ceil(seconds*44100),44100),p=instrument(ctx)
 for(const [ms,...args] of events)p.play(ms*.001,...args)
 const data=await ctx.startRendering()
 const l=data.getChannelData(0),rgt=data.getChannelData(1),stereo=channels===2
 const out=new Int16Array(data.length*(stereo?2:1))
 const sample=x=>Math.round(Math.max(-.99,Math.min(.99,x))*32767)
 for(let j=0;j<l.length;j++){
   if(stereo){out[j*2]=sample(l[j]);out[j*2+1]=sample(rgt[j])}
   else out[j]=sample((l[j]+rgt[j])*.5)
 }
 let r='',q=new Uint8Array(out.buffer)
 for(let i=0;i<q.length;i+=24576)r+=String.fromCharCode(...q.subarray(i,i+24576))
 return btoa(r)
}
