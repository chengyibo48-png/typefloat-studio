const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {base}=require('./lab.cjs'),{wav}=require('./listen.cjs')
const dir=path.join(__dirname,'test','tease95'),fps=30,dt=1000/fps
fs.mkdirSync(dir,{recursive:true})
const scenes=[
 [0,0,'今天的烦恼，',96,5],
 [1,1,'就让它……',174,92],
 [5,0,'咻——',77,6],
 [4,0,'飞走吧！',93,6],
 [0,1,'轮到你啦！',88,null]
]
const len=scenes.reduce((n,s)=>n+s[3],0)
const style='*{animation:none!important;transition:none!important;caret-color:transparent!important}body>header,body>footer,body>aside,#clues,#hover,#notice{visibility:hidden!important}#cue95{position:fixed;pointer-events:none;z-index:50;border-radius:50%;border:2px solid #fff;background:#ff865660;box-shadow:0 0 0 2px #2c1b4160,0 2px 12px #30323740;transform:translate(-50%,-50%);width:30px;height:30px}#title95{position:fixed;top:18%;color:var(--nav);font-weight:800;letter-spacing:.06em;line-height:1.3;width:100%;text-align:center;left:0;pointer-events:none;z-index:10;font-size:30px}#title95 strong{font-size:61px;letter-spacing:.08em;color:#fff5d4}#title95 span{display:block;letter-spacing:.06em;font-weight:500;margin-top:17px;font-size:26px;color:#fff;}'
async function shot(br,j,draft){
 const [i,k,text,n,press]=scenes[j],off=scenes.slice(0,j).reduce((m,s)=>m+s[3],0)
 const p=await br.newPage({viewport:{width:540,height:960},deviceScaleFactor:draft?1:2,offline:true})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>{console.log('ERROR',e);errors.push(e.message)})
 await p.goto(base+'?qa=1&clock=1&model='+i+'&dpi='+(draft?1:2),{timeout:70000})
 await p.waitForFunction(()=>window.ready,{},{timeout:60000})
 await p.addStyleTag({content:style})
 await p.keyboard.press('m')
 await p.evaluate(([i,k,j,text])=>{
   TEST.select(i,k);TEST.step(1550)
   if(j!==1)TEST.fill(text,380)
   for(let a=0;a<65;a++)TEST.step(1000/60,a===64)
   TEST.fresh()
   const ring=document.createElement('div'),t=document.createElement('div')
   ring.id='cue95';t.id='title95';document.body.append(ring,t)
   if(j===4)t.innerHTML='<strong>字有引力</strong><span>你想发射哪句话？</span>'
   window.overlay=(f,hit,press)=>{
     const ease=x=>Math.min(1,Math.max(0,x))
     const a=f-hit.f
     ring.style.cssText='left:'+hit.x+'px;top:'+hit.y+'px;opacity:'+ease(Math.min((a+7)/5,(14-a)/12))+';transform:translate(-50%,-50%) scale('+(a<0?1-a*.07:.72+a*.086)+')'
     if(j===1){
       t.textContent=f<55?'点握把，写一句':'轻扣扳机'
       t.style.opacity=f<55?ease((55-f)/9):ease(Math.min((f-60)/9,(press+5-f)/9))
     }
     if(j===4){
       const r=1-Math.pow(1-ease((f+2)/14),3)
       t.style.opacity=r;t.style.transform='translateY('+((1-r)*18)+'px)'
       t.lastChild.style.opacity=ease((f-10)/12)
     }
   }
 },[i,k,j,text])
 const state=()=>p.evaluate(()=>TEST.inspect())
 assert(!(await state()).muted)
 const input=p.locator('#input')
 let hit={x:0,y:0,f:-50},fx=[],actions=[],prev=0,old=0
 const aim=async(key,f)=>{const {x,y}=(await state()).projected[key];hit={x,y,f}}
 if(press!==null)await aim(j===1?'grip':'trigger',j===1?14:press)
 const home=(await state()).view
 for(let f=0;f<n;f++){
   if(j===1){
     if(f===14){await p.mouse.click(hit.x,hit.y);await input.fill('')}
     if(f>=22&&f<=42&&(f-22)%5===0)await input.fill(text.slice(0,(f-22)/5+1))
     if(f===53){await p.click('#ok');await p.mouse.move(16,104)}
     if(f===84)await aim('trigger',press)
   }
   if(press!==null&&f===press){await p.mouse.move(hit.x,hit.y);await p.mouse.down()}
   if(press!==null&&f===press+3){await p.mouse.up();await p.mouse.move(15,110)}
   const keep=!draft||[0,16,29,45,58,74,89,97,113,144,168].includes(f)
   const [sounds,events]=await p.evaluate(([dt,f,hit,press,prev,old,j,home,keep])=>{
     if(j===4){
       const s=Math.sin(f/88*Math.PI)
       TEST.view(home[0]-.23*s,home[1]-.14*s,1+.047*s)
       TEST.pan(0,.08);if(f===11)TEST.tap("tank")
     }
     TEST.step(dt,keep||[13,52,83,press-1,press+2].includes(f))
     const st=TEST.inspect()
     window.overlay(f,hit,press)
     return [st.fx.slice(prev),st.events.slice(old)]
   },[dt,f,hit,press,prev,old,j,home,keep])
   for(const [m,...args] of sounds){fx.push([(off+f)*dt,...args]);prev++}
   for(const e of events){actions.push({...e,frame:off+f});old++}
   if(keep)await p.screenshot({path:path.join(dir,(draft?'look':'shot')+String(off+f).padStart(4,'0')+'.jpg'),type:'jpeg',quality:96})
   if(!draft&&f%45===0)console.log(j,f,n)
 }
 assert.deepEqual(errors,[])
 const outs=actions.filter(a=>a.event==='out')
 console.log(j,outs.map(a=>a.c).join(''),outs.map(a=>a.frame-off),'land',actions.find(a=>a.event==='land')?.frame-off)
 if(press!==null)assert.equal(outs.map(a=>a.c).join(''),text)
 if(!draft)fs.writeFileSync(path.join(dir,'scene'+j+'.json'),JSON.stringify({actions,fx,text,i,k,n,off},null,1))
 await p.close()
}
function master(pcm) {
 // A single 5 dB trim, identical for both channels, to leave 2 dB of headroom.
 const wave=Buffer.from(pcm)
 for(let j=0;j<wave.length;j+=2)wave.writeInt16LE(Math.round(wave.readInt16LE(j)*10**(5/20)),j)
 return wave
}
async function audio(br){
 const p=await br.newPage({viewport:{width:540,height:960},offline:true})
 await p.goto(base+'?qa=1&clock=1&dpi=.9',{timeout:70000})
 await p.waitForFunction(()=>window.ready,{},{timeout:60000})
 const shots=scenes.map((s,j)=>require(path.join(dir,'scene'+j+'.json'))),actions=shots.flatMap(s=>s.actions),fx=shots.flatMap(s=>s.fx)
 for(const {text,i,k,fx} of shots.slice(0,4)){
   const scores=await p.evaluate(a=>TEST.score(...a),[text,i,k])
   const events=fx.filter(a=>a[3]==='shot')
   assert.equal(scores.length,events.length)
   for(const [n,{cue,id,kind,interval}] of scores.entries())assert.deepEqual(events[n].slice(4,8),[id,kind,interval,cue])
 }
 const raw=Buffer.from(await p.evaluate(a=>TEST.soundtrack(...a),[fx,len/fps,2]),'base64')
 const pcm=raw.subarray(0,len*44100*4/fps)
 assert.equal(pcm.length,len*44100*4/fps)
 fs.writeFileSync(path.join(dir,'source.wav'),wav(pcm,44100,2))
 fs.writeFileSync(path.join(dir,'voice.wav'),wav(master(pcm),44100,2))
 fs.writeFileSync(path.join(dir,'take.json'),JSON.stringify({len,fps,gainDb:5,channels:2,actions,fx,output:[1080,1920]},null,1))
 console.log('stereo',len/fps,'s',fx.length,'events')
}
;(async()=>{
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--mute-audio','--disable-background-timer-throttling']})
 try {
   if(process.argv.includes('audio'))return await audio(br)
   const chosen=process.argv.slice(2).filter(x=>/^[0-4]$/.test(x)).map(Number)
   for(const j of chosen.length?chosen:[0,1,2,3,4])await shot(br,j,process.argv.includes('draft'))
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

