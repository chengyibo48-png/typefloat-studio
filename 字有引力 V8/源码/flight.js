import * as T from 'three';
import {themes} from './type.js';
import {letterSet,parseMessage} from './letters.js';
const sat=x=>Math.max(0,Math.min(1,x)),clamp=T.MathUtils.clamp,TAU=Math.PI*2;
const css=c=>'#'+c.toString(16).padStart(6,'0');
const rand=n=>{const x=Math.sin(88.52*n+1.33)*17975.99;return x-Math.floor(x)};

import {spec,E,mix,pi,V} from './loader'
import {makeInk} from './ink'
import {carriers} from './carriers'
import {transfer} from './transfer'
import {throat} from './wake'
import {pathFor,duration,tumble,rebound as settleBounce} from './paths'
import {manuscript,paperLight,longForm} from './edition'
export function score(text,i,skin=0){
 const a=parseMessage(text),n=a.length,[prep,...rate]=spec[i].skins[skin].timing
 const f=E((n-9)/45),avg=(rate[0]+rate[1]+rate[2]+rate[3])*.25
 return a.map(({c,spaces,mark},j)=>{
   const pause=/[。！？?!…；;]/u.test(c)
   const isBreath=mark&&!(c==='…'&&a[j+1]?.c==='…')
   const extra=(isBreath?(pause?166:100):0)+(a[j+1]?.spaces?70:0)
   const strong=j===0||(j%(i===2?4:4)===(i===2?3:0))||pause||a[j-1]?.mark
   const kind=j===n-1?'last':!j?'first':strong?'accent':'beat'
   const interval=Math.round(mix(rate[j%4],clamp(97*rate[j%4]/avg,80,120),f))
   return {kind,c,spaces,interval,extra,gap:interval+extra,mark,id:j}
 })
}
import {wordStops,paragraph} from './composition'
function compose(art,w,h,portrait,top,bottom){
 const {units:a,tokens:s}=art;
 const n=a.length;
 const rightward=art.east&&!portrait
 const end=art.right>0?art.right-14:w*.916
 const areaW=portrait?w*.87:Math.min(w*.333,h*.71,rightward?Math.max(88,end-w*.565):w);
 const areaH=portrait?Math.max(71,Math.min(h*.448,top+(h-top-bottom)*.451)-top-24):Math.max(88,(h-top-bottom)*.736);
 const midX=portrait?w*.5:rightward?(w*.557+end)*.5:w*.203;
 const midY=portrait?h-(top+18+areaH/2):bottom+(h-top-bottom)*.506;
 const step=n>30?1.406:n>12?1.414:1.39;
 let best=-Infinity,choice;
 if(longForm(n))choice=paragraph(s,a,areaW,areaH,step,art.stops,portrait?61:Math.min(w*.074,89))
 // Prefer ragged but balanced lines. Avoid punctuation at line starts.
 for(let cols=1;!longForm(n)&&cols<=Math.min(19,n);cols++){
   if(n>3&&cols<2)continue;
   const rows=[];let width=0,cuts=0;
   for(let i=0;i<n;){
     let end=Math.min(n,i+cols);
     while(end<n&&end>i+1&&(s[end].mark||/^[）】》”’」』]/u.test(s[end].c)||/^[（【《“‘「『]/u.test(s[end-1].c)))end--;
     if(end<n&&!art.stops.has(end)){
       const lo=i+Math.max(2,Math.floor(cols*.701))
       let stop=end
       while(stop>=lo&&(!art.stops.has(stop)||s[stop].mark))stop--
       if(stop>=lo)end=stop
       else cuts++
     }
     let x=0;const row=[];
     for(let j=i;j<end;j++){
       const wide=s[j].mark?Math.max(.57,a[j].w*.78):a[j].w;
       const g=Math.max(.43,wide)+(n>30?.17:n>12?.19:.207);
       if(j>i)x+=Math.min(4,s[j].spaces)*.43;
       row.push({j,x:x+g*.5});x+=g
     }
     row.w=x;width=Math.max(width,x);rows.push(row);i=end
   }
   const height=(rows.length-1)*step+1.15;
   const size=Math.min(areaW/(width+.185),areaH/height,portrait?62:Math.min(w*.075,95));
   const last=rows.at(-1).w/width;
   const ragged=rows.reduce((x,q)=>x+(1-q.w/width)**2,0)/rows.length;
   const split=(n<13?.22:.087)*cuts/rows.length
   const merit=size*(last<.355?.86:1)*(n<=8&&rows.length>2?.812:1)*(1-split-ragged*.28)-rows.length*.012;
   if(merit>best){choice={rows,size,height};best=merit}
 }
 const {rows,size,height}=choice;
 for(const [r,row] of rows.entries()){
   for(const {j,x} of row){
     const q=a[j],f=x/row.w-.5,toy=n<=12;
     const family=art.family
     const shift=toy?[.106,.151,.008,.02,.123,.096][family]:.011;
     q.row=r;q.rows=rows.length;q.firstInRow=r>0&&row[0].j===j;
     // Long paragraphs share a stable left edge. Slight optical expansion
     // accommodates punctuation without stretching the final line.
     const flush=n>30&&rows.length>3
     const leftover=flush?choice.width-row.w:0
     const pad=r===rows.length-1?0:Math.min(.049,leftover/Math.max(1,row.length-1))
     q.tx=midX+(x-(row.w+leftover)*.5+pad*(j-row[0].j))*size;
     q.ty=midY+((rows.length-1)*.5-r)*step*size+size*shift*(Math.sin(f*4.43+r*.6)+.42*Math.cos(2*j+1))-(s[j].mark&&/[。，、,.]/u.test(s[j].c)?.246*size:0);
     q.scale=size*(s[j].mark?.8:1);
     q.rz=(toy?[.082,.141,.004,0,.136,.057][family]:.018)*Math.sin(1.92*j+.23)
   }
 }
 if(longForm(n)){
   const codes=manuscript(art.palette,s,a.map(q=>q.row))
   for(const q of a){q.ink=new T.Color('#'+codes[q.i]);q.hex=codes[q.i]}
 }
 art.portrait=portrait
 art.region={x:midX,y:midY,width:areaW,height:height*size,size,rows:rows.length,content:Math.max(...rows.map(row=>row.w))*size};
}
export function makeFlight(world,reduced,stage){
 const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,2000);
 lens.position.z=700;
 const sun=new T.DirectionalLight(0xfff4ea,2.05);sun.position.set(-6,4,5);
 scene.environment=world.environment;scene.environmentIntensity=.66;
 scene.add(sun,new T.AmbientLight(0xffffff,.65));
 const ink=makeInk(stage),wash=paperLight(),foils=carriers(document.getElementById('foils'));
 let art=null,stamp='',serial=0,right=0;
 function clear(){art?.dispose();art=null;ink.reset();foils.reset();wash(null);stamp=''}
 function prepare(text,palette,small=false,east=false){
    clear();serial++;
    const tokens=parseMessage(text);
    art=letterSet(tokens,palette,0,small);art.text=text;art.stops=wordStops(tokens);art.tokens=tokens;art.east=east;art.right=right;art.family=palette>>1;art.palette=palette;
    for(const q of art.units){q.mesh.visible=false;q.launched=false}
    scene.add(art.group);
 }
 function emit(i,now,body,palette,kind){
    const q=art.units[i];q.launched=true;q.dense=art.units.length>12;q.time=now;q.palette=palette;q.kind=kind;
    q.origin=body.localToWorld(new V());q.family=palette>>1;q.c=art.tokens[i].c;
    q.heading=body.localToWorld(new V(-1,0,0));
    const radius=throat[palette]
    q.rimUp=body.localToWorld(new V(0,radius,0));q.rimNear=body.localToWorld(new V(0,0,radius))
    const seed=serial*500+i*31;
    q.dur=reduced?103:duration(palette,art.units.length,i,rand(seed));
    q.lobe=(i%2?-.49:1)*(.58+rand(seed+1)*.59);
    q.roll=(rand(seed+2)-.5)*2.16;q.twist=(.5-rand(seed+4))*1.83;
    q.roll*=tumble(palette);q.twist*=.146+.971*tumble(palette)
    q.kick=rand(seed+3);q.mesh.visible=true;
    return q.dur
 }
 function paint(render,cam,body,now,w,h,portrait,top,bottom){
   // A dense paragraph shares one soft contact shadow. Keep the physical
   // geometry, text atlas resolution and antialiasing unchanged throughout.
   render.domElement.classList.toggle('reading',!!art&&longForm(art.units.length))
   if(!art||!art.units[0].launched){ink.reset();foils.reset();return}
   lens.left=0;lens.right=w;lens.top=h;lens.bottom=0;lens.updateProjectionMatrix();
   const key=[w,h,top,bottom,portrait].join('/');
   if(stamp!==key){compose(art,w,h,portrait,top,bottom);stamp=key;art.done=false}
   if(art.done){
     render.autoClear=false;render.clearDepth();render.render(scene,lens);render.autoClear=true
     return
   }
   ink.frame(w,h);foils.frame(w,h);
   const n=art.units.length;
   wash(art,h,reduced?1:E((now-art.units[0].time)/462))
   for(const q of art.units){
     if(!q.launched)continue;
     const age=now-q.time,f=age/q.dur,u=sat(f);
     const active=f<1.25;
     const o=q.mesh;
     let x=q.tx,y=q.ty;
     if(active){
       const a=q.origin.clone().project(cam),b=q.heading.clone().project(cam);
       const x0=(1+a.x)*w/2,y0=(1+a.y)*h/2;
       const aim=new T.Vector2((b.x-a.x)*w,(b.y-a.y)*h).normalize();
       if(!reduced&&age<479){
         const unit=v=>{const edge=v.clone().project(cam);return {x:(edge.x-a.x)*w*.5,y:(edge.y-a.y)*h*.5}}
         ink.flare(q,age/1000,x0,y0,aim,n,unit(q.rimUp),unit(q.rimNear))
       }
       const point=pathFor(q,art,x0,y0,aim,w,h,portrait,top,bottom,reduced)
       q.trajectory=point;
       const pos=point(u);x=pos.x;y=pos.y
     }
     const sec=(age-q.dur)/1000,rebound=reduced?0:settleBounce(q.palette,sec);
     q.dry=q.ink?(reduced?1:E((sec+.036)/.218)):0
     const spin=reduced?0:Math.sin(Math.PI*u)*(1-u*.44);
     const angle=[.53,.34,.61,.52,.069,.102,.086,.234,.48,.52,.312,.22][q.palette]
     y+=rebound*q.scale*.33;
     const lift=clamp(q.scale*(n>12?.91:n>6?.68:.88),portrait?18:24,n>6?56:68);
     const scale=T.MathUtils.lerp(lift,q.scale,u*u)*(reduced?1:.23+.77*(1-(1-sat(u/.27))**3))*(1+rebound*.094);
     const d=scale*.57+5;
     if(u>.12){x=clamp(x,d,w-d);y=clamp(y,bottom+d,h-top-d)}
     o.position.set(x,y,(1-u)*36+spin*12);
     o.scale.set(scale,scale,scale*(1-.83*q.dry));
     o.rotation.set((n>12?-.083:-.173)*(1-q.dry)+spin*q.twist,(n>12?-.037:-.126)*(1-q.dry)+spin*angle,q.rz*(1-q.dry)+q.roll*spin);
     if(!reduced){
       if(sec<=.46||q.light!==1)transfer(q,u,sec,n<=12)
       // Older letters get priority. While in the air, yield to the ones
       // ahead, carrying a little of the previous offset across frames.
       if(u<1){
         const dx=clamp((now-(q.prevTime??now))/1000,0,.14);
         const memory=Math.exp(-dx*19)*sat((1-u)*4)*sat(u*6);
         x+=(q.offX||0)*memory;y+=(q.offY||0)*memory;
         const weight=sat(u*5.4)*sat((1-u)*6);
         for(let step=0;step<3;step++)for(let i=q.i-1;i>=0;i--){
           const p=art.units[i],obj=p.mesh;
           const airborne=n<=12&&now-p.time<p.dur*.83
           const pad=airborne?(.55+[.127,.168,.124,.112,.094,.073,.105,.12,.181,.074,.174,.085][q.palette]*E((.91-u)/.29)):.555
           const space=Math.max(o.scale.x,o.scale.y)*(art.tokens[q.i].mark?.35:pad)+Math.max(obj.scale.x,obj.scale.y)*(art.tokens[p.i].mark?.35:pad);
           const a=x-obj.position.x,b=y-obj.position.y;
           if(Math.abs(a)>space||Math.abs(b)>space)continue;
           const dist=Math.max(.02,Math.hypot(a,b));if(dist>=space)continue;
           const gap=(space-dist)*weight;
           // Bend around the previous glyph, without pushing anything
           // backward through the nozzle as it leaves.
           x+=gap*a/dist;y+=gap*b/dist;
           x=clamp(x,d,w-d);y=clamp(y,bottom+d,h-top-d)
         }
         q.offX=x-o.position.x;q.offY=y-o.position.y;q.prevTime=now;
         o.position.set(x,y,o.position.z)
       }
       if(active&&f<1.15){
         ink.trail(q,f,q.kind!=='beat',t=>{
           const p=q.trajectory(t),m=sat(1-(u-t)*3.3);
           if(u<1){p.x+=q.offX*m;p.y+=q.offY*m}
           return p
         })
       }
       if(active)foils.lift(q,f,n);ink.burst(q,sec,n)
     }
   }
   const end=art.units.at(-1);
   if(end.launched&&!reduced)ink.finish(art.region,(now-end.time-end.dur)/1000,end.palette);
   ink.cadence(art,now,reduced,top,bottom)
   if(!reduced)ink.uncover(art.units)
   const rest=now-end.time-end.dur
   if(end.launched){
     if(n>12)ink.proof(art.region,end,rest,reduced)
     if(rest>(reduced?156:1150)){
        art.done=true
        for(const q of art.units)q.trajectory=null
     }
   }
   art.sync();render.autoClear=false;render.clearDepth();render.render(scene,lens);render.autoClear=true
 }
 // The page now has a different background. Lay out the ink again instead of
 // replaying the launch. The saved postcard keeps its original edition.
 function reprint(palette,now){
   if(!art||!art.units.at(-1)?.launched)return
   prepare(art.text,palette,false,art.east)
   for(const q of art.units){
      q.time=now-2400;q.dur=500;q.family=palette>>1;q.palette=palette
      q.roll=q.twist=0;q.c=art.tokens[q.i].c;q.launched=q.mesh.visible=true
   }
 }
 return {prepare,emit,clear,paint,reprint,edge(x){right=x;if(art&&art.right!==x){art.right=x;stamp=''}},region:()=>art?.region,
   place(w,h,portrait,top,bottom){if(art)compose(art,w,h,portrait,top,bottom)},
   status:()=>art?.units.filter(q=>q.launched).map(q=>({id:q.i,c:art.tokens[q.i].c,x:q.mesh.position.x,y:q.mesh.position.y,scale:q.mesh.scale.x,row:q.row,ink:q.hex,dry:q.dry})),
   breakAfter(i){
   return art?.units[i+1]?.firstInRow?(art.units.length>12?41:72):0
 }}
}
