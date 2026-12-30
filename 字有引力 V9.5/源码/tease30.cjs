// 30-second portrait real-build demo. Frames come from the actual V9.5 page,
// including its WebGL gun, sentence launcher and spatial Web Audio engine.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const {base}=require('./lab.cjs'),{wav}=require('./listen.cjs')
const dir=path.join(__dirname,'test','tease30'),fps=30,dt=1000/fps
fs.mkdirSync(dir,{recursive:true})

const scenes=[
 {i:0,k:0,text:'今天的烦恼。',n:180,press:120,code:'01A',label:'星邮航线',sub:'把烦恼写下来'},
 {i:1,k:1,text:'就让它飞走吧！',n:180,press:104,code:'02B',label:'水母夜潜',sub:'换一把更有趣的枪'},
 {i:5,k:0,text:'轮到你啦！',n:180,press:96,code:'06A',label:'晚风放送',sub:'一句一句，出膛'},
 {i:4,k:0,text:'发射出去！',n:180,press:92,code:'05A',label:'繁花散场',sub:'每句话都有自己的轨迹'},
 {i:2,k:0,text:'',n:180,press:null,code:'03A',label:'加急小报',sub:'字有引力 · 实机演示'}
]
const len=scenes.reduce((n,s)=>n+s.n,0)
const style=`
*{animation:none!important;transition:none!important;caret-color:transparent!important}
body>header,body>footer,body>aside,#clues,#hover,#notice{visibility:hidden!important}
#cue30{position:fixed;pointer-events:none;z-index:50;border-radius:50%;border:2px solid #fff;background:#ff865660;box-shadow:0 0 0 2px #2c1b4160,0 2px 12px #30323740;transform:translate(-50%,-50%);width:30px;height:30px}
#hud30{position:fixed;inset:0;pointer-events:none;z-index:45;color:var(--nav);font-family:ui-sans-serif,system-ui,'Microsoft YaHei',sans-serif}
#hud30 .brand{position:absolute;left:38px;top:31px;display:flex;align-items:center;gap:11px;font-weight:800;font-size:26px;letter-spacing:.06em}
#hud30 .brand b{display:inline-flex;width:33px;height:33px;border-radius:12px;background:#ff806f;color:#fff;align-items:center;justify-content:center;font-size:18px;box-shadow:0 4px 14px #5e425333}
#hud30 .brand small{display:block;font-size:11px;letter-spacing:.24em;opacity:.65;margin-top:3px;font-weight:700}
#hud30 .brand span{display:block}
#hud30 .badge{position:absolute;right:40px;top:34px;padding:11px 15px;border:1px solid #ffffff70;background:#ffffff55;border-radius:16px;font:700 13px/1.1 ui-monospace,Consolas,monospace;letter-spacing:.11em;backdrop-filter:blur(12px)}
#hud30 .copy{position:absolute;left:42px;bottom:53px;max-width:82%;text-shadow:0 2px 14px #10283d33}
#hud30 .copy strong{font-size:21px;letter-spacing:.07em;display:block}
#hud30 .copy span{font-size:14px;letter-spacing:.11em;opacity:.68;display:block;margin-top:7px}
#hud30 .progress{position:absolute;left:42px;right:42px;bottom:28px;height:3px;border-radius:4px;background:#ffffff55;overflow:hidden}
#hud30 .progress i{display:block;height:100%;width:0;background:currentColor;border-radius:4px;transform-origin:left}
#hud30 .prompt{position:absolute;left:50%;top:16%;transform:translateX(-50%);text-align:center;white-space:nowrap;opacity:0;text-shadow:0 3px 20px #10283d44}
#hud30 .prompt strong{display:block;font-size:32px;letter-spacing:.09em}
#hud30 .prompt span{display:block;font-size:15px;letter-spacing:.16em;opacity:.72;margin-top:10px}
`
function master(pcm){const wave=Buffer.from(pcm);for(let j=0;j<wave.length;j+=2)wave.writeInt16LE(Math.round(wave.readInt16LE(j)*10**(5/20)),j);return wave}
async function shot(br,j,draft){
 const s=scenes[j],off=scenes.slice(0,j).reduce((m,x)=>m+x.n,0)
 const p=await br.newPage({viewport:{width:540,height:960},deviceScaleFactor:draft?1:2,offline:true})
 p.setDefaultTimeout(7000);const errors=[]
 p.on('pageerror',e=>{console.log('ERROR',e);errors.push(e.message)})
 await p.goto(base+'?qa=1&clock=1&model='+s.i+'&dpi='+(draft?1:2),{timeout:70000})
 await p.waitForFunction(()=>window.ready,{},{timeout:60000})
 await p.addStyleTag({content:style})
 await p.keyboard.press('m')
 await p.evaluate(({s,j})=>{
   const h=document.createElement('div');h.id='hud30';h.innerHTML=`<div class="brand"><b>字</b><span>字有引力<small>TYPE FLOAT · REAL BUILD</small></span></div><div class="badge">${s.code} · ${s.label}</div><div class="copy"><strong>${s.sub}</strong><span>点击握把装填　·　轻扣扳机发射</span></div><div class="progress"><i></i></div><div class="prompt"><strong></strong><span></span></div>`;document.body.append(h)
   const ring=document.createElement('div');ring.id='cue30';document.body.append(ring)
   const prompt=h.querySelector('.prompt'),bar=h.querySelector('.progress i')
   if(j===4){h.querySelector('.copy strong').textContent='打开链接，亲自玩一局';h.querySelector('.copy span').textContent='type-float-text-launcher.bracedpiano9.chatgpt.site'}
   prompt.querySelector('strong').textContent=j===4?'字有引力':j===0?'如果烦恼可以被发射出去？':j===1?'换一把，更有趣的枪。':j===2?'一句一句，出膛。':'把想说的话发射出去。'
   prompt.querySelector('span').textContent=j===4?'把想说的话，变成看得见的轨迹。':'真实操作 · WebGL · Web Audio'
   window.overlay=(f,hit,press)=>{
     const a=f-hit.f,ease=x=>Math.min(1,Math.max(0,x))
     ring.style.cssText='left:'+hit.x+'px;top:'+hit.y+'px;opacity:'+ease(Math.min((a+7)/5,(14-a)/12))+';transform:translate(-50%,-50%) scale('+(a<0?1-a*.07:.72+a*.086)+')'
     bar.style.transform='scaleX('+ease((f+1)/s.n)+')'
     prompt.style.opacity=j===4?ease((f+5)/18):j===0?ease(Math.min((f+4)/18,(52-f)/14)):0
     if(j===4){prompt.style.transform='translateX(-50%) translateY('+((1-ease((f+5)/18))*18)+'px)'}
   }
 },{s,j})
 await p.evaluate(([i,k,text])=>{TEST.select(i,k);TEST.step(1550);if(text){TEST.fill(text,380);for(let a=0;a<65;a++)TEST.step(1000/60,a===64)}TEST.fresh()},[s.i,s.k,s.text])
 const state=()=>p.evaluate(()=>TEST.inspect()),input=p.locator('#input')
 let hit={x:0,y:0,f:-50},fx=[],actions=[],prev=0,old=0
 const aim=async(key,f)=>{const st=await state();hit={x:st.projected[key].x,y:st.projected[key].y,f}}
 if(s.press!==null)await aim('trigger',s.press)
 const home=(await state()).view
 for(let f=0;f<s.n;f++){
   if(s.press!==null&&f===s.press){await p.mouse.move(hit.x,hit.y);await p.mouse.down()}
   if(s.press!==null&&f===s.press+3){await p.mouse.up();await p.mouse.move(14,110)}
   const keep=!draft||[0,16,29,45,58,74,89,101,119,139,159,179].includes(f)
   const [sounds,events]=await p.evaluate(([dt,f,hit,press,prev,old,j,home,keep,s])=>{
     if(j===2){const q=Math.sin(f/s.n*Math.PI);TEST.view(home[0]-.15*q,home[1]-.10*q,1+.035*q)}
     // Keep the flower gun on its authored framing while the letters leave
     // the muzzle. The original model has a shallow trigger spot, so avoid
     // re-framing on every tick during its press window.
     TEST.step(dt,keep||[press-1,press+2].includes(f));const st=TEST.inspect();window.overlay(f,hit,press);return [st.fx.slice(prev),st.events.slice(old)]
   },[dt,f,hit,s.press,prev,old,j,home,keep,s])
   for(const [m,...args] of sounds){fx.push([(off+f)*dt,...args]);prev++}
   for(const e of events){actions.push({...e,frame:off+f});old++}
   if(keep)await p.screenshot({path:path.join(dir,'shot'+String(off+f).padStart(4,'0')+'.jpg'),type:'jpeg',quality:96})
 }
 assert.deepEqual(errors,[])
 const outs=actions.filter(a=>a.event==='out')
 console.log(j,outs.map(a=>a.c).join(''),outs.map(a=>a.frame-off),'land',actions.find(a=>a.event==='land')?.frame-off)
 if(s.press!==null)assert.equal(outs.map(a=>a.c).join(''),s.text)
 fs.writeFileSync(path.join(dir,'scene'+j+'.json'),JSON.stringify({actions,fx,text:s.text,i:s.i,k:s.k,n:s.n,off},null,1))
 await p.close()
}
async function audio(br){
 const p=await br.newPage({viewport:{width:540,height:960},offline:true});await p.goto(base+'?qa=1&clock=1&dpi=.9',{timeout:70000});await p.waitForFunction(()=>window.ready,{},{timeout:60000})
 const shots=scenes.map((s,j)=>require(path.join(dir,'scene'+j+'.json'))),actions=shots.flatMap(s=>s.actions),fx=shots.flatMap(s=>s.fx)
 for(const {text,i,k,fx} of shots.slice(0,4)){const scores=await p.evaluate(a=>TEST.score(...a),[text,i,k]);const events=fx.filter(a=>a[3]==='shot');assert.equal(scores.length,events.length);for(const [n,{cue,id,kind,interval}] of scores.entries())assert.deepEqual(events[n].slice(4,8),[id,kind,interval,cue])}
 const raw=Buffer.from(await p.evaluate(a=>TEST.soundtrack(...a),[fx,len/fps,2]),'base64');const pcm=raw.subarray(0,len*44100*4/fps);assert.equal(pcm.length,len*44100*4/fps)
 fs.writeFileSync(path.join(dir,'source.wav'),wav(pcm,44100,2));fs.writeFileSync(path.join(dir,'voice.wav'),wav(master(pcm),44100,2));fs.writeFileSync(path.join(dir,'take.json'),JSON.stringify({len,fps,gainDb:5,channels:2,actions,fx,output:[1080,1920]},null,1));console.log('stereo',len/fps,'s',fx.length,'events')
}
;(async()=>{const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--mute-audio','--disable-background-timer-throttling']});try{if(process.argv.includes('audio'))return await audio(br);const chosen=process.argv.slice(2).filter(x=>/^[0-4]$/.test(x)).map(Number);for(const j of chosen.length?chosen:[0,1,2,3,4])await shot(br,j,process.argv.includes('draft'))}finally{await br.close()}})().catch(e=>{console.error(e);process.exitCode=1})
