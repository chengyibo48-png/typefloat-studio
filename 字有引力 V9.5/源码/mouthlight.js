import {sat,clamp,pi,tau,E} from './loader'
import {toolsFor} from './ornaments'

// Local R and S are the perspective-projected axes of this specific outlet
// at release. The pressure front stays in that plane after recoil starts.
export function fronts(g){
 const {arc,ray,path,box,paint,aura,leaf,bloom}=toolsFor(g)
 function pressure(q,age,x,y,aim,n,R,S){
   const p=q.palette,idx=q.i,heavy=q.kind!=='beat'
   if(!heavy&&n>16)return
   const span=[.34,.34,.38,.462,.235,.271,.31,.372,.411,.393,.46,.322][p]
   const u=age/(heavy?span:span*.67)
   if(u>=1||u<0)return
   const alpha=(heavy?1:.49)*(n>16?.59:1)*(1-E((u-.15)/.85))
   const L=Math.max(Math.hypot(R.x,R.y),Math.hypot(S.x,S.y))
   if(!Number.isFinite(L)||L<1)return
   const v=1-(1-u)**2,sign=idx%2?-1:1,head=Math.atan2(aim.y,aim.x)
   const unit=clamp(L,.021*g.canvas.width,.152*g.canvas.height)
   const pulse=1+.36*v
   g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(head)
   if(p===4||p===5){
     const len=Math.max(unit*3,38)*v
     g.scale(unit/31,unit/31)
     const accent=p===4?'#e4522e':'#0056b2'
     for(let d of [-1,1]){
        path(accent,2.38,4,d*12,10+len,d*17)
        if(p===4)for(let j=0;j<6;j++)box(3+j*len/6,d*16-2,5,3.5,.6,j%2?'#ff9756':'#3c433e')
        else for(let j=0;j<10;j++)path('#124477',1.32,6+j*len/10,d*17,6+j*len/10,d*(j%4?21:29))
     }
     if(p===5)path('#f63862',2.77,8+len,-27,8+len,26)
     g.restore();return
   }
   const ahead=unit*v*(p===10?.99:p===11?.744:1.61)
   if(p===10||p===11){
      const scale=unit/99,midnight=p===11
      // Membrane pressure between successive fronts, not a camera flash.
      g.scale(scale,scale)
      for(let i=0;i<2;i++){
         g.beginPath()
         for(let j=0;j<=50;j++){
            const a=j/50,k=10+a*(62+92*v)
            const b=Math.sin(a*pi)*(1-u)*Math.sin(a*tau*(midnight?3.61:1.66)-u*5+i*pi)
            g.lineTo(k,28*b)
         }
         paint(midnight?i?'#ffdf99':'#ff994e':i?'#fffcbd':'#c55621',i?1.8:2.53)
      }
      g.scale(1/scale,1/scale)
   }else if(p===6||p===7){
      const s=unit/51
      aura(21*s*v,0,s*118*(1-u),p===6?'#9be7ff':'#ff9933',.064)
      ray(4*s,14*s,15*s,'#fff5dc',-u,1.18)
   }
   g.rotate(-head)
   const hx=aim.x,hy=aim.y
   function rim(angle,radius,travel){
     return {x:hx*travel+(R.x*Math.cos(angle)+S.x*Math.sin(angle))*radius,
             y:hy*travel+(R.y*Math.cos(angle)+S.y*Math.sin(angle))*radius}
   }
   const scale=clamp(unit/51,.59,1.4)
   // Draw short segments in screen pixels. Edge-on projections keep a
   // consistent stroke width instead of becoming single-pixel slivers.
   if(p===10||p===11){
      const blocks=p===10?30:24
      for(let j=0;j<blocks;j++){
        const a=tau*j/blocks,l=1+.064*v
        const z=Math.max(0,1-u)*(.13+.134*Math.sin(4*a+idx*1.42+9*u)**2)
        const from=rim(a,l,ahead*.46),to=rim(a,l+(p===11?z:j%5?.051:.15),ahead*.46)
        const c=p===11?j%4===0?'#ff986e':j%2?'#ffcb73':'#ffe3b2':j%5?'#fff6cf':'#b74b1a'
        path(c,(p===11?3.1:1.71)*scale,from.x,from.y,to.x,to.y)
        if(j%6===0){const t=rim(a,1.08+u*.34,ahead);ray(t.x,t.y,scale*(p===11?5.5:7),'#fff2c2',u)}
      }
   }else if(p===2||p===3){
      for(let j=0;j<(p===2?8:6);j++){
         const b=j*tau/(p===2?8:6)+u*.48+idx*2
         const end=rim(b,pulse+.215*Math.sin(j+u*2),ahead*1.27)
         if(p===3){
            const a=rim(b,1,0),m=rim(b+.36*Math.sin(v*4),1.32,ahead*.61)
            g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(m.x,m.y,end.x,end.y)
            paint(j%2?'#91f6d8':'#ff987a',1.72*scale)
            arc(end.x,end.y,2.49*scale,'#fff2cf')
         }else{
            const r=scale*(2+6*Math.sin(b+u)**2)
            arc(end.x,end.y,r,j%2?'#078fa2':'#fffed4',1.63*scale)
            arc(end.x+.2*r,end.y+.24*r,r*.29,'#ffffff')
         }
      }
   }else if(p===8||p===9){
      for(let j=0;j<5;j++){
        const a=j*tau/5+u*.98*sign
        const z=rim(a,pulse,ahead)
        if(p===9)leaf(z.x,z.y,6.4*scale,a-u,'#3d7959')
        else if(j===1&&heavy)bloom(z.x,z.y,9.84*scale,u*2)
        else ray(z.x,z.y,(j%2?5:8)*scale,j%2?'#ffb53a':'#fff5a8',a)
      }
   }else{
      const steps=p===6?9:p===1?8:12
      for(let j=0;j<steps;j++){
         const a=j*tau/steps+.57*v
         const t=rim(a,pulse,ahead),b=rim(a,pulse+.137,ahead)
         if(p===1){
            if(j<3)arc(t.x,t.y+v*unit*.47,scale*(3+v*9),'#ffdcab88')
            else ray(t.x,t.y,scale*4.5,'#ffd989',u)
         }else if(p===6||p===7){
            if(!(j%3))ray(t.x,t.y,scale*10,'#fffada',p===6?-u:.1,.66)
            else arc(t.x,t.y,scale*(3+v*6),p===6?'#95ddff91':'#ffba6a80')
         }else{
            path(j%2?'#027c90':'#fb5847',scale*3,t.x,t.y,b.x,b.y)
            if(!(j%3))ray(b.x,b.y,8*scale,'#fff4ba',u)
         }
      }
   }
   g.restore()
 }
 return pressure
}
