const {run}=require('./lab.cjs'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict')
const {test}=require('./paths.cjs')
run(async({p,go,state,errors,click,snap})=>{
 const items=[],audit=[],want=process.argv.includes('shots')
 await p.setViewportSize({width:1158,height:848})
 await go('&dpi=1.6&model=0')
 const tick=async(t=15,draw=true)=>p.evaluate(([t,draw])=>{
    const n=Math.ceil(t/40)
    for(let j=0;j<n;j++)TEST.step(t/n,draw&&j===n-1)
    const s=TEST.inspect(),v=document.querySelector('#soundGun'),r=v.getBoundingClientRect()
    return {p:s.projected,muted:s.muted,open:document.querySelector('dialog[open]')?.id||'',key:TEST.check(s.projected.sound.x,s.projected.sound.y),button:[r.x+r.width/2,r.y+r.height/2,r.width],width:s.size[0],k:s.k,i:s.i}
 },[t,draw])
 for(const [width,height] of [[1158,848],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForFunction(w=>TEST.inspect().size[0]===w,width)
  for(let j=0;j<12;j++){
    await p.evaluate(j=>{TEST.select(j>>1,j%2);TEST.fill('今天就到这里！',330);TEST.fresh()},j)
    await p.keyboard.press('0')
    const a=await tick(4860)
    const {sound:e,dial:d}=a.p
    if(want&&width===1158)await snap('fit-'+j)
    const crop=async()=>p.evaluate(({e,d})=>{
      const c=document.createElement('canvas'),src=document.querySelector('#display'),g=c.getContext('2d'),k=src.width/innerWidth
      c.width=305;c.height=234
      g.drawImage(src,(.5*(e.x+d.x)-100)*k,(.5*(e.y+d.y)-77)*k,200*k,154*k,0,0,c.width,c.height)
      return c.toDataURL()
    },{e,d})
    if(width===1158)items.push(await crop())
    await click('sound')
    const on=await tick(425)
    if(on.open)await p.keyboard.press('Escape')
    await click('dial')
    const inside=await tick(120,false)
    if(inside.open)await p.keyboard.press('Escape')
    await p.keyboard.press('m')
    const off=await tick(540)
    await p.mouse.move(e.x,e.y);await p.mouse.down();await p.mouse.move(e.x+20,e.y-12,{steps:5});await p.mouse.up()
    const drag=await tick(170,false)
    const row={width,j,center:Math.hypot(a.button[0]-e.x,a.button[1]-e.y),size:a.button[2],separation:Math.hypot(e.x-d.x,e.y-d.y),pick:a.key,sound:!on.muted&&!on.open&&off.muted,dial:inside.open==='models',drag:!drag.open&&drag.muted}
    if(!drag.muted)await p.keyboard.press('m')
    if(drag.open)await p.keyboard.press('Escape')
    audit.push(row)
    console.log(width,j,row.pick,row.sound,row.dial,row.drag)
    fs.writeFileSync(path.join(test,'switches.json'),JSON.stringify(audit,null,1))
  }
  if(width===1158){
    const png=await p.evaluate(async list=>{
      const c=document.createElement('canvas'),g=c.getContext('2d');c.width=4*305;c.height=3*234
      g.fillStyle='#84969a';g.fillRect(0,0,c.width,c.height)
      for(const [j,v] of list.entries()){
        const im=new Image();im.src=v;await im.decode();g.drawImage(im,j%4*305,Math.floor(j/4)*234)
      }return c.toDataURL().split(',')[1]
    },items)
    fs.writeFileSync(path.join(test,'monitors.png'),Buffer.from(png,'base64'))
  }
 }
 const bad=audit.filter(s=>!s.sound||!s.dial||!s.drag||s.center>1||s.pick!=='sound')
 console.log(bad)
 assert.equal(bad.length,0)
}).catch(e=>{console.error(e);process.exitCode=1})
