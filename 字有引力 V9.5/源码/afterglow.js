import {clamp, pi, sat, tau} from './loader'
import {hash} from './glass'

// A short-lived slipstream follows the first, accented and closing glyphs.
// Sample the same path as the relief (including the correction for neighbours).
// The moving frame also works for rear views and the vertical phone layout.
export function slipstream(g,q,t,point,inks){
 if(t<.08||t>=1.08||q.kind==='beat'||(q.dense&&q.kind==='accent'))return
 const u=Math.min(1,t),a=point(u),p=point(Math.max(0,u-.095))
 const vx=a.x-p.x,vy=a.y-p.y,speed=Math.hypot(vx,vy)
 const k=q.palette%2,r=clamp(q.mesh.scale.x,18,86),sign=q.i%2?-1:1
 if(speed<1)return
 const fade=sat((t-.08)*5)*sat((1.05-t)*5)*(q.dense?.51:.83)
 g.save();g.translate(a.x,a.y);g.rotate(Math.atan2(vy,vx));g.scale(r,r)
 const stroke=(color,width=.024)=>{g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 const white='#fff9dc',accent=inks[0],glow=inks[1]
 const arc=(x,y,w,h,spin,start,stop,c,width)=>{
    g.beginPath();g.ellipse(x,y,w,h,spin,start,stop);stroke(c,width)
 }
 g.globalAlpha=fade
 switch(q.family){
 case 0: // Two halves of a wing, or steam slipping through a ticket punch.
   for(const d of [-1,1])for(let j=0;j<3;j++){
     const x=-.34-.14*j,y=d*(.5-.07*j)
     if(!k){
       const L=(.47-.06*j)*(.79+.2*Math.sin(t*tau))
       g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-.16,y+.17*d,x-L,y+.19*d)
       g.quadraticCurveTo(x-.19,y-.06*d,x,y);g.fillStyle=j===1?accent:white;g.fill()
     }else arc(x-.23*j,y+d*j*.08,.071+.035*j,.09+.043*j,-.6,0,tau*(.86-j*.1),j===0?glow:white,.025)
   }
   break
 case 1: // Thin film under pressure, with a curved reflection on the upper lip.
   for(let j=0;j<(k?2:1);j++){
     const s=.67+.046*Math.sin(t*14+j)+.09*j
     arc(-.08,0,s*1.09,s*.97,0,-1.27,1.59,j?accent:glow,.028)
     arc(-.08,0,s*1.09,s*.97,0,1.79,2.62,white,.045)
   }
   for(let j=0;j<3;j++){
     const f=(u+.26*j)%1,h=(.59+.31*f)*(j%2?1:-1)
     g.globalAlpha=fade*Math.sin(f*pi)
     arc(-.12-f,h,.049+.084*f,.063+.073*f,0,0,tau,white,.024)
   }
   break
 case 2: // Offset proof with pin-register marks moving past the cut edge.
   for(const d of [-1,1]){
     g.beginPath();g.moveTo(-.51,d*.69);g.lineTo(.39,d*.69);g.lineTo(.49,d*.55)
     stroke(k?'#134491':'#862C1A')
     g.fillStyle=accent
     for(let j=0;j<5;j++)g.fillRect(.19-((u*1.9+j*.16)%.8),d*.74,.073,.039)
     if(k){arc(-.61,d*.69,.086,.086,0,0,tau,accent,.019)}
   }
   break
 case 3: // Camera glint at grazing incidence. The bellows print has perforations.
   for(const d of [-1,1]){
     const x=.68-d*.14*(1-u)
     g.beginPath();g.moveTo(x-.21,d*.59);g.lineTo(x,d*.59);g.lineTo(x,d*.37)
     stroke(k?'#ffbd6b':'#defaff',.034)
     if(k)for(let j=0;j<4;j++){g.fillStyle=white;g.fillRect(-.21-j*.206,d*.71,.101,.061)}
     else arc(-.13,0,.76,.76,0,d*1.86-.23,d*1.86+.23,white,.024)
   }
   break
 case 4: // A ribbon twists into petals or sharp bamboo leaves.
   for(let j=0;j<5;j++){
     const f=(t+j*.19)%1,d=(j%2?1:-1)*sign
     const size=.21+.16*hash(q.i*41+j)
     g.save();g.globalAlpha=fade*Math.sin(f*pi)
     g.translate(.25-1.59*f,d*(.59+.33*Math.sin(pi*f)))
     g.rotate(d*(.84-f*1.95));g.scale(size,size)
     g.beginPath();g.moveTo(-.62,0)
     if(k)g.bezierCurveTo(-.13,.27,.61,.19,1.23,0)
     else g.bezierCurveTo(.07,.91,1.03,.59,.72,0)
     g.quadraticCurveTo(k?.27:1.02,k?-.43:-.92,-.62,0)
     g.fillStyle=j%2?white:k?'#397851':'#ee7890';g.fill()
     g.beginPath();g.moveTo(-.58,0);g.lineTo(.53,.02);stroke(k?'#AFC97A':'#ffc574',.075)
     g.restore()
   }
   break
 case 5: // Sound fronts expand in the travel direction, never across the letter.
   for(let j=0;j<3;j++){
     const f=(u*1.44+j/3)%1
     g.globalAlpha=fade*(1-f)
     if(k)g.setLineDash([.072,.044])
     arc(-.12,0,.8+f*.61,.74+f*.49,0,-.97,.97,j===0?glow:j===1?white:accent,.042-.022*f)
   }
 }
 g.restore()
}
