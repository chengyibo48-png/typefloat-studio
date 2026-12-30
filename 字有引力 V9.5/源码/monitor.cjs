// Instrument only the isolated browser used for QA. Carrier is muted by lab.cjs.
// The analyser is tapped before the system speakers; it never changes the device volume.
const {run}=require('./lab.cjs'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {test}=require('./paths.cjs')
run(async({p,click,go,state,use,step})=>{
 await p.addInitScript(()=>{
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(...args){
       const result=connect.apply(this,args)
       if(args[0]===this.context.destination&&this.context instanceof AudioContext){
          const ctx=this.context,meter=ctx.createAnalyser()
          meter.fftSize=4096;connect.call(this,meter)
          const data=new Float32Array(meter.fftSize)
          window.probe=()=>{
            meter.getFloatTimeDomainData(data)
            let peak=0
            for(let x of data)peak=Math.max(Math.abs(x),peak)
            return {peak,now:ctx.currentTime,state:ctx.state}
          }
       }
       return result
    }
 })
 await go('&model=0&dpi=.6')
 const result=[]
 for(let e=0;e<12;e++){
    const i=e>>1,k=e%2
    await use(i,k)
    await click('sound')
    await p.waitForFunction(()=>window.probe&&probe().state==='running',null,{timeout:9000})
    const item=await p.evaluate(async e=>{
       const delay=ms=>new Promise(f=>setTimeout(f,ms))
       const until=async t=>{
         const end=probe().now+t
         for(let j=0;j<140&&probe().now<end;j++)await delay(12)
         if(probe().now<end)throw Error('context stalled')
       }
       const peak=async t=>{
          const end=probe().now+t
          let max=0
          for(let j=0;j<80;j++){
            const {now,peak}=probe()
            max=Math.max(peak,max)
            if(now>=end)break
            await delay(14)
          }
          return max
       }
       TEST.fresh()
       TEST.view(-Math.PI-.319,.144);TEST.step(710,false);TEST.tap('story')
       const back=await peak(.097)
       const host=document.querySelector('#stage')
       host.dispatchEvent(new WheelEvent('wheel',{deltaY:44,bubbles:true,cancelable:true,clientX:innerWidth/2,clientY:innerHeight/2}))
       await until(.156)
       const stop=await peak(.216)
       TEST.view(.31,.181);TEST.step(430,false);TEST.fill('声音有多远？',380)
       await until(.045)
       const fill=await peak(.089)
       TEST.tap('sound')
       await until(.16)
       const off=await peak(.231)
       TEST.step(523,false);TEST.tap('sound');TEST.down(true);TEST.down(false);TEST.tap('trigger')
       let steps=0
       const shots=[]
       while(TEST.inspect().state==='shoot'&&steps++<72){
         const count=TEST.inspect().fx.length
         TEST.step(54,false)
         if(TEST.inspect().fx.length!==count){
           const x=await peak(.068)
           shots.push(x)
         }
       }
       for(let j=0;j<120;j++){
         if(j%24===0)TEST.step(75,false)
         TEST.tap('tank')
       }
       const crash=TEST.inspect().sound
       TEST.tap('sound');await until(.154)
       const silence=await peak(.14)
       TEST.step(2900,false)
       const {muted,sound,fx}=TEST.inspect()
       return {e,back,stop,fill,off,shots,silence,muted,crash,sound,fx:fx.filter(a=>a[3]==='shot').length}
    },e)
    console.log(e,item.back,item.stop,item.fill,item.off,item.shots.length,item.silence,item.sound)
    result.push(item)
    fs.writeFileSync(path.join(test,'monitor.json'),JSON.stringify(result,null,2))
 }
 for(const t of result){
    assert.ok(t.muted&&t.sound.active===0&&t.crash.highWater<=52)
    assert.ok(t.fill>.001&&t.back>.001&&t.shots.filter(s=>s>.001).length>=5)
    // Residual below -80 dB is scheduler/FFT quantisation and is inaudible.
    assert.ok(t.stop<.0001&&t.off<.0001&&t.silence<.0001)
    assert.equal(t.fx,6)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
