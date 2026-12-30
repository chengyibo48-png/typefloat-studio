import {sceneryA} from './sceneryA'
import {sceneryB} from './sceneryB'
const sky=[
 ['7FC9EB','DAF5F9','FFEFCD'],['151E3D','2F4764','5D827F'],
 ['65D4C8','BBF5DA','31A7A9'],['052A36','12565E','032F3C'],
 ['F8E7B8','FFFBED','F6D999'],['BCD4E4','E3F2F1','98BCCF'],
 ['232D46','415574','90A3A8'],['5C3443','B6543F','E7AC74'],
 ['F6D2BB','FFF3DB','F3B5AE'],['ADC3AE','F1F5DC','85B9AD'],
 ['9B5F80','FFAC7F','F6D283'],['18152E','3E3058','251C39']
]
const tau=2*Math.PI,frac=x=>x-Math.floor(x),rnd=j=>frac(Math.sin(87.31*j+14.13)*11301.44)
let back,front,wind,air,elapsed=-1e5,nightSky=false,epoch=0
function sheet(c,w,h,dpi){
 c.width=Math.ceil(w*dpi);c.height=Math.ceil(h*dpi)
 const g=c.getContext('2d')
 g.scale(c.width/w,c.height/h)
 return g
}
// Cards have their own, non-animated canvas. The live view moves two painted
// sheets using compositor transforms. Neither sheet is redrawn on orbit.
export function skyArt(canvas,m,night,w,h){
 const p=m.i*2+m.skin,dark=night||[1,3,6,7,11].includes(p),live=canvas.id==='sky'
 const dpi=Math.min(1.65,Math.max(1,devicePixelRatio),Math.sqrt(3300000/(w*h)))
 const g=sheet(canvas,w,h,dpi),[a,b,c]=night?['111D32',m.i===4?'432844':'19354A',m.i===1?'102136':'182337']:sky[p]
 const fill=g.createLinearGradient(0,0,0,h)
 fill.addColorStop(0,'#'+a);fill.addColorStop(.545,'#'+b);fill.addColorStop(1,'#'+c)
 g.fillStyle=fill;g.fillRect(0,0,w,h)
 const art=p<6?sceneryA:sceneryB
 g.save();art(g,p,w,h,night,'far');g.restore()
 let d=g
 if(live){
   back=canvas;front=document.getElementById('foreshore');wind=document.getElementById('weather')
   d=sheet(front,w,h,dpi);air=sheet(wind,w,h,Math.min(1.1,Math.sqrt(1380000/(w*h))));elapsed=-1e5
 }
 const animated=live&&p<4&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(live){nightSky=night;epoch=NaN}
 d.save();art(d,p,w,h,night,'near',animated?{time:0}:null);d.restore()
 if(live){
   const v=d.createRadialGradient(.5*w,.485*h,.305*Math.min(w,h),.5*w,.5*h,.62*Math.hypot(w,h))
   v.addColorStop(0,'#00000000');v.addColorStop(1,dark?'#00102680':'#39251936')
   d.fillStyle=v;d.fillRect(0,0,w,h)
 }
 return dark
}
export function breeze(o,w,h,now,reading){
 if(!air)return
 const {p,energy,x,y,viewX,viewY,reduced}=o
 const px=reduced?0:(viewX*.64-x*.34),py=reduced?0:(viewY*.58+y*.36)
 // Bound every displacement inside its overscan.
 back.style.transform='translate3d('+(-1.63*px)+'%,'+(py*1.7)+'%,0) scale(1.037)'
 front.style.transform='translate3d('+(-4.58*px)+'%,'+(4.7*py)+'%,0) scale(1.098)'
 if(reduced||now-elapsed<(energy>.03?24:reading?68:51))return
 elapsed=now
 const g=air,t=now*.001,S=Math.min(w/960,h/700),u=S*(1+.22*energy)
 g.clearRect(0,0,w,h);g.save()
 if(!Number.isFinite(epoch))epoch=t
 function parallax(near){
   const scale=near?1.098:1.037
   g.translate(w*((1-scale)*.5-(near?.0458:.0163)*px),h*((1-scale)*.5+(near?.047:.017)*py))
   g.scale(scale,scale)
 }
 if(p<4){
   g.save();parallax(true)
   sceneryA(g,p,w,h,nightSky,'motion',{time:t-epoch})
   g.restore()
 }
 g.translate(-px*w*.03,py*h*.03)
 function dot(x,y,r,c,a){g.fillStyle=c;g.globalAlpha=a;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 const n=w<550?15:26
 for(let j=0;j<n;j++){
   const f=rnd(j+p*83),v=rnd(j*1.723+42),q=rnd(j+213.8),a=frac(q+t*(.016+v*.028))
   const k=t*.76+f*38,waft=Math.sin(k)*11*u
   const R=u*(2+f*6),alpha=(.16+v*.51)*Math.sin(a*Math.PI)
   let X=f*w+waft,Y=h*(1-a)
   if(p===1||p===6){
     Y=h*(.07+.71*q);X+=8*Math.cos(k)
     const light=(.55+.45*Math.sin(k*2.14))**3
     dot(X,Y,R*(.14+light*.12),'#fffadc',.39+.56*light)
     if(light>.36){
       g.fillStyle='#fff5bf';g.globalAlpha=light*.74
       g.fillRect(X-R,Y-.44,2*R,.9);g.fillRect(X-.44,Y-R,.9,2*R)
     }
     continue
   }
   if(p===2||p===3){
     const r=R*(.41+q*.91)
     g.globalAlpha=alpha*.77;g.lineWidth=Math.max(.65,r*.11);g.strokeStyle='#dafef6'
     g.beginPath();g.arc(X,Y,r,0,tau);g.stroke()
     g.beginPath();g.arc(X,Y,r*.79,3.55,4.65);g.lineWidth=r*.24;g.strokeStyle='#fff';g.stroke()
     dot(X+.33*r,Y+.62*r,r*.13,p===3?'#ffa488':'#ffe98d',alpha)
   }else if(p===8||p===9||p===4||p===0){
     X=w*(frac(f+t*(.008+.01*q))-0.03)+waft;Y=h*(p===0?q*.79+.08:a)
     g.save();g.translate(X,Y);g.rotate(k*(p===9?.45:1.1)+q*7)
     g.globalAlpha=alpha;g.fillStyle=p===8?(j%3?'#e26177':'#fffded'):p===9?(j%4?'#326b58':'#fff6b2'):p===4?(j%3?'#a57a48':'#c94d26'):'#fff8d9'
     if(p<5)g.fillRect(-R*.56,-R*.15,R*1.12,R*(.14+Math.abs(Math.sin(k))*.33))
     else{
       const r=p===9?R*1.86:R
       g.scale(1,.35+.65*Math.abs(Math.cos(k*1.6)))
       g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(.21*r,-R*1.16,r,0);g.quadraticCurveTo(.22*r,R*.76,-r,0);g.fill()
     }
     g.restore()
   }else if(p===5){
     const d=R*.76
     g.globalAlpha=alpha*.67;g.strokeStyle='#196d9d';g.lineWidth=.8
     g.beginPath();g.moveTo(X-d,Y);g.lineTo(X+d,Y);g.moveTo(X,Y-d);g.lineTo(X,Y+d);g.stroke()
   }else if(p===7){
     dot(X,Y,R*2.55,'#ffdb91',alpha*.16);dot(X,Y,R*.48,'#fff5ce',alpha*.93)
   }else{
     const X=w*(j+.5)/n
     g.fillStyle=p===11?'#ffcb6e':'#fffbd1';g.globalAlpha=alpha*.57
     for(let r=0;r<4;r++)g.fillRect(X-r*1.4,h*.88+Math.sin(k*2)*8+r*5*u,2+R*1.5,1.2*u)
   }
 }
 if(p===1||p===6||p===0){
   const a=frac(t/8.75+.17),x=w*(1-a),y=h*(.07+.23*a)
   const beam=g.createLinearGradient(x,y,x+.137*w,y-h*.039)
   beam.addColorStop(0,'#fffad9');beam.addColorStop(1,'#fffad900')
   g.globalAlpha=.72*Math.sin(a*Math.PI);g.strokeStyle=beam;g.lineWidth=1.5
   g.beginPath();g.moveTo(x,y);g.lineTo(x+.137*w,y-h*.039);g.stroke()
   dot(x,y,2.5*u,'#fff9c8',g.globalAlpha)
 }
 if(p>=10){
   g.restore();g.save();parallax(p===10)
   const mast=h*.853-252*Math.min(w/1050,h/740)
   for(let i=0;i<3;i++){
     const s=frac(t*.19+i/3)
     g.globalAlpha=.23*(1-s);g.lineWidth=1.45;g.strokeStyle=p===11?'#ffcc7b':'#fff7ce'
     g.beginPath();g.arc(w*(p===11?.778:.9),p===11?h*.254:mast,s*.33*Math.min(w,h),0,tau);g.stroke()
   }
 }
 g.restore()
 wind.style.opacity=reading?'.76':'1'
}
