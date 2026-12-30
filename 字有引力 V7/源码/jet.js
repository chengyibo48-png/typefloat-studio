import * as T from 'three'
import {V,tau,pi,sat,col,E} from './loader'
// Shaped mesh confetti. Each world-space impulse is sampled only once at mouth crossing.
function flake(i,k){
 if(i===1)return k?new T.TorusGeometry(.516,.09,6,16):new T.IcosahedronGeometry(.611,1)
 if(i===2&&!k)return new T.BoxGeometry(.92,1.28,.116)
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
 return new T.ExtrudeGeometry(p,{depth:.12,bevelThickness:.031,bevelSize:.041,bevelSegments:1,steps:1,curveSegments:6})
}
export function particles(m,scene,small){
 const max=small?46:79,i=m.i,k=m.skin,object=new T.Object3D()
 const mat=new T.MeshStandardMaterial({roughness:i===1?.13:.41,metalness:i===0?.38:.09,side:T.DoubleSide,emissive:0x271609,emissiveIntensity:.22})
 const mesh=new T.InstancedMesh(flake(i,k),mat,max)
 mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;scene.add(mesh)
 let values=[]
 const colors=[...m.style.letters,'FFF1C1',m.style.colors[4]].map(col)
 const rng=Math.random
 function emit(now,port,kind,long,index=0){
   const origin=port.localToWorld(new V(-.016,0,0))
   const q=port.getWorldQuaternion(new T.Quaternion())
   const count=Math.ceil(({first:14,beat:5,accent:10,last:28}[kind])*(long?.57:1)*(small?.75:1))
   for(let j=0;j<count;j++){
     const a=j*tau/count+.095*rng(),r=(.5+rng()*.75)*[4.9,3.4,2.6,2.5,5.4,5.2][i]
     const v=new V(-4-rng()*7,Math.sin(a)*r,Math.cos(a)*r).applyQuaternion(q)
     if(i===1)v.y+=k?1.39:2.26
     if(k&&i===3)v.z*=.487
     if(k&&i===5)v.y*=1.36
     values.push({birth:now,o:origin,v,spin:rng()*tau,ttl:(long?.77:1)*(.34+.312*rng())*(i===4?1.36:1),r:(.045+.12*rng())*(i===4?1.19:1),col:colors[(i===4&&index%2?7:j)%8]})
   }
   if(values.length>max)values.splice(0,values.length-max)
 }
 function frame(now){
   let j=0
   for(const p of values){
     const t=(now-p.birth)*.001,u=t/p.ttl
     if(u>=1)continue
     values[j]=p
     object.position.copy(p.o).addScaledVector(p.v,(1-Math.exp(-2.581*t))*.39)
     object.position.y-=t*t*[5.1,-1.7,6.3,1.6,6.7,4.1][i]
     if(k&&i===1){object.position.x+=t*.827*Math.sin(p.spin+u*4.3);object.position.y+=t*.511}
     if(k&&i===4){object.position.x+=t*Math.cos(t*12.3+p.spin)*.78;object.position.y+=t*t*.933}
     const spin=k?[6.19,3.39,1.38,3.2,4.8,1.2][i]:8.31
     object.rotation.set(t*spin+p.spin,p.spin+t*4.41,t*5.67)
     object.scale.setScalar(p.r*(1-E((u-.43)/.57)))
     object.updateMatrix();mesh.setMatrixAt(j,object.matrix);mesh.setColorAt(j,p.col);j++
   }
   values.length=j;mesh.count=j;mesh.visible=j>0
   if(j){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
 function dispose(){
    values=[];mesh.removeFromParent();mesh.geometry.dispose();mat.dispose();mesh.dispose()
 }
 return {emit,frame,dispose}
}
