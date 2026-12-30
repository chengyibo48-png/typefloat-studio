import * as T from 'three'
import {cameo} from './reverse'
import {V,E,sat,mix,clamp,pi,tau} from './loader'
import {arch,half,resonator,impulses,storyMotion} from './dynamics'

// Everything here acts on a physical pivot. This file is shared by the
// live renderer and the 180-frame animation exported by the modelling tools.
export function levers(m,reduced){
 const A=m.arms,P=m.rest,i=m.i,k=m.skin,d=2*i+k,M=m.materials,extent=m.extent.x
 const t6=m.style.timing[6]
 const hull=resonator(t6,[.466,.58,.512,.48,.76,.77,.73,.684,.579,.633,.537,.69][d])
 const torque=resonator(t6*1.16,.49,.96),pendulum=resonator(1175,.62,.419)
 const rebound=resonator([371,482,502,659,164,251,212,466,463,321,192,127][d],.46)
 const story=storyMotion(m),train=impulses()
 const r=reduced?.125:1
 const defaults={},meters=Array(12).fill(0),pigments={}
 function shade(tag,scale){
    for(const key of [tag,tag+'/woven']){
       const a=M[key];if(!a?.color)continue
       const pigment=pigments[key]??=a.color.clone()
       a.color.copy(pigment).multiplyScalar(scale)
    }
 }
 function lamp(name,amount){
    for(const key of [name,name+'/woven']){
       const a=M[key];if(!a?.emissive)continue
       if(!(key in defaults))defaults[key]=a.emissiveIntensity
       a.emissiveIntensity=Math.max(.01,defaults[key]+amount)
    }
 }
 let last=-99999,load=-99999,empty=-99999,egg=-99999
 let power=0,order=0,roll=0,strain=0,duration=1,beat='',token='',hold=0,turned=0,skinAt=-1000
 let audible=false,mutedAt=-3000,push=0,press=0,advance=0,carry=0,minute=0,slide=0,deflect=0
 let storyStop=-1,carried=0,coast=0,spindle=0
 const light=new T.PointLight(0xffc970,0,3.7,1.72)
 m.body.add(light)
 function pull(id,kind,c,now,length){
   last=now;order=id;power=(kind==='beat'?.61:kind==='accent'?.91:1)*(length>24?.727:1)
   beat=kind;token=c;turned++
   const force=power*(d===1&&id%2?.773:1)
   hull.hit(now,force);torque.hit(now,(i===4&&id%2?-1:1)*force)
   pendulum.hit(now,-.067*force);rebound.hit(now,force)
   train.add(now,id,.562+.438*power,kind)
   flash(0)
 }
 function settleStory(now){
   if(now-egg<1490){
     story.fade(now);storyStop=now;egg=-99999
   }
 }
 function animate(now,dt,down,primed,wait,editing,firstAt,zoom,nextId=0){
   const time=now*.001,age=now-last,tap=now-egg,tLoad=now-load
   const dtS=clamp(dt,0,.085)
   const smooth=(from,to,rate)=>mix(from,to,1-Math.exp(-dtS*rate))
   const kick=hull.at(now)*r,rock=torque.at(now)*r,trail=rebound.at(now)*r
   const tick=half(age,[134,147,121,211,83,99,152,192,167,146,175,118][d])
   const emph=beat==='last',atEnd=emph?1:0
   const pre=primed?1-E(wait/Math.max(1,Math.min(firstAt,[96,79,76,104,67,68,134,167,97,83,133,118][d]))):0
   const peek=arch(tap,244,87,481)*r,gas=half(tap,410)*r
   const birth=half(tLoad,duration),lock=half(tLoad-duration+36,183)
   const dry=half(now-empty,141)
   const wave=(start,up,stay,fall,channel=-1,n=2)=>train.wave(now,start,up,stay,fall,channel,n)
   hold=smooth(hold,editing?1:0,16)
   press=smooth(press,down||primed?1:0,down?36:26)
   strain=smooth(strain,primed?pre:0,35)
   // Rolling motion never snaps to a new ordinal when several taps overlap.
   advance=smooth(advance,turned,[56,17,38,34,41,36,39,36,29,33,14.6,27][d])
   const unit=sat(advance-turned+1)
   roll=advance*pi/4
   if(push!==0){pendulum.hit(now,clamp(push,-.27,.27));push=0}
   const nudge=pendulum.at(now)
   // The hand drives only the decorative joints. Model export and reduced
   // motion keep their previous rest transforms. A separate lagged response
   // lets the free ends of fabric and filaments follow their attachment.
   const hand=reduced||m.orbit?.reduced?null:m.orbit
   const x=hand?.x||0,y=hand?.y||0,flow=hand?.energy||0,phase=hand?.phase||0
   const lean=clamp(x*.86+y*.56,-1,1)
   carried=smooth(carried,lean,k?9:13)
   coast=smooth(coast,flow,k?7:11)
   const reach=Math.max(coast,.72*flow)
   // Coupled wheels and reels are free to stop at a new angle. Do not
   // rewind them when the input spring relaxes or the player lets go.
   spindle+=dtS*carried*(k?5.8:4.6)
   const ripple=(j,speed=7)=>.5+.5*Math.cos(time*speed+phase*1.27-j*1.23)
   if(A.Mute){
     const phase=now-mutedAt,s=E(phase/134),opened=audible?s:1-s
     A.Mute.position.z=P.Mute.z-.030*half(phase,166)
     A.Silencer.position.z=P.Silencer.z-.063*opened
     if(M.wavelength)M.wavelength.emissiveIntensity=.08+opened*(.735+.38*tick)
   }
   if(A.Charm){A.Charm.rotation.z=nudge*r+.186*carried;A.Charm.rotation.x=.164*r*nudge+.125*y}
   if(A.Trigger)A.Trigger.rotation.z=(.219*press+.099*tick+.141*dry+.048*pre)*r
   if(A.Dial)A.Dial.rotation.z=(1-E((now-skinAt)/548))*r*2.474+tick*.032*r+(k?.061:0)
   m.body.position.set(kick*extent*m.style.timing[5]*.0107,.039*kick+birth*.054*r,0)
   m.body.rotation.z=-rock*[.035,.026,.016,.022,.007,.004,.017,.026,.036,.029,.042,.033][d]+dry*.005*r
   m.body.rotation.x=kick*.0043
   if(i===0){
     if(k){
       // All three cranks have the same throw. Their vertical coordinates
       // exactly follow a point on the wheel rather than a free sliding bar.
       const a=-roll-time*.041*r-spindle
       minute=smooth(minute,advance,6.2)
       A.ClockHand.rotation.z=-.102*minute-peek*1.372-time*.015*r
       A.Seconds.rotation.z=-tau/60*(Math.floor(time)+E(time%1*8)+advance*1.44)-.18*gas
       for(let j=0;j<3;j++)A['Wheel'+j].rotation.z=a
       A.ConnectingRod.position.x=P.ConnectingRod.x+.156*Math.sin(a)
       A.ConnectingRod.position.y=P.ConnectingRod.y+.156*(1-Math.cos(a))
       A.Steam.scale.y=1+.139*Math.sin(time*3.49)*r+wave(31,75,12,236)*.39*r
       A.Steam.rotation.z=-.141*peek-.144*trail-.42*carried
       for(let j=0;j<5;j++){
          const blind='Blind'+j
          const lit=reach*ripple(j,5.3)
          lamp('cabin'+j,r*(.784*arch(tap-84*j,83,294,261)+.384*wave(j*27,46,28,139)+lit*.89))
          A[blind].position.y=P[blind].y-.124*r*Math.max(arch(tap-82*j,176,276,219),.72*wave(j*24,69,25,140),lit)
       }
     }else{
       A.Dog.rotation.z=r*(.161*Math.sin(3*pi*unit)**2+.095*lock)
       A.StampLip.position.x=P.StampLip.x+r*(.032*pre-.035*wave(9,17,11,71))
       A.PostSeal.position.z=P.PostSeal.z+r*(-.028*birth+.014*lock)
       A.PostSeal.scale.setScalar(1+lock*.069*r)
       A.Beacon.scale.setScalar(1+(.221*tick+.093*Math.sin(time*2.27))*r)
       lamp('wax',.692*lock*r+.56*flow)
       shade('die',1-.342*wave(12,24,28,87)*r)
     }
     A.Rotor.rotation.z=roll+tick*.032*r+birth*.597*r+lock*.072*r+(k?0:spindle*.48)
     A.Orbit.rotation.y=peek*.731+Math.sin(time*.53)*.181*r+tick*.059*r+(k?0:.78*lean)
     A.Orbit.position.y=P.Orbit.y+peek*.062+Math.cos(time*1.85)*.018*r+.047*kick
     A.Pilot.position.y=P.Pilot.y+.115*peek-.073*lock*r-.063*tick*(emph?1:.35)*r
     A.Pilot.position.z=P.Pilot.z+.147*peek
     A.Pilot.rotation.z=-.147*peek+.041*kick-.13*carried
     A.EarL.rotation.z=.221*peek+trail*.314+wave(43,64,0,117)*(token==='，'?.33:.061)*r+.2*lean
     A.EarR.rotation.z=-.282*peek-.186*trail-wave(58,71,0,132)*.153*r+.24*carried
     A.Nozzle.position.x=P.Nozzle.x+(.092*tick+.046*pre)*r
     slide=smooth(slide,(emph?arch(age,147,94,321):wave(0,87,14,176)*.672),21)
     A.Stamp.position.x=P.Stamp.x-2.635*slide*r
   }
   if(i===1){
     const squeeze=wave(0,29,9,k?119:75),open=wave(22,41,4,k?158:116)
     if(k){
       for(let j=0;j<5;j++){
         const q=A['Jelly'+j],tip=A['Filament'+j],phase=time*2.14-.327*j
         const lead=wave(18*j,72,0,159),delay=wave(54+18*j,86,6,191)
         q.rotation.z=r*(.167*Math.sin(phase)+.247*lead+peek*.16+.56*nudge)-.39*x+.18*flow*(ripple(j)-.5)
         q.rotation.x=.136*Math.sin(time*2.4-.314*j)*r+.32*y
         tip.rotation.z=(.234*Math.sin(phase-.744)+.396*delay-.186*lead)*r-.48*carried+.24*coast*(ripple(j+1)-.5)
         tip.rotation.x=.18*Math.cos(phase-.447)*r+.23*y
         if(j<4){
           const p=A['Ripple'+j],lit=wave(27*j,42,24,215)
           p.scale.y=p.scale.z=1+.021*lit*r
           lamp('photon'+j,r*(.08*Math.sin(phase)+.816*lit+.243*peek)+1.06*reach*ripple(j,8))
         }
       }
       A.Canopy.scale.y=1+r*(.067*Math.cos(time*1.86)+open*.17-.188*strain)-.09*flow+.07*coast
       A.Canopy.scale.z=1+r*(.069*strain-.035*open)
       A.Tail.scale.y=1+r*.089*Math.cos(time*2.221)
     }else{
       // Air from the pump stretches the film, then its meniscus retracts.
       shade('mould',1+.227*squeeze*r)
       A.FilmBubble.scale.x=1+r*(.474*strain+1.032*squeeze-.342*open)+.47*reach*(1-sat(squeeze+strain))
       A.FilmBubble.position.x=P.FilmBubble.x+.047*open*r
       A.FilmBubble.scale.y=A.FilmBubble.scale.z=1+.09*open*r
     }
     const pump=r*(.129*birth+.028*lock+.049*gas-.156*squeeze-.093*strain+.036*open)+(k?0:.085*coast*(1-sat(birth+strain+squeeze)))
     A.Pump.scale.x=1+pump;A.PumpHead.position.x=P.PumpHead.x-pump*2.683
     A.InletPearl.position.y=P.InletPearl.y+r*(.208*birth+.035*open)
     A.InletPearl.position.x=P.InletPearl.x-r*.083*birth
     const width=1+r*(.021*birth-.052*strain+.063*open)
     A.Lip.scale.set(1-r*((k?.088:.149)*squeeze-.045*open),width,width);A.Lip.rotation.x=k?.131*kick+.256*peek:0
     A.Tail.rotation.z=.118*r*Math.sin(time*1.75)+.198*trail+nudge*.31*r+.24*carried-.16*y
     A.Fin.rotation.z=(.11*Math.sin(time*1.94)+open*.18)*r+.213*peek-.33*lean
     A.Blink.scale.y=1-.915*half(now%4612,144)
     A.Spout.scale.y=1+(.136*Math.cos(time*1.912)+open*.177)*r+peek*.57
     A.Buoy.position.x=P.Buoy.x+Math.cos(time*1.473)*.216*r+open*.142*r
     A.Buoy.position.y=P.Buoy.y-(token==='潜'?.12:.06)*open*r
     A.Buoy.rotation.z=reduced?.04*peek:tau*(E(tap/541)+E(tLoad/duration))+(k?0:spindle*.71)
   }
   if(i===2){
     const strike=wave(0,17,9,39),chop=atEnd*arch(age-51,55,21,142)
     // Set the carriage back only at the end of the four-beat group.
     const key=(order+1)%4
     carry=smooth(carry,(turned?key:0)*.207,order%4===3?21:36)
     A.Carriage.position.x=P.Carriage.x-r*(carry+.068*strike)
     A.Spool.rotation.z=advance*.191+birth*.62+spindle*(k?.61:.27)
     // Tangent speeds agree at the paper surface, directions are opposed.
     const travel=advance*.088+birth*.181+.022*strain+.068*spindle
     A.PressRoll.rotation.z=-travel/.135
     A.LowerRoll.rotation.z=travel/.074
     if(k){
       const dy=(.052*strike+.279*peek-.141*birth+.138*carry)*r+.145*reach*(1-peek)
       A.Vernier.position.x=P.Vernier.x-.10438*dy
       A.Vernier.position.y=P.Vernier.y+dy
       A.Cursor.position.x=P.Cursor.x+(mix(carry,.31+.31*lean,.87*reach)*1.133+.096*pre)*r
       A.Caliper.rotation.z=.092*strike*r-.087*peek+.088*carried
       A.Pen.position.y=P.Pen.y+.084*strike*r+.175*peek+.139*coast*(1-peek)
     }else{
       A.Return.rotation.z=(-.352*wave(12,42,7,117,3,4)-.07*strain)*r-.174*reach*(1-strain)
       A.PaperTongue.position.x=P.PaperTongue.x+r*(.089*chop-.121*wave(3,48,0,139))
       A.IntakeClip.position.y=P.IntakeClip.y+r*(.081*birth-.037*lock)
     }
     for(let j=0;j<2;j++){
       const stroke=r*Math.max(.122*wave(0,13,12,48,j)+.061*(nextId%2===j?strain:0),k?0:.105*flow*ripple(j*2.55,12))
       const name='Key'+(j+1)
       A[name].position.y=P[name].y-stroke
       if(!k)A['ReturnSpring'+(j+1)].scale.y=1-stroke/.319
     }
     A.Hammer.rotation.z=(.286*strain-.197*strike)*r
     A.Stamp.rotation.y=tau*E(tap/522)
     A.Cutter.position.y=P.Cutter.y-chop*.193*r
   }
   if(i===3){
     const latch=wave(0,24,13,k?137:88),after=wave(33,36,4,98)
     const focus=(k?.232:.128)*strain+.073*latch+.024*after+.169*peek+(k?.24*coast:.163*reach)
     const delta=Math.min(k?.266:.193,focus)*r
     if(k){
       // The leather is fixed at the rear. Both pairs of scissor arms retain
       // their length while the moving front standard extends along the rails.
       A.Lens.position.x=P.Lens.x
       A.Bellows.scale.x=1+delta/2.87
       for(const joint of ['Hood','Standard','Focus'])A[joint].position.x=P[joint].x-delta
       const rot=Math.asin(Math.sin(.601)+delta*.5/2.573)-.601
       for(let j=0;j<2;j++){
         for(const base of ['BarUp','BarDown','Hinge']){
            const key=base+j
            A[key].position.x=P[key].x-delta*.5*(j+.5)
            if(base!=='Hinge')A[key].rotation.z=(base==='BarUp'?1:-1)*rot
         }
       }
     }else{
       A.Lens.position.x=P.Lens.x-delta
       A.Hood.position.x=P.Hood.x-.064*after*r
     }
     A.Focus.rotation.x=(.634*strain+peek*.951+.113*after)*r+lean*(k?.39:1.03)
     // Nine offset leaf pivots close together around the stationary glass.
     const iris=(.152*strain-.351*latch-.129*peek)*r
     for(let j=0;j<9;j++)A['Blade'+j].rotation.x=iris-(k?.125:.284)*reach*(1-sat(latch+peek+strain))
     const wind=atEnd*arch(age-(k?361:179),99,52,241)
     A.Handle.rotation.z=(.507*wind+(k?.122*peek:0))*r+(k?.312*carried:0)
     A.Slide.position.y=P.Slide.y+atEnd*.211*arch(age-31,137,111,289)*r
   }
   if(i===4){
     for(let j=0;j<2;j++){
       const x=A['Flower'+j],near=nextId%2===j?strain:0
       const inner=wave(0,38,13,117,j),outer=wave(25,57,14,159,j)
       const idle=wave(59,44,0,118,1-j)
       x.position.x=P['Flower'+j].x+r*((k?.079:.119)*inner+.009*idle-.029*near)
       x.rotation.x=.021*idle*r+.048*peek
       if(k){
          // One reed moves with each outlet. The inactive bamboo tube stays rigid.
          A['Reed'+j].rotation.z=r*(-.204*outer+.062*inner)-.126*peek+.24*(j?carried:lean)+.08*coast*(ripple(j*2)-.5)
       }else{
          const rim=A['Outer'+j],bud=A['Inner'+j]
          const unfurl=reach*(.56+.44*ripple(j*2.55,5))*(1-sat(inner+outer+near))
          const a=r*(.064*near+.132*inner)+.073*unfurl,b=r*.121*outer+.094*unfurl
          bud.scale.y=bud.scale.z=1+a
          rim.scale.y=rim.scale.z=1+b
          bud.scale.x=1-.42*a;rim.scale.x=1-.38*b
          bud.rotation.x=-.217*inner*r-.31*peek-.25*unfurl
          rim.rotation.x=.128*outer*r+.18*peek+.16*unfurl
       }
     }
     // Both pleated halves share the pin. The leading half folds first,
     // the trailing one follows without opening a gap down the centre.
     const fold=(k?.127:.084)*reach*(1-peek)
     const bias=fold*.41*carried
     A.FanL.rotation.z=-peek*.147-trail*.029-fold+bias
     A.FanR.rotation.z=peek*.139+trail*.027+fold+bias
     A.Seal.rotation.z=.193*lock*r+.087*kick+.49*lean
   }
   if(i===5){
     const drive=wave(0,18,k?1:11,k?63:118),recall=wave(k?39:65,32,0,k?46:104)
     const sweep=reach*(.65+.24*lean+.11*Math.sin(phase*2.14))
     const level=clamp(Math.max(.527*strain+gas+.784*drive+.229*recall,sweep),0,1.19)
     deflect=smooth(deflect,level,level>deflect?44:k?15:8.8)
     // The paper cone must stay behind the fixed woven grille even at its
     // maximum forward excursion. Its voice coil, not the whole case, pumps.
     A.Diaphragm.position.x=P.Diaphragm.x+clamp(.084*strain-(k?.078:.05)*drive+.031*recall,k?-.084:-.048,.096)*r
     A.Horn.position.x=P.Horn.x+(.042*trail+.017*kick)
     A.Needle.rotation.z=(.246-deflect*.914-.36*birth-.07*trail)*r
     A.Reel.rotation.z=advance*.32+birth*1.235+peek*.647+spindle*(k?.93:.47)
     for(let j=0;j<5;j++){
        const key=(k?'Latch':'Preset')+j
        const stroke=wave(0,23,26,101,j,5)+birth*(j===0?.62:0)
        A[key].position.y=P[key].y-.082*stroke*r
     }
     if(k){
       A.TakeUp.rotation.z=A.Reel.rotation.z*1.375
       for(let j=0;j<4;j++){
         const key='Slide'+j
         A[key].position.y=P[key].y-r*(.235+.184*Math.sin(time*.982+j*2.16)+.215*wave(j*17,45,14,138))
       }
       for(let j=0;j<12;j++){
         const next=Math.max(level*(.267+.728*Math.sin(j*4.572+order*1.7)**2)+.064*birth,flow*ripple(j*.61,9))
         meters[j]=Math.max(next,meters[j]*Math.exp(-dtS*(k?5.39:4.88)*(1+j%3*.182)))
         const peak=meters[j]
         A['V'+j].scale.y=.41+.247*(1+Math.cos(time*2.47+.517*j))*r+r*peak*1.896
         if(j<6)lamp('meter'+j,r*(.052+meters[j]*.992+wave(j*18,27,37,243)*.437))
       }
     }else{
       A.SweepNeedle.position.x=P.SweepNeedle.x+.754*mix(Math.sin(time*.748+advance*.38+peek*3.22),lean,reach)*r
     }
   }
   if(M.glow)M.glow.emissiveIntensity=.517+(.105*Math.cos(time*2.9)+hold*.42+tick*.63+dry)*r
   if(M.trigger?.emissive)M.trigger.emissive.setRGB(press*.324+tick*.101,press*.062,0)
   cameo(m,time,tap,tick,birth,kick,advance,nudge,r)
   if(hand){
     // Rear-side mechanisms use their own relief and clearance. All are
     // reset by cameo before these offsets are applied on the next frame.
     if(d===0)A.Propeller.rotation.x+=spindle*3
     if(d===1)A.LocalTrain.position.x=mix(A.LocalTrain.position.x,P.LocalTrain.x-.728*lean,reach)
     if(d===2||d===3)for(let j=0;j<3;j++){
       const animal=A[(k?'Medusa':'Fry')+j]
       animal.rotation.z+=.21*carried
       animal.position.y+=.092*reach*ripple(j)
     }
     if(d===4)A.Loupe.rotation.z+=.34*carried
     if(d===5)A.Compass.position.x+=.36*lean
     if(d===6)A.ShadowDisk.position.x+=.48*lean
     if(d===7)A.DarkSlide.position.x+=.74*coast*(1-peek)
     if(d===8)for(const side of [-1,1])A['Lep'+side].rotation.y+=side*.28*flow
     if(d===9){
       A.Crane.rotation.z+=.2*carried
       A.Quill.rotation.x-=.44*flow
       A.Underwing.rotation.x+=.32*coast
     }
     if(d===10)A.Bak0.rotation.z+=spindle*.91
     if(d===11)for(let j=0;j<2;j++)A['Cassette'+j].rotation.z-=spindle
   }
   if(storyStop>=0)story.settle(now)
   flash(age)
 }
 function flash(age){
   if(!reduced&&age<=91){
     const port=m.mouths[order%m.mouths.length]
     m.body.updateMatrixWorld()
     light.position.copy(m.body.worldToLocal(port.localToWorld(new V(-.391,0,0))))
     light.intensity=power*(1-age/92)**2*[4.41,3.76,4.26,5.19,2.88,3.13,6.03,5.66,3.49,3.1,4.17,5.42][d]
     light.color.set('#'+m.style.colors[7])
   }else light.intensity=0
 }
 return {pull,animate,settleStory,monitor:(on,t)=>{audible=on;mutedAt=t},flip:now=>skinAt=now,empty:now=>empty=now,
   load:(a,d)=>{settleStory(a);load=a;duration=d},egg:now=>{story.fade(now);storyStop=egg=now},
   push:v=>{push+=v*.892},flash:()=>power}
}
