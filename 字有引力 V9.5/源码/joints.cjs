// Deterministic offline motion tests for the exported and interactive pivots.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {test}=require('./paths.cjs')
const dest=path.join(test,'dynamics.cjs')
require('esbuild').buildSync({nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),stdin:{contents:"export {resonator} from './dynamics';export {levers} from './action';export {Group,Vector3} from 'three';",resolveDir:__dirname},bundle:true,platform:'node',format:'cjs',outfile:dest,logLevel:'silent'})
const {levers,resonator,Group,Vector3:V}=require(dest)
const spec=require('./series.json'),out=[]
const codes=['post','soda','press','luna','flora','radio']
function start(i,k){
 const {joints,info}=require('./data/'+codes[i]+'.json')
 const arms={},rest={}
 for(const [name,[owner,loc]] of Object.entries(joints)){
    let a=arms[name]=new Group();a.position.fromArray(loc)
    if(owner){arms[owner].add(a);a.position.sub(new V(...joints[owner][1]))}
    rest[name]=a.position.clone()
 }
 const mouths=info.outlets.map(([name,...p])=>{let a=new Group();a.position.set(...p).sub(new V(...joints[name][1]));arms[name].add(a);return a})
 return {i,skin:k,plan:spec[i],style:spec[i].skins[k],arms,rest,info,body:arms.Frame,materials:{},mouths,extent:new V(11.4,6.2,2.8)}
}
let histories=[]
for(let hz of [24,30,60,90,120,240]){
 const q=resonator(310,.513),a=[]
 for(let n=0;n<=hz*6;n++){
    const t=n/hz*1000
    if(n%(hz/6)===0)q.hit(t,(n/(hz/6))%3?.63:1)
    const v=q.at(t)
    if(n%(hz/6)===0)a.push(v)
 }
 histories.push(a)
}
const drift=Math.max(...histories.flatMap(a=>a.map((v,j)=>Math.abs(histories[0][j]-v))))
assert(drift<1e-8)
for(let d=0;d<12;d++)for(let fps of [24,60,144]){
 const i=d>>1,k=d%2,m=start(i,k),a=m.arms,p=m.rest,l=levers(m,false)
 let next=1120,index=0,dt=1000/fps,prev=0,spikes=0,max=0,mins=Infinity,high=0
 l.load(0,470);l.egg(183)
 const dur=m.style.timing[0]
 const check=(x,msg)=>assert(x,[d,fps,index,msg].join('/'))
 for(let tick=0;tick<=fps*15;tick++){
   const t=tick*dt,prime=t>=1120-dur&&index<100
   if(t>=560&&prev<560)l.settleStory(t)
   l.animate(t,dt*.001,prime,prime,next-t,false,dur,1,index)
   if(t>=next&&prime){
     l.pull(index,index===99?'last':index%4?'beat':'accent','字',t,100)
     next+=[113,89,94,123][index%4]+(index%24===23?156:0);index++
   }
   for(let [name,o] of Object.entries(a)){
     check(Number.isFinite(o.position.x+o.position.y+o.position.z+o.quaternion.w+o.scale.x+o.scale.y+o.scale.z)&&o.scale.x>0&&o.scale.y>0&&o.scale.z>0,name)
   }
   if(i===0&&k){
     let w=a.Wheel0.rotation.z
     check(Math.abs((a.ConnectingRod.position.x-p.ConnectingRod.x)-.156*Math.sin(w))<1e-6,'crank')
   }
   if(i===1)check(Math.abs(a.PumpHead.position.x-p.PumpHead.x+(a.Pump.scale.x-1)*2.683)<1e-6,'pump')
   if(i===2)check(Math.abs(a.PressRoll.rotation.z*.135+a.LowerRoll.rotation.z*.074)<1e-6,'pinch rollers')
   if(i===3&&k){
     const ext=p.Hood.x-a.Hood.position.x
     check(Math.abs((a.Bellows.scale.x-1)*2.87-ext)<1e-6,'bellows')
     check(Math.abs(2.573*(Math.sin(a.BarUp0.rotation.z+.601)-Math.sin(.601))*2-ext)<1e-6,'scissor')
   }
   if(i===4&&!k&&index<=1)check(a.Outer1.scale.y===1,'idle bloom opened')
   if(i===5&&!k){
     const x=a.Diaphragm.position.x-p.Diaphragm.x
     mins=Math.min(mins,x);check(x>=-.048001,'speaker grille')
   }
   max=Math.max(max,Math.abs(m.body.position.x)/m.extent.x)
   high=Math.max(high,Math.abs(m.body.rotation.z))
   if(t>14300&&Math.abs(m.body.position.x)>.00001)spikes++
   prev=t
 }
 check(index===100&&spikes===0&&max<.027&&high<.05,'stable motion')
 out.push({d,fps,index,max,high,spikes,mins})
}
fs.writeFileSync(path.join(test,'joints.json'),JSON.stringify({drift,results:out},null,2))
console.log('PASS',out.length,'traces, shots',out.reduce((s,q)=>s+q.index,0),'drift',drift,'max displacement',Math.max(...out.map(q=>q.max)))
