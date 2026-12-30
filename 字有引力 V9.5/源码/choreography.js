import * as T from 'three'
import {levers} from './action.js'
import {score} from './flight.js'
import {spec,clamp,V} from './loader.js'
// Use the same rig solver as the interactive page. Write only transform data, no licensed fonts or recordings.
export function performanceClip({info,joints},skin){
 const arms={},rest={},i=info.index
 for(const [id,[parent,loc]] of Object.entries(joints)){
    const o=new T.Group();o.name=id;arms[id]=o;o.position.fromArray(loc)
    if(parent){o.position.sub(new V().fromArray(joints[parent][1]));arms[parent].add(o)}
    rest[id]=o.position.clone()
 }
 const body=arms.Frame
 const mouths=info.outlets.map(([id,x,y,z])=>{const mouth=new T.Group()
   mouth.position.set(x,y,z).sub(new V().fromArray(joints[id][1]));arms[id].add(mouth)
   return mouth
 })
 const plan=spec[i],style=plan.skins[skin]
 const m={i,skin,style,plan,body,mouths,info,arms,rest,materials:{},extent:new V([11,11,11.6,12,10.7,11.2][i],6,2)}
 const keys=Object.fromEntries(Object.keys(arms).map(k=>[k,[]]))
 const rig=levers(m,false),word='今天就到这里！',line=score(word,i,skin)
 const fps=30,frames=6*fps,first=style.timing[0],markers=[['IN',1],['LOAD',10],['LOCK',33],['PRESS',40],['INSPECT',135]]
 let start=1,i0=0,launch=1410+first
 for(let f=0;f<frames;f++){
    let now=f/fps*1000
    if(f===9)rig.load(now,760)
    if(f===134)rig.egg(now)
    if(f===26)rig.push(.108)
    if(f===29)rig.push(-.19)
    const press=now>=1300&&now<1410,primed=now>=1410&&i0<line.length
    rig.animate(now,1/fps,press,primed,launch-now,false,first,1,i0)
    if(primed&&now>=launch){
       const q=line[i0]
       rig.pull(i0,q.kind,q.c,now,line.length)
       markers.push(['EMIT '+(i0+1),f+1])
       launch+=q.gap+(i0===3?72:0);i0++
    }
    for(let [key,object] of Object.entries(arms)){
       const p=object.position,a=object.quaternion,s=object.scale
       keys[key].push([p.x,-p.z,p.y,a.w,a.x,-a.z,a.y,s.x,s.z,s.y].map(q=>+q.toFixed(6)))
    }
 }
 for(let key in keys){
   const k=keys[key]
   if(k.every(p=>p.every((num,j)=>Math.abs(num-k[0][j])<.00001)))delete keys[key]
 }
 return {fps,frames,word,markers,keys}
}
