import * as T from 'three'
import {breeze} from './world'

// Integrate hand travel independently of the camera. The camera stops on
// release while loose parts, chamber currents and reflected light lose energy.
const sat=x=>Math.min(1,Math.max(x,0)),clamp=x=>Math.min(1,Math.max(-1,x))
const tau=2*Math.PI,fract=x=>x-Math.floor(x)
const random=x=>fract(Math.sin(53.227*x+22.223)*31414.332)
const tones=['#ff7758','#ffce77','#ffed6a','#9dffdf','#e65a38','#2f98c7','#bceaff','#ffbc72','#f68b9a','#53aa79','#ffbe5b','#ffab42']
const springs=[14,9,11,8,22,16,15,10,9,12,10,15]
function emblem(p){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d');g.translate(64,64)
 const a=tones[p],b=p===3?'#ff907e':'#fff9d9'
 function shape(d,fill,stroke,w=2){
  const path=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(path)}
  if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(path)}
 }
 const gleam='M0 -59 Q3 -6 45 0 Q3 4 0 59 Q-4 6 -45 0 Q-4 -7 0 -59Z'
 const glow=g.createRadialGradient(0,0,2,0,0,62)
 glow.addColorStop(0,a+'af');glow.addColorStop(1,a+'00')
 g.fillStyle=glow;g.fillRect(-64,-64,128,128)
 if(p===0){
   shape('M-55 -28 H55 V31 H-55Z',b,'#cd4e38',6)
   shape('M-50 -23 L0 12 L50 -23',null,'#e56543',8)
 }else if(p===1||p===10){
   shape(gleam,b,a,3)
 }else if(p===2||p===3){
   g.strokeStyle='#dcfffe';g.lineWidth=4;g.beginPath();g.arc(0,0,46,0,tau);g.stroke()
   g.strokeStyle=b;g.lineWidth=7;g.beginPath();g.arc(0,0,38,.48,2.12);g.stroke()
   g.fillStyle='#fff';g.beginPath();g.ellipse(-22,-24,13,6,-.74,0,tau);g.fill()
 }else if(p===4){
   shape('M-36 -45 L38 -50 Q22 -16 41 36 L-34 48 Q-47 15 -36 -45',b,'#ae6744',4)
   shape('M-25 -28L23 -32 M-22 -7L19 -10 M-20 9L10 7',null,a,9)
 }else if(p===5){
   shape('M-55 0 H55 M0 -55 V55',null,a,6)
   g.strokeStyle='#dd3057';g.lineWidth=8;g.beginPath();g.arc(0,0,32,0,tau);g.stroke()
 }else if(p===6||p===7){
   g.strokeStyle=b;g.lineWidth=4;g.beginPath()
   for(let j=0;j<7;j++)g.lineTo(43*Math.cos(tau*j/6),43*Math.sin(tau*j/6))
   g.fillStyle=a+'72';g.fill();g.stroke()
   if(p===6){g.scale(.62,.68);shape(gleam,'#fff')}
 }else if(p===8){
   const silk=g.createLinearGradient(0,-49,10,48)
   silk.addColorStop(0,'#fff6df');silk.addColorStop(.58,'#fa95ab');silk.addColorStop(1,'#c63050')
   shape('M0 -30C22 -75 79 -16 0 54 C-72 12 -28 -77 0 -30',silk,'#ffd5c2',3)
   shape('M0 48Q-16 28 -17 -13',null,'#fff1de',3)
 }else if(p===9){
   shape('M-58 9 Q-13 -37 57 -12 Q17 27 -58 9','#33896d','#9ccb83',3)
   shape('M-58 9 Q-18 -4 54 -11',null,'#ffdf83',4)
 }else{
   shape('M-32 -27V27 M-9 -49V49 M14 -18V18 M37 -37V37',null,a,12)
   shape('M-32 -27V-10 M-9 -49V-25 M14 -18V0 M37 -37V-19',null,b,12)
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
// One depth-tested instanced draw for every edition. All positions are in
// frame coordinates and continue to parallax correctly through a full turn.
function makeDrift(m,p){
 const count=24,geo=new T.PlaneGeometry(1,1)
 const fade=new T.InstancedBufferAttribute(new Float32Array(count),1)
 geo.setAttribute('fade',fade)
 const mat=new T.MeshBasicMaterial({map:emblem(p),transparent:true,depthWrite:false,toneMapped:false})
 mat.onBeforeCompile=s=>{
   s.vertexShader='attribute float fade; varying float vFade;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFade=fade;')
   s.fragmentShader='varying float vFade;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=vFade;')
 }
 const mesh=new T.InstancedMesh(geo,mat,count)
 mesh.name='Orbit / suspended motes';mesh.layers.set(1);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=17
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);m.body.add(mesh)
 const temp=new T.Object3D(),face=new T.Quaternion()
 const bits=Array.from({length:count},(_,j)=>({age:10,f:random(1+j*5+p*19),g:random(2+j*7+p),a:random(3+j*19+p*5)*tau}))
 let cursor=0,spawn=0
 return (o,dt,camera)=>{
    const {x,y,energy}=o
    spawn+=dt*energy*(p===3?38:31)
    while(spawn>=1){
      spawn--
      const q=bits[cursor++%count]
      q.age=0;q.vx=x;q.vy=y
      q.sign=camera.position.z>=0?1:-1
      q.life=.56+.56*q.f
    }
    let n=0
    face.copy(m.body.quaternion).invert().multiply(camera.quaternion)
    for(const q of bits){
      if(!q.life||q.age>q.life)continue
      const z=q.age/q.life,{a,f,g,vx,vy,sign}=q
      q.age+=dt
      const fall=z*z,curve=Math.sin(Math.PI*z),r=a+.74*z
      let X,Y,Z,size=.19+.235*g,spin=a*.34+z*vx
      if(p<2){
        X=(p?-3.85:-2.5)+1.25*Math.cos(a)*(p?.28:1)+z*(p?2.6:-1.7)
        Y=(p?2.68:2.53)+.88*Math.sin(a)*(p?.18:1)+1.28*z-.24*fall
        Z=sign*(.6+Math.sin(r)*.89);size*=p?.84:1.14
      }else if(p<4){
        X=-3.36+Math.cos(a)*1.02-z*.74+.33*Math.sin(r+4*z)
        Y=.47+1.64*Math.sin(a)+2.18*z;Z=sign*(1.31+.48*Math.cos(r*2))
        size*=.76+.66*z
      }else if(p<6){
        X=-3.25+3.46*f-2.26*z;Y=1.83+.45*g+.99*curve-.8*fall
        Z=sign*(.93+.65*Math.cos(r));spin=p===4?a+.58*z*vx:-r*.12
      }else if(p<8){
        const radius=1.28+.64*z
        X=-4.72-1.24*z;Y=.66+radius*Math.sin(r);Z=radius*Math.cos(r)
        size*=1.61
      }else if(p<10){
        const branch=1.13+Math.cos(a)*3.04
        X=branch+1.35*z*Math.cos(a)+.56*Math.sin(z*4+f*3)
        Y=.12+Math.abs(Math.sin(a))*2.67+z*(g+.68)-3.18*fall
        Z=sign*(.67+.97*z+.62*g)
        size*=p===9?1.62:1.15;spin=a+z*(2.25+f)
      }else{
        const radius=1.97+z*.87
        X=-4.96-z*.83;Y=.26+radius*Math.sin(r);Z=radius*Math.cos(r);spin=p===10?r:0
      }
      temp.position.set(X-2.63*z*vx*sign,Y+vy*z*1.32,Z+z*.83*vx)
      temp.quaternion.copy(face);temp.rotateZ(spin)
      temp.scale.set(size,size*(p===8||p===4?.23+.77*Math.abs(Math.cos(a+z*5)):1),1)
      temp.updateMatrix();mesh.setMatrixAt(n,temp.matrix)
      fade.setX(n++,Math.min(1,z*7,(1-z)*3)*(.63+.36*g))
    }
    mesh.visible=n>0;mesh.count=n;o.count=n
    if(n){fade.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true}
 }
}
export function orbit(m,reduced){
 const p=m.i*2+m.skin,drift=reduced?null:makeDrift(m,p)
 const o=m.orbit={p,x:0,y:0,energy:0,viewX:0,viewY:0,phase:0,count:0,reduced}
 let sx=0,sy=0,travel=0,dx=0,dy=0,omega=springs[p]
 function push(a,b){
    if(reduced)return
    dx+=a;dy+=b;travel+=Math.hypot(a,b)
 }
 function step(dt,yaw,pitch,now){
   const t=Math.max(.008,Math.min(.075,dt))
   const aimX=clamp(dx/(t*.96)),aimY=clamp(dy/(t*.96))
   const peak=sat(travel/(t*.91))
   const k=1-Math.exp(-t*34-travel*6)
   o.energy=peak>o.energy?o.energy+(peak-o.energy)*k:o.energy*Math.exp(-t*4.6)
   const n=Math.ceil(t/.008),h=t/n
   for(let j=0;j<n;j++){
     sx+=((aimX-o.x)*omega*omega-sx*1.06*omega)*h
     sy+=((aimY-o.y)*omega*omega-sy*1.06*omega)*h
     o.x=clamp(o.x+sx*h);o.y=clamp(o.y+sy*h)
   }
   o.phase+=5.18*dx+dy*2.72
   dx=dy=travel=0
   o.viewX=Math.sin(yaw-m.info.yaw)
   o.viewY=Math.sin((pitch-m.info.pitch)*1.49)
   if(o.energy<.001)o.energy=0
   if(Math.abs(o.x)+Math.abs(o.y)+Math.abs(sx)+Math.abs(sy)<.0001)o.x=o.y=sx=sy=0
   m.lighting.value.set(reduced?0:now*.001,o.energy,o.phase+.59*o.x,o.y)
 }
 function frame(dt,camera,now,w,h,reading){
   drift?.(o,dt,camera);breeze(o,w,h,now,reading)
 }
 return {step,push,frame}
}
