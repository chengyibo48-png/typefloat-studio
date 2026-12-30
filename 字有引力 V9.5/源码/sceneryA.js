// Static plates, drawn once per size. The two canvases share the same horizon.
// Distances, local gradients and detail sizes use CSS pixels throughout.
const tau=Math.PI*2
// Cache only the fixed paint on the four citrus wheels and five jellyfish.
// Position, tilt, breathing and tentacles are sampled on the live timeline.
const sprites=new Map()
export function sceneryA(g,p,w,h,night,layer,animation=null){
 if(!w||!h||p<0||p>5)return
 const moving=layer==='motion', still=layer==='near'&&!animation, t=animation?.time||0
 const far=layer==='far',s=Math.min(1.8,w/1080,h/770),d=Math.sqrt(s)
 const tall=h>w*1.12,light=night?'#a0ddeb':'#fffcdf',ivory='#fff4d4'
 let seed=(p+2)*7395+(far?13:91)
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const bind=(x,y,r,a,f)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);f();g.restore()}
 function ink(c,a=1,l=0){
   g.globalAlpha=Math.max(0,Math.min(1,a))
   if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke()}
   else{g.fillStyle=c;g.fill()}
 }
 function path(c,a,l,f){g.beginPath();f();ink(c,a,l)}
 function line(x,y,X,Y,c,a,l=1){path(c,a,l,()=>{g.moveTo(x,y);g.lineTo(X,Y)})}
 function oval(x,y,r,R,c,a,l=0,rotation=0){path(c,a,l,()=>g.ellipse(x,y,r,R,rotation,0,tau))}
 const dot=(x,y,r,c,a,l)=>oval(x,y,r,r,c,a,l)
 const rect=(x,y,W,H,c,a)=>{g.fillStyle=c;g.globalAlpha=Math.max(0,Math.min(1,a));g.fillRect(x,y,W,H)}
 function poly(c,a,...xy){path(c,a,0,()=>{for(let j=0;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1]);g.closePath()})}
 function grad(y,Y,...colors){
   const b=g.createLinearGradient(0,y,0,Y)
   colors.forEach((c,i)=>b.addColorStop(i/(colors.length-1),c));return b
 }
 function glow(x,y,r,col,a,ratio=1){
   const b=g.createRadialGradient(0,0,0,0,0,r)
   b.addColorStop(0,col);b.addColorStop(.42,col+'70');b.addColorStop(1,col+'00')
   g.save();g.translate(x,y);g.scale(1,ratio);rect(-r,-r,r*2,r*2,b,a);g.restore()
 }
 function flash(x,y,r,c,a){
   path(c,a,0,()=>{
     g.moveTo(x,y-r)
     for(let j=0;j<4;j++){
       const q=j*Math.PI/2
       g.quadraticCurveTo(x,y,x+r*Math.cos(q),y+r*Math.sin(q))
     }
   })
 }
 function ridge(y,amp,phase,c,a,rock=0){
   path(c,a,0,()=>{
     g.moveTo(-2,h+2)
     for(let j=-1;j<=161;j++){
       const t=j/160,f=phase+t*8
       g.lineTo(t*w,y+amp*(Math.sin(f)+.4*Math.sin(2.8*f+phase)+.17*Math.sin(f*7)+rand()*rock))
     }
     g.lineTo(w+2,h+2)
   })
 }
 function air(){
   function floatMail(){
   // Airmail dirigible. Two fins, extra seams and a postage envelope.
   bind(.868*w-36*s*Math.sin(t*.17),(tall?.15:.19)*h+8*s*Math.sin(t*.49),s*1.06,-.11-.04*Math.sin(t*.57),()=>{
     for(const k of [-1,1])poly('#da7061',.84,35,0,52,k*22,67,k*22,61,0)
     rect(-14,16,29,13,'#487888',.9)
     for(let i=-1;i<=1;i++)rect(i*7-2,22,4,4,light,.92)
     oval(0,0,58,22,grad(-22,22,'#fff5df','#fbe2bd','#dc9b80'),.97)
     g.save();g.clip()
     for(let j=-2;j<=2;j++)oval(0,0,58,1+Math.abs(j)*9,'#bd8073',.21,.7)
     for(const k of [-1,1])for(let j=0;j<3;j++){
       path(j===1?'#d44a44':'#24617c',.72,j===1?6:2,()=>{
         g.moveTo(k*(22+j*6),-26);g.quadraticCurveTo(k*(4+j*6),0,k*(22+j*6),26)
       })
     }
     g.restore()
     rect(-11,-7,22,14,'#db6650',.9)
     poly(ivory,1,-10,-6,10,-6,0,2)
     for(let i=0;i<3;i++)line(70,5*i-5,95+rand()*47,5*i-5,light,.81,1.5)
   })   }
   if(moving)return floatMail()
   if(far){
     glow(.71*w,.18*h,.54*w,light,night?.1:.48)
     const v=tall?.16:.21
     glow(.71*w,v*h,174*s,ivory,.59)
     dot(.71*w,v*h,49*s,light,.59)
     for(let j=0;j<3;j++)dot(.71*w,v*h,(58+6*j)*s,ivory,.43-.09*j,1)
     for(let i=0;i<14;i++){
       const y=(.08+.6*rand())*h
       oval(rand()*w,y,(42+136*rand())*s,(1+rand()*3)*s,light,.16,-0,-.073)
     }
     g.setLineDash([6*d,7*d])
     for(let j=0;j<2;j++){
       path(j?'#5688a0':light,j?.29:.84,1.25*d,()=>{
         g.moveTo(-.1*w,(.32+j*.41)*h)
         g.bezierCurveTo(.27*w,(.68+j*.36)*h,.67*w,(.025+j*.04)*h,1.1*w,.18*h)
       })
     }
     g.setLineDash([])
     for(let i=0;i<30;i++)flash(rand()*w,rand()*h,(2+rand()*6)*s,light,.68)
   }
   // Paper-cut clouds with a warm rim and a displaced, cool underside.
   function bank(x,y,z){
     bind(x*w,y*h,s*z,0,()=>{
       const curve=()=>{
         g.moveTo(-141,33)
         g.bezierCurveTo(-139,7,-115,-4,-90,2)
         g.bezierCurveTo(-88,-24,-58,-38,-37,-30)
         g.bezierCurveTo(-12,-93,61,-66,62,-19)
         g.bezierCurveTo(83,-31,107,-14,105,6)
         g.quadraticCurveTo(133,4,145,33)
         g.lineTo(-141,33)
       }
       g.translate(0,6);path('#559dbd',far?.085:.16,0,curve)
       g.translate(0,-6);path(grad(-56,33,light,night?'#47617b':'#d9edec'),far?.48:.85,0,curve)
       path(light,.67,1.35,curve)
       for(let i=0;i<4;i++)oval((rand()-.5)*139,25+rand()*17,24+rand()*51,1.3,light,.62)
     })
   }
   if(far){
     bank(.06,.3,1.1);bank(.97,.25,.94)
     for(let i=0;i<10;i++)bank(i*.122,.78+.081*rand(),.83+rand()*.42)
     return
   }
   for(let i=0;i<7;i++)bank(i*.17,.945-Math.pow(Math.abs(i-3)/3,2)*.06,1.48+rand()*.59)
   if(still)floatMail()

 }
 function rail(){
   const gold='#ffce85',mist='#a5d5db',pine='#172b40'
   const y=.874*h
   function express(){
   // A line of enamel carriages on the far stretch.
   const track=w+524*s, cab=w*.56-t*44*s
   bind(cab+track*Math.floor((w+162*s-cab)/track),y-4*s,s*.84,0,()=>{
     for(let j=0;j<4;j++){
       const x=j*92
       rect(x,-28,89,25,'#153b3d',1);rect(x,-29,89,3,'#253642',1)
       rect(x,-10,89,1.5,gold,.47);rect(x,-4,92,4,pine,1)
       for(let k=0;k<9;k++){
         const u=x+5+k*9
         rect(u,-22,6,9,rand()>.2?gold:'#8a9c91',.9);glow(u+3,-17,10,gold,.35)
       }
     }
     rect(-25,-31,23,30,pine,1);rect(-54,-20,38,17,pine,1);rect(-49,-29,7,12,pine,1)
     dot(-54,-11,4,ivory,.98);glow(-54,-11,27,gold,.73)
     poly(gold,.24,-53,-13,-140,-22,-140,1,-53,-9)
     for(let i=0;i<16;i++)glow(-46+i*i*.6+4*Math.sin(t*2-i*.37),-38-i*3+3*Math.cos(t*2.7-i*.43),9+i*1.1,mist,.36-i*.017,.77)
   })
   }
   if(moving)return express()
   if(far){
     // A low-contrast band of stardust, a moon with a penumbra and mare.
     glow(w*.57,h*.13,w*.67,'#6780bc',.23,.52)
     for(let i=0;i<65;i++){
       const x=rand(),y=.26-.22*x+.055*Math.sin(x*9.5)
       glow(x*w,(y+.095*(rand()-.5))*h,s*(35+rand()*80),i%3?'#7acacb':'#d4aad3',.027+rand()*.044,.58)
     }
     for(let i=0;i<790;i++){
       const x=rand(),y=i<240?rand()*.72:.26-.22*x+.055*Math.sin(x*9.5)+(rand()+rand()+rand()-1.5)*.1
       const z=Math.pow(rand(),5)
       dot(x*w,y*h,(.31+z*1.01)*d,i%3?ivory:'#c6ebff',(.22+.67*z)*(y>.34?.42:1))
       if(z>.948&&i<240){glow(x*w,y*h,10*s,ivory,.22);flash(x*w,y*h,4.5*s,ivory,.76)}
     }
     const mx=w*.82,my=h*(tall?.155:.188)
     bind(mx,my,s,0,()=>{
       glow(0,0,212,gold,.19)
       glow(0,0,94,ivory,.32)
       for(let i=0;i<3;i++)dot(0,0,55+i*13,ivory,.21-.05*i,.65)
       dot(0,0,45,grad(-46,45,'#ffefd2','#f3cd97'),.95)
       g.save();g.clip()
       dot(-15,-7,45,'#768da0',.28)
       for(let j=0;j<30;j++)dot(rand()*72-47,rand()*74-37,1+rand()*9,'#717997',.076)
       g.restore()
       dot(0,0,45,ivory,.81,1.2)
       for(let j=0;j<8;j++)oval(rand()*77-28,27+j*4,44+rand()*51,1+rand()*2.4,'#cce6ee',.21)
     })
     glow(.48*w,.78*h,.69*w,'#edba84',.43,.21)
     for(let i=0;i<3;i++){
       ridge((.705+i*.065)*h,h*.046,1.6+i*3.12,['#54788c','#2e4d68','#223f5b'][i],.8,.21)
       for(let j=0;j<19;j++)glow(rand()*w,h*(.752+i*.053+rand()*.042),s*(30+rand()*125),mist,.162,.144)
     }
     // Deep valley, clustered windows. Pools of light reflect in the lake.
     for(let j=0;j<58;j++){
       const x=rand()*w,y=(.813+.029*Math.sin(x*.017)+.012*rand())*h,z=s*(.38+.6*rand())
       rect(x,y-14*z,13*z,18*z,pine,.52)
       poly(pine,.64,x-z,y-14*z,x+6*z,y-21*z,x+14*z,y-14*z)
       for(let i=0;i<3;i++)if(rand()>.27){
         rect(x+(1+i*4)*z,y-10*z,z*2.4,3*z,ivory,.84);glow(x+i*4*z,y-10*z,6*z,gold,.4)
       }
       for(let i=0;i<6;i++)rect(x+rand()*9*z,y+z*i*4,rand()*13*z,.98,gold,.25)
     }
     return
   }
   const r=119*s
   const arch=grad(y,h,'#18293e','#223649')
   for(let x=-r*.6;x<w;x+=r){
     const shape=()=>{
       g.moveTo(x,y);g.lineTo(x+r,y);g.lineTo(x+r,h+2)
       g.lineTo(x+.91*r,h+2);g.lineTo(x+.91*r,y+r*.58)
       g.bezierCurveTo(x+.91*r,y-r*.037,x+.09*r,y-r*.037,x+.09*r,y+.58*r)
       g.lineTo(x+.09*r,h+2);g.lineTo(x,h+2)
     }
     path(arch,.98,0,shape)
     path('#6c8294',.44,1.4*d,()=>g.ellipse(x+r*.5,y+r*.58,r*.441,r*.495,0,Math.PI,tau))
     rect(x-s*7,y+r*.105,14*s,r*.92,'#33495b',.64)
     rect(x-s*9,y+r*.056,18*s,7*s,'#384e62',.92)
     line(x,y-25*s,x,y,gold,.91,s)
     glow(x,y-24*s,21*s,gold,.6)
     dot(x,y-24*s,3.6*s,ivory,1)
   }
   rect(0,y,w,5*s,'#17273a',1);rect(0,y,w,1.05*d,gold,.53)
   for(let x=0;x<w;x+=8*s)rect(x,y-8*s,s,9*s,pine,.95)
   line(0,y-8*s,w,y-8*s,pine,.8,1.2*s)
   if(still)express()
   for(const side of [0,1])for(let j=0;j<11;j++){
     const x=side*w+(side?-1:1)*j*s*14
     const size=(1.14-.078*j+rand()*.26)*s
     for(let k=0;k<7;k++){
       const y=h-size*(177-k*22)
       poly(pine,.88,x,y-26*size,x-(14+k*5)*size,y+35*size,x+(14+k*5)*size,y+35*size)
     }
   }
 }
 function reef(){
   const deep=p===3||night,foam=deep?'#96fff2':'#ffffe0',blue=deep?'#062735':'#228796'
   function stamp(id,half,paint){
     if(!moving){paint();return}
     let tile=sprites.get(id)
     if(!tile){
       const c=document.createElement('canvas'),target=g
       c.width=c.height=4*half
       g=c.getContext('2d')
       g.setTransform(2,0,0,2,2*half,2*half)
       try{paint()}finally{g=target}
       tile={c,seed};sprites.set(id,tile)
     }
     // Keep the generated lengths and freckles stable on every cache hit.
     if(id!=='halo')seed=tile.seed
     g.globalAlpha=1
     g.drawImage(tile.c,-half,-half,2*half,2*half)
   }
   function tidal(){
   if(p===2){
     for(const [x,y,z,a] of [[.062,.26,.87,-.6],[.89,.18,.58,.18],[.92,.82,1.02,.54],[.22,.91,.53,.1]])bind(w*x,h*y+Math.sin(t*.77+x*19)*8*s,s*z,a+.085*Math.sin(t*.6+7*x),()=>{
       stamp('citrus'+x,86,()=>{
       glow(0,0,83,'#faffb0',.43)
       dot(0,0,50,'#8ab537',.5);dot(0,0,47,'#fbffd9',.94)
       for(let j=0;j<10;j++){
         g.rotate(tau/10)
         path(j%2?'#c3e055':'#abcf47',.7,0,()=>{
           g.moveTo(7,2);g.arc(0,0,42,.03,.6);g.lineTo(6,3)
         })
         for(let k=0;k<14;k++)oval(16+rand()*19,7+(rand()-.5)*7,3.7,1.4,ivory,.4,0,.29)
       }
       })
     })
   }else{
     for(const [x,y,z,a] of [[.086,.294,.79,-.45],[.872,.192,.67,.48],[.749,.824,.83,.24],[.278,.817,.38,-.17],[.947,.696,.52,-.29]])bind(w*x+Math.sin(t*.47+x*17)*11*s,h*y+Math.cos(t*.82+x*11)*15*s,s*z,a+.12*Math.sin(t*.46+x*13),()=>{
       const pump=.064*Math.sin(t*1.92+x*37);g.scale(1+pump,1-pump)
       const blush='#ff9a87'
       stamp('halo',117,()=>glow(0,-6,109,blush,.28))
       for(let j=-4;j<=4;j++){
         const X=j*9,Y=48+rand()*65
         path(grad(2,Y,foam,blush,foam+'00'),.78,j%2?1.3:3.4,()=>{
           g.moveTo(X,0);const sw=Math.sin(t*1.7+j*.33+x*13);g.bezierCurveTo(X+11+sw*5,28,X*.51-18+sw*10,Y*.53,.91*X+7+18*Math.sin(t*1.7+j*.33+x*13-.88),Y)
         })
       }
       stamp('bell'+x,62,()=>{
       path(grad(-45,11,'#ffeecc',blush,'#6eccc4'),.58,0,()=>{
         g.arc(0,0,45,Math.PI,tau);g.bezierCurveTo(34,16,-34,16,-45,0)
       })
       ink(foam,.77,1.42)
       glow(0,-26,33,ivory,.69)
       for(let j=-3;j<=3;j++)path(ivory,.48,.78,()=>{
         g.moveTo(0,-44);g.quadraticCurveTo(j*15,-33,j*13,4)
       })
       for(let j=0;j<28;j++){
         const x=j*3.2-43,y=9-x*x*.005+Math.sin(j*1.65)*2
         dot(x,y,1.1+rand(),foam,.9)
         if(j%3===0)glow(x,y,8,foam,.82)
       }
       path(ivory,.9,2.3,()=>g.arc(0,0,40,-2.78,-2.12))
       })
     })
   }   }
   if(moving)return tidal()
   if(far){
     glow(.38*w,0,w*.59,deep?'#98ffde':'#fffeb6',.46,.58)
     for(let i=0;i<26;i++){
       const x=rand()*1.35*w,y=(.43+.48*rand())*h,v=s*(3+rand()*32)
       poly(grad(0,y,foam,foam+'00'),.038+rand()*.124,x,0,x+v,0,x-y*.41+v*2,y,x-y*.41-v*3,y)
     }
     // Refracted surface highlights, foreshortened at the horizon.
     for(let i=0;i<114;i++){
       const x=rand()*w,y=h*.117*rand()**1.73,z=rand()*113*s
       path(foam,.062+rand()*.24,.48+rand()*1.37,()=>{
         g.moveTo(x-z,y);g.bezierCurveTo(x-z*.47,y+rand()*14*d,x+z*.21,y-rand()*17*d,x+z,y)
       })
     }
     for(let i=0;i<3;i++)ridge((.822+i*.069)*h,h*.037,i*2,blue,.18+i*.064,.31)
     for(let i=0;i<151;i++){
       const x=rand()*w,y=rand()*h,r=s*(.4+rand()**4*4)
       dot(x,y,r,foam,.06+.28*rand());if(r>2.5)glow(x,y,2*r,foam,.11)
     }
     for(let i=0;i<12;i++){
       const x=.52+rand()*.52
       bind(w*x,h*(.778+.048*Math.sin(x*8)+rand()*.054),(.38+rand()*.48)*s,-.18,()=>{
         oval(0,0,12,4,blue,.47);poly(blue,.47,9,0,18,-5,18,5)
       })
     }
     return
   }
   for(const side of [0,1]){
     for(let j=0;j<16;j++){
       bind(w*(side?1:0)+(side?-1:1)*s*rand()*176,h+10,s*(.39+rand()),(side?-1:1)*(rand()-.39),()=>{
         path(j%3?blue:foam,j%3?.45:.22,0,()=>{
           g.moveTo(0,0);g.bezierCurveTo(-61,-71,21,-91,-7,-174)
           g.bezierCurveTo(42,-90,-8,-57,19,0)
         })
       })
     }
     if(p===3){
       const coral=(n,z)=>{
         path(n>2?'#ef8f80':'#ffc6a2',.26+(6-n)*.056,n*1.36,()=>{
           g.moveTo(0,0);g.quadraticCurveTo(rand()*z*.24,-z*.61,0,-z)
         })
         if(n>1)for(const dir of [-1,1])bind(0,-z,1,dir*(.18+rand()*.53),()=>coral(n-1,z*(.61+rand()*.32)))
         else dot(0,-z,1.9,ivory,.68)
       }
       bind(w*(side?.94:.036),h*.976,s*(side?.74:.99),side?-.32:.25,()=>coral(6,51))
     }
   }
   for(let i=0;i<34;i++){
     const x=rand()*w,y=rand()*h,r=s*(3+rand()**2*24)
     dot(x,y,r,foam,.191,1)
     path(foam,.51,1.6*d,()=>g.arc(x,y,r*.875,-2.75,-1.95))
     dot(x+.36*r,y+.6*r,.075*r,foam,.56)
   }
   if(still)tidal()

 }
 function press(){
   const blueprint=p===5,c=night?'#92c9da':blueprint?'#145287':'#693722',red=blueprint?'#256497':'#dc5831'
   if(far){
     for(let j=0;j<5600;j++)rect(rand()*w,rand()*h,rand()*2.1,1,c,.088*rand())
     if(blueprint){
       const step=25*d
       for(let i=0;i<w/step;i++)line(i*step,0,i*step,h,c,i%5?.097:.182,.69)
       for(let i=0;i<h/step;i++)line(0,i*step,w,i*step,c,i%5?.097:.182,.69)
       for(let i=0;i<5;i++)path(c,.21,.9,()=>g.arc(w*.78,h*.725,(217+i*18)*s,3.75,5.66))
       glow(w*.36,h*.51,w*.53,light,.41)
     }else{
       for(const k of [0,1])bind(w*k,h*(1-k),s,-.27,()=>{
         for(let x=-222;x<=222;x+=9)for(let y=-222;y<=222;y+=9){
           const r=3.91*(1-Math.hypot(x,y)/223)
           if(r>0)dot(x,y,r,red,.46)
         }
       })
       dot(.84*w,.22*h,s*72,'#ef753d',.23)
       for(let j=0;j<2;j++){
         const n=33+j*7,b=w/n
         for(let i=0;i<n;i++){
           const x=b*i,y=h*(.848+.054*j)-s*(rand()*91+26)
           rect(x,y,b,h-y,c,.099)
           rect(x+.13*b,y-9*s,b*.6,9*s,c,.099)
           if(i%4===2)line(x+b*.68,y,x+b*.68,y-s*37,c,.2,s*1.5)
           for(let z=0;z<6;z++)for(let v=0;v<3;v++)if(rand()>.43)
             rect(x+(.12+.28*v)*b,y+(9+z*10)*s,b*.17,4*s,light,.63)
         }
       }
     }
     return
   }
   if(blueprint){
     for(const [x,y,z,a] of [[.87,.212,1.12,.12],[.125,.845,.78,-.21],[.306,.94,.49,-.21]])bind(x*w,y*h,z*s,a,()=>{
       for(const r of [13,26,52,73,81,107,126])dot(0,0,r,c,.28,r===73?1.9:.84)
       for(let i=0;i<90;i++){g.rotate(tau/90);line(0,107,0,i%5?112:123,c,.36,i%5?.7:1.2)}
       path(c,.46,1.25,()=>{
         for(let j=0;j<28;j++)for(let k=0;k<4;k++){
           const a=tau*(j+[0,.13,.52,.65][k])/28,r=k===1||k===2?93:80
           g.lineTo(r*Math.cos(a),r*Math.sin(a))
         }
         g.closePath()
       })
       for(let i=0;i<8;i++){g.rotate(tau/8);dot(0,57,9,c,.38,1);line(0,42,0,72,c,.33,.84)}
       g.setLineDash([11,3,2,3]);line(-165,0,165,0,c,.35);line(0,-165,0,165,c,.35);g.setLineDash([])
       line(-107,134,107,134,c,.51)
       for(const k of [-1,1]){
         line(k*107,0,k*107,146,c,.31)
         poly(c,.64,k*107,134,k*94,130,k*94,138)
       }
     })
   }else{
     for(let j=0;j<2;j++)bind(-w*.05,h*(.854+j*.064),1,j?-.062:.046,()=>{
       path(j?light:'#d59664',j?.92:.38,0,()=>{
         g.moveTo(0,h)
         for(let i=0;i<=201;i++)g.lineTo(i*w*.006,(rand()*8+Math.sin(i*.11)*9)*s)
         g.lineTo(w*1.25,h)
       })
       for(let i=0;i<6;i++){
         const x=(.064+i*.182)*w
         rect(x,22*s,.153*w,9*s,c,.25)
         for(let k=0;k<24;k++)rect(x,(37+k*6)*s,w*(.137+rand()*.016),2*s,c,.2)
       }
     })
     for(const [x,y] of [[.085,.194],[.895,.78]])bind(w*x,h*y,s,0,()=>{
       for(const r of [10,16])dot(0,0,r,c,.52,1.2)
       line(-26,0,26,0,red,.67);line(0,-26,0,26,red,.67)
     })
     for(let i=0;i<4;i++)rect(.71*w+19*s*i,.11*h,17*s,12*s,['#22434b','#ec6238','#ffaa28','#439589'][i],.66)
   }
 }
 g.save()
 g.lineCap='round';g.lineJoin='round'
 try{[air,rail,reef,reef,press,press][p]()}finally{g.restore()}
}
