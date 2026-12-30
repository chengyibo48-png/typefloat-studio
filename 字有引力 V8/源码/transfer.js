import {E,sat,pi,clamp} from './loader'
// Flight / strike / release. Motion is sampled in seconds from the actual
// launch, never integrated once per rendered frame. Every edition reaches
// its nominal matrix again. Bounds for spacing use the larger deformed axis.
export function transfer(q,u,sec,detail){
 const p=q.palette,id=q.i,b=4*u*(1-u),s=id%2?1:-1
 const bell=Math.sin(pi*u)
 const settle=Math.max(0,sec)
 const press=Math.exp(-(((sec+.001)/.036)**2))
 const pulse=Math.exp(-settle*13)*Math.sin(settle*32)
 const spring=sec<.46?pulse:0
 const f=detail?1:.51
 let xx=1,yy=1,rx=0,ry=0,rz=0
 switch(p){
   case 0:rx=.53*bell;yy-=.12*press;xx+=.067*press;rz=.087*s*spring;break
   case 1:rz=.07*s*b*Math.sin(4*pi*u);ry=-.26*s*bell;yy-=.08*press;break
   case 2:xx+=.175*b*Math.sin(u*9)+.174*press-.127*spring;yy=1/xx;break
   case 3:yy-=.138*bell*Math.sin(10*u)-.12*spring;xx=1/yy;rz=.093*s*spring;break
   case 4:rx=-.49*(1-E(u/.37));yy-=.19*press;xx+=.067*press;break
   case 5:ry=.34*s*(1-E(u/.63));xx-=.11*bell;rz=.024*s*Math.sin(pi*2*u);break
   case 6:xx=yy=1-.141*bell+.081*Math.exp(-(((u-.78)/.11)**2))*(1-E((u-.88)/.12));ry=.146*b;break
   case 7:rx=-.57*bell;yy-=.119*bell;rz=-.132*s*bell;break
   case 8:ry=.73*s*b*Math.sin(pi*u);xx+=.084*bell;rz=.226*bell*s;break
   case 9:rx=.293*b*s;rz=.18*b*Math.sin(u*4.69)*s;yy+=.094*b;break
   case 10:xx+=.133*b*Math.sin(11*u)-.116*press+.179*spring;yy=1/xx;rz=.054*s*spring;break
   case 11:yy+=.152*bell*Math.sin(u*16)+.117*spring;xx-=.11*bell;ry=.127*s*b;break
 }
 const m=q.mesh
 m.scale.x*=1+(xx-1)*f;m.scale.y*=1+(yy-1)*f
 // Keep the face legible at peak camellia and jellyfish rotations.
 const face=p===8?.69:p===2||p===3?.55:.65
 m.rotation.x=clamp(m.rotation.x+rx*f,-face,face)
 m.rotation.y=clamp(m.rotation.y+ry*f,-face,face)
 m.rotation.z=clamp(m.rotation.z+rz*f,-.46,.46)
 q.light=sat((u-.14)/.86+settle*3) // Ends at the landing.
 const layer=m.children[2]?.material?.userData?.sweep
 if(layer)layer.value=q.light
}
