// Original mechanical foley. The real time player and the offline film use the same instrument and event log.
import {resonances} from './resonance'
// Acoustic identity per gun and skin. Values describe resonance, pitch centre,
// tail length and surface presence for the procedural instrument.
const profiles=[
 {gain:.92,pitch:1.02,tail:.82,surface:1.02},{gain:.98,pitch:.91,tail:1.12,surface:.94},
 {gain:.95,pitch:1.14,tail:.93,surface:.86},{gain:.9,pitch:.78,tail:1.28,surface:.82},
 {gain:.94,pitch:1.27,tail:.78,surface:1.09},{gain:.91,pitch:.88,tail:1.18,surface:.9},
 {gain:.9,pitch:.69,tail:1.38,surface:.96},{gain:.98,pitch:.81,tail:1.17,surface:1.02},
 {gain:.88,pitch:1.23,tail:1.05,surface:.87},{gain:.95,pitch:.97,tail:1.25,surface:1.1},
 {gain:.93,pitch:1.04,tail:1.32,surface:.94},{gain:.89,pitch:.84,tail:1.47,surface:1.04}
]
// Measured with matched short text, full loads and continuous 100-grapheme runs.
// Controls for relative balance after the character of each exciter has been set.
const calibrate={
 shot:[1,.884,1.38,.936,1.16,1.054,.923,.975,.943,1.02,.818,1.14],
 land:[.78,.849,1.16,1.02,1.21,1.1,1.18,.998,.989,1.173,.944,1.067],
 fill:[1.35,.786,.824,.783,1.18,1.14,1.374,1.34,1.02,1.044,1.21,1.29],
 story:[3.72,.857,.576,1.16,1.516,1.751,2.84,.976,1.863,.814,1.15,1.724]
}
export function instrument(ctx){
 const material=resonances(ctx),realtime=typeof ctx.startRendering!=='function'
 const master=ctx.createGain(),noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.82),ctx.sampleRate),f=noise.getChannelData(0)
 let seed=971625
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>9)/8388608
 for(let i=0;i<f.length;i++)f[i]=2*rand()-1
 const busses=[.58,.91,1,.75].map(x=>{const b=ctx.createGain();b.gain.value=x;b.connect(master);return b})
 const curve=new Float32Array(4097),clip=ctx.createWaveShaper()
 for(let i=0;i<curve.length;i++)curve[i]=.931*Math.tanh(1.24*(i/2048-1))
 // Take the edge off the tiny springs when a long line is played on phone speakers.
 const soft=ctx.createBiquadFilter()
 soft.type='highshelf';soft.frequency.value=4100;soft.gain.value=-3.4
 const sub=ctx.createBiquadFilter()
 sub.type='highpass';sub.frequency.value=36;sub.Q.value=.65
 clip.curve=curve;master.gain.value=1.28;master.connect(sub);sub.connect(soft);soft.connect(clip)
 const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-3;limiter.knee.value=8;limiter.ratio.value=4;limiter.attack.value=.002;limiter.release.value=.18
 const outlet=ctx.createGain()
 clip.connect(limiter);limiter.connect(outlet);outlet.connect(ctx.destination)
 let silent=false
 function gate(value){
    if(silent===!value)return
    silent=!value
    const g=outlet.gain,t=ctx.currentTime
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t)
    else{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t)}
    g.linearRampToValueAtTime(value,t+(value?.004:.014))
 }
 const pool=new Set()
 let prev=0,lastShot=-1,highWater=0
 // A separate release envelope lets future starts be cancelled without an audio
 // click and without muting the first sound of the newly selected skin.
 function release(node){
    if(!node||!pool.delete(node))return
    const at=ctx.currentTime,g=node.cut.gain
    g.setValueAtTime(1,at);g.linearRampToValueAtTime(0,at+.009)
    try{node.stop(at+.011)}catch{}
 }
 function stop(tag){
    for(const node of pool)if(!tag||node.tag===tag)release(node)
    if(realtime&&!pool.size)gate(0)
 }
 function voice(src,end,bus,name,clean){
    if(realtime&&pool.size>=52){
      if(bus===3)return false
      let old
      for(let v of pool)if(v.tail){old=v;break}
      release(old||pool.values().next().value)
    }
    const cut=ctx.createGain()
    src.cut=cut;src.tag=name;src.tail=bus===3
    end.connect(cut);cut.connect(busses[bus])
    pool.add(src);highWater=Math.max(highWater,pool.size)
    src.onended=()=>{pool.delete(src);cut.disconnect();clean?.();src.disconnect()}
    return true
 }
 function play(time,i,skin,name,id=0,kind='',gap=150){
   if(silent)gate(1)
   const edition=i*2+skin,profile=profiles[edition]
   let variant=(prev+1+Math.floor(rand()*4))%5
   if(name==='shot'){if(variant===lastShot)variant=(variant+1)%5;lastShot=variant}
   prev=variant
   const strong=kind!=='beat',last=kind==='last',fast=gap<126
   const h=.975+rand()*.05
   const v=(.925+rand()*.143)*profile.gain*(calibrate[name]?.[edition]??1)
   function strike(t,strength,rate=1,bus=1,which=edition){
     const at=time+t,src=ctx.createBufferSource(),g=ctx.createGain()
     src.buffer=material(which,variant)
     src.playbackRate.value=h*rate
     g.gain.value=v*strength
     src.connect(g)
     if(voice(src,g,bus,name,()=>g.disconnect()))src.start(at)
   }
   const hit=(t,f,end,life,gain,Q=0,bus=1)=>{
     const at=time+t
     const src=Q?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain()
     let fl
     if(Q){
       fl=ctx.createBiquadFilter();fl.type='bandpass';fl.Q.value=Q
       src.buffer=noise;src.connect(fl);fl.connect(g)
     }else{src.type='sine';src.connect(g)}
     const freq=(fl||src).frequency
     freq.setValueAtTime(f*h*profile.pitch,at);freq.exponentialRampToValueAtTime(end*h*profile.pitch,at+life)
     const peak=gain*v*(bus===3?profile.tail:1)
     const press=Q?Math.min(.00121,life*.08):Math.min(.00271,life*.129)
     g.gain.setValueAtTime(.00001,at);g.gain.linearRampToValueAtTime(peak,at+press)
     g.gain.exponentialRampToValueAtTime(peak*(Q?.136:.106),at+life*.442)
     g.gain.exponentialRampToValueAtTime(.00003,at+life)
     if(!voice(src,g,bus,name,()=>{g.disconnect();fl?.disconnect()}))return
     if(Q)src.start(at,rand()*.27);else src.start(at)
     src.stop(at+life+.003)
   }
   function click(t,pitch=1200,k=1,life=.048,bus=1){
     hit(t,pitch*1.81,pitch*.52,life,.44*k,1.07,bus);hit(t+.001,pitch*.586,pitch*.41,life*.69,.092*k,0,bus)
   }
   function bubble(t,pitch,k,d=.108){
     hit(t,pitch,pitch*2.37,d,.279*k,0,2);hit(t,pitch*2.48,pitch*1.11,d*.78,.19*k,2.16,2)
   }
   const paper=(t,gain=.388,len=.128)=>hit(t,3320,6650,len,gain,1.56,3)
   const thump=(t,gain=.32,base=315,dur=.167)=>{hit(t,base,base*.26,dur,gain,0);hit(t,base*2.39,base*.81,dur*.75,gain*.82,.61)}
   // Excite a tiny physical resonator. The drive can be a train of uneven impacts (teeth),
   // a brief scrape or a stretched air release. Damped bands are inharmonic.
   function surface(type,at,amount,len){
     const defs=[
       [1274,3320,.0073,7.7,.45],[486,1324,.028,4.2,.54],
       [365,2801,.0048,2.7,.76],[1210,3784,.016,6.9,.55],
       [1937,6274,.007,1.3,.64],[387,1864,.0111,3.7,.53],
       [1439,4633,.0156,7.2,.59],[357,2278,.0233,3.8,.44],
       [3022,7577,.0096,2.38,.56],[752,2214,.0247,12,.61],
       [170,821,.037,2.7,.62],[397,1529,.011,3.8,.54]
     ]
     const [lo,hi,period,q,mix]=defs[type]
     const duration=Math.min(.37,len),rate=ctx.sampleRate,span=Math.floor(duration*rate)
     if(!span||pool.size>55&&ctx instanceof AudioContext)return
     const buf=ctx.createBuffer(1,span,rate),out=buf.getChannelData(0)
     const source=ctx.createBufferSource()
     let phase=0,impact=0,friction=0,cut=0,fringe=0,slow=0,k=0,noiseIndex=Math.floor(rand()*Math.min(6386,Math.max(1,f.length-span)))
     const decay=Math.exp(-1/(period*rate*.236))
     for(let j=0;j<span;j++){
        let t=j/span,s=f[noiseIndex+j]
        if(t>=phase){
          phase=t+period*(.693+rand()*.573)/duration;impact=.48+.52*rand();k++
        }
        const drift=1+((type===2||type===3)?t*.71:-.251*t)
        const a=Math.min(.98,2*Math.sin(Math.PI*lo*drift*h/rate)),b=Math.min(1.06,2*Math.sin(Math.PI*hi*(1-.467*t)*h/rate))
        const soft=type===1||type===7||type===10
        const push=(.18+.82*impact)*s,force=push*Math.min(1,j/(rate*.00051))
        slow+=a*friction;friction+=a*(force-slow-friction/q)
        cut+=b*fringe;fringe+=b*(force-cut-fringe/Math.min(q,2.64))
        const release=(1-t)**(soft?1.67:1.31)
        out[j]=(friction*(.73+mix*.42)+fringe*(1-mix)*.58+force*.087)*release*amount*v*profile.surface
        impact*=decay
     }
     source.buffer=buf
     if(voice(source,source,3,name))source.start(time+at)
   }
   if(name==='story'){
     // One acoustic signature per moving cameo. Short, non-tonal materials and small impacts.
     switch(edition){
       case 0:
         for(let j=0;j<9;j++)hit(j*.046,310+49*j,129,.083,.134,2.06,3)
         paper(.313,.17,.219);break
       case 1:
         for(const t of [0,.074,.261,.324,.525,.579]){
           thump(t,.127,222,.123);click(t+.016,609,.526,.057)
         }
         hit(.613,1856,407,.244,.25,2.61,3);break
       case 2:
         for(let j=0;j<3;j++)bubble(.123*j,497+rand()*389,.713,.133)
         hit(.264,413,1407,.218,.248,1.17);break
       case 3:
         hit(0,282,1744,.51,.436,3.12)
         bubble(.04,257,.45,.296);bubble(.355,501,.39,.185);break
       case 4:
         paper(0,.274,.19);click(.037,1704,.851,.071)
         surface(edition,.117,.146,.204);click(.376,761,.973,.051);break
       case 5:
         surface(edition,0,.354,.313);hit(.108,1403,3163,.214,.33,3.38);click(.365,1547,.881);break
       case 6:
         for(let j=0;j<4;j++)click(j*.042,825,.52,.051)
         hit(.226,1244,256,.247,.167,4.52);click(.583,640,.821,.083);break
       case 7:
         surface(edition,0,.317,.241);thump(.28,.208,453,.104)
         paper(.483,.29,.182);click(.641,745,.894,.091);break
       case 8:
         for(const t of [0,.103,.277,.367,.506])paper(t,.154+rand()*.136,.127)
         hit(.149,3151,1293,.113,.106,6.7);break
       case 9:
         surface(edition,0,.183,.138);paper(.024,.512,.176)
         paper(.352,.404,.277);hit(.468,957,283,.165,.185,3.42);break
       case 10:
         hit(0,581,3967,.404,.38,7.22);hit(.244,3122,370,.375,.38,6.15)
         click(.482,485,1.011,.09);thump(.578,.143,258);break
       case 11:
         click(0,1142,.977,.075);surface(edition,.042,.345,.356)
         hit(.212,223,2117,.32,.252,4.52);click(.589,837,1,.12);break
     }
     return
   }
   if(name==='pick'||name==='skin'||name==='click'){
     strike(0,name==='click'?.122:.247,1.081,0)
     click(0,name==='pick'?1028:1623,.805,.067,0);if(name!=='click')click(.041,skin?552:813,.92,.08,0);return
   }
   if(name==='press'||name==='empty'){
     strike(.001,name==='press'?.154:[.219,.23,.217,.219,.212,.219,.302,.193,.174,.243,.182,.261][edition],1.246,0)
     click(0,[1343,875,736,571,2113,1452,935,662,1294,837,713,1941][2*i+skin],.77,.064,0)
     if(name==='empty')click(.063,516,.87,.095)
     else if(i===3&&!skin)hit(.012,877,1586,.106,.329,3.33)
     else if(i===3)hit(.018,301,983,.186,.377,1.84)
     return
   }
   if(name==='fill'){
     strike(.017,.207,.819,2)
     surface(edition,.012,[.214,.493,.318,.218,.373,.366,.293,.53,.243,.193,.623,.487][edition],.327)
     if(skin){
       if(i===0){
          // Sliding ticket, four rail joints, quiet release of the steam valve.
          hit(0,1680,365,.436,.441,1.7,3);paper(.026,.36,.126)
          for(let j=0;j<4;j++){click(.13+j*.092,633+j%2*308,.74,.061);thump(.139+j*.092,.137,214,.136)}
       }else if(i===1){
          hit(0,515,2500,.418,.42,3.79)
          for(let j=0;j<4;j++){let v=248+rand()*438;bubble(j*.121,v,.663,.173);hit(j*.121+.048,v*2.1,v*1.81,.159,.048,0,3)}
       }else if(i===2){
          hit(.002,1042,372,.164,.42,.652);hit(.077,3855,1451,.298,.526,1.35)
          for(let j=0;j<6;j++)click(.121+j*.033,1078,.51,.035)
       }else if(i===3){
          // Leather bellows. Opening friction is low, the pawl advances in short steps.
          hit(.001,344,1060,.411,.341,1.41);hit(.036,166,624,.46,.217,5.46)
          click(.007,451,.81,.123);for(let j=0;j<4;j++)click(.207+j*.053,611+j*44,.682,.063)
       }else if(i===4){
          thump(0,.158,413,.08);hit(.047,1714,580,.306,.331,2.87)
          for(let j=0;j<4;j++){hit(.112+j*.053,836+rand()*80,446,.061,.14,0,1);paper(.127+j*.053,.16,.053)}
       }else{
          hit(0,2600,137,.252,.36,4.07);thump(.021,.25,321,.148)
          for(let j=0;j<5;j++)click(.093+j*.057,1540+rand()*200,.65,.047,2)
       }
       return
     }
     if(i===1){hit(0,1280,208,.329,.36,2.1);for(let j=0;j<6;j++)bubble(j*.078,283+rand()*565,.57)}
     else if(i===2||i===0){paper(0,.48,.218);for(let j=0;j<5;j++)click(.126+j*.047,765+rand()*380,.55,.062)}
     else if(i===4){hit(0,2174,501,.38,.41,.83);click(.22,1244,.73)}
     else{thump(0,.23,i===5?235:441);hit(.062,530,2140,.253,.37,2.5);click(.266,912)}
     return
   }
   if(name==='lock'){
     strike(0,.281,.988)
     if(skin&&i===0)thump(.049,.224,187,.172)
     if(skin&&i===4)hit(.026,712,603,.103,.163,0,1)
     if(i===2)paper(.026,skin?.28:.43,skin?.113:.066)
     if(i===1)bubble(0,395,.63)
     click(.002,skin?943:1549,1.06);thump(.023,.19,i===5?171:429,.131);return
   }
   if(name==='egg'){
     strike(0,.213,1.116)
     if(i===1){bubble(0,360,.7);bubble(.085,802,.68);return}
     if(i===5){thump(0,.45,224,.24);return}
     if(i===4)paper(.024,.45,.36)
     click(0,885);click(.072,1941,.8);return
   }
   if(name==='land'){
     strike(.003,[.286,.274,.164,.189,.186,.178,.154,.238,.192,.183,.209,.213][edition],.821)
     surface(edition,.012,[.211,.371,.179,.216,.405,.262,.416,.485,.29,.177,.581,.453][edition],.24)
     if(skin){
       if(i===0){
         thump(0,.271,211,.214);click(.009,992,.967,.122);click(.084,642,.726,.094);hit(.082,1740,366,.263,.224,1.51,3)
       }else if(i===1){
         bubble(.026,443,.713,.151);bubble(.122,589,.36,.179);hit(.184,1690,917,.163,.061,5.47,3)
       }else if(i===2){
         thump(0,.153,267,.124);hit(.041,1764,5405,.142,.653,2.46);hit(.147,4963,2324,.14,.562,1.66)
       }else if(i===3){
         for(let j=0;j<5;j++)click(j*.029+j*j*.0034,1343-j*97,.682,.051)
         thump(.184,.239,198,.151);hit(.057,617,1055,.205,.235,4.06)
       }else if(i===4){
         hit(0,689,509,.132,.17);hit(.009,2086,1935,.123,.167,3.12);hit(.084,3422,492,.251,.478,2.24,3)
       }else{
         hit(.009,222,68,.211,.235);click(.039,1175,.642,.061);hit(.101,1538,173,.202,.263,3.31,3)
       }
       return
     }
     if(i===0){thump(0,.394,268,.183);strike(.009,.264,.79,1,5);paper(.012,.27);hit(.068,2012,1876,.147,.037,0,3)}
     if(i===1)bubble(.087,skin?604:498,.73,skin?.234:.166)
     if(i===2){hit(0,5406,1383,.152,.489,1.25);paper(.041,.23,.128);click(.131,623,.81)}
     if(i===3){hit(0,706,1412,.19,.38,4,3);click(.119,521,.85,.084)}
     if(i===4)hit(0,4741,454,.308,.47,.99,3)
     if(i===5){hit(.03,882,117,.171,.287,1.17);thump(0,.24,175,.22)}
     return
   }
   if(name!=='shot')return
   const short=gap*.001
   const single=last&&id===0
   const isolated=single?[.81,.91,1.04,1.083,1.13,1.05,1.22,1.019,1.027,1.154,1.07,.96][edition]:1
   const pow=(strong?1:.745)*(fast?(edition===6?.819:edition===7?.847:.89):1)*(last?1.045:1)*isolated
   const d=Math.min(.105,short*.623),odd=id%2===1,accent=strong&&id>0
   // The catch, material and release are separate gestures. Keep the strongest
   // contact on the frame the letter clears the muzzle. Only the end mark gets a seal.
   switch(edition){
    case 0:{  // enamel rim, two unequal pawls, return spring
      strike(0,.443*pow,odd?.954:1.06)
      hit(.003,1944,993,.041,.212*pow,1.39)
      click(.017,833,.64*pow,.031)
      if(strong)hit(.028,656,534,.085,.066,0,3)
      break
    }
    case 1:{ // a driven wheel and a lighter bogie sharing a rail joint
      const u=pow*(odd?.811:1)
      strike(0,.446*u,odd?1.194:.94)
      thump(.003,.236*u,odd?291:219,d)
      const t=Math.min(.047,short*.374)
      strike(t,.206*u,1.443,2)
      hit(t+.002,834,419,d*.81,.197*u,2.24)
      if(accent)hit(t+.019,1711,1576,.119,.033,0,3)
      break
    }
    case 2:{ // compression, short wet snap, rising pop
      const b=363+variant*58
      hit(0,1176,314,.035,.414*pow,.76)
      strike(.004,.215*pow,1.32)
      bubble(.012,b,.93*pow,d*.827)
      if(strong)bubble(.044,b*1.19,.393,.069)
      break
    }
    case 3:{ // flexing jelly and a low droplet with one fast, muffled reflection
      const b=468+variant*42
      strike(0,.39*pow,.954)
      hit(.002,b,b*.375,d*1.41,.231*pow)
      hit(.005,b*3.31,b*.958,d,.341*pow,3.19,2)
      const lag=Math.min(.047,short*.418)
      hit(lag,b*.886,b*.461,d*.71,.075*pow,0,3)
      if(strong)hit(.018,2415,748,.149,.121,5.73,3)
      break
    }
    case 4:{ // type bar makes contact before the key cap rebounds
      strike(0,.431*pow,1.072)
      hit(0,3320,1223,.021,.279*pow,1.62)
      click(.023,793,.594*pow,.029,0)
      if(id%4===3&&!last){
         paper(.018,.26,.074);strike(.049,.186,1.38,2,5)
      }
      break
    }
    case 5:{ // paper on wool felt; the ruler touches the stop after the rollers
      hit(0,2637,741,d,.471*pow,.909,2)
      strike(.007,.413*pow,1.13)
      hit(.012,458,206,d*.87,.133*pow)
      if(strong){hit(.029,1629,983,.056,.248,2.2);strike(.034,.135,1.47,3)}
      break
    }
    case 6:{ // two independent shutter curtains, the second is heavier
      const lag=Math.min(.047,short*.381)
      strike(0,.285*pow,1.108)
      hit(.001,3430,1305,.035,.242*pow,1.24)
      strike(lag,.419*pow,.864,2)
      hit(lag,1275,328,.046,.348*pow,1.04)
      if(strong)thump(lag+.004,.158,473,.092)
      break
    }
    case 7:{ // leather folds, catch, escapement; one rewind on land
      hit(0,449,1473,d*1.3,.349*pow,1.22)
      strike(.002,.424*pow,1.121)
      const t=Math.min(.064,short*.399)
      click(t,973,.889*pow,.057);thump(t+.004,.181*pow,331,d*.85)
      if(accent)hit(t+.02,1956,873,.106,.176,3.12,3)
      break
    }
    case 8:{ // upper silk petals and lower stretched skin alternate with the exit
      if(odd){
        thump(0,.36*pow,281,d*1.29)
        hit(.004,609,279,d,.303,.694)
        strike(.002,.295*pow,.83,1,7)
      }else{
        strike(0,.411*pow,1.18)
        paper(.005,.288*pow,d*.861);paper(.026,.145*pow,d*.723)
        hit(.005,1438,675,d*.59,.097*pow)
      }
      break
    }
    case 9:{ // hollow cane, two different lengths; air through the leaves
      strike(0,.423*pow,odd?.846:1.214)
      hit(.002,odd?581:841,odd?486:739,d,.117*pow)
      hit(.017,4372,1581,d,.269*pow,1.46,3)
      if(strong)paper(.032,.166,.071)
      break
    }
    case 10:{ // cone to wood coupling; warm midrange survives phone playback
      strike(0,.364*pow,odd?.965:1.025)
      thump(.002,.249*pow,213,d*1.46)
      hit(.003,699,274,d*1.23,.447*pow,.841,2)
      if(strong)hit(.009,1264,339,.143,.234,1.69,3)
      break
    }
    case 11:{ // short relay, tape slips against roller, level falls before next key
      strike(0,.423*pow,1.15)
      click(0,1841,.792*pow,.041)
      hit(.005,409,132,d*.798,.201*pow)
      hit(.011,1195,255,d*.82,.256*pow,1.16,2)
      if(strong){
         hit(.027,2158,1311,.051,.223,2.42,3)
         hit(.044,1882,1321,.035,.114,3.51,3)
      }
      break
    }
   }
 }
 return {play,stop,stats:()=>({active:pool.size,highWater})}
}
export function sound(){
 let ctx,player,on=false
 function toggle(){
   if(!on){
     try{ctx??=new AudioContext({latencyHint:'interactive'});player??=instrument(ctx);ctx.resume().catch(()=>{});on=true}catch{on=false}
   }else{player?.stop();on=false}
   return on
 }
 return {toggle,stop:tag=>player?.stop(tag),get on(){return on},
   play(...args){if(on&&!document.hidden){if(ctx.state==='suspended')ctx.resume().catch(()=>{});player.play(ctx.currentTime,...args)}},
   latency:()=>ctx?{sampleRate:ctx.sampleRate,base:ctx.baseLatency,output:ctx.outputLatency,...player?.stats()}:null}
}
export async function soundtrack(events,seconds){
 const ctx=new OfflineAudioContext(1,Math.ceil(seconds*44100),44100),p=instrument(ctx)
 for(const [ms,...args] of events)p.play(ms*.001,...args)
 const data=await ctx.startRendering()
 const out=new Int16Array(data.length),samples=data.getChannelData(0)
 for(let j=0;j<samples.length;j++)out[j]=Math.round(Math.max(-.99,Math.min(.99,samples[j]))*32767)
 let r='',q=new Uint8Array(out.buffer)
 for(let i=0;i<q.length;i+=24576)r+=String.fromCharCode(...q.subarray(i,i+24576))
 return btoa(r)
}
