const {run,show}=require('./lab.cjs')
const fs=require('fs'),path=require('path')
const {test}=require('./paths.cjs')
const text='今天就到这里！'
const progress=async(p,ms,fps=60)=>p.evaluate(([ms,fps])=>{
 const n=Math.ceil(ms*fps*.001)
 for(let i=0;i<n;i++)TEST.step(ms/n,i===n-1)
},[ms,fps])
if(require.main===module)run(async ({p,go,use,step,click,load,point,state,snap,errors})=>{
 const focus=process.argv.includes('phone'),all=!focus&&!process.argv.includes('desktop')
 await go()
 const shoot=async(i,k,id)=>{
    await p.evaluate(t=>TEST.fill(t),text);await progress(p,1419)
    const v=await point('trigger'),hit=await p.evaluate(v=>[TEST.check(v.x,v.y),document.elementFromPoint(v.x,v.y)?.id],v)
    await click('trigger');await p.mouse.move(1,121)
    await progress(p,694)
    let a=await state();show([id,hit,a.state,a.i,a.k,a.remaining])
    await snap('hit'+id)
    await progress(p,2050)
    await snap('finish'+id)
 }
 if(all){
   await p.setViewportSize({width:1024,height:654})
   for(let i of [0,1,2,3,4,5])for(let k of [0,1]){
      await use(i,k)
      await shoot(i,k,''+i+k)
   }
   return
 }
 for(const [j,[width,height]] of (focus?[[390,844],[844,390],[320,560],[600,890]]:[[1158,901],[1024,600]]).entries()){
   const id=(focus?'mob':'desk')+j
   await p.setViewportSize({width,height})
   let i=[4,2,1,3][j],k=j%2
   if(focus||j)await use(i,k)
   await p.click('#reset')
   await progress(p,1417)
   await snap('ready'+id)
   await p.click('#switch');await p.waitForTimeout(319);await snap('switch'+id);await p.keyboard.press('Escape')
   await p.click('#skin');await p.waitForTimeout(319);await snap('choose'+id);await p.keyboard.press('Escape')
   await click('grip')
   await p.waitForTimeout(296);await snap('type'+id)
   await p.keyboard.press('Escape')
   await shoot(i,k,id)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
module.exports={progress}
