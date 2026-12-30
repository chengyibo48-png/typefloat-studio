// Art-direction contact sheets from the running renderer. No changes to runtime state outside QA.
const fs=require('node:fs'),path=require('node:path'),{run}=require('./lab.cjs'),{test}=require('./paths.cjs')
const flags=process.argv.slice(2),digits=flags.filter(q=>/^\d+$/.test(q)).map(Number)
const front=flags.includes('front'),proof=flags.includes('proof')
run(async({p,go,snap,state})=>{
 const width=1250,height=824
 await p.setViewportSize({width,height});await go('&dpi=1.55&model=0')
 await p.evaluate(()=>{window.images=[]})
 for(const j of digits.length?digits:[0,1,2,3,4,5,6,7,8,9,10,11]){
   const s=await p.evaluate(([j,side])=>{
      TEST.select(j>>1,j%2);TEST.fresh()
      TEST.fill(['收到，出发！','慢车等我。','吹颗泡泡！','躲进海里。','明天再改！','校对完毕。','看月亮！','收藏日落。','散会啦！','清风入怀。','风起了！','今晚见。'][j],660)
      for(let n=0;n<132;n++)TEST.step(40,false)
      const v=TEST.inspect()
      if(side)TEST.view(-.967,.223,1)
      TEST.step(20)
      const e=TEST.inspect()
      return {q:e.projected,view:e.view,box:TEST.projectedBox(),mouth:e.mouths[0],calls:e.calls,tri:e.tris}
   },[j,flags.includes('axial')])
   if(front)await snap('front-'+j)
   let target=s.mouth
   if(flags.includes('handle'))target=s.q.grip
   if(flags.includes('detail')){
      const a=s.mouth,b=s.q.tank
      const pos=[.342,.338,.112,.056,.025,.917,.403,.441,.18,.28,.112,.228][j]
      target={x:a.x+(b.x-a.x)*pos,y:a.y+(b.y-a.y)*pos+[-32,-127,-2,-3,-2,0,-2,-3,10,2,13,26][j]}
   }
   const after=await p.evaluate(([j,target,front,proof])=>{
      let src=document.querySelector('#display'),k=src.width/innerWidth
      let size=front?[594,375]:[532,374],w=size[0],h=size[1]
      let rect=TEST.projectedBox(),width=rect[2]-rect[0],ht=rect[3]-rect[1],out=document.createElement('canvas')
      out.width=w;out.height=h
      const g=out.getContext('2d');g.fillStyle='#b4c6c5';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high'
      if(front){
         const u=Math.min((w-41)/width,(h-35)/ht)
         g.drawImage(src,rect[0]*k,rect[1]*k,width*k,ht*k,(w-width*u)*.5,(h-ht*u)*.5,width*u,ht*u)
      }else{
         const scale=proof?1.49:1.24,px=w/scale,py=h/scale
         let X=Math.max(0,Math.min(innerWidth-px,target.x-px*.5)),Y=Math.max(0,Math.min(innerHeight-py,target.y-py*.5))
         g.drawImage(src,X*k,Y*k,px*k,py*k,0,0,w,h)
      }
      g.fillStyle='#143045';g.font='bold 15px Consolas';g.fillText('0'+(1+(j>>1))+'AB'[j%2],10,22)
      images.push(out)
      return Math.round(width)
   },[j,target,front,proof])
   console.log(j,after,s.calls,s.tri)
 }
 const name=flags.includes('handle')?'handle':front?'front':flags.includes('axial')?'axial':'detail'
 for(let idx=0;idx<Math.ceil((digits.length||12)/6);idx++){
  const data=await p.evaluate(n=>{
    const a=images.slice(n*6,n*6+6),c=document.createElement('canvas'),w=a[0].width,h=a[0].height
    c.width=2*w;c.height=h*Math.ceil(a.length/2)
    const g=c.getContext('2d');a.forEach((img,k)=>g.drawImage(img,k%2*w,Math.floor(k/2)*h))
    return c.toDataURL().split(',')[1]
  },idx)
  fs.writeFileSync(path.join(test,name+'-proof-'+idx+'.png'),Buffer.from(data,'base64'))
 }
}).catch(e=>{console.error(e);process.exitCode=1})
