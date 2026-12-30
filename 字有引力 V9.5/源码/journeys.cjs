// 100 repeatable *simulated routes*. There are no human subjects or ratings.
// One desktop/touch-sized browser viewport and a real user-input path per row.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const sizes=[[1158,848],[1024,600],[390,844],[844,390],[320,560],[600,890],[1366,768],[412,915],[768,1024],[1440,900]]
const phrases=['不想加班！','嗨，今天是晴天。','咖啡☕️，等我！','给飞船👩🏽‍🚀寄信。','十点半！','Á / B / 测试','把明天留给明天。','晚风有回音。','地球，收到请回答！','开开心心。']
const long=require('./sentence-fixtures.cjs').full
const names=['初见与换装','输入与组合键','拖离和误触','握把装填与连按','翻面与机关','满仓与阅读','中途换装','指向缩放','按住与释放','缩放中断与恢复']
const save=rows=>fs.writeFileSync(path.join(test,'journeys.json'),JSON.stringify({type:'scripted interaction paths, no people recruited',count:rows.length,pass:rows.filter(r=>r.ok).length,rows},null,1))
const span=t=>[...new Intl.Segmenter('zh-CN',{granularity:'grapheme'}).segment(t)].filter(q=>q.segment.trim()).length
const compact=t=>t.replace(/\s+/gu,'')
const opt=s=>process.argv.includes(s)
run(async({p,go,point,click,errors,requests})=>{
 const rows=[]
 const advance=(ms=1,draw=true)=>p.evaluate(([ms,draw])=>{
   const n=Math.max(1,Math.ceil(ms/35))
   for(let k=0;k<n;k++)TEST.step(ms/n,k===n-1&&draw)
   const {view,waiting,projected,state,events,remaining,i,k,pressed,held,muted,framing,contents,sent,sound,asked}=TEST.inspect()
   const box=document.querySelector('#readText'),rect=box.getBoundingClientRect()
   return {view,waiting,state,pressed,held,projected,skin:i*2+k,remaining,muted,framing,asked,
     count:contents.filter(q=>q.visible&&q.s>0).length,hot:box.hidden?null:[rect.x+rect.width/2,rect.y+rect.height/2],
     modal:document.querySelector('dialog[open]')?.id,
     ink:sent?.map(q=>q.ink),rows:sent?.map(q=>q.row),widths:sent?.map(q=>q.scale),
     text:events.filter(e=>e.event==='out').map(q=>q.c).join(''),
     out:events.filter(e=>e.event==='out').map(q=>q.at),
     land:events.filter(e=>e.event==='land').length,story:events.filter(e=>e.event==='story').length,
     begin:events.filter(e=>e.event==='begin').length,shots:sent?.map(q=>q.c).join('')}
 },[ms,draw])
 const press=k=>p.keyboard.press(k)
 const loadField=p.locator('#input'),ok=p.locator('#ok')
 async function fill(t,key=false){
    if(key)await press('e');else await click('grip')
    await loadField.fill(t,{timeout:3200})
    assert(await ok.isEnabled())
    if(key)await press('Control+Enter')
    else await ok.click({timeout:2900})
 }
 const wheel=async(a,amount)=>{
    await p.mouse.move(a.x,a.y)
    await p.evaluate(()=>{window.turnWheel=0;addEventListener('wheel',()=>window.turnWheel++,{once:true,capture:true})})
    await p.mouse.wheel(0,amount);await p.waitForFunction(()=>turnWheel===1,null,{timeout:3000})
 }
 const start=async()=>{await go('&model=0&dpi=.82');await advance(1450)}
 await start()
 for(let j=0;j<(opt('mini')?2:sizes.length);j++){
   const [width,height]=sizes[j]
   await p.setViewportSize({width,height});await p.waitForFunction(w=>TEST.inspect().size[0]===w,width)
   for(let k=0;k<10;k++){
     const n=10*j+k,e=(j*5+k*7)%12
     const info={n:n+1,route:names[k],width,height,start:e,ok:false}
     const msg=phrases[(k+j)%10]
     try{
       // A common initial state. After this reset all actions below use the UI.
       await p.evaluate(([e,t])=>{TEST.select(e>>1,e%2);TEST.fill(t,280);TEST.fresh()},[e,msg])
       await press('0')
       const begin=await advance(4330)
       assert.equal(begin.skin,e)
       assert.equal(begin.count,span(msg))
       if(k===0){
          await press('c');await p.waitForTimeout(213)
          const active=await p.evaluate(()=>[...document.querySelectorAll('#cards button')].indexOf(document.activeElement))
          assert.equal(active,e>>1)
          const target=(e+3+j)%12
          await require('./lab.cjs').pickEdition(p,target)
          const now=await advance(1902)
          assert.equal(now.skin,target);assert.deepEqual(now.waiting,[msg])
          await click('sound');const bright=await advance(309);await press('m')
          assert.equal(bright.muted,!now.muted);assert.equal((await advance(350)).muted,now.muted)
          info.end=target
       }else if(k===1){
          await press('e');await loadField.fill('   \n ')
          assert(!await ok.isEnabled())
          await loadField.fill(long+'👩🏽‍🚀');assert(!await ok.isEnabled())
          assert.equal(await p.locator('#count').textContent(),'101 / 100')
          await loadField.dispatchEvent('compositionstart');await loadField.fill('先别发')
          assert(!await ok.isEnabled());await loadField.dispatchEvent('compositionend')
          await press('Escape')
          assert.deepEqual((await advance(100)).waiting,[msg])
          await fill('  你好👩‍🎨！\n\nÁ B  ',true)
          await advance(1785);await press('Space')
          const end=await advance(5300)
          assert.equal(end.text,'你好👩‍🎨！');assert.deepEqual(end.waiting,['Á B'])
          info.graphemes=end.out.length
       }else if(k===2){
          const a=begin.projected.trigger
          await p.mouse.move(a.x,a.y);await p.mouse.down()
          await p.mouse.move(a.x-23-j,a.y-19,{steps:4});await advance(800,false);await p.mouse.up()
          const mid=await advance(980)
          const yaw=Math.abs(begin.view[0]-mid.view[0])
          assert(yaw>.018&&yaw<.049);assert(!mid.begin&&!mid.pressed)
          assert.deepEqual((await advance(2109)).view,mid.view)
          await click('tank');assert(!(await advance(152)).modal)
          info.radians=+yaw.toFixed(4)
       }else if(k===3){
          await fill(msg+'\n第二段。')
          await advance(117)
          for(let h=0;h<(4+j);h++)await click('trigger')
          const end=await advance(6608)
          assert.equal(end.text,compact(msg));assert.equal(end.begin,1);assert.equal(end.land,1)
          assert.deepEqual(end.waiting,['第二段。']);info.presses=j+4
       }else if(k===4){
          await p.click('#help');await p.waitForTimeout(215)
          assert.equal(await p.evaluate(()=>document.activeElement.id),'closeHelp')
          await p.click('#flipView');const back=await advance(1220)
          assert(Math.cos(back.view[0])<-.92);await click('story')
          const a=await advance(209)
          assert.equal(a.story,1);assert.deepEqual(a.waiting,[msg])
          await wheel(a.projected.story,-119);await advance(450)
          await press('b');const end=await advance(1230)
          assert(Math.cos(end.view[0])>.71&&!end.modal);info.story=a.story
       }else if(k===5){
          await fill(long,j%2===0)
          const loaded=await advance(1694)
          assert.equal(loaded.count,100)
          assert.deepEqual(loaded.waiting,[long])
          await click('trigger');await advance(1544)
          const finish=await advance(18620)
          assert.equal(finish.text,long);assert.equal(finish.remaining,0);assert.equal(finish.land,1)
          assert(finish.ink.every(Boolean));assert.equal(finish.out.length,100)
          const minGap=Math.min(...finish.out.slice(1).map((x,k)=>x-finish.out[k]))
          assert(minGap>=48);assert(finish.hot)
          const held=await advance(40208);assert.deepEqual(held.framing,finish.framing)
          await p.mouse.click(...held.hot);assert.equal((await advance(23)).modal,'postcard')
          await press('Escape')
          const prints=await advance(91)
          await click('dial');await require('./lab.cjs').pickEdition(p,e^1)
          const styled=await advance(2128)
          assert.equal(styled.shots,long);assert.notDeepEqual(styled.ink,prints.ink)
          await press('p');assert.equal((await advance(34)).modal,'postcard')
          await press('Escape')
          info.minGapMs=+minGap.toFixed(2);info.lines=Math.max(...finish.rows)+1
       }else if(k===6){
          await fill('先走完这一段。待发的下一段。')
          await advance(1530);await click('trigger')
          await advance(582);await press('c')
          const t=(e+5)%12
          await require('./lab.cjs').pickEdition(p,t)
          const pending=await advance(54,false)
          assert.equal(pending.skin,e);assert(pending.asked)
          const end=await advance(5155)
          assert.equal(end.skin,t);assert.equal(end.text,'先走完这一段。');assert.equal(end.land,1)
          assert.deepEqual(end.waiting,['待发的下一段。']);info.end=end.skin
       }else if(k===7){
          const key=['grip','tank','trigger'][j%3]
          const at=begin.projected[key]
          await wheel(at,-149)
          const zoom=await advance(1175),a=zoom.projected[key]
          const error=Math.hypot(a.x-at.x,a.y-at.y)
          assert(error<2&&zoom.view[2]>1.12)
          await press('Space')
          const finish=await advance(6499),held=await advance(39003)
          assert.equal(finish.text,compact(msg));assert(held.framing[3])
          assert.deepEqual(finish.framing,held.framing)
          await wheel(held.projected.grip,-94)
          const end=await advance(710)
          assert(!end.framing[3]&&end.view[2]>held.view[2])
          info.drift=+error.toFixed(3)
       }else if(k===8){
          await fill('第一。第二？！\n第三。')
          assert.deepEqual((await advance(1430)).waiting,['第一。','第二？！','第三。'])
          await p.keyboard.down('Space');await advance(639)
          await p.keyboard.up('Space')
          const next=await advance(3863)
          assert.deepEqual(next.waiting,['第二？！','第三。']);assert.equal(next.text,'第一。')
          assert.equal(next.begin,1);assert.equal(next.land,1)
          await p.keyboard.down('Space')
          const held=await advance(7723)
          assert.equal(held.state,'ready');assert.deepEqual(held.waiting,['第三。'])
          assert.equal(held.text,'第一。第二？！');assert.equal(held.land,2);assert.equal(held.begin,2)
          // A repeated keydown and its eventual release must not fire another sentence.
          await p.keyboard.down('Space');await advance(733);await p.keyboard.up('Space')
          const released=await advance(1244)
          assert(!released.held&&!released.pressed)
          assert.equal(released.begin,2);assert.deepEqual(released.waiting,['第三。'])
          await press('Space')
          const end=await advance(3460)
          assert.equal(end.text,'第一。第二？！第三。');assert.equal(end.begin,3)
          assert.equal(end.land,3);assert(!end.held&&!end.pressed&&end.state==='empty')
          await click('trigger');assert.equal((await advance(280)).land,3);info.sentences=3
       }else{
          await press('b');await advance(154,true)
          await wheel(begin.projected.tank,-94)
          const held=await advance(898)
          const r=await advance(928)
          assert.deepEqual(r.view,held.view)
          await press('r');const reset=await advance(1254)
          assert(Math.abs(reset.view[0]-begin.view[0])<.002&&reset.view[2]===1)
          const a=reset.projected.trigger
          await p.mouse.move(a.x,a.y);await p.mouse.down()
          await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
          await p.mouse.up()
          const last=await advance(1081)
          assert(!last.held&&!last.pressed&&!last.text);info.recovered=true
       }
       info.ok=true
     }catch(e){
       info.failure=String(e).slice(0,253)
       console.error(n+1,info.failure)
       await press('Escape').catch(()=>{})
       await start()
     }
     rows.push(info);save(rows)
   }
   console.log('viewport',width,height,rows.filter(r=>r.ok).length,'/',rows.length)
 }
 assert.equal(errors.length+requests.length,0)
 assert.deepEqual(rows.filter(x=>!x.ok),[])
}).catch(e=>{console.error(e);process.exitCode=1})
