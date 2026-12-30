// Horizontal 16:9 launch-style demo. The page stays alive for the whole take so
// model changes, loading, typing and firing read as one continuous presentation.
const path=require('path'),fs=require('fs'),assert=require('assert/strict')
const {run,show}=require('./lab.cjs'),{film}=require('./paths.cjs'),{wav,summarize}=require('./listen.cjs')
const fps=30,len=900,dt=1000/fps,dir=path.join(film,'launch30'),outSize=[1920,1080]
const dry=process.argv.includes('draft')
fs.mkdirSync(dir,{recursive:true})
const file=f=>'shot'+String(f).padStart(4,'0')+'.jpg'
const selected=[0,15,30,45,60,75,90,105,120,135,150,165,180,195,210,225,240,255,270,285,300,315,330,345,360,375,390,405,420,435,450,465,480,495,510,525,540,555,570,585,600,615,630,645,660,675,690,705,720,735,750,765,780,795,810,825,840,855,870,885,899]
const css=`
*{animation:none!important;transition:none!important;caret-color:transparent!important}
#hover{display:none!important}
body>header{visibility:hidden!important}
#moviePointer{position:fixed;z-index:29;background:#ff6843;color:#fff;border:3px solid white;pointer-events:none;width:15px;height:15px;border-radius:50%;filter:drop-shadow(0 1px 4px #1236);transform:translate(-50%,-50%)}
#moviePointer:after{content:"";position:absolute;inset:calc(-1 * var(--ring));border:2px solid #ff7745;border-radius:50%;opacity:var(--pulse)}
#launchHud{position:fixed;inset:0;z-index:24;pointer-events:none;font-family:ui-sans-serif,system-ui,'Microsoft YaHei',sans-serif;color:var(--nav)}
#launchHud .brand{position:absolute;left:42px;top:28px;display:flex;gap:12px;align-items:center;font-weight:800;font-size:25px;letter-spacing:.06em;text-shadow:0 2px 14px #fff8}
#launchHud .brand b{width:32px;height:32px;border-radius:11px;background:#ff7c6d;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:17px}
#launchHud .brand small{display:block;font:700 11px/1.2 ui-monospace,Consolas,monospace;letter-spacing:.22em;opacity:.62;margin-top:3px}
#launchHud .badge{position:absolute;right:40px;top:30px;padding:10px 15px;border-radius:18px;border:1px solid #fff9;background:#ffffff52;backdrop-filter:blur(10px);font:700 13px ui-monospace,Consolas,monospace;letter-spacing:.12em}
#launchHud .caption{position:absolute;left:45px;bottom:56px;text-shadow:0 2px 14px #fff8}
#launchHud .caption strong{display:block;font-size:22px;letter-spacing:.07em}
#launchHud .caption span{display:block;font-size:13px;opacity:.7;letter-spacing:.11em;margin-top:6px}
#launchHud .line{position:absolute;left:45px;right:45px;bottom:20px;height:3px;background:#ffffff73;border-radius:5px;overflow:hidden}
#launchHud .line i{display:block;width:0;height:100%;background:currentColor;transform-origin:left;border-radius:5px}
#launchHud .transition{position:absolute;inset:0;background:#101c35;opacity:0;mix-blend-mode:multiply}
#launchHud .center{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);text-align:center;opacity:0;white-space:nowrap}
#launchHud .center strong{display:block;font-size:34px;letter-spacing:.12em}
#launchHud .center span{display:block;font-size:14px;letter-spacing:.18em;opacity:.72;margin-top:9px}
`
const caption=(p,title,sub,code)=>p.evaluate(([title,sub,code])=>{const h=document.querySelector('#launchHud');h.querySelector('.caption strong').textContent=title;h.querySelector('.caption span').textContent=sub;h.querySelector('.badge').textContent=code+'  ·  REAL BUILD'},[title,sub,code])
async function stage(p,title,sub,code){await caption(p,title,sub,code)}
run(async({p,go,state,point,step,click})=>{
 await p.setViewportSize({width:1920,height:1080})
 await go('&model=0&dpi=1.05')
 await p.addStyleTag({content:css})
 await p.evaluate(()=>{const h=document.createElement('div');h.id='launchHud';h.innerHTML='<div class="brand"><b>字</b><span>字有引力<small>TYPE FLOAT · V9.5 LAUNCH DEMO</small></span></div><div class="badge">01A · REAL BUILD</div><div class="caption"><strong>把想说的话，变成看得见的轨迹</strong><span>真实页面 · 真实操作 · 真实声音</span></div><div class="line"><i></i></div><div class="transition"></div><div class="center"><strong></strong><span></span></div>';document.body.append(h);const d=document.createElement('div');d.id='moviePointer';document.body.append(d);window.markPoint=(x,y,fade,stroke)=>{Object.assign(d.style,{left:x+'px',top:y+'px',opacity:String(fade)});d.style.setProperty('--ring',(6+16*stroke)+'px');d.style.setProperty('--pulse',1-stroke)};window.launchCue=(title,sub,alpha)=>{const c=h.querySelector('.center');c.querySelector('strong').textContent=title;c.querySelector('span').textContent=sub;c.style.opacity=alpha}})
 await p.keyboard.press('m');assert.equal((await state()).muted,false)
 await stage(p,'把想说的话，变成看得见的轨迹','真实页面 · 真实操作 · 真实声音','01A')
 await step(1800,3);await p.evaluate(()=>TEST.fresh())
 const input=p.locator('#input');let fx=[],actions=[],from=0,evFrom=0,hit={x:0,y:0,since:-50,fade:0},anchor=null
 const aim=async key=>{const q=await point(key);hit={x:q.x,y:q.y,since:0,fade:1};return q}
 const hide=async()=>{hit.fade=0;await p.mouse.move(45,160)}
 const capture=async f=>{const keep=!dry||selected.includes(f);const data=await p.evaluate(([ms,frame,hit,from,evFrom,keep])=>{TEST.step(ms,keep||[52,88,112,118,202,245,270,294,300,366,405,420,502,548,572,590,670,705,804].includes(frame));window.markPoint(hit.x,hit.y,hit.fade,Math.min(1,Math.max(0,(frame-hit.since)/11)));const s=TEST.inspect();return [s.fx.slice(from),s.events.slice(evFrom),s.state,s.now]},[dt,f,hit,from,evFrom,keep]);for(const [ms,...args] of data[0]){fx.push([f*dt,...args]);from++}for(const e of data[1]){actions.push({...e,frame:f});evFrom++}if(keep)await p.screenshot({path:path.join(dir,file(f)),type:'jpeg',quality:96,caret:'hide'});return data}
 const text1='今天的烦恼。'
 // Act I · write, load, fire.
 // The editor is opened on-camera so the presentation starts with a clean
 // stage and the first visible action is the real grip click.
 for(let f=0;f<900;f++){
   if(f===20){const q=await aim('grip');await p.mouse.move(q.x,q.y);await p.mouse.click(q.x,q.y);await input.fill('');await hide();await stage(p,'先写一句','点击握把，装填一段话','01A')}
   if(f>=26&&f<=54)await input.fill(text1.slice(0,Math.min(text1.length,1+Math.floor((f-26)*text1.length/29))))
   if(f===60){await p.click('#ok');await hide();await stage(p,'装填完成','文字进入透明弹舱，等待扣动扳机','01A')}
   if(f===105){const q=await aim('trigger');await p.mouse.move(q.x,q.y);await p.mouse.down()}
   if(f===110){await p.mouse.up();await hide();await stage(p,'逐字出膛','每个字符都拥有自己的节奏','01A')}
   if(f===190){await stage(p,'准备切换','下一把枪，换一种情绪','02B');await p.evaluate(()=>{const t=document.querySelector('#launchHud .transition');t.style.transition='opacity .35s';t.style.opacity='.72'});await p.evaluate(()=>TEST.step(1));}
   if(f===198){const q=await point('dial');await p.mouse.click(q.x,q.y);await hide()}
   if(f===205){await p.locator('#cards [data-model="1"]').click()}
   if(f===218){await p.locator('#cards [data-model="1"][data-skin="1"]').click();await hide();await p.evaluate(()=>document.querySelector('#launchHud .transition').style.opacity='0');await p.evaluate(()=>{TEST.select(1,1);for(let i=0;i<70;i++)TEST.step(1000/60);TEST.fresh()});from=0;evFrom=0;await stage(p,'水母夜潜','切换枪型与皮肤，保持动作连贯','02B')}
   if(f===250){await aim('grip');const q=hit;await p.mouse.click(q.x,q.y);await input.fill('');await hide()}
   if(f>=258&&f<=286)await input.fill('就让它飞走吧！'.slice(0,Math.min(7,1+Math.floor((f-258)*7/29))))
   if(f===292){await p.click('#ok');await hide()}
   if(f===330){const q=await aim('trigger');await p.mouse.move(q.x,q.y);await p.mouse.down()}
   if(f===335){await p.mouse.up();await hide();await stage(p,'一段话，一句句发射','听见每个落点，画面随声音呼吸','02B')}
   if(f===410){await stage(p,'观察细节','拖动检视枪口、透明弹舱和动态材质','06A');await p.evaluate(()=>{const t=document.querySelector('#launchHud .transition');t.style.transition='opacity .3s';t.style.opacity='.6'});await p.evaluate(()=>{TEST.select(5,0);for(let i=0;i<85;i++)TEST.step(1000/60);TEST.fresh()});from=0;evFrom=0;await p.evaluate(()=>document.querySelector('#launchHud .transition').style.opacity='0')}
   if(f===435){anchor=await point('tank');await p.mouse.move(anchor.x,anchor.y);await p.mouse.down();hit={x:anchor.x,y:anchor.y,since:f,fade:1}}
   if(f>435&&f<=495&&anchor){const t=(f-435)/60,s=Math.sin(Math.PI*t),x=anchor.x+175*s+30*t,y=anchor.y-48*Math.sin(2*Math.PI*t)*s;hit.x=x;hit.y=y;await p.mouse.move(x,y)}
   if(f===496){await p.mouse.up();await hide();await stage(p,'看见它的机械美感','松手后镜头停留，继续操作由你决定','06A')}
   if(f===510){await stage(p,'再发一句','不同枪型，拥有不同的出字性格','05A');await p.evaluate(()=>{const t=document.querySelector('#launchHud .transition');t.style.transition='opacity .3s';t.style.opacity='.58'});await p.evaluate(()=>{TEST.select(4,0);for(let i=0;i<85;i++)TEST.step(1000/60);TEST.fresh()});from=0;evFrom=0;await p.evaluate(()=>document.querySelector('#launchHud .transition').style.opacity='0');const q=await point('grip');await p.mouse.click(q.x,q.y);await input.fill('');await hide()}
   if(f>=535&&f<=563)await input.fill('轮到你啦！'.slice(0,Math.min(5,1+Math.floor((f-535)*5/29))))
   if(f===570){await p.click('#ok');await hide()}
   if(f===640){const q=await aim('trigger');await p.mouse.move(q.x,q.y);await p.mouse.down()}
   if(f===645){await p.mouse.up();await hide();await stage(p,'轮到你了','点击扳机，发射你的下一句话','05A')}
   if(f===760){await stage(p,'最后看一眼','文字落稳，枪身回到收藏级静止画面','03A');await p.evaluate(()=>{const t=document.querySelector('#launchHud .transition');t.style.transition='opacity .35s';t.style.opacity='.58'});await p.evaluate(()=>{TEST.select(2,0);for(let i=0;i<85;i++)TEST.step(1000/60);TEST.fresh()});from=0;evFrom=0;await p.evaluate(()=>document.querySelector('#launchHud .transition').style.opacity='0')}
   if(f===730)await p.evaluate(()=>window.launchCue('字有引力','把想说的话，变成看得见的轨迹。',1))
   if(f===760)await p.evaluate(()=>{document.querySelector('#launchHud .caption strong').textContent='打开链接，亲自玩一局';document.querySelector('#launchHud .caption span').textContent='type-float-text-launcher.bracedpiano9.chatgpt.site'})
   const data=await capture(f);if([218,250,292,300,305,365,390,500,554,575,580,675].includes(f)){const z=await state();console.log('TRACE',f,data[2],z.i,z.k,z.waiting.length,z.remaining)}if(f%120===0)console.log('record',f,data[2],Math.round(data[3]))
 }
 const final=await state();assert.equal(final.state,'empty');const outs=actions.filter(e=>e.event==='out');console.log('OUTS',outs.map(e=>e.c).join(''),outs.map(e=>e.frame));assert(outs.length>=12);assert(fx.filter(e=>e[3]==='shot').length===outs.length)
 const channels=2;const pcm=Buffer.from(await p.evaluate(a=>TEST.soundtrack(...a),[fx,len/fps,channels]),'base64');assert.equal(pcm.length,Math.round(len/fps*44100)*channels*2);const sound=summarize(pcm,fx,channels);assert.equal(sound.limit,0)
 fs.writeFileSync(path.join(dir,'voice.wav'),wav(pcm,44100,channels));fs.writeFileSync(path.join(dir,'take.json'),JSON.stringify({fps,len,channels,output:outSize,fx,actions,sound,notes:'连续页面横屏发布会演示'},null,1));show({frames:len,seconds:len/fps,launches:outs.length,sound})
}).catch(e=>{console.error(e);process.exitCode=1})
