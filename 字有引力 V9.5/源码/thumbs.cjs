// Photograph actual rendered objects using the web renderer. No unrelated artwork in the selector.
const {run,show}=require('./lab.cjs'),fs=require('fs'),path=require('path')
function isolate(){
 const d=document.getElementById('display'),c=document.createElement('canvas')
 c.width=d.width;c.height=d.height
 const g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(d,0,0)
 const {data}=g.getImageData(0,0,c.width,c.height)
 let u=c.width,v=c.height,b=0,r=0
 for(let t=3,p=0;t<data.length;t+=4,p++){
    if(data[t]<5)continue
    let x=p%c.width,y=(p-x)/c.width
    u=Math.min(x,u);v=Math.min(y,v);b=Math.max(y,b);r=Math.max(x,r)
 }
 if(u<1||v<1||r>=d.width-1||b>=d.height-1||b<=v||r<=u)throw Error('clipped or invisible')
 function cut(maxW,maxH,pad,q){
    let box=document.createElement('canvas')
    const w=r-u+1,h=b-v+1,z=Math.min(maxW/w,maxH/h,1)
    box.width=Math.round(z*w)+2*pad;box.height=Math.round(z*h)+2*pad
    const g=box.getContext('2d')
    g.imageSmoothingQuality='high';g.drawImage(c,u,v,w,h,pad,pad,box.width-2*pad,box.height-2*pad)
    const points={}
    if(pad===14)for(const key of ['trigger','grip','dial','sound','tank']){
       const a=TEST.inspect().projected[key]
       points[key]=[+((pad+(a.x*d.width/innerWidth-u)/w*(box.width-2*pad))/box.width).toFixed(5),
        +((pad+(a.y*d.height/innerHeight-v)/h*(box.height-2*pad))/box.height).toFixed(5)]
    }
    return [box.toDataURL('image/webp',q).split(',')[1],points]
 }
 const [thumb,map]=cut(570,350,14,.932)
 return [thumb,cut(1400,1000,5,.977)[0],[u,v,r,b],map]
}
run(async({p,go,use,step})=>{
 await p.setViewportSize({width:1260,height:840})
 await go('&dpi=1.53')
 const source=path.join(__dirname,'data/landmarks.json'),maps=fs.existsSync(source)?JSON.parse(fs.readFileSync(source,'utf8')):[]
 const list=process.argv.slice(2).filter(v=>/^\d$/.test(v)).map(Number)
 for(const i of list.length?list:[0,1,2,3,4,5]){
  for(let k=0;k<2;k++){
   await use(i,k);await p.evaluate(()=>TEST.fill('今天就到这里！'))
   await step(200);await step(653)
   const [thumb,cover,bounds,map]=await p.evaluate(isolate)
   maps[i*2+k]=map;fs.writeFileSync(source,JSON.stringify(maps,null,1))
   fs.writeFileSync(path.join(__dirname,'data/thumb'+i+k+'.webp'),Buffer.from(thumb,'base64'))
   fs.writeFileSync(path.join(__dirname,'test/cover'+i+k+'.webp'),Buffer.from(cover,'base64'))
   show([i,k,thumb.length,cover.length,bounds])
  }
 }
}).catch(e=>{console.error(e);process.exitCode=1})
