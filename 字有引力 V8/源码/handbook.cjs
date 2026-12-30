const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),{run}=require('./lab.cjs'),{test}=require('./paths.cjs')
run(async({p,go,click,step,use,snap,state})=>{
 const stats=[]
 await go('&dpi=1&model=0')
 const close=()=>p.keyboard.press('Escape')
 async function assess(sel){
   await p.waitForTimeout(287)
   return p.evaluate(sel=>{
     const el=document.querySelector(sel),r=el.getBoundingClientRect()
     return {height:el.clientHeight,overflowY:el.scrollHeight-el.clientHeight,overflowX:el.scrollWidth-el.clientWidth,visible:r.top>=-.5&&r.bottom<=innerHeight+1,
        labels:el.querySelectorAll('svg text').length,cards:el.querySelectorAll('.card').length,
        id:document.activeElement?.id,cols:sel==='#models'?getComputedStyle(document.querySelector('#cards')).gridTemplateColumns.split(' ').length:0,
        title:el.querySelector('h2')?.textContent,
        clipped:[...el.querySelectorAll('em,b')].some(x=>x.clientWidth&&x.clientWidth<x.scrollWidth-1),
        chosen:el.querySelector('.card:focus')?.ariaLabel}
   },sel)
 }
 for(const [width,height] of [[1158,848],[390,844],[320,560],[896,414],[1440,900],[768,1024]]){
    await p.setViewportSize({width,height})
    await p.waitForFunction(w=>TEST.inspect().size[0]===w,width)
    for(const e of width===1158?[0,3,4,7,8,11]:width===390?[1,2,5,6,9,10]:[7]){
      await use(e>>1,e%2)
      await p.keyboard.press('0');await step(4200)
      await p.click('#help')
      const help=await assess('#manual')
      if(width===1158||width===390||width===320)await snap('guide-'+width+'-'+e)
      await p.click('#flipView');await step(1080)
      const back=Math.cos((await state()).view[0])<0
      await p.click('#help');await p.click('#restoreView');await step(1311)
      const front=Math.cos((await state()).view[0])>0
      await click('dial')
      const menu=await assess('#models')
      if(e===0||e===1||e===7)await snap('menu-'+width)
      const active=async()=>p.evaluate(()=>[...document.querySelectorAll('#cards .card')].indexOf(document.activeElement))
      const a=await active()
      await p.keyboard.press('Enter')
      const sub=await assess('#models'),hot=await active()
      assert.equal(hot,e%2)
      assert.equal(sub.cards,2);assert(!sub.clipped&&!sub.overflowX)
      await close();assert.equal(await active(),a)
      await p.keyboard.press('ArrowDown')
      const b=await active()
      await close()
      stats.push({width,height,e,help,menu,sub,hot,back,front,a,b})
      console.log(width,e,back,front,help.overflowY,menu.overflowY,menu.clipped,a,b)
      fs.writeFileSync(path.join(test,'handbook.json'),JSON.stringify(stats,null,2))
    }
 }
 for(const {help,menu,e,a,b,back,front} of stats){
   assert.ok(help.labels===5&&help.visible&&menu.visible&&!menu.overflowX&&!help.overflowX)
   assert.ok(menu.cards===6&&!menu.clipped&&[2,3].includes(menu.cols)&&a===(e>>1)&&b===(a+menu.cols)%6)
   assert.ok(back&&front)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
