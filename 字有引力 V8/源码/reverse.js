// Small, independent movements on the reverse of each edition. Also baked to the Blender pivots.
export function cameo({arms:A,rest:P,i,skin:k},s,tap,tick,birth,kick,turns,loosen,r){
 const d=i*2+k
 const f=Math.max(0,1-Math.abs(1-2*tap/1310)),idle=s*1.412
 const arc=Math.sin(Math.PI*.5*f),peek=arc*arc
 const pop=(tick*.664+peek+.33*birth)*r
 const ring=tap>=0&&tap<1415?Math.sin(tap*.011)*Math.exp(-tap*.0023)*r:0
 if(d===0){
   const u=Math.sin(idle*.648+.36*turns)*.382-Math.sin(peek*4.71)*peek*.981+tick*.07
   const x=.645+r*u
   A.Courier.position.x=x
   A.Courier.position.y=.773-.321*Math.sin(x*1.95)+.117+.065*pop
   A.Courier.rotation.z=-.316*Math.cos(x*1.95)-.1*pop
   A.Propeller.rotation.x=(s*5.114+peek*8.57+tick*.446)*r
 }else if(d===1){
   const a=.72*Math.cos(s*.667+turns*.241)
   A.LocalTrain.position.x=P.LocalTrain.x+r*(a*(1-peek)-peek*.921-.086*tick+.122*birth)
   A.LocalTrain.position.y=P.LocalTrain.y+.0081*r*Math.sin(s*9.45)
 }else if(d===2){
   for(let j=0;j<3;j++){
     const o=A['Fry'+j],p=P['Fry'+j],a=idle-j*.626
     o.position.x=p.x+r*(.111*Math.cos(a)-.046*j*ring)+.26*pop
     o.position.y=p.y+r*(.13*Math.sin(a)+loosen*.34)+.072*pop
     o.rotation.z=.103*r*Math.sin(a+.54)+.35*ring
     A['Caudal'+j].rotation.y=(.463+.128*pop)*Math.sin(s*7.7+j+peek*4.73)*r
   }
 }else if(d===3){
   for(let j=0;j<3;j++){
     const o=A['Medusa'+j],p=P['Medusa'+j],a=idle-.87*j
     o.position.x=p.x+r*.088*Math.cos(a)
     o.position.y=p.y+r*(.078*Math.sin(a)+.127*peek+.043*tick+.052*ring)
     o.rotation.z=r*(.162*Math.cos(a+.55)+loosen*.44)
     const squeeze=r*(.071*Math.sin(2*a)+.089*peek+.096*tick)
     o.scale.set(1-squeeze*.864,1+squeeze,1)
   }
 }else if(d===4){
   A.Loupe.position.x=P.Loupe.x+r*(.262*Math.sin(idle)+.573*Math.sin(turns*1.21)+.137*tick)*(1-peek)-1.648*peek*r
   A.Loupe.rotation.z=-.203*pop+.34*ring
 }else if(d===5){
   A.Compass.position.x=P.Compass.x+r*((1-peek)*(.599*Math.cos(turns*.611+s*.613)+tick*.226)+peek*1.169)
 }else if(d===6){
   A.ShadowDisk.position.x=P.ShadowDisk.x+r*(.298*Math.sin(turns*.318+s*.418)+.927*peek+.17*tick)
 }else if(d===7){
   A.DarkSlide.position.x=P.DarkSlide.x+r*(.037*Math.cos(idle)+1.976*peek+.319*tick+.293*birth)
 }else if(d===8){
   A.Butterfly.position.y=P.Butterfly.y+r*.147*peek
   A.Butterfly.position.z=P.Butterfly.z-r*.274*peek
   A.Butterfly.rotation.z=loosen-.262+.153*ring
   const flap=.39+.28*Math.sin(s*3.41+5*peek)+.312*pop+.199*ring
   for(let q of [-1,1])A['Lep'+q].rotation.y=q*r*Math.max(.04,flap)
 }else if(d===9){
   A.Crane.position.z=P.Crane.z-.198*peek*r
   A.Crane.rotation.z=r*(.065*Math.cos(idle)+.144*ring-.033*kick)
   A.Crane.position.y=P.Crane.y+r*.063*Math.cos(idle)+.127*pop
   A.Quill.rotation.x=-r*(.365+.196*Math.sin(idle)+.67*peek+.144*tick)
   A.Underwing.rotation.x=r*(.163+.137*Math.sin(idle)+.411*peek)
 }else if(d===10){
   A.Tuner.position.x=P.Tuner.x+.838*r*Math.sin(.625*s+.421*turns+peek*3.3+tick*.083)
   A.Bak0.rotation.z=peek*1.358*r+turns*.247
   A.Bak1.rotation.z=-.616-1.014*pop
 }else{
   A.Cassette0.rotation.z=-r*(s*.69+turns*.34+peek*2.89+.121*tick)
   A.Cassette1.rotation.z=A.Cassette0.rotation.z+.339
   for(let j=0;j<2;j++){
     A['Fader'+j].position.y=.476+r*(.298*Math.sin(2*s+j*1.76+peek*2.68)+.184*tick)*(j?-1:1)
   }
 }
}
