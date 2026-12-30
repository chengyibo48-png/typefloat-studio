// Play the offline page through real trigger clicks. Measure the spatial events
// against the rendered positions, then render those same events to two channels.
const {run}=require('./lab.cjs'),{test,gallery}=require('./paths.cjs'),{stem,wav}=require('./listen.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const clips=new Map()
const message='今天就到这里！',report={edition:process.argv.includes('final')?'final':'trial',
 method:'Chrome offline, pointer and B key, stepped animation, stereo Web Audio render of captured event stream',message,rows:[],passed:false}
const file=path.join(test,'spatial-path.json')
const save=()=>fs.writeFileSync(file,JSON.stringify(report,null,1)+'\n')
const round=x=>+x.toFixed(5)
run(async({br,p,go,use,point,errors,requests})=>{
 report.browser=br.version();report.errors=errors;report.requests=requests
 await p.emulateMedia({reducedMotion:'no-preference'})
 for(const view of ['front','reverse','portrait']){
   const phone=view==='portrait',width=phone?390:1158,height=phone?844:848
   await p.setViewportSize({width,height})
   await go('&model=0&dpi=1')
   for(let j=0;j<12;j++){
     const i=j>>1,k=j%2,key=stem(i,k)
     await use(i,k)
     await p.keyboard.press('0')
     await p.evaluate(()=>TEST.step(900))
     if(view==='reverse'){
       await p.keyboard.press('b')
       await p.evaluate(()=>TEST.step(940))
     }
     const initial=await p.evaluate(text=>{
       TEST.fresh()
       const origin=TEST.inspect().now-83
       TEST.fill(text,800)
       for(let n=0;n<119;n++)TEST.step(1000/120,n===118)
       const s=TEST.inspect()
       return {origin,ready:s.state,view:s.view,skin:2*s.i+s.k,size:s.size}
     },message)
     assert.equal(initial.ready,'ready');assert.equal(initial.skin,j)
     assert.equal(Math.cos(initial.view[0])<0,view==='reverse')
     assert.deepEqual(initial.size,[width,height])
     const {x,y}=await point('trigger')
     await p.mouse.move(x,y);await p.mouse.down()
     await p.evaluate(()=>TEST.step(77,false))
     await p.mouse.up()
     const trace=await p.evaluate(async ({origin,capture})=>{
       const emissions=[]
       for(let n=0;n<580;n++){
         TEST.step(1000/120,false)
         let s=TEST.inspect()
         if(s.sent?.length>emissions.length){
           // Render at the instant of emission; no movement between frames.
           TEST.step(0,true);s=TEST.inspect()
           const glyph=s.sent.at(-1),out=s.events.filter(e=>e.event==='out').at(-1)
           emissions.push({id:out.id,c:out.c,port:out.port,at:out.at,
              muzzleX:out.mouth.x,firstX:glyph.x,originError:Math.hypot(out.mouth.x-glyph.x,out.mouth.y-(s.size[1]-glyph.y))})
         }
         if(s.state==='empty')break
       }
       TEST.step(1250,true)
       const s=TEST.inspect(),read=document.getElementById('readText').getBoundingClientRect()
       if(s.state!=='empty'||read.width<=0)throw Error('No settled page after click: '+s.state)
       const fx=s.fx,relative=fx.map(([time,...args])=>[time-origin,...args])
       const shots=relative.filter(a=>a[3]==='shot'),land=relative.find(a=>a[3]==='land')
       const encoded=await TEST.soundtrack(relative,Math.max(4.36,land[0]*.001+.6),2)
       const raw=atob(encoded)
       function balance(start,end){
         const from=Math.round(start*44.1),to=Math.min(raw.length/4,Math.round(end*44.1))
         function sample(k){const v=raw.charCodeAt(k)|raw.charCodeAt(k+1)<<8;return (v>32767?v-65536:v)/32768}
         let l=0,r=0
         for(let f=from;f<to;f++){l+=sample(f*4)**2;r+=sample(f*4+2)**2}
         return {balance:+((r-l)/Math.max(l+r,1e-12)).toFixed(5),rms:+Math.sqrt((l+r)/(2*(to-from))).toFixed(6)}
       }
       return {clip:capture?encoded:null,first:shots[0][0],last:land[0],emissions,fx,landTime:s.events.find(e=>e.event==='land').at,settled:s.sent,center:read.left+read.width/2,
          audio:{flight:balance(shots[0][0],land[0]),tail:balance(land[0]+24,land[0]+480)}}
     },{origin:initial.origin,capture:!phone&&(j===3||j===9)})
     if(trace.clip){
       const audio=Buffer.from(trace.clip,'base64'),start=Math.round((trace.first-70)*44.1),stop=Math.round((trace.last+595)*44.1)
       const chunk=audio.subarray(start*4,stop*4)
       for(let t=0;t<882;t++)for(const j of [0,2])for(const at of [4*t+j,chunk.length-4-4*t+j])chunk.writeInt16LE(Math.round(chunk.readInt16LE(at)*t/882),at)
       clips.set(j+view,chunk)
     }
     const shots=trace.fx.filter(a=>a[3]==='shot'),land=trace.fx.filter(a=>a[3]==='land')
     assert.equal(shots.length,message.length);assert.equal(land.length,1)
     const pan=x=>Math.min(.62,Math.max(-.62,1.38*(x/width-.5)))
     const problems=[]
     const row={key,j,view,width,height,folder:report.edition,audio:trace.audio,
       centerX:round(trace.center),landPan:land[0][8],shots:[],problems}
     for(const [n,a] of shots.entries()){
       const [time,model,skin,type,id,kind,interval,cue,from,to,duration]=a
       const o=trace.emissions[n],end=trace.settled[n]
       if(model!==i||skin!==k||o.id!==n||end.id!==n||id!==n||o.c!==message[n]||end.c!==o.c||o.port!==(i===4?n%2:0))problems.push('identity '+n)
       if(o.at!==time||!kind||!cue||![interval,from,to,duration].every(Number.isFinite)||interval<=0||duration<=0)problems.push('timing '+n)
       // The initial glyph and final settled mesh are independent readings.
       // Allow for the renderer's one-pixel edge guard and fractional CSS coordinates.
       if(o.originError>1||Math.abs(from-pan(o.firstX))>1.5/width)problems.push('origin '+n)
       if(Math.abs(to-pan(end.x))>1.5/width)problems.push('destination '+n)
       row.shots.push({n,c:o.c,port:o.port,cue,at:round(time-initial.origin),duration:round(duration),mouthX:round(o.muzzleX),
           originError:round(o.originError),endX:round(end.x),fromPan:round(from),toPan:round(to)})
     }
     const a=land[0]
     if(a[0]!==trace.landTime||a[1]!==i||a[2]!==k||a[4]!==shots.length-1||a[5]!=='last'||!Number.isFinite(a[8])||Math.abs(a[8]-pan(trace.center))>1.5/width)problems.push('landing')
     const last=shots.at(-1),lag=a[0]-last[0]-last[10]
     if(lag<-.01||lag>1000/120+.01)problems.push('duration')
     row.landPan=round(a[8])
     row.meanPosition=round(row.shots.reduce((sum,s)=>sum+s.toPan,0)/shots.length)
     if([trace.audio.flight,trace.audio.tail].some(r=>r.rms<1e-5))problems.push('silence')
     if(phone){
       // The muzzle can still be to one side. Only the landing strip is centred.
       if(Math.abs(row.landPan)>.01||Math.abs(trace.audio.tail.balance)>.09)problems.push('portrait centre')
     }else{
       const sign=view==='front'?-1:1
       if(row.landPan*sign<.1||row.meanPosition*sign<.1||trace.audio.tail.balance*sign<.05)problems.push('side')
       if(view==='reverse'){
         const front=report.rows.find(q=>q.j===j&&q.view==='front')
         if(trace.audio.flight.balance<=front.audio.flight.balance)problems.push('channel order')
       }
     }
     row.pass=!problems.length
     console.log(key.slice(0,3),view,row.landPan,row.audio.flight.balance,row.audio.tail.balance,problems)
     report.rows.push(row);save()
   }
 }
 report.passed=report.rows.length===36&&report.rows.every(r=>r.pass)&&!errors.length&&!requests.length
 save();assert(report.passed,'See test/spatial-path.json for details')
 if(report.edition==='final'){
   const reel=[3,9].flatMap(j=>[clips.get(j+'front'),Buffer.alloc(4*7938),clips.get(j+'reverse'),Buffer.alloc(4*17640)])
   fs.writeFileSync(path.join(gallery,'正反面试飞.wav'),wav(Buffer.concat(reel),44100,2))
 }
 console.log('36 views, 252 launches, 36 landings and channel direction checked.')
}).catch(e=>{console.error(e);process.exitCode=1})
