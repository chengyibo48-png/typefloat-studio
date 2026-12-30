// One uncut animated line per edition, with the real timing and motion of the web build.
const path=require('path'),fs=require('fs'),assert=require('assert/strict')
const {run,show}=require('./lab.cjs'),{test}=require('./paths.cjs'),{wav,summarize}=require('./listen.cjs'),all=require('./series.json')
function draftFolder(){return process.argv.includes('draft')?'sequence-draft':'sequence'}
const fps=30,block=108,len=12*block,dt=1000/fps,dir=path.join(require('./paths.cjs').film,draftFolder())
const text='今天就到这里！',draft=process.argv.includes('draft')
const file=f=>'shot'+String(f).padStart(4,'0')+'.jpg'
const paper='*{animation:none!important;transition:none!important;caret-color:transparent!important}body>header,body>footer,body>aside,#clues,#hover,#notice,#pour{visibility:hidden!important}#slate{position:fixed;inset:0;z-index:18;color:var(--nav);pointer-events:none;font-weight:700;letter-spacing:.05em}#slate h1{position:absolute;top:34px;left:43px;font-size:27px;line-height:36px;margin:0}#slate h1 span{font:700 21px Consolas,monospace;letter-spacing:.05em;line-height:39px;display:inline-block;vertical-align:top;background:var(--nav);color:var(--paper);padding:0 15px;border-radius:12px;margin-right:20px}#slate h1 em{opacity:.55;margin:0 18px;font:400 23px Georgia}#slate b{position:absolute;right:42px;top:46px;font:700 17px Consolas,monospace;letter-spacing:.18em}#slate p{position:absolute;bottom:37px;left:46px;font-size:16px;margin:0}#slate footer{visibility:visible;position:absolute;bottom:34px;right:45px;height:34px;left:auto;font-size:16px;gap:10px}#slate i{background:currentColor;width:4px;border-radius:4px;transform-origin:center;display:block}#slate aside{visibility:visible;position:absolute;left:45px;bottom:17px;right:45px;display:flex;gap:6px}#slate aside u{display:block;flex:1;height:4px;border-radius:6px;background:currentColor;opacity:.16;overflow:hidden}#slate aside u strong{display:block;height:100%;background:currentColor;transform-origin:left;transform:scaleX(0)}'
run(async ({p,step,go,use,point,state})=>{
 fs.mkdirSync(dir,{recursive:true})
 await p.setViewportSize({width:1280,height:800})
 await go('&dpi=1.41')
 await p.keyboard.press('m');assert.equal((await state()).muted,false)
 await p.addStyleTag({content:paper})
 await p.evaluate(()=>{
   const node=document.createElement('div');node.id='slate';document.body.append(node)
   window.dress=(j,[name,edition,sound,style])=>{
      const code='0'+(Math.floor(j/2)+1)+'AB'[j%2]
      node.style.setProperty('--paper',document.body.classList.contains('dark')?'#132833':'#fffbee')
      node.innerHTML='<h1><span>'+code+'</span>'+name+'<em>/</em>'+edition+'</h1><b>TYPE FLOAT &nbsp; · &nbsp; 09</b><p>'+style+'　 /　'+sound+'</p><footer></footer><aside>'+'<u><strong></strong></u>'.repeat(12)+'</aside>'
      const meter=node.querySelector('footer'),list=node.querySelectorAll('u')
      for(let i=0;i<7;i++)meter.append(document.createElement('i'))
      list.forEach((u,k)=>{u.style.opacity=k<j?.56:k===j?1:.16})
      window.motion=(f,n,beat)=>{
         list[j].style.background='transparent'
         list[j].firstChild.style.transform='scaleX('+(f+1)/108+')'
         Array.from(meter.children).forEach((b,k)=>{
           b.style.height=(k<n?10+7*(k%3)+13*Math.max(0,1-Math.abs(k-n+1)-beat/9):6)+'px'
           b.style.opacity=k<n?1:.24
         })
      }
   }
 })
 let fx=[],actions=[],times=[]
 for(let j=0;j<12;j++){
    const i=j>>1,k=j%2,d=all[i],skin=d.skins[k],offset=j*block
    await use(i,k);await p.mouse.move(45,157)
    await p.evaluate(([text,j,meta])=>{
       TEST.fill(text,520)
       for(let a=0;a<61;a++)TEST.step(1000/60,a===60)
       TEST.fresh();window.dress(j,meta)
    },[text,j,[d.name,skin.name,skin.sound,skin.style]])
    const a=await point('trigger')
    let count=0,pos=0,seen=0,beat=-30,local=[]
    for(let f=0;f<block;f++){
       if(f===14){await p.mouse.move(a.x,a.y);await p.mouse.down()}
       if(f===18){await p.mouse.up();await p.mouse.move(35,146)}
       const [signals,events]=await p.evaluate(([dt,f,pos,seen,beat])=>{
          TEST.step(dt)
          const s=TEST.inspect(),ev=s.events.slice(seen),arr=s.events.filter(e=>e.event==='out')
          window.motion(f,arr.length,ev.some(e=>e.event==='out')?0:f-beat)
          return [s.fx.slice(pos),ev]
       },[dt,f,pos,seen,beat])
       for(const [ms,...args] of signals){fx.push([(offset+f)*dt,...args]);pos++}
       for(const e of events){
          seen++
          if(e.event==='out'){beat=f;count++}
          const act={...e,frame:offset+f}
          local.push(act);actions.push(act)
       }
       if(!draft||[0,19,41,76,101].includes(f))await p.screenshot({path:path.join(dir,file(offset+f)),type:'jpeg',quality:96})
    }
    assert.equal(count,7);assert.equal(local.filter(e=>e.event==='out').map(e=>e.c).join(''),text)
    assert.equal((await state()).state,'empty')
    const land=local.find(e=>e.event==='land').frame-offset
    show([j,land,local.filter(e=>e.event==='out').map(e=>e.frame-offset)])
    times.push({i,k,offset,land})
 }
 const channels=process.argv.includes('mono')?1:2
 // 43.2 * 44100 can round just above an integer. OfflineAudioContext
 // rounds up, so keep the exact frame count from the video clock.
 const rendered=Buffer.from(await p.evaluate(a=>TEST.soundtrack(...a),[fx,len/fps,channels]),'base64')
 const bytes=Math.round(len*44100/fps)*channels*2
 assert(rendered.length===bytes||rendered.length===Math.ceil(len/fps*44100)*channels*2)
 const pcm=rendered.subarray(0,bytes)
 assert.equal(pcm.length,bytes)
 const sound=summarize(pcm,fx,channels)
 assert.equal(sound.limit,0);assert.equal(fx.filter(q=>q[3]==='shot').length,84)
 if(!draft){
    const track=wav(pcm,44100,channels)
    assert.equal(track.readUInt16LE(22),channels)
    fs.writeFileSync(path.join(dir,'voice.wav'),track)
    fs.writeFileSync(path.join(dir,'take.json'),JSON.stringify({fps,len,channels,output:[1280,800],text,fx,actions,times,sound},null,1))
 }
}).catch(e=>{console.error(e);process.exitCode=1})
