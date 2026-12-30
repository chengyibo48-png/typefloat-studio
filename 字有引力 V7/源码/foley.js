// Original mechanical foley. The real time player and the offline film use the same instrument and event log.
const voices=[3011,3277,2441,2832,3759]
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
export function instrument(ctx){
 const master=ctx.createGain(),noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.82),ctx.sampleRate),f=noise.getChannelData(0)
 let seed=971625
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>9)/8388608
 for(let i=0;i<f.length;i++)f[i]=2*rand()-1
 const busses=[.58,.91,1,.77].map(x=>{const b=ctx.createGain();b.gain.value=x;b.connect(master);return b})
 // A soft, zero look-ahead output stage keeps impulse starts aligned with the picture.
 const curve=new Float32Array(4097),clip=ctx.createWaveShaper()
 for(let i=0;i<curve.length;i++)curve[i]=.913*Math.tanh(1.28*(i/2048-1))
 clip.curve=curve;master.gain.value=.76;master.connect(clip)
 const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-3;limiter.knee.value=8;limiter.ratio.value=4;limiter.attack.value=.002;limiter.release.value=.18
 clip.connect(limiter);limiter.connect(ctx.destination)
 const pool=new Set()
 let prev=0,lastShot=-1
 function stop(){
   for(let node of pool){try{node.stop()}catch{}}
   pool.clear()
 }
 function play(time,i,skin,name,id=0,kind='',gap=150){
   const edition=i*2+skin,profile=profiles[edition]
   let variant=(prev+1+Math.floor(rand()*4))%5
   if(name==='shot'){if(variant===lastShot)variant=(variant+1)%5;lastShot=variant}
   prev=variant
   const strong=kind!=='beat',last=kind==='last',fast=gap<126,stamp=voices[variant],h=(.971+rand()*.058),v=(.871+rand()*.242)*profile.gain
   const hit=(t,f,end,life,gain,Q=0,bus=1)=>{
     const at=time+t
     if(pool.size>=54&&ctx instanceof AudioContext){if(bus===3)return;const old=[...pool].find(x=>x.tail)||pool.values().next().value;old.stop();pool.delete(old)}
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
     src.tail=bus===3
     g.connect(busses[bus]);if(Q)src.start(at,rand()*.27);else src.start(at)
     src.stop(at+life+.003);pool.add(src)
     src.onended=()=>{pool.delete(src);g.disconnect();fl?.disconnect();src.disconnect()}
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
     source.buffer=buf;source.tail=true;source.connect(busses[3])
     source.onended=()=>{source.disconnect();pool.delete(source)};pool.add(source);source.start(time+at)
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
     click(0,name==='pick'?1028:1623,.805,.067,0);if(name!=='click')click(.041,skin?552:813,.92,.08,0);return
   }
   if(name==='press'||name==='empty'){
     click(0,[1343,875,736,571,2113,1452,935,662,1294,837,713,1941][2*i+skin],.77,.064,0)
     if(name==='empty')click(.063,516,.87,.095)
     else if(i===3)hit(.026,607,1326,.157,.307,3.33)
     return
   }
   if(name==='fill'){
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
     if(skin&&i===0)thump(.049,.224,187,.172)
     if(skin&&i===4)hit(.026,712,603,.103,.163,0,1)
     if(i===2)paper(.026,skin?.28:.43,skin?.113:.066)
     if(i===1)bubble(0,395,.63)
     click(.002,skin?943:1549,1.06);thump(.023,.19,i===5?171:429,.131);return
   }
   if(name==='egg'){
     if(i===1){bubble(0,360,.7);bubble(.085,802,.68);return}
     if(i===5){thump(0,.45,224,.24);return}
     if(i===4)paper(.024,.45,.36)
     click(0,885);click(.072,1941,.8);return
   }
   if(name==='land'){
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
     if(i===0){thump(0,.26,208,.197);paper(.012,.27);hit(.064,2012,1876,.167,.054,0,3)}
     if(i===1)bubble(.087,skin?604:498,.73,skin?.234:.166)
     if(i===2){for(let j=0;j<7;j++)paper(j*.015,.23+rand()*.13,.062);click(.138,573,.8)}
     if(i===3){hit(0,liv(706),1412,.19,.38,4,3);click(.119,521,.85,.084)}
     if(i===4)hit(0,4741,454,.308,.47,.99,3)
     if(i===5)thump(0,.24,175,.22)
     return
   }
   function liv(z){return skin?z*.73:z}
   const d=Math.min(.097,gap*.000609),pow=strong?1:.715
   surface(edition,.001,[.218,.613,.19,.202,.468,.323,.442,.619,.449,.23,.684,.521][edition]*pow,Math.min(gap*.000669,[.087,.156,.097,.158,.07,.091,.138,.163,.138,.091,.144,.12][edition]))
   if(i===3&&strong)surface(edition,.049,skin?.48:.367,.084)
   if(i===2&&!skin&&strong)hit(.025,2794,2642,.132,.057,0,3)
   if(skin){
     const u=pow*.92
     if(i===0){
       click(0,stamp*.284,u,d*.76);thump(.006,.209*u,189+variant*21,d*1.05)
       if(strong||!fast)hit(.011,872,217,d*.91,.376*u,1.26,2)
       if(strong)click(.054,852,.763,.067)
     }else if(i===1){
       const b=252+variant*48
       bubble(0,b,u,d*1.1);hit(.004,b*3,b*1.23,d,.316*u,3.52,2)
       if(strong){hit(.022,1454,2333,.123,.062,0,3);bubble(.066,b*1.66,.446,.165)}
     }else if(i===2){
       hit(0,1253,396,d*.834,.469*u,.61)
       thump(.004,.252,299+variant*39,d*.861)
       hit(.012,3691,1892,d*.56,.344,1.218)
       if(strong)paper(.017,.313,.089)
     }else if(i===3){
       click(0,stamp*.317,u,d*.549);hit(.005,1140,266,d*.852,.362,.861)
       thump(.014,.151,219+variant*17,d*.842)
       if(strong){hit(.013,387,970,.163,.313,2.15);click(.075,1219,.93,.072)}
     }else if(i===4){
       const b=(id%2?524:803)+variant*19
       hit(0,b,b*.784,d,.212*u);hit(.001,b*3.14,b*1.96,d*.74,.241*u,4.25)
       click(.002,b,.711,d*.75);if(strong)hit(.03,1911,584,.138,.217,1.55,3)
     }else{
       click(0,stamp*.716,u*.914,d*.571)
       thump(.003,.34*u,279+variant*15,d*1.035)
       hit(.005,989,297,d*.872,.361,.83,2)
       if(strong)hit(.041,417,127,.129,.22,1.84,3)
     }
     return
   }
   if(i===0){
     click(0,stamp*.532,pow*1.32,d*.68)
     hit(.012,1950,1295,d*.63,.137*pow,1.72,2)
     if(strong)thump(.006,.255,skin?216:324,.129)
     if(skin)hit(.007,672,221,.077,.225,.613,2)
   }else if(i===1){
     const base=(strong?328:446)+variant*79
     bubble(0,base,pow,skin?d*1.22:d)
     if(strong)thump(.003,.19,242,.153)
     if(!fast&&skin)hit(.029,base*1.47,base*1.93,.117,.06,0,3)
   }else if(i===2){
     click(0,stamp*.74,skin?.81:1.3,d*.79)
     thump(.005,skin?.211:.171,skin?254:441,d*.84)
     if(id%4===3&&!last){paper(.021,.38,.09);click(.067,541,.84)}
     else if(!fast)paper(.026,.134,.036)
   }else if(i===3){
     click(0,liv(stamp*.83),.91,d*.61)
     hit(.005,1323,364,d,.372,.77,2)
     if(strong){click(.046,liv(1028),1.18,.086);thump(.049,.167,427,.152);hit(.045,2918,650,.099,.41,2.31,3)}
   }else if(i===4){
     if(id%2){thump(0,.32,skin?369:262,d*1.32);hit(0,738,419,d,.287,.62)}
     else{hit(0,variant*123+1172,skin?567:994,d*.89,.124,0,2);click(.004,skin?946:1647,.94,d*.65);paper(.005,.26,d*.65)}
   }else{
     thump(0,.415*pow,skin?256:185,d*1.21)
     hit(0,511+variant*61,skin?337:247,d,.535,.82,2)
     if(strong)hit(.006,1413,473,.147,.313,skin?1.8:.67,3)
     if(skin)click(.01,1893,.52,.058)
   }
 }
 return {play,stop}
}
export function sound(){
 let ctx,player,on=false
 function toggle(){
   if(!on){
     try{ctx??=new AudioContext({latencyHint:'interactive'});player??=instrument(ctx);ctx.resume().catch(()=>{});on=true}catch{on=false}
   }else{player?.stop();on=false}
   return on
 }
 return {toggle,stop:()=>player?.stop(),get on(){return on},
   play(...args){if(on&&!document.hidden){if(ctx.state==='suspended')ctx.resume().catch(()=>{});player.play(ctx.currentTime,...args)}},
   latency:()=>ctx?{sampleRate:ctx.sampleRate,base:ctx.baseLatency,output:ctx.outputLatency}:null}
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
