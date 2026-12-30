import {E,clamp,mix,pi,sat,tau} from './loader'
import {toolsFor} from './ornaments'

// Each print advances only after a letter reaches the type line. No extra
// timers: a paused paragraph, a resize or a skin change all print identically.
export function cadence(g,art,now,reduced,H,top,bottom){
 const {region:a,units,palette:p}=art,n=units.length
 const last=units.at(-1)
 const ms=last.launched?now-last.time-last.dur:-Infinity
 let progress=0,hit=0
 for(const q of units){
    if(!q.launched)break
    const age=now-q.time-q.dur,pre=reduced?0:Math.min(117,q.dur*.22)
    progress+=reduced?Number(age>=0):E((age+pre)/(pre+104))
    if(!reduced&&age>0&&age<341)hit=Math.max(hit,Math.sin(pi*sat(age/303))*Math.exp(-age*.004)*(q.kind==='beat'?.63:1))
 }
 if(!progress)return
 const dense=n>12
 if(dense&&![2,3,11].includes(p))return
 const {path,box,arc,ray,oval,cross,slice,leaf,bloom,paint,aura}=toolsFor(g)
 const t=progress/n,end=reduced?Number(ms>=0):E((ms+4)/623),reveal=E(progress/.91)
 const rim=clamp(a.size*.373,10,31)
 const btm=art.portrait?Math.max(bottom,H*.54):bottom
 const low=a.y-a.height*.5,space=low-btm
 const width=Math.min(a.width,Math.max(1.77*a.size,a.content))
 const safe=clamp(space*.483,6,rim)
 const r=dense?Math.min(12,safe):safe
 const w=Math.min(width*.43,176),base=low-r*.86
 const left=-w,right=w,x=mix(left,right,t)
 const time=reduced||ms>930?0:now*.001
 const active=ms<0?1:1-E(ms/748)
 const wave=(cycles,y,dy,phase,ink,weight,extent=1)=>{
   g.beginPath()
   for(let j=0;j<=64;j++){
      const q=j/64*extent,k=left+q*w*2
      const amp=Math.sin(q*pi)**.72
      g.lineTo(k,y+dy*amp*Math.sin(q*tau*cycles+phase))
   }
   paint(ink,weight)
 }
 g.save();g.translate(a.x,base);g.globalAlpha=reveal*(reduced||ms<0?1:1-.56*(1-E((ms-92)/540)))
 switch(p){
   case 0:{
     // Dotted flight route and a small folded plane; the die closes behind it.
     const phase=t*tau*1.14
     g.setLineDash([4,5])
     wave(1.14,0,r*.274,0,'#196983',1.63,t)
     g.setLineDash([])
     arc(left,0,3.05,'#ec4f3c')
     const y=r*.274*Math.sin(phase)*Math.sin(t*pi)**.72
     g.save();g.translate(x,y);g.rotate(.33*Math.cos(phase)+end*.26)
     const z=r*.84
     path('#fc6047',0,z,0,-z*.81,.62*z,-z*.31,0,-z*.81,-.62*z)
     path('#ffedbe',0,z,0,-z*.31,.081*z,-z*.31,-.11*z)
     path('#a33430',0,-z*.33,.02*z,-z*.2,-z*.43,z,0);g.restore()
     if(end){
        g.globalAlpha*=end;g.translate(w-r*1.62,0);g.rotate(-.223)
        arc(0,0,r*.63,'#cc493f',1.7)
        arc(0,0,r*.48,'#cc493f',.94)
        for(let s of [-1,0,1])path('#cc493f',1.45,-1.76*r,s*r*.18,-r*.54,s*r*.18)
        ray(0,0,r*.361,'#cc493f')
     }
     break
   }
   case 1:{
     // Lit stations on a punched brass rail.
     for(const s of [-1,1])path('#f3d17a89',1.37,left,s*r*.14,right,s*r*.14)
     const count=clamp(Math.floor(w/15),2,7)
     for(let j=0;j<=count;j++){
       const l=left+j/count*2*w
       arc(l,0,r*.24,'#213944')
       arc(l,0,r*.24,j/count<=t?'#ffce70':'#c1a779',1.57)
       if(j/count<=t)arc(l,0,r*.115,'#ffedaa')
     }
     aura(x,0,r*1.26,'#ffac39');arc(x,0,r*.24,'#fff7cb')
     if(end){g.globalAlpha*=end;arc(right,0,r*.455,'#fdd789',1.5);arc(right,0,r*.57,'#ecb94c',1,0,pi*1.41)}
     break
   }
   case 2:{
     // Surface waves converge on the lime carried by the final bubble.
     for(let j=0;j<2;j++)wave(1.66+j*.48,1-j*r*.22,r*(.147+hit*.21),j*2+active*Math.sin(time*6),j?'#fff8c8':'#139d98',j?1.74:2.05,t)
     if(!dense)slice(x,2,r*.59,1-t*4)
     for(let j=0;j<3;j++){
       const size=r*(.083+.035*j),y=r*(.15+j*.17)
       arc(x-size*6.4,y,size,'#138998',1.2);arc(x-size*6.4,y+1,size*.46,'#ffffff')
     }
     break
   }
   case 3:{
     for(let j=0;j<3;j++){
       const c=['#7cfff4','#d4b0ff','#ff8ccd'][j]
       const phase=j*1.86+active*Math.sin(time*4)
       wave(1.13+j*.22,0,r*(.32+hit*.16),phase,c,j===1?1.88:1.27,t)
       const s=r*(.32+hit*.16)*Math.sin(t*pi)**.72*Math.sin(t*tau*(1.13+j*.22)+phase)
       if(!dense)aura(x,s,13,c)
       arc(x,s,2.68,c)
     }
     ray(x,0,r*.47,'#efffff');ray(left,0,r*.26,'#fbdaff')
     break
   }
   case 4:{
     path('#28252b',1.31,left,-r*.23,x,-r*.23)
     box(left,0,(x-left)*.63,r*.153,0,'#29353a')
     for(let j=0;j<6;j++)box(mix(left,x,.65+j*.06),0,(x-left)*.045,r*.153,0,j%2?'#cb3627':'#efae46')
     if(end>.04){
       g.translate(x-r*.14,r*.08);g.rotate(-.141)
       box(-r*.52,-r*.4,r*1.06,r*.83,2,'#d34431')
       path('#fff6d7',2.4,-r*.29,.021*r,-r*.086,-r*.18,.278*r*end,r*.21)
     }
     break
   }
   case 5:{
     const ink='#235183'
     g.setLineDash([9,3,1,3]);path(ink,1.15,left,0,x,0);g.setLineDash([])
     for(let j=0;j<25;j++){
       const k=mix(left,right,j/24)
       if(k<=x)path(ink,.99,k,r*.12,k,r*(j%4?.23:.37))
     }
     for(const j of [-1,1])cross(j*w,0,r*.47,ink,1.04)
     cross(x,r*.187*(1-end),r*.47,'#e43659',1.46)
     break
   }
   case 6:{
     const length=Math.min(21,r*.84)
     const side=width*.5+Math.min(9,r*.31)+7*(1-end)
     const extra=Math.min(r*.72,H-top-a.y-a.height*.5-3)
     for(let d of [-1,1])for(let z of [-1,1]){
       const u=d*side,v=z>0?a.height+r*.86+extra:0
       path('#c2e8ff',1.6,u-length*d,v,u,v,u,v-length*z)
     }
     const size=clamp(Math.floor(w/8),3,11)
     for(let j=-size;j<=size;j++){
        const l=w*j/size*.688
        path('#b4e9ffbf',1.4,l,0,l,(j%4?.092:.218)*r)
     }
     const lock=1-end,k=lock*Math.sin(t*4)*w*.54
     ray(k,0,r*(.394+.123*hit),'#fff2af')
     break
   }
   case 7:{
     const edge=Math.min(7,r*.31),step=clamp(r*.615,9,16)
     for(let s of [-1,1]){
       for(let l=0;l<a.height-1;l+=step){
         box(s*(width*.5+edge)-2,r*.846+l+6,4.65,7,1.09,'#ffe2aed6')
       }
     }
     path('#fdb464',1.44,-w,0,x,0)
     for(let j=-1;j<=1;j++)ray(x-11*j,0,j?r*.133:r*.444,j?'#ffc15f':'#ffefcb',0,j?2:.72)
     break
   }
   case 8:{
     for(let s of [-1,1]){
       g.save();g.scale(s,1)
       g.beginPath();g.moveTo(0,0);g.bezierCurveTo(w*.38*t,r*.45,w*.57*t,-r*.47,w*t,.06*r)
       // Keep the curves inside the current opening of the fan.
       if(t>.24)paint('#bb7433',1.38)
       if(t>.5)leaf(w*.55,-.06*r,r*.44,.24+s*.13,'#967436')
       if(t>.78)ray(w*t,.06*r,r*.218,'#cd8533',.41,1.28)
       g.restore()
     }
     bloom(0,0,r*(.326+t*.416+.082*hit),-.54+t*1.66)
     break
   }
   case 9:{
     g.beginPath();g.moveTo(left,-2);g.quadraticCurveTo((x+left)*.5,r*.39,x,r*.06)
     g.quadraticCurveTo((x+left)*.5,r*.26,left,-5);paint('#29634e')
     path('#988155',.91,left,1,x,r*.17)
     for(let j=0;j<3;j++){
       const dir=j===2?2.25:-.65+j*1.12
       leaf(x-r*.36,r*.05,r*(.58+.2*(j%2)),dir+hit*.19,j===0?'#194d48':'#377858')
     }
     break
   }
   case 10:{
     // The dial is driven by the same letter arrivals as the loudspeaker.
     const px=mix(left,right,.09+.82*t),y=.098*r
     path('#813822bd',1.6,left,0,right,0)
     path('#fff8c8',1.31,left,-2,right,-2)
     const count=Math.max(10,Math.floor(w/24)*8)
     for(let j=0;j<=count;j++){
       const h=r*((j%4?j%2?.117:.197:.321)+.23*hit*(1-Math.min(1,Math.abs(j/count-t)*5)))
       const v=left+2*w*j/count
       path(j%4?'#8c401f9f':'#913318',1.47,v,2,v,h+2)
     }
     path('#c44125',2.77,px,-r*.226,px,r*.548)
     arc(px,y,r*.143,'#fff3b7');arc(px,y,r*.143,'#b33414',1.58)
     for(const s of [-1,1]){
       ray((w+r*.47)*s,2,r*.339,'#a74121',0,1.19)
       ray((w+r*.47)*s,2,r*.204,'#fffacc',0,1.19)
     }
     break
   }
   case 11:{
     const count=clamp(Math.floor(w/7.5),4,19)
     for(let j=-count;j<=count;j++){
       const v=j/count,l=w*v,space=w/count
       const note=(.45+.55*Math.cos(v*8+active*Math.sin(time*5.1)))**2
       const a=Math.round(1+(1-Math.abs(v))*(1.13+note*(2.4+hit*2)))
       for(let z=0;z<a;z++){
          const d=r*.159
          box(l-space*.351,(z-a*.5)*d,.701*space,d*.765,.49,z>2?'#ff91cf':j%3?'#66fbda':'#bbbeff')
       }
       if(a>=2)box(l-.315*space,r*(a*.084+.103),.63*space,1.57,.54,'#ffabe4')
     }
     break
   }
 }
 g.restore()
}
