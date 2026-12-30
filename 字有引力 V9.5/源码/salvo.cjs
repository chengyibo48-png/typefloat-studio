// V9 shot strip. Check that each independently launched character uses the current
// 3D port, including the two alternating outlets, high zoom and reverse views.
const fs=require('fs'),assert=require('node:assert/strict'),path=require('path'),{run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const spec=require('./series.json'),opt=s=>process.argv.includes(s)
run(async({p,go,use,snap,state,br})=>{
 const proof=[],shots=[],small=opt('mobile'),width=small?390:1158,height=small?844:848
 await p.setViewportSize({width,height})
 await go('&model=0&dpi='+(opt('cheap')?.75:1.15))
 const image=async(j,tag)=>{
   const bytes=await p.screenshot({timeout:30000})
   fs.writeFileSync(path.join(test,'salvo-'+tag+'-'+j+'.png'),bytes)
   return bytes.toString('base64')
 }
 for(const j of (opt('mini')?[0,3,5,8,11]:Array.from({length:12},(_,i)=>i))){
    await use(j>>1,j%2)
    const text=spec[j>>1].skins[j%2].sample
    for(const view of (opt('views')?['normal','inspect','reverse']:['normal'])){
       await p.keyboard.press('0')
       const launch=await p.evaluate(([view,text])=>{
          TEST.step(1632,false);TEST.fill(text,403)
          for(let j=0;j<38;j++)TEST.step(25,false)
          const initial=TEST.inspect(),[a,b]=initial.view
          if(initial.waiting.length!==1||initial.waiting[0]!==text)throw Error('sample must be a single sentence')
          if(view==='inspect')TEST.view(a,b,2.61)
          if(view==='reverse')TEST.view(-Math.PI-.319,.166,1.3)
          TEST.step(540,false);TEST.fresh();TEST.down(true);TEST.step(53,false)
          TEST.down(false);TEST.tap('trigger')
          let c=0
          while(!TEST.inspect().sent?.length&&c++<50)TEST.step(11,false)
          TEST.step(.001,true)
          const s=TEST.inspect(),m=s.events.find(a=>a.event==='out').mouth,v=s.sent[0]
          const d=Math.hypot(m.x-v.x,m.y-(s.size[1]-v.y))
          return {origin:m,drift:+d.toFixed(4),jet:s.jet,n:s.events.find(a=>a.event==='begin').tokens.length}
       },[view,text])
       const tag=(small?'mobile-':'')+view
       if(view==='normal'){
          await p.evaluate(()=>{
             let x=0
             while(TEST.inspect().sent.length===1&&x++<40)TEST.step(12,false)
             for(let j=0;j<4;j++)TEST.step(15.5,j===3)
          })
          const pic=await image(j,tag)
          shots.push([j,pic])
       }
       const end=await p.evaluate(text=>{
          const s=TEST.inspect()
          let it=0
          while(TEST.inspect().state!=='empty'&&it++<360)TEST.step(21,false)
          TEST.step(1483,true)
          const a=TEST.inspect(),out=a.events.filter(q=>q.event==='out'),sent=a.sent
          const ports=out.every(({port},j)=>port===(a.i===4?j%2:0))
          const order=out.map(q=>q.c).join('')===text.replace(/\s+/gu,'')&&sent.map(q=>q.c).join('')===out.map(q=>q.c).join('')
          const gaps=out.slice(1).map((v,j)=>v.at-out[j].at)
          const visible=sent.every(g=>g.x>0&&g.x<innerWidth&&g.y>0&&g.y<innerHeight&&g.scale>0)
          const single=a.state==='empty'&&!a.waiting.length&&a.events.filter(e=>e.event==='begin').length===1&&a.events.filter(e=>e.event==='land').length===1
          return {ports,order,visible,single,minGap:Math.min(...gaps),jetEnd:a.jet,fired:sent.length,wide:a.framing[3],firstSize:s.sent[0].scale}
       },text)
       const result={j,view,...launch,...end}
       result.pass=launch.drift<1&&launch.origin.x>0&&launch.origin.x<width&&launch.origin.y>0&&launch.origin.y<height&&
          end.single&&end.order&&end.visible&&end.ports&&end.fired===launch.n&&end.wide&&end.minGap>=48&&launch.jet.every(t=>t>0)&&end.jetEnd.every(t=>!t)
       proof.push(result)
       console.log(j,view,result.pass,launch.drift,Math.round(launch.origin.x),Math.round(launch.origin.y))
       fs.writeFileSync(path.join(test,'salvo-'+width+'.json'),JSON.stringify(proof,null,1))
    }
 }
 const sheet=await p.evaluate(async([shots,small])=>{
    const c=document.createElement('canvas'),ctx=c.getContext('2d')
    const w=small?234:493,h=small?500:272,cols=small?6:3
    c.width=w*cols;c.height=h*Math.ceil(shots.length/cols);ctx.imageSmoothingQuality='high'
    for(let [q,[j,pic]] of shots.entries()){
       const img=new Image();img.src='data:image/png;base64,'+pic;await img.decode()
       const x=q%cols*w,y=Math.floor(q/cols)*h
       if(small)ctx.drawImage(img,x,y,w-2,h-2)
       else ctx.drawImage(img,0,148,985,540,x,y,w-2,h-2)
    }
    return c.toDataURL('image/png').split(',')[1]
 },[shots,small])
 fs.writeFileSync(path.join(test,'salvo-'+width+'.png'),Buffer.from(sheet,'base64'))
 assert.deepEqual(proof.filter(x=>!x.pass),[])
}).catch(e=>{console.error(e);process.exitCode=1})
