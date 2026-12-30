// Chrome's emulated touch driver creates trusted tap, drag, pinch and cancel input.
// Synthetic sessions cannot substitute for the ergonomics of a physical device.
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const opts=process.argv,mini=opts.includes('mini')
run(async({br,base,errors,requests})=>{
 const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:1.25,isMobile:true,hasTouch:true,offline:true})
 const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page),out=[]
 page.setDefaultTimeout(5900)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())})
 const step=(ms=20,draw=true)=>page.evaluate(([ms,draw])=>{
   const n=Math.ceil(ms/36)
   for(let i=0;i<n;i++)TEST.step(ms/n,draw&&i===n-1)
   const {view,waiting,state,projected,held,pressed,muted,events,framing}=TEST.inspect()
   const field=document.querySelector('#readText'),rect=field.getBoundingClientRect()
   return {view,waiting,state,projected,held,pressed,muted,framing,dialog:document.querySelector('dialog[open]')?.id,
      begin:events.filter(e=>e.event==='begin').length,land:events.filter(e=>e.event==='land').length,
      text:events.filter(e=>e.event==='out').map(q=>q.c).join(''),field:field.hidden?null:[rect.x+rect.width/2,rect.y+rect.height/2]}
 },[ms,draw])
 const touch=(name,points=[])=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+name,touchPoints:points.map(([x,y],id)=>({x,y,id:id+1,radiusX:3,radiusY:3,force:.69}))})
 const up=()=>touch('End')
 const tap=({x,y})=>page.touchscreen.tap(x,y)
 await page.goto(base+'?qa=1&clock=1&model=0&dpi=1',{timeout:45000})
 await page.waitForFunction(()=>window.ready,null,{timeout:45000})
 for(const [width,height] of (mini?[[390,844]]:[[390,844],[844,390],[320,560],[768,1024]])){
   await page.setViewportSize({width,height});await page.waitForFunction(w=>TEST.inspect().size[0]===w,width)
   for(let j=0;j<12;j++){
      if(mini&&![0,3,8,11].includes(j))continue
      await page.evaluate(j=>{TEST.select(j>>1,j%2);TEST.fresh();TEST.fill('风吹过海面。')},j)
      await page.keyboard.press('0')
      const start=await step(4115),t=start.projected.trigger,g=start.projected.grip,grip=[g.x,g.y]
      await touch('Start',[[t.x,t.y]]);await step(135,false)
      await touch('Move',[[t.x-27,t.y-22]]);await step(611,false);await up()
      const drag=await step(470),rest=await step(991,false)
      const row={skin:j,width,height}
      row.drag=drag.state==='ready'&&!drag.held&&!drag.pressed&&!drag.text&&Math.abs(drag.view[0]-start.view[0])>.014&&Math.abs(drag.view[0]-start.view[0])<.09
      row.stop=drag.view[0]===rest.view[0]&&drag.view[1]===rest.view[1]
      const a=rest.projected.trigger
      await touch('Start',[[a.x,a.y]]);await step(66,false);await touch('Cancel')
      const abort=await step(611,false)
      row.cancel=!abort.pressed&&abort.state==='ready'&&!abort.text
      await page.keyboard.press('0')
      const ori=await step(950)
      const {x,y}=ori.projected.tank
      const pinch=(z,dx=0,dy=0)=>[[x-z+dx,y+dy],[x+z+dx,y+dy]]
      await touch('Start',pinch(35))
      for(let k=1;k<=4;k++){await touch('Move',pinch(35+3*k,2*k,-k));await step(20,false)}
      await up()
      const pinched=await step(299),pos=pinched.projected.tank
      row.motion=Math.round(100*Math.hypot(pos.x-x-8,pos.y-y+4))/100
      row.pinch=pinched.view[2]>1.32&&pinched.view[2]<1.37&&!pinched.dialog&&!pinched.text&&row.motion<1.5
      await page.keyboard.press('0')
      const f=await step(4512)
      await tap(f.projected.sound)
      const on=await step(422)
      if(on.dialog)await page.keyboard.press('Escape')
      if(!on.muted)await tap(on.projected.sound)
      const off=await step(397)
      row.sound=!on.muted&&off.muted&&!on.dialog&&!off.dialog
      if(mini)await page.evaluate(()=>{
        window.trace=[]
        for(const tag of ['pointerdown','pointerup','click','touchend'])document.addEventListener(tag,e=>trace.push([tag,e.target?.id,e.clientX,e.clientY,document.querySelector('dialog[open]')?.id,TEST.inspect().muted]),{once:true,capture:true})
      })
      await tap(off.projected.dial)
      if(mini){
        await page.waitForTimeout(306)
        row.detail=await page.evaluate(()=>({trace:window.trace,a:TEST.inspect().projected.sound,b:TEST.inspect().projected.dial,muted:TEST.inspect().muted}))
      }
      row.menu=await page.locator('#models').isVisible()&&await page.evaluate(j=>{const s=TEST.inspect();return 2*s.i+s.k===j},j)
      if(row.menu)await require('./lab.cjs').pickEdition(page,j,true)
      else if((await step()).dialog)await page.keyboard.press('Escape')
      const pre=await step(153)
      await tap(pre.projected.grip)
      if(!(await page.locator('#input').isVisible()))throw Error('grip '+JSON.stringify({row,pre}))
      const sample='收到🫧。',second='听到吗？',last='再见！'
      await page.locator('#input').fill(sample+second+'\n'+last)
      await page.locator('#ok').tap()
      const fire=await step(1877)
      assert.deepEqual(fire.waiting,[sample,second,last])
      await tap(fire.projected.trigger)
      const done=await step(3470)
      row.skinPreserved=await page.evaluate(j=>{const s=TEST.inspect();return 2*s.i+s.k===j},j)
      row.single=done.text===sample&&done.state==='ready'&&done.waiting.length===2&&done.waiting[0]===second&&
        done.waiting[1]===last&&done.begin===1&&done.land===1&&done.framing[3]&&!!done.field
      if(done.field){
         await page.touchscreen.tap(...done.field)
         row.card=await page.locator('#postcard').isVisible()
         if(row.card)await page.locator('#closePrint').tap()
      }
      const w=await step(213),b=w.projected.trigger
      await touch('Start',[[b.x,b.y]])
      const held=await step(4650,false)
      row.heldOnce=held.state==='ready'&&held.begin===2&&held.land===2&&held.text===sample+second&&
        held.waiting.length===1&&held.waiting[0]===last
      await up()
      const released=await step(1360)
      row.release=released.begin===2&&released.state==='ready'&&!released.pressed&&!released.held&&
        released.text===sample+second&&released.waiting.length===1&&released.waiting[0]===last
      // Also retain the original early-release case just past the hold threshold.
      const lastTrigger=released.projected.trigger
      await touch('Start',[[lastTrigger.x,lastTrigger.y]])
      const early=await step(583,false)
      row.early=early.begin===3&&early.land===2
      await up()
      const end=await step(3861)
      row.hold=row.heldOnce&&row.release&&end.state==='empty'&&!end.pressed&&!end.held&&
        end.begin===3&&end.land===3&&end.text===sample+second+last&&!end.waiting.length
      row.pass=!Object.values(row).includes(false)&&row.card===true
      out.push(row)
      fs.writeFileSync(path.join(test,(mini?'mini-':'')+'touch.json'),JSON.stringify(out,null,1))
      console.log(width,j,row.pass?'OK':JSON.stringify(row))
   }
 }
 await ctx.close()
 assert.deepEqual(out.filter(v=>!v.pass),[])
}).catch(e=>{console.error(e);process.exitCode=1})
