import * as T from 'three'
import {cameo} from './reverse'
import {V,E,sat,mix,clamp,pi,tau} from './loader'
import {hash} from './glass'
export function levers(m,reduced){
 const A=m.arms,P=m.rest,i=m.i
 let last=-99999,load=-99999,press=0,empty=-99999,egg=-99999,feed=0
 let power=0,order=0,roll=0,strain=0,swing=0,nudge=0,pitch=0
 let duration=1,beat='',token='',hold=0,turned=0,dir=1,skinAt=-1000,extent=m.extent.x,stage=0
 const pulse=(a,d)=>Math.sin(pi*sat(a/d))
 const damp=(a,d)=>a<0?0:Math.sin(7.166*a/d)*Math.exp(-a*3.03/d)*1.83
 const light=new T.PointLight(0xffc970,0,3.7,1.72)
 m.body.add(light)
 function pull(id,kind,c,now,length){
   last=now;order=id;power=(kind==='beat'?.45:1)*(length>24?.66:1);beat=kind;token=c;turned+=1
   if(i===0)stage+=pi/4
   flash(0)
   swing+=power*.76;dir=id%2?-1:1
 }
 function animate(now,dt,down,primed,wait,editing,firstAt,zoom){
   const time=now*.001,dtS=Math.min(dt,.05)
   const r=reduced?.146:1
   const age=now-last,kick=damp(age,m.style.timing[6])*power*r
   const tick=pulse(age,[151,128,159,217,91,111,163,206,184,152,194,137][i*2+m.skin]),rest=age<m.style.timing[6]?sat(age/m.style.timing[6]):1
   const pre=primed?1-E(wait/Math.min(firstAt,114)):0
   const tap=now-egg,peek=pulse(tap,696)*r,gas=pulse(tap,410)*r
   const tLoad=now-load,birth=pulse(tLoad,duration),lock=pulse(tLoad-duration+36,183)
   const dry=pulse(now-empty,141)
   hold+=((editing?1:0)-hold)*(1-Math.exp(-dtS*16))
   press+=((down||primed?1:0)-press)*(1-Math.exp(-dtS*29))
   roll+=(stage-roll)*(1-Math.exp(-dtS*31))
   strain+=((primed?pre:0)-strain)*(1-Math.exp(-dtS*38))
   swing+=(-29*nudge-swing*5.5)*dtS;nudge=clamp(nudge+swing*dtS,-.397,.434)
   if(A.Charm){A.Charm.rotation.z=nudge*r;A.Charm.rotation.x=.164*r*nudge}
   if(A.Trigger)A.Trigger.rotation.z=(.23*press+.137*tick+.116*dry+.037*pre)*r
   if(A.Dial)A.Dial.rotation.z=(1-E((now-skinAt)/548))*r*2.474+tick*.048+(m.skin?.061:0)
   m.body.position.set(kick*extent*m.style.timing[5]*.01,.039*kick+birth*.054*r,0)
   m.body.rotation.z=(-kick*[.036,.017,.004,.021,dir*.041,.045][i]+dry*.004)*r
   m.body.rotation.x=kick*.005
   if(i===0){
     if(m.skin){
       const a=-roll*.996-time*.053*r
       A.ClockHand.rotation.z=-.183*turned-peek*1.704-time*.027*r
       for(let j=0;j<3;j++)A['Wheel'+j].rotation.z=a
       A.ConnectingRod.position.x=P.ConnectingRod.x+.161*Math.sin(a)
       A.ConnectingRod.position.y=P.ConnectingRod.y+.161*(1-Math.cos(a))
       A.Steam.scale.y=1+.189*Math.sin(time*3.49)*r+tick*.58
       A.Steam.rotation.z=-.141*peek-.118*tick
     }else A.Beacon.scale.setScalar(1+.413*tick+.241*Math.sin(time*2.27)*r)
     A.Rotor.rotation.z=roll+tick*.069+birth*.745+lock*.114
     A.Orbit.rotation.y=peek*.731+Math.sin(time*.53)*.181*r+tick*.069
     A.Orbit.position.y=P.Orbit.y+peek*.062+(Math.cos(time*1.85)*.018+.047*kick)*r
     A.Pilot.position.y=P.Pilot.y+.123*peek-.084*lock-.074*tick*(beat==='last'?1:.32)
     A.Pilot.position.z=P.Pilot.z+.184*peek
     A.Pilot.rotation.z=-.147*peek+.045*kick
     A.EarL.rotation.z=.221*peek+kick*.47+tick*(token==='，'?.44:.072)
     A.EarR.rotation.z=-.282*peek-.186*kick-tick*.142
     A.Nozzle.position.x=P.Nozzle.x+.111*tick*r+.036*pre
     A.Stamp.position.x=P.Stamp.x-2.649*(beat==='last'?E(age/173)*(1-E((age-240)/402)):pulse(age,249)*power)*r
   }
   if(i===1){
     if(m.skin){
       for(let j=0;j<5;j++){
         const q=A['Jelly'+j]
         q.rotation.z=r*(.218*Math.sin(time*2.07-.3*j)+.314*damp(age-j*18,401)+peek*.16+.56*nudge)
         q.rotation.x=.216*Math.sin(time*2.4-.314*j)*r
       }
       A.Canopy.scale.y=1+r*(.066*Math.cos(time*1.86)+tick*.229-.124*pre)
       A.Tail.scale.y=1+r*.174*Math.cos(time*2.221)
     }
     const pump=r*(.149*birth+.05*lock+.046*gas-.202*tick+.046*pre)
     A.Pump.scale.x=1+pump;A.PumpHead.position.x=P.PumpHead.x-pump*2.683
     const squeeze=1+.027*birth-.08*pre*r+.048*tick*r
     A.Lip.scale.set(1-(m.skin?.118:.177)*tick*r,squeeze,squeeze);A.Lip.rotation.x=m.skin?.227*kick+.613*peek:0
     A.Tail.rotation.z=.147*r*Math.sin(time*1.75)+.211*damp(age-47,415)*power*r+nudge*.31
     A.Fin.rotation.z=.105*Math.sin(time*1.94)*r+tick*.171+.213*peek
     A.Blink.scale.y=1-.932*pulse(now%4612,136)
     A.Spout.scale.y=1+(.159*Math.cos(time*1.912)+tick*.236)*r+peek*.57
     A.Buoy.position.x=P.Buoy.x+Math.cos(time*1.473)*.316*r+tick*.119
     A.Buoy.position.y=P.Buoy.y-(token==='潜'?.147:.06)*tick
     A.Buoy.rotation.z=reduced?.04*peek:tau*(E(tap/541)+E(tLoad/duration))
   }
   if(i===2){
     A.Carriage.position.x=P.Carriage.x-r*((turned%4)*.249+tick*.103)
     A.Spool.rotation.z=turned*.196+birth*.62-.177*(1-E(age/119));A.PressRoll.rotation.z=-turned*.591-birth+.351*pre+.52*(1-E(age/109))
     if(m.skin){
       A.Caliper.rotation.z=.131*tick-.114*peek
       A.Pen.position.y=P.Pen.y+.11*tick+.235*peek
     }else A.Return.rotation.z=order%4===3?-.384*tick*r:-.1*pre
     A.Key1.position.y=P.Key1.y-r*(order%2===0?.191*tick:.092*pre)
     A.Key2.position.y=P.Key2.y-r*(order%2===1?.191*tick:.084*pre)
     A.Hammer.rotation.z=.492*pre*r-.248*tick*r
     A.Stamp.rotation.y=tau*E(tap/522)
     A.Cutter.position.y=P.Cutter.y-(beat==='last'?pulse(age-28,247)*.249:0)
   }
   if(i===3){
     A.Lens.position.x=P.Lens.x-(pre*.166+tick*.039+peek*.236)*r
     A.Hood.position.x=P.Hood.x-(pre*.131+tick*.046+peek*.126)*r
     A.Focus.rotation.x=(.36*pre+peek*1.1+.117*tick)*r
     if(m.skin)A.Bellows.scale.x=1+.064*pre+.052*tick-.092*peek
     A.Aperture.rotation.x=-(pre*.201+tick*.312+peek*.211)*r
     A.Aperture.scale.y=A.Aperture.scale.z=1-.074*strain+.085*tick*r
     A.Handle.rotation.z=((beat==='last'?.516*pulse(age-72,334):0)+(m.skin?.115*peek:0))*r
     A.Slide.position.y=P.Slide.y+(beat==='last'?.236*pulse(age,587):0)*r
   }
   if(i===4){
     for(let j=0;j<2;j++){
       const x=A['Flower'+j],y=j===order%2?tick:-.178*pre
       x.scale.y=x.scale.z=1+.136*y*r
       x.position.x=P['Flower'+j].x+r*.193*y;x.rotation.x=.115*y*r+.103*peek
       if(m.skin){
        A['Reed'+j].rotation.z=-.124*y*r-.093*peek
       }else{
        A['Outer'+j].rotation.x=.164*y+.194*peek
        A['Inner'+j].rotation.x=-.26*y-.391*peek
       }
     }
     A.FanL.rotation.z=-peek*.171-kick*.023
     A.FanR.rotation.z=peek*.165+kick*.022
     A.Seal.rotation.z=.23*lock+.115*kick
   }
   if(i===5){
     const d=.557*pre+gas+.814*tick*power
     A.Diaphragm.position.x=P.Diaphragm.x+(.116*strain-.147*tick*power)*r
     A.Horn.position.x=P.Horn.x+.118*damp(age-36,479)*power*r
     A.Needle.rotation.z=(.303-d*.821-.521*birth)*r
     A.Reel.rotation.z=turned*.293+birth*1.3+Math.sin(time*.76)*.051*r-.26*(1-E(age/123))
     if(m.skin)for(let j=0;j<12;j++){
       const a=A['V'+j]
       a.scale.y=.39+.69*(.5+.5*Math.cos(time*2.67+.517*j))+r*d*(.646+1.576*Math.sin(time*2.892+j*.641)**2)
     }
   }
   if(m.materials.glow)m.materials.glow.emissiveIntensity=.57+.18*Math.cos(time*2.9)+hold*.42+tick*.71*r+dry
   if(m.materials.trigger)m.materials.trigger.emissive.setRGB(press*.424+tick*.13,press*.072,0)
   cameo(m,time,tap,tick,birth,kick,turned,nudge,r)
   flash(age)
 }
 function flash(age){
   if(!reduced&&age<=91){
     const port=m.mouths[order%m.mouths.length]
     m.body.updateMatrixWorld()
     light.position.copy(m.body.worldToLocal(port.localToWorld(new V(-.382,0,0))))
     light.intensity=power*(1-age/92)**2*[4.11,3.96,4.26,6.19,2.88,3.51,6.82,5.92,3.49,3.5,4.67,6.42][i*2+m.skin]
     light.color.set('#'+m.style.colors[7])
   }else light.intensity=0
 }
 return {pull,animate,flip:now=>skinAt=now,empty:now=>empty=now,
   load:(a,d)=>{load=a;duration=d},egg:now=>egg=now,
   push:v=>{swing+=v*4.12},
   flash:()=>power}
}
