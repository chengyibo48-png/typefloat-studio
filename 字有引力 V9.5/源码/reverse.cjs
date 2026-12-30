const {run,show}=require('./lab.cjs'),{progress}=require('./tour.cjs'),{test,gallery}=require('./paths.cjs')
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{stem,wav,summarize}=require('./listen.cjs')
const out=path.join(gallery,'机关'),checks=[],final=process.argv.includes('final')
const sizes=[[1158,901],[1024,600],[390,844],[844,390],[320,560]]
run(async ({p,go,use,click,step,point,state,snap})=>{
 await go('&dpi=1.17')
 if(final)fs.mkdirSync(out,{recursive:true})
 await click('sound');assert.equal((await state()).muted,false)
 for(let [index,[width,height]] of sizes.entries()){
    await p.setViewportSize({width,height})
    for(let j=0;j<12;j++){
       const i=j>>1,k=j%2,name=stem(i,k)
       if(index&&process.argv.includes('fast'))continue
       await use(i,k);await p.evaluate(()=>{TEST.view(-.27,.135,1);TEST.fresh();TEST.fill('今天就到这里！\n风有回信。')})
       await step(211)
       if(j%2)await p.keyboard.press('b');else {await p.click('#help');await p.click('#flipView')}
       await progress(p,735)
       const m=await state()
       assert(Math.cos(m.view[0])<-.92,name+' reversed')
       const q=await p.evaluate(()=>{
          const t=TEST.inspect().projected,data={}
          for(let key of ['story','trigger','grip']){
             let {x,y}=t[key]
             data[key]=[TEST.check(x,y,true),document.elementFromPoint(x,y)?.id]
          }
          const b=document.querySelector('#help').getBoundingClientRect()
          return {data,turn:[b.x,b.y,b.width,b.height]}
       })
       const [left,top,w,h]=q.turn
       assert(w>=44&&h>=44&&left>=0&&top>=0&&left+w<=width+.5&&top+h<=height+.5,name+' guide')
       for(let key of ['story','trigger','grip'])assert.equal(q.data[key][0],key,[name,width,key,JSON.stringify(q.data)])
       const before=m.waiting
       await click('story');await p.mouse.move(54,128);await progress(p,598)
       const a=await state()
       assert.deepEqual(a.waiting,before)
       assert.equal(a.events.filter(e=>e.event==='story').length,1)
       assert.equal(a.state,'ready')
       if(index===0)await snap('back'+j)
       let peak=null
       if(index===0){
         let e=a.fx.find(e=>e[3]==='story').slice()
         e[0]=73
         const pcm=Buffer.from(await p.evaluate(e=>TEST.soundtrack([e],1.24,2),e),'base64')
         const summary=summarize(pcm,[e],2);peak=summary.peak
         assert(!summary.limit&&peak>-30&&peak<0)
         if(final)fs.writeFileSync(path.join(out,name+'.wav'),wav(pcm,44100,2))
       }
       if(index===0||j===11){
         await click('grip');assert(await p.locator('#editor').isVisible());await p.keyboard.press('Escape')
       }
       await click('trigger');await progress(p,3490,40)
       const z=await state()
       if(!index&&[0,3,6,9,11].includes(j)||j===3)await snap('reverse-end'+index+'-'+j)
       assert.deepEqual(z.waiting,['风有回信。'],name+' back click')
       assert.equal(z.state,'ready',name+' next paragraph')
       assert.equal(z.events.filter(e=>e.event==='out').map(e=>e.c).join(''),'今天就到这里！')
       const box=await p.evaluate(()=>{
          const text=document.querySelector('#readText').getBoundingClientRect()
          return [text.x,text.right,text.y,text.bottom,innerWidth,innerHeight]
       })
       assert(box[1]>box[0]&&box[0]>0&&box[1]<width&&box[2]>=0&&box[3]<height,name+' '+box)
       if(width>height)assert(box[0]>width*.53&&box[1]<=box[4]+.1,name+' '+box)
       await p.keyboard.press('b');await progress(p,808)
       let b=await state()
       assert(Math.cos(b.view[0])>.6&&b.waiting.length===1)
       const xy=await point('tank')
       assert.notEqual(await p.evaluate(q=>TEST.check(q.x,q.y,true),xy),'story')
       checks.push({name,width,height,peak,box,turn:q.turn})
       show([index,j,peak])
    }
 }
 fs.writeFileSync(path.join(test,'backs.json'),JSON.stringify(checks,null,1))
}).catch(e=>{console.error(e);process.exitCode=1})
