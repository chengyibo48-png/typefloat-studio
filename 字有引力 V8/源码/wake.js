// A single changing strip buffer, held in world space after leaving the port.
// Every flare uses the cross section of its own outlet. All lengths use model units.
import * as T from 'three'
import {V,pi,tau,sat,E,col} from './loader'
export const throat=[.576,.586,.975,1.04,.178,.18,.947,1.138,.561,.425,1.544,1.566]
const life=[314,363,418,463,216,263,268,329,405,376,379,268]
export function wake(m,scene){
 const id=m.i*2+m.skin,r0=throat[id],style=m.style
 const palette=[col(style.colors[7]),col(style.letters[1]),col('FFF8E9'),col(style.letters[0]),col(style.letters[2])]
 // Hard cap even with a delayed display and many overlapping beats.
 const cap=2952,pos=new T.BufferAttribute(new Float32Array(cap*3),3),shade=new T.BufferAttribute(new Float32Array(cap*4),4)
 pos.setUsage(T.DynamicDrawUsage);shade.setUsage(T.DynamicDrawUsage)
 const geometry=new T.BufferGeometry(),faces=[]
 for(let j=0;j<cap;j+=4)faces.push(j,j+1,j+2,j+2,j+3,j)
 geometry.setIndex(faces);geometry.setAttribute('position',pos);geometry.setAttribute('color',shade)
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 const wake=new T.Mesh(geometry,mat)
 wake.frustumCulled=wake.visible=false;wake.renderOrder=11;scene.add(wake)
 const waves=[],v=new V()
 let idx=0,center,orientation,alpha
 function point(x,y,z,c,a=1){
   v.set(-x,y,z).applyQuaternion(orientation).add(center)
   const rgb=palette[c]
   pos.setXYZ(idx,v.x,v.y,v.z);shade.setXYZW(idx,rgb.r,rgb.g,rgb.b,alpha*a);idx++
 }
 function arc(x,r,start,span,width,c,steps=17,squash=1,taper=0){
    for(let j=0;j<steps&&idx+4<=cap;j++){
       const a=start+span*j/steps,b=a+span/steps
       const l0=width*(1-taper*j/steps),l1=l0-width*taper/steps
       const ca=Math.cos(a),sa=Math.sin(a)*squash,cb=Math.cos(b),sb=Math.sin(b)*squash
       point(x,r*ca,r*sa,c);point(x,(r+l0)*ca,(r+l0)*sa,c)
       point(x,(r+l1)*cb,(r+l1)*sb,c,1-.33*taper);point(x,r*cb,r*sb,c)
    }
 }
 function ribbon(x,x1,y,y1,z,width,c,a=1){
   if(idx+4>cap)return
   point(x,y,z,c,a);point(x,y+width,z,c,a)
   point(x1,y1+width,z,c,.02);point(x1,y1,z,c,.02)
 }
 function emit(now,o,q,kind,long,index){
   const head=kind==='first'||kind==='last'
   if(kind==='beat'&&long&&index%3!==1)return
   if(waves.length>=4)waves.shift()
   waves.push({now,o,q,head,index,boost:head?1:kind==='beat'?.43:.735,duration:life[id]*(long?.714:1)*(head?1:.767)})
 }
 function frame(now){
   idx=0
   while(waves.length&&now-waves[0].now>waves[0].duration)waves.shift()
   for(const w of waves){
     const t=sat((now-w.now)/w.duration)
     if(t>=1)continue
     const {head,index,boost}=w
     center=w.o;orientation=w.q
     const glide=1-(1-t)**2,x=.033+1.33*glide,r=r0*(.918+.537*glide)
     const phase=index*1.667+glide*.79,sign=index%2?-1:1
     alpha=boost*(1-E((t-.12)/.88))*.838
     switch(id){
       case 0:{ // tooth marks from the cancelling wheel
          arc(x,r,phase,tau,.033,2,40)
          for(let j=0;j<12;j++)arc(x+.044,r+.042,phase+j*tau/12,.253,j%3?.046:.111,j%3?0:3,2)
          break
       }
       case 1:{ // paired rail ribbons, paper falls below the joint
          for(let q of [-1,1])ribbon(x*.41,x*1.58,q*.209,q*.246-.122*t*t,.078,.047,1)
          arc(x*.53,r,phase,1.482,.063,2,11,1,.887);arc(x*.53,r,pi+phase,1.482,.063,1,11,1,.887)
          break
       }
       case 2:case 3:{ // a stretched air film with an iridescent reflected edge
          const k=id===3,st=1-.209*Math.sin(pi*t)
          arc(x*.771,r,phase,tau,.043,0,46,st)
          arc(x*.771,r+.024,phase+.427,1.314,.071,2,13,st,.875)
          if(head)arc(x*.501,r*.846,-phase,1.991,.048,k?1:4,16,st,.945)
          if(k)for(let p=0;p<4;p++)arc(x+.236,r*.711,phase+p*pi/2,.853,.038,p%2?0:1,8,.861,.7)
          break
       }
       case 4:case 5:{ // flat paper gate, cyan registration bands and red crop stroke
          const span=glide*(id===4?1.63:1.29)
          for(let q of [-1,1]){
            ribbon(.079+.583*t,span+.308,q*.124,q*.187-.056*t*t,.264,.053,q===1?2:id===4?1:0)
            if(head)ribbon(.141+.521*t,span*.74+.071,q*.168,q*.228-.051*t*t,-.412,.026,id===4?3:2,.6)
          }
          if(id===5)for(let j=0;j<6;j++)ribbon(.028+j*.193*glide,.214+j*.193*glide,.316,.316,.351,j===0?.144:.076,j?2:3)
          break
       }
       case 6:{ // short iris glints between nine leaves
          for(let j=0;j<9;j++)arc(.064+x*.422,r,phase+j*tau/9,.416,.086,j%3?0:2,5,1,.85)
          if(head)arc(.058+x*.68,r*.765,phase,tau,.025,2,41)
          break
       }
       case 7:{ // film perforations leave the upper and lower spool
          for(let q of [-1,1]){
             for(let j=0;j<7;j++)ribbon(.076+j*.209*glide,.193+j*.209*glide,q*r*.68,q*r*.695,.181,.093,j%3?1:2)
             arc(.044+x*.286,r*.9,q*pi*.5-.691,1.174,.038,1,13)
          }
          break
       }
       case 8:case 9:{ // two different handed vortices, only at the opening in use
          const leaf=id===9,n=leaf?3:5
          for(let j=0;j<n;j++){
             const u=phase+j*tau/n
             arc(x*(.51+.171*(j%2)),r*(1+.087*Math.sin(u)),u,sign*(leaf?.81:.969),leaf?.066:.096,j%2?2:leaf?4:1,8,.81,.954)
          }
          break
       }
       case 10:{ // more than one spherical front, with staggered radii
          for(let j=0;j<(head?3:2);j++){
             const u=t-j*.124
             if(u<0)continue
             let z=1-(1-u)**2
             arc(.06+z*2.46,r0*(.856+.592*z),0,tau,.044-j*.006,j%2?1:2,48)
          }
          break
       }
       case 11:{ // 20 peak-hold cells release in alternating groups
          for(let j=0;j<20;j++){
             const a=j*tau/20,l=.043+(.154+.126*Math.sin(4*a+phase))*(1-t)
             arc(x*.79,r,a,.213,l,(j%5===0?2:j%2?0:1),2)
          }
          break
       }
     }
   }
   wake.visible=idx>0
   if(!idx)return
   geometry.setDrawRange(0,idx*1.5)
   for(const a of [pos,shade]){a.clearUpdateRanges();a.addUpdateRange(0,idx*a.itemSize);a.needsUpdate=true}
 }
 function dispose(){waves.length=0;wake.removeFromParent();geometry.dispose();mat.dispose()}
 return {emit,frame,dispose,status:()=>idx/4}
}
