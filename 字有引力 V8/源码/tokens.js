// The grip's moving receipt. Units are relative to the current em, not CSS pixels.
const tau=Math.PI*2
const stock=['fff9df','26493e','107b88','432c77','5a2622','17427d','162739','55272a','a02a50','134b40','70372a','211837']
const edge=['284357','ffda8f','ddfff7','a6fbff','ffdb9c','c4ffff','9ad9ff','ffc576','ffdf90','fce3a4','ffda93','ff82cd']
export function receipt(g,k,r,u,j,c,minor){
 g.save()
 g.scale(r,r)
 const body='#'+stock[k],rim='#'+edge[k],swirl=Math.sin(u*Math.PI)*(j%2?-.19:.21)
 g.lineCap='round';g.lineJoin='round';g.lineWidth=.064
 function fill(color=body,outline=rim){g.fillStyle=color;g.fill();if(outline){g.strokeStyle=outline;g.stroke()}}
 function box(x,y,w,h,r,color,stroke){g.beginPath();g.roundRect(x,y,w,h,r);fill(color,stroke)}
 function ball(x,y,r,color,stroke){g.beginPath();g.arc(x,y,r,0,tau);fill(color,stroke)}
 function line(x,y,a,b,col=rim){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=col;g.stroke()}
 g.rotate(swirl)
 if(minor){
   // Interleave glints and full carriers on a dense line. All graphemes still
   // travel, are simulated in the glass and exit one at a time on firing.
   g.globalAlpha*=.73
   if(k===2||k===3||k===6||k===10)ball(0,0,.18,c,rim)
   else box(-.175,-.12,.35,.24,.053,c,rim)
   g.restore();return
 }
 if(k===0){ // Airmail
   box(-.84,-.626,1.68,1.252,.115)
   for(let a=0;a<6;a++)line(-.684+a*.259,-.5,-.61+a*.259,-.6,a%2?'#13799a':'#e94654')
   line(-.764,-.39,-.125,.064,'#dabda2');line(.764,-.39,.125,.064,'#dabda2')
 }else if(k===1){
   g.beginPath();g.moveTo(-.86,-.63);g.lineTo(.86,-.63);g.arc(.86,0,.149,-Math.PI/2,Math.PI/2,true);g.lineTo(.86,.63);g.lineTo(-.86,.63);g.arc(-.86,0,.149,Math.PI/2,-Math.PI/2,true);g.closePath();fill()
   for(let a=0;a<4;a++)line(.56,-.51+a*.288,.56,-.43+a*.288)
 }else if(k===2||k===3){
   if(k===3)for(let a=-1;a<=1;a++)line(a*.325,.54,a*.344+.12*Math.sin(j+15*u),.81+.15*(1-a*a),'#efaafa')
   g.globalAlpha*=.86;ball(0,0,.734)
   g.beginPath();g.arc(0,0,.6,3.59,4.35);g.strokeStyle='white';g.stroke()
   ball(.47,-.385,.081,'white',null)
 }else if(k===4||k===5){
   if(k===4){box(-.661,-.51,1.322,1.32,.08,'#9a4a29',rim);box(-.665,-.652,1.33,1.304,.075);line(-.217,.728,.162,.728)}
   else{
     box(-.707,-.662,1.414,1.324,.025)
     for(const a of [-1,1])for(const b of [-1,1]){line(a*.568,b*.52,a*.568,b*.795);line(a*.568,b*.52,a*.827,b*.52)}
   }
 }else if(k===6){
   ball(0,0,.791)
   g.rotate(2*u)
   for(let a=0;a<7;a++){line(-.311,-.671,.049,-.547,'#92b4c7');g.rotate(tau/7)}
 }else if(k===7){
   box(-.852,-.7,1.704,1.4,.11)
   for(const a of [-1,1])for(let b=0;b<5;b++)box(.65*a-.063,-.548+.23*b,.126,.116,.013,rim,null)
 }else if(k===8){
   for(let a=0;a<5;a++){ball(0,-.494,.313,body,rim);g.rotate(tau/5)}
   ball(0,0,.611,body,null)
 }else if(k===9){
   g.beginPath();g.moveTo(0,-.84);g.lineTo(.885,0);g.lineTo(0,.84);g.lineTo(-.885,0);g.closePath();fill()
   for(const a of [-1,1])line(.52*a,-.112,.65*a,.005,'#acdda6')
 }else if(k===10){
   ball(0,0,.784);ball(0,0,.637,body,'#e99053');ball(0,-.71,.055,rim,null)
 }else{
   box(-.831,-.615,1.662,1.23,.215)
   for(const a of [-1,1])for(let b=0;b<4;b++)line(.59*a,-.301+b*.201,.59*a,-.231+b*.201,'#77fff0')
   line(-.31,.496,.31,.496)
 }
 g.restore()
}
