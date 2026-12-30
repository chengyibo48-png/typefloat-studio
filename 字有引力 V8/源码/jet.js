import {wake} from './wake'
import * as T from 'three'
import {V,tau,pi,sat,col,E} from './loader'
// Shaped mesh confetti. Each world-space impulse is sampled only once at mouth crossing.
function flake(i,k){
 if(i===1)return k?new T.TorusGeometry(.516,.09,6,16):new T.IcosahedronGeometry(.611,1)
 if(i===2&&!k){
   const sheet=new T.PlaneGeometry(1.12,1.54,2,5)
   const a=sheet.getAttribute('position')
   for(let j=0;j<a.count;j++)a.setZ(j,.214*Math.sin(a.getY(j)*3.56)+a.getX(j)*.13)
   sheet.computeVertexNormals();return sheet
 }
 if(i===3)return new T.CylinderGeometry(.667,.654,.116,k?20:6).rotateX(pi/2).scale(1,k?.495:1,1)
 if(i===5)return k?new T.BoxGeometry(.32,1.7,.31):new T.TorusGeometry(.682,.087,5,13,2.334)
 const p=new T.Shape()
 if(!i&&k){
   p.moveTo(.49,.836);p.bezierCurveTo(-1.427,.606,-.836,-1.58,.56,-.696);p.bezierCurveTo(-.319,-.639,-.365,.314,.49,.836)
 }else if(i===2){
   p.moveTo(-.84,.071);for(let [x,y] of [[-.718,.266],[-.226,-.227],[.682,.644],[.822,.418],[-.256,-.619]])p.lineTo(x,y)
 }else if(i===4){
   p.moveTo(0,-.951)
   if(!k){p.bezierCurveTo(-1.13,.11,-.638,1.173,0,.591);p.bezierCurveTo(.638,1.173,1.13,.11,0,-.951)}
   else{p.bezierCurveTo(-.571,.082,.096,.71,.211,1.27);p.bezierCurveTo(.522,.076,.142,-.58,0,-.951)}
 }else{
   for(let h=0;h<8;h++){
     const r=h%2===0?1:.358;p[h?'lineTo':'moveTo'](Math.cos(h*pi/4)*r,Math.sin(h*pi/4)*r)
   }
 }
 p.closePath()
 const geom=new T.ExtrudeGeometry(p,{depth:i===4?.053:.12,bevelThickness:.031,bevelSize:.041,bevelSegments:1,steps:1,curveSegments:6})
 if(i===4){
    const a=geom.getAttribute('position')
    for(let j=0;j<a.count;j++){
       const x=a.getX(j),y=a.getY(j)
       a.setZ(j,a.getZ(j)+.41*x*x+.168*y*y+(k?.31*x*y:.078*Math.cos(y*3)))
    }
    geom.computeVertexNormals()
 }
 return geom
}
export function particles(m,scene,small){
 const max=small?46:79,i=m.i,k=m.skin,d=i*2+k,object=new T.Object3D()
 const pulse=wake(m,scene)
 // Initial width, axial speed, air resistance, net downward acceleration and roll.
 const [spread,velocity,drag,gravity,spin]=[
   [4.15,9,2.78,11.4,7.6],[3.24,7.25,3.56,14.2,5.3],
   [4.63,6.27,3.42,-5.9,2.3],[3.08,5.68,4.1,-7.22,2.42],
   [2.27,8.38,2.32,13.68,9.11],[1.9,7.21,2.4,10.6,3.3],
   [2.68,9.14,2.62,2.07,3.91],[2.07,8.01,3.08,4.73,3.27],
   [4.92,6.92,2.68,9.89,8.49],[4.64,8.2,3.34,9.42,5.57],
   [4.91,9.14,2.76,2.81,3.2],[4.21,8.52,2.95,4.15,1.92]
 ][d]
 const mat=new T.MeshStandardMaterial({roughness:i===1?.13:.41,metalness:i===0?.38:.09,side:T.DoubleSide,emissive:0x271609,emissiveIntensity:.22})
 if(i===3||d===3||d===11){
    mat.emissive.set('#'+m.style.colors[7]);mat.emissiveIntensity=i===3?.37:.52
    mat.metalness=.19;mat.roughness=.196
 }
 const mesh=new T.InstancedMesh(flake(i,k),mat,max)
 mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;scene.add(mesh)
 let values=[]
 const colors=[...m.style.letters,'FFF1C1',m.style.colors[4]].map(col)
 let seed=8623+1951*d
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
 function emit(now,port,kind,long,index=0){
   const origin=port.localToWorld(new V(-.016,0,0))
   const q=port.getWorldQuaternion(new T.Quaternion())
   pulse.emit(now,origin,q,kind,long,index)
   const count=Math.ceil(({first:13,beat:4,accent:9,last:23}[kind])*(long?.56:1)*(small?.84:1)*(i===2?.73:1))
   const sign=index%2?-1:1
   for(let j=0;j<count;j++){
     const a=j*tau/count+.19*rng()+index*.629,r=(.46+rng()*.723)*spread
     const v=new V(-velocity*(.582+rng()*.764),Math.sin(a)*r,Math.cos(a)*r)
     if(i===1)v.y+=(k?.791:1.562)
     if(i===2){v.y*=.517;v.z*=1.137}
     if(i===3&&k)v.z*=.487
     if(i===4)v.y+=sign*(k?.824:1.178)
     if(i===5&&k)v.y*=1.36
     v.applyQuaternion(q)
     const size=(.051+.115*rng())*[1.11,1.02,1.04,1.16,.93,1.05,1.14,.98,1.55,1.39,1.09,1.08][d],life=(long?.77:1)*(.313+.286*rng())*(i===4?1.356:i===1?1.179:1)
     const b=drag*(1.187-.344*(size/.168)+rng()*.137)
     values.push({birth:now,o:origin,v,k:b,spin:rng()*tau,ttl:life,r:size,w:spin*(.734+.512*rng())*(j%2?-1:1),
       col:colors[(j+(i===4&&index%2?3:index))%colors.length]})
   }
   if(values.length>max)values.splice(0,values.length-max)
 }
 function frame(now){
   pulse.frame(now)
   let j=0
   for(const p of values){
     const t=(now-p.birth)*.001,u=t/p.ttl
     if(u>=1)continue
     values[j]=p
     // Exact solution of v' = a - k*v; same centre of mass at every framerate.
     const travel=-Math.expm1(-p.k*t)/p.k
     object.position.copy(p.o).addScaledVector(p.v,travel)
     object.position.y-=gravity*(t-travel)/p.k
     const turn=t*p.w+p.spin
     if(i===1||i===4){
       const flutter=(i===4?.111:.075)*(1-Math.exp(-11*t))**2
       object.position.x+=flutter*Math.sin(turn*1.164)
       object.position.z+=flutter*.71*Math.cos(turn*.934)
     }
     const roll=i===2?turn*1.042:i===4?Math.sin(turn)*1.312:t*p.w*.646
     object.rotation.set(roll,p.spin+t*p.w*.471,turn*.762)
     const scale=p.r*(1-E((u-.43)/.57))*(.48+.52*E(u/.174))
     object.scale.setScalar(scale)
     if(i===2&&!k)object.rotation.x+=.42*Math.sin(turn*.82)
     if(i===4)object.rotation.y+=.57*Math.sin(turn*1.7)
     if(i===1)object.scale.y*=1+.185*Math.sin(u*14.822)*Math.exp(-4*u)
     if(i===5&&k)object.scale.y*=1+.312*Math.sin(u*17.74+p.spin)
     object.updateMatrix();mesh.setMatrixAt(j,object.matrix);mesh.setColorAt(j,p.col);j++
   }
   values.length=j;mesh.count=j;mesh.visible=j>0
   if(j){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
 function dispose(){
    values=[];pulse.dispose();mesh.removeFromParent();mesh.geometry.dispose();mat.dispose();mesh.dispose()
 }
 return {emit,frame,dispose,status:()=>[mesh.count,pulse.status()]}
}
