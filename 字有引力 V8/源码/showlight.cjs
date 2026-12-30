// Capture the middle, last impact, and settled print of all twelve skins.
const {run}=require('./lab.cjs'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {test}=require('./paths.cjs')
run(async({p,go,step,state,click,snap,load,point,errors,requests})=>{
 const small=process.argv.includes('mobile'),text='把晚风寄给你！'
 const size=small?[390,844]:[1158,848],stem=small?'phone':'play'
 await p.setViewportSize({width:size[0],height:size[1]})
 await go('&dpi=1.37')
 const imgs=[[],[],[]],rows=[]
 for(let j=0;j<12;j++){
   await p.keyboard.press('c');await require('./lab.cjs').pickEdition(p,j)
   await step(1450);await load(text);await step(1650)
   await p.evaluate(()=>TEST.fresh())
   await click('trigger');await p.mouse.move(51,101)
   const marks=await p.evaluate(()=>{
     let started=0,stage=0
     for(let j=0;j<190;j++){
       TEST.step(16.66,j%3===0)
       const m=TEST.inspect(),out=m.events.filter(e=>e.event==='out')
       if(out.length>=3&&m.now>out[2].at+85){
         TEST.step(.01,true)
         return out.map(q=>q.c)
       }
     }
   })
   assert(marks,'no launch')
   const layers=()=>p.evaluate(()=>{
     const check=name=>{
       const canvas=document.getElementById(name)
       return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some((v,i)=>i%4===3&&v>50)
     }
     return [check('foils'),check('effects')]
   })
   const mid=await layers()
   assert.deepEqual(mid,[true,true],stem+' launch '+j)
   for(let m=0;m<3;m++){
     if(m===1)await p.evaluate(()=>{
       for(let a=0;a<400;a++){
          TEST.step(20,a%3===2)
          if(TEST.inspect().state==='empty'){TEST.step(249);break}
       }
     })
     if(m===2)await step(1300)
     const b=await p.screenshot({path:path.join(test,stem+j+'-'+m+'.png')})
     imgs[m].push(b.toString('base64'))
   }
   const s=await state()
   assert.equal(s.sent.map(e=>e.c).join(''),text)
   assert(s.jet.every(q=>q===0)&&s.state==='empty')
   const c=await layers()
   assert.deepEqual(c,[false,true])
   rows.push({j,text:s.sent.map(e=>e.c).join(''),flight:mid.every(Boolean),mark:c[1],cleared:!c[0]})
   console.log(j)
 }
 for(let j=0;j<3;j++){
    const result=await p.evaluate(async([list,small,labels])=>{
      const c=document.createElement('canvas'),g=c.getContext('2d')
      const w=small?300:448,h=small?434:286,pitch=small?h:h+40
      c.width=w*4;c.height=pitch*3
      g.fillStyle='#fcfbf8';g.fillRect(0,0,c.width,c.height)
      g.imageSmoothingQuality='high'
      for(const [i,s] of list.entries()){
         const pic=new Image();pic.src='data:image/png;base64,'+s;await pic.decode()
         const clip=small?[0,0,390,565]:[0,173,730,465]
         g.drawImage(pic,...clip,i%4*w,Math.floor(i/4)*pitch,w-2,h-2)
         if(!small){
           g.fillStyle='#17394a'
           g.font='bold 17px "Microsoft YaHei",sans-serif'
           g.fillText(labels[i],i%4*w+14,Math.floor(i/4)*pitch+h+25)
         }
      }
      return c.toDataURL('image/png').split(',')[1]
    },[imgs[j],small,require('./series.json').flatMap((m,i)=>m.skins.map((a,k)=>'0'+(i+1)+'AB'[k]+'     '+m.name+'   /   '+a.name))])
    if(!small&&j!==1&&process.argv.includes('print'))fs.writeFileSync(path.join(require('./paths.cjs').gallery,j===0?'出字瞬间.png':'落字效果.png'),Buffer.from(result,'base64'))
    fs.writeFileSync(path.join(test,stem+'-set-'+j+'.png'),Buffer.from(result,'base64'))
 }
 fs.writeFileSync(path.join(test,'showlight-'+stem+'.json'),JSON.stringify({rows,errors,requests},null,1))
}).catch(e=>{console.error(e);process.exitCode=1})
