// Explicitly check the travelling receipts, extreme zoom and accessibility mode.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const full='今天也要准时快乐下班'.repeat(10),two=['下班去海边！','明早再说。'],rows=[]
run(async({p,go,point,snap,errors,requests})=>{
 const advance=ms=>p.evaluate(ms=>{
   const n=Math.max(1,Math.ceil(ms/28))
   for(let j=0;j<n;j++)TEST.step(ms/n,j===n-1)
   const {waiting,projected,state,view,remaining,contents}=TEST.inspect()
   const c=document.getElementById('pour'),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let active=0
   for(let i=3;i<data.length;i+=4)if(data[i])active++
   return {waiting,state,view,remaining,active,points:[projected.grip,projected.tank],shown:contents.filter(o=>o.visible&&o.s>0).length}
 },ms)
 for(const [width,height,quiet] of [[1158,848,false],[390,844,false],[320,560,true]]){
   await p.emulateMedia({reducedMotion:quiet?'reduce':'no-preference'})
   await p.setViewportSize({width,height})
   await go('&dpi=1')
   for(let j=0;j<12;j++){
     const expected=j%2?[full]:two,text=expected.join(j%4===0?'\n':'')
     await p.evaluate(j=>{TEST.select(j>>1,j%2)},j);await p.keyboard.press('0');await advance(1450)
     const pos=await point('grip')
     await p.mouse.move(pos.x,pos.y)
     for(let k=0;k<7;k++)await p.mouse.wheel(0,-160)
     await p.waitForTimeout(40)
     const close=await advance(520)
     assert(close.view[2]>2.5)
     await p.keyboard.press('e');await p.fill('#input',text);await p.click('#ok')
     const during=await advance(quiet?90:j%2?558:384)
     if(!quiet&&[0,3,6,11].includes(j))await snap('receipt-'+width+'-'+j)
     assert.equal(during.active===0,quiet)
     const end=await advance(1650)
     assert(end.active===0&&end.state==='ready')
     assert.equal(end.remaining,expected[0].length)
     assert.deepEqual(end.waiting,expected)
     assert(end.points.every(q=>q.x>0&&q.y>0&&q.x<width&&q.y<height))
     assert.equal(end.shown,end.remaining)
     rows.push({j,width,height,quiet,zoom:close.view[2],during:during.active,rest:end.view[2],shown:end.shown})
     fs.writeFileSync(path.join(test,'loading.json'),JSON.stringify({rows,errors,requests},null,1))
   }
   console.log(width,height,quiet,rows.length)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
