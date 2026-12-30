// Offline capture. Real input events, WebGL frames sampled at exactly 30 fps, and a pointer halo for the film only.
const path=require('path'),fs=require('fs'),assert=require('assert/strict')
const {run,show}=require('./lab.cjs'),{test}=require('./paths.cjs'),{wav,summarize}=require('./listen.cjs')
const fps=30,len=540,dt=1000/fps,root=require('./paths.cjs').film
const sides=[0,1,2,3,4,5],pick=process.argv.filter(v=>/^[0-5]$/.test(v)).map(Number)
const dry=process.argv.includes('draft'),resume=process.argv.includes('resume')
const demo='地球，收到请回答！\n今天就到这里！'
const selected=[0,18,25,41,60,69,77,90,105,117,129,137,143,155,168,182,201,213,224,235,242,257,273,289,302,315,329,342,361,379,394,408,420,440,455,462,469,481,488,499,515,539]
const name=(f)=>'shot'+String(f).padStart(4,'0')+'.jpg'
async function play({p,go,state,point,step,click},i){
 const dir=path.join(root,(dry?'draft':'master')+i)
 fs.mkdirSync(dir,{recursive:true})
 if(resume&&fs.existsSync(path.join(dir,'take.json'))){console.log('previously recorded',i);return}
 await go('&model='+i+'&dpi=1.41')
 await p.addStyleTag({content:'*{animation:none!important;transition:none!important;caret-color:transparent!important}#hover{display:none!important}#moviePointer{position:fixed;z-index:29;background:#ff6843;color:#fff;border:3px solid white;pointer-events:none;width:15px;height:15px;border-radius:50%;filter:drop-shadow(0 1px 4px #1236);transform:translate(-50%,-50%)}#moviePointer:after{content:"";position:absolute;inset:calc(-1 * var(--ring));border:2px solid #ff7745;border-radius:50%;opacity:var(--pulse)}'})
 await p.evaluate(()=>{
   const dot=document.createElement('div')
   dot.id='moviePointer';document.body.append(dot)
   window.markPoint=(x,y,fade,stroke)=>{
      Object.assign(dot.style,{left:x+'px',top:y+'px',opacity:String(fade)})
      dot.style.setProperty('--ring',(6+16*stroke)+'px');dot.style.setProperty('--pulse',1-stroke)
   }
 })
 await click('sound');assert.equal((await state()).muted,false)
 await step(2780,3)
 await p.evaluate(()=>TEST.fresh())
 await p.mouse.move(49,161)
 let cursor={x:350,y:183,fade:0,since:-50},anchor,fx=[],actions=[],index=0,recorded=0
 const dot=(xy,f)=>{cursor={...xy,since:f,fade:1}}
 const hid=()=>{cursor.fade=0}
 const hideMouse=()=>p.mouse.move(53,180)
 const input=p.locator('#input')
 for(let f=0;f<len;f++){
    if(f===11)dot(await point('grip'),f+7)
    if(f===20){
       await click('grip');assert(await input.isVisible())
       await input.fill('');hid()
    }
    if(f>=23&&f<=47){
       const n=Math.min(demo.length,1+Math.floor((f-23)*demo.length/24))
       await input.fill(demo.slice(0,n))
    }
    if(f===55){
       await p.click('#ok');await hideMouse()
    }
    if(f===91){
       anchor=await point('tank');dot(anchor,f)
       await p.mouse.move(anchor.x,anchor.y);await p.mouse.down()
    }
    if(f>91&&f<=118){
       const t=(f-91)/27,s=Math.sin(Math.PI*t),a=163*s+54*t,b=64*Math.sin(2*Math.PI*t)*s-24*t
       cursor.x=anchor.x+a;cursor.y=anchor.y+b;await p.mouse.move(cursor.x,cursor.y)
    }
    if(f===119){await p.mouse.up();await hideMouse();hid()}
    if(f===126||f===296)dot(await point('trigger'),f+6)
    if(f===131||f===301){
       const pos=await point('trigger');dot(pos,f)
       await p.mouse.move(pos.x,pos.y);await p.mouse.down()
    }
    if(f===135||f===305){
       await p.mouse.up()
       assert.equal((await state()).state,'shoot','press failed '+f+' '+i)
       await hideMouse()
    }
    if(f===145||f===315)hid()
    if(f===232){
       const config=await state()
       assert.equal(config.state,'ready','first paragraph still active '+config.state)
       assert.deepEqual(config.waiting,['今天就到这里！'])
       dot(await point('dial'),f+5)
    }
    if(f===238){await click('dial');hid();assert(await p.locator('#models').isVisible())}
    if(f===247)await p.locator('#cards [data-model="'+i+'"]').click()
    if(f===257){await p.locator('#cards [data-model="'+i+'"][data-skin="1"]').click();await hideMouse();assert.equal((await state()).k,1)}
    if(f===263)await p.keyboard.press('0')
    if(f===282){dot(await point('tank'),f);await click('tank');await hideMouse()}
    if(f===292)hid()
    if(f===410){
       const r=await p.locator('#readText').boundingBox()
       assert(r,'missing landing')
       dot({x:r.x+r.width*.693,y:r.y+r.height*.42},f+4)
    }
    if(f===418){await p.click('#readText');hid();assert(await p.locator('#postcard').isVisible())}
    if(f===447){await p.keyboard.press('Escape');await hideMouse()}
    if(f===451)await p.evaluate(()=>{
       const b=document.createElement('div');b.id='hotkey'
       b.textContent='B　翻面'
       b.style.cssText='position:fixed;top:42px;left:50%;transform:translateX(-50%);color:#fff;background:#102c40ed;padding:11px 18px;font-size:16px;line-height:1;border:1px solid #fff8;border-radius:20px;z-index:21;font-weight:700'
       document.body.append(b)
    })
    if(f===460){await p.keyboard.press('b');await hideMouse()}
    if(f===482)await p.evaluate(()=>document.getElementById('hotkey')?.remove())
    if(f===480)dot(await point('story'),f+6)
    if(f===487){await click('story');await hideMouse()}
    if(f===499)hid()
    const shot=!dry||selected.includes(f)
    const stroke=Math.min(1,Math.max(0,(f-cursor.since)/11))
    // Keep time aligned while a dialog has paused the scene.
    const data=await p.evaluate(([ms,frame,hit,pulse,from,ev])=>{
       TEST.step(ms,frame)
       window.markPoint(hit.x,hit.y,hit.fade,pulse)
       const s=TEST.inspect()
       return [s.fx.slice(from),s.events.slice(ev),s.state,s.now]
    },[dt,shot||[19,54,90,125,130,231,237,295,300,409,417,447,459,479,486].includes(f),cursor,stroke,index,recorded])
    for(let [m,...args] of data[0]){fx.push([f*dt,...args]);index++}
    for(let e of data[1]){actions.push({...e,frame:f});recorded++}
    if(shot)await p.screenshot({path:path.join(dir,name(f)),type:'jpeg',quality:96,caret:'hide'})
    if(f%90===0)console.log('record',i,f,data[2],Math.round(data[3]))
 }
 const final=await state()
 assert.equal(final.state,'empty')
 const outs=actions.filter(e=>e.event==='out')
 assert.equal(outs.map(e=>e.c).join(''),demo.replace('\n',''))
 assert.equal(new Set(outs.map(e=>e.frame)).size,16)
 assert.equal(outs.filter(e=>e.skin===0).length,9)
 assert.equal(outs.filter(e=>e.skin===1).length,7)
 assert.equal(actions.filter(e=>e.event==='land').length,2)
 assert.equal(actions.filter(e=>e.event==='story').length,1)
 assert.equal(fx.filter(e=>e[3]==='shot').length,16)
 const channels=process.argv.includes('mono')?1:2
 const pcm=Buffer.from(await p.evaluate(async a=>TEST.soundtrack(...a),[fx,len/fps,channels]),'base64')
 assert.equal(pcm.length,Math.round(len/fps*44100)*channels*2)
 const sound=summarize(pcm,fx,channels)
 assert.equal(sound.limit,0)
 const track=wav(pcm,44100,channels)
 assert.equal(track.readUInt16LE(22),channels)
 fs.writeFileSync(path.join(dir,'voice.wav'),track)
 const take={i,fps,len,channels,output:[1280,840],text:demo,dry,fx,actions,sound}
 fs.writeFileSync(path.join(dir,'take.json'),JSON.stringify(take,null,1))
 show([i,fx.length,outs.map(e=>e.frame),sound.peak,sound.limit])
}
run(async opt=>{
 await opt.p.setViewportSize({width:1280,height:840})
 for(const i of pick.length?pick:sides)await play(opt,i)
}).catch(e=>{console.error(e);process.exitCode=1})
