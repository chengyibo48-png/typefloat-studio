import {E,sat,pi,tau,clamp} from './loader'
import {toolsFor} from './ornaments'

// Projected foils, printed matter, liquid films and light go behind the
// WebGL type. Their silhouettes move with the resolved glyph, even while
// it yields to an earlier letter. There is no second copy of the text.
export function carriers(canvas){
 const g=canvas.getContext('2d')
 const {path,box,ray,oval,arc,cross,paint,leaf,slice,aura}=toolsFor(g)
 let width=0,height=0,used=false
 function reset(){
    if(used)g.clearRect(0,0,width,height)
    used=false
 }
 function frame(w,h){
    if(w!==width||h!==height){
       const dpi=Math.min(1.45,devicePixelRatio||1,Math.sqrt(2450000/(w*h)))
       width=w;height=h;canvas.width=Math.ceil(w*dpi);canvas.height=Math.ceil(h*dpi)
       g.setTransform(dpi,0,0,-dpi,0,canvas.height);g.lineCap='round';g.lineJoin='round'
    }
    reset()
 }
 function lift(q,t,n){
    if(t<=.025||t>=1.02)return
    const p=q.palette,i=q.i,lead=q.kind!=='beat',short=n<=12
    if(!short&&!lead)return
    const {x,y}=q.mesh.position,sz=q.mesh.scale
    const u=sat(t),turn=q.mesh.rotation.z,sign=i%2?-1:1
    const flash=E((u-.025)/.16)*(1-E((u-(short?.7:.46))/(short?.305:.32)))
    if(flash<.01)return
    used=true
    const size=clamp(Math.max(sz.x,sz.y),10,87)
    g.save();g.translate(x,y)
    g.scale(size/50,size/50)
    g.globalAlpha=flash*(short?lead?1:.85:.48)
    const pop=Math.sin(pi*u)
    const v=i*1.83+u*7.6
    switch(p){
      case 0:{ // Die-cut air mail. The envelope unfolds along its gum line.
        g.rotate(turn*.7+.14*sign*(1-u))
        box(-34,-30,68,60,4,'#fffcde')
        box(-34,-30,68,60,4,'#29667b',1.26)
        for(let d of [-1,1]){
           path('#9eb7ae',1.25,d*33,-24,0,1,-d*33,24)
           for(let j=0;j<9;j++){
              const a=-28+7*j
              path(j%2?'#e75141':'#268b9e',3.2,a-1.1,d*26-1.5,a+1.1,d*26+1.5)
           }
        }
        g.setLineDash([2,3]);path('#2e6067',1,31,-19,31,19);g.setLineDash([])
        const a=12*E((u-.31)/.38)
        path('#fff4c6',0,-33,23,0,7+a,33,23)
        path('#537f87',1,-33,23,0,7+a,33,23)
        ray(31,23,7,'#ffffff');break
      }
      case 1:{ // Ticket stock with a punched end and a detached stub.
        g.rotate(turn*.6+.033*sign)
        const stub=5*E((u-.58)/.25)
        box(-35,-27,64,54,5,'#142e32')
        box(-33,-25,60,50,4,'#ffcf70',1.7)
        for(let side of [-1,1])path('#cb9650',1,-28,side*21,24,side*21)
        box(30+stub,-26-stub,10,52,3,'#ffc25e')
        arc(35+stub,15-stub,3.3,'#593c30')
        for(let j=0;j<6;j++)path('#4d3721',1.25,33+stub,j*4-19-stub,37+stub,j*4-19-stub)
        g.setLineDash([2,4]);path('#fff5b8',1.7,-29,-20,-29,20)
        break
      }
      case 2:{ // A squeezed, two-interface soap film, with a citrus bead.
        const a=1+.145*Math.sin(u*12.1)*Math.exp(-u*1.52)
        g.scale(a,1/a)
        const b=g.createRadialGradient(-6,3,12,0,0,40)
        b.addColorStop(0,'#15a3b10b');b.addColorStop(.75,'#42e4cf36');b.addColorStop(.95,'#0aabba92');b.addColorStop(1,'#ffffffc7')
        arc(0,0,40,b);arc(0,0,40,'#006d777d',1.4)
        arc(0,0,37,'#ffffff',2.75,.58,2.48);arc(0,0,36,'#fff591',2,-2.73,-1.15)
        oval(-20,23,6.8,3.1,'#fff');arc(-28,14,2.3,'#fff')
        if(lead)slice(32*Math.cos(v*.17),35*Math.sin(v*.17),10.9,v*.45)
        break
      }
      case 3:{ // A bell propels the letter. Filaments trail its contraction.
        const a=Math.sin(u*9.77)
        g.rotate(.137*Math.sin(v))
        aura(0,10,55,'#168878')
        g.scale(1+.1*a,1-.086*a)
        const veil=g.createLinearGradient(0,-8,5,42)
        veil.addColorStop(0,'#11675e50');veil.addColorStop(.73,'#ff7b65bf');veil.addColorStop(1,'#ffe1b8d9')
        g.beginPath();g.moveTo(-38,-2);g.bezierCurveTo(-40,53,40,52,38,-2)
        g.quadraticCurveTo(0,-17,-38,-2);paint(veil);paint('#bdffe8',1.8)
        oval(0,-1,38,8,'#ffb390',1.45)
        for(let s of [-1,1]){
           g.beginPath();g.moveTo(0,37);g.quadraticCurveTo(20*s,34,23*s,4);paint('#fff2d3b8',1.3)
           for(let j=0;j<2;j++){
             const x=s*(24+j*10),y=-43-j*9-(6+4*j)*Math.cos(v-j),tip=x+12*Math.sin(v-j)
             g.beginPath();g.moveTo(x,-5);g.bezierCurveTo(x-14*Math.sin(v),-25,tip+11*s,y+12,tip,y)
             paint(j?'#91f6d8':'#ff8c72',j?1.28:1.85);arc(tip,y,2.55,j?'#91f6d8':'#ffc499')
           }
        }
        oval(-17,26,5.7,2.25,'#fff8e8')
        for(let j=0;j<5;j++)arc(-31+j*15.5,-6+j%2,1.55,'#dcfff1')
        break
      }
      case 4:{
        // On the last third of travel the slug prints down, the sheet peels.
        g.rotate(.024*Math.sin(v))
        const h=28*E((u-.04)/.17)+2
        box(-31,-h-3,62,h*2,1,'#2d3035')
        box(-31,-h,62,h*2,1,'#fffae9')
        path('#ed563e',3,-29,h-2,29,h-2);path('#333844',1.4,-27,3-h,17,3-h)
        for(let j=0;j<6;j++)arc(-28,-.66*h+j*.259*h,1.42,'#aa9981')
        const d=7+12*E((u-.43)/.46)
        path('#ed9a66',0,31-d,-h,31,d-h,31-d,d-h)
        path('#fbecd9',0,31-d,-h,31,d-h,31,-h)
        break
      }
      case 5:{
        const sep=10*(1-E((u-.24)/.48))
        for(let d of [-1,1]){
          const ink=d<0?'#0c659e':'#ec335e'
          g.save();g.translate(sep*d,sep*d*.43)
          const r=27+d
          for(let a of [-1,1]){
             path(ink,1.55,a*(r-10),d*r,a*r,d*r,a*r,d*(r-10))
             cross(a*r,-d*r,6,ink,1.17)
          }
          g.restore()
        }
        g.setLineDash([6,4]);path('#22568a',1.3,-36,-34,36,-34)
        break
      }
      case 6:{
        // Nine blades echo the lens. They taper and rack into focus.
        const z=1-E((u-.23)/.43),r=29+11*z+3*Math.sin(3*pi*u)
        g.rotate(.75*z+.21*i)
        aura(0,0,53,'#568cdf')
        for(let j=0;j<9;j++){
          g.rotate(tau/9)
          path(j%3?'#cbf9fe99':'#fff3bfc9',0,0,r,22,r-8,16,r+1,0,r+6)
          path('#fffcea',1.19,2,r,19,r-6)
        }
        arc(0,0,r+8,'#d7f9ffbf',.91)
        ray(0,r+7,10,'#ffffff',.16,.56)
        break
      }
      case 7:{
        g.rotate(turn-.09)
        box(-32,-37,64,74,3,'#5a1e20da')
        box(-30,-26,60,52,2,'#ffac5366')
        box(-30,-26,60,52,2,'#ffb34e',1.4)
        for(let s of [-1,1])for(let j=-3;j<=3;j++)box(j*8-2,s*31-2,5,4,1,'#ffdfa3')
        const edge=37-73*E((u-.14)/.72)
        aura(edge,-4,21,'#ff931b',1.96)
        path('#ffe2ac',1.7,edge,-24,edge,24)
        break
      }
      case 8:{
        g.rotate(turn*1.05)
        for(let j=0;j<7;j++){
           g.rotate(tau/7)
           const r=25+18*pop,op=j%2?'#ca3155b3':'#f99489cc'
           g.beginPath();g.moveTo(-4,10)
           g.bezierCurveTo(-25,r*.95,-6,r*1.24,0,r*.945)
           g.bezierCurveTo(11,r*1.28,18,r*.69,4,10);paint(op);paint('#ffdfad',1.05)
           path('#fff2b3',1.1,0,21,0,r*.91);arc(0,r*.91,1.85,'#ffebe5')
        }
        arc(0,0,26,'#fff5dc');break
      }
      case 9:{
        g.rotate(turn*.47)
        g.beginPath();g.moveTo(-51,-7);g.quadraticCurveTo(-7,-55,52,20)
        g.quadraticCurveTo(12,1,-51,-7);paint('#e7c27577')
        for(let j=0;j<4;j++){
          g.rotate(pi*.5)
          const r=23+pop*6
          arc(0,0,r,j%2?'#276657':'#d59331',j%2?2.36:.97,.16,.91)
          leaf(r,3,8,1.84+.31*Math.sin(v+j),'#407456')
        }
        break
      }
      case 10:{
        // Stereo pressure contours ride with the warm AM carrier.
        const pulse=1+.063*Math.sin(14*u)
        aura(1,0,54,'#ffb133',1.18)
        for(let d of [-1,1]){
          g.save();g.scale(d,1)
          for(let j=0;j<(lead?3:2);j++){
            const a=.62-.078*j
            const r=(31+j*4.8)*pulse
            arc(0,0,r,['#a14324','#fff4ca','#e07228'][j],3.12-j*.57,-a,a)
          }
          ray(19,sign*29,6.6,'#fffce5',.2,.83)
          g.restore()
        }
        break
      }
      case 11:{
        aura(0,0,55,'#30346a',.901)
        for(let s of [-1,1]){
           const c=s<0?'#ffad50':'#ffe4a6'
           path(c,2.15,9*s,28,29*s,28,29*s,8)
           for(let j=0;j<7;j++){
              const height=Math.round(1+3*Math.sin(v+1.412*j)**2)
              for(let z=0;z<height;z++)box(s*(j*4.3+2)-1.58,-27-z*3.95,3.2,2.72,.55,z>=3?'#fff7d4':c)
           }
           for(let j=-2;j<3;j++)arc(33*s,4*j,1.22,c)
        }
        break
      }
    }
    g.restore()
 }
 return {reset,frame,lift}
}
