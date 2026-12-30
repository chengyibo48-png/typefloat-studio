// A different physical impulse for each skin. The exciter (teeth, cloth, hinge,
// membrane) excites an inharmonic resonator bank. Times are ms, decays are e-folds.
// Never play tonal sequences. Values are the audible surface, not pitch classes.
// [duration, attack, air LP, rubbing, impacts [time,strength], body [Hz, decay, level]]
const surfaces=[
 [98,.33,8200,.23,[[0,1],[5,.52],[21,.36]],[[817,15,.63],[2161,9,.72],[3770,5,.46],[308,18,.27]]],
 [132,.76,4100,.28,[[0,1],[9,.56],[36,.33]],[[147,32,.85],[412,19,.62],[953,23,.39],[1623,8,.37]]],
 [105,1.4,3500,.51,[[0,.42],[8,1],[22,.18]],[[560,13,.7],[992,9,.56],[2194,8,.25],[277,19,.54]]],
 [161,2.6,1950,.68,[[0,.63],[4,.41],[19,.22]],[[242,28,.89],[368,22,.38],[811,17,.32],[1656,10,.14]]],
 [79,.24,7050,.21,[[0,1],[4,-.42],[18,.33]],[[604,7,.75],[1624,13,.83],[3206,5,.45],[4598,6,.29]]],
 [122,1.5,2770,.85,[[0,.83],[13,.53],[24,.31],[44,.16]],[[251,15,.89],[548,19,.7],[1109,8,.36],[1718,8,.14]]],
 [99,.29,7630,.37,[[0,.86],[6,-.55],[16,.38]],[[1340,13,.59],[475,15,.65],[2943,7,.53],[4353,6,.21]]],
 [152,1.18,3200,.62,[[0,.35],[17,.78],[31,.38]],[[167,27,.84],[543,14,.66],[867,21,.36],[1916,15,.27]]],
 [141,2.12,5790,.92,[[0,.41],[11,.34],[32,.25]],[[371,17,.41],[1382,17,.35],[2629,11,.32],[3337,12,.17]]],
 [135,.57,5230,.35,[[0,.86],[9,-.47],[16,.15]],[[472,19,.56],[781,24,.89],[1578,12,.3],[2640,14,.27]]],
 [197,1.71,2760,.48,[[0,1],[19,.33],[46,.21]],[[117,43,.88],[179,36,.54],[357,32,.42],[679,19,.25]]],
 [122,.61,4400,.44,[[0,.75],[7,.37],[17,-.33]],[[192,17,.95],[456,18,.35],[934,16,.38],[2074,11,.43]]]
]
function model(ctx,index,variation){
 const [len,attack,cutoff,rub,spikes,tones]=surfaces[index],sr=ctx.sampleRate
 // Each edition gets its own damping signature. The values are intentionally
 // different from the visual palette: skins can be bright or dark on screen,
 // while the audio identity is shaped by how quickly its tiny resonator loses
 // high-frequency energy. This keeps the contact foley warm without flattening
 // the twelve mechanical personalities.
 const mellow=[.91,.77,.86,.72,.95,.8,.68,.76,.9,.83,.73,.79][index]
 const attackScale=[1.08,1.2,1.12,1.29,1.03,1.17,1.33,1.21,1.06,1.14,1.26,1.19][index]
 const dampedCutoff=cutoff*mellow
 const dampedAttack=attack*attackScale
 let seed=173771+index*1973+variation*3691
 const hash=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
 const length=Math.ceil(sr*len*.001),buf=ctx.createBuffer(1,length,sr),out=buf.getChannelData(0)
 const grains=spikes.map(([ms,impulse])=>[Math.round(ms*.001*sr*(.91+.17*hash())),impulse*(.92+.14*hash())])
 let indexGrain=0,m=0,n=0,pressure=0,o=0,rolling=0,energy=0
 const s=1-Math.exp(-Math.PI*dampedCutoff*2/sr),high=1-Math.exp(-Math.PI*640*2/sr)
 const falling=Math.exp(-1000/(sr*dampedAttack*2.16))
 const bands=tones.map(([hz,decay,amp])=>{
    const r=Math.exp(-1000/(decay*sr)),w=2*Math.PI*hz*(.984+.031*hash())/sr
    return {c:2*r*Math.cos(w),b:-r*r,f:Math.sin(w)*amp,a:0,z:0}
 })
 for(let j=0;j<length;j++){
    const age=j/length,t=j/sr
    let force=0
    if(indexGrain<grains.length&&j>=grains[indexGrain][0]){
       force=grains[indexGrain++][1];pressure+=Math.abs(force)
    }
    const air=2*hash()-1
    n+=s*(air-n);m+=high*(n-m)
    pressure*=falling
    rolling+=(hash()-.5-rolling)*.067
    const cloth=(n-m)*(pressure*.75+(.61+1.4*rolling)*rub*(1-age)**1.35)
    o+=s*(cloth-o)
    const x=force+o*(.063+rub*.077)
    let v=.93*o
    for(const a of bands){
       const q=a.c*a.a+a.b*a.z+a.f*x
       a.z=a.a;a.a=q;v+=q
    }
    const y=v*Math.min(1,t*1000/dampedAttack)*Math.min(1,(1-age)*4.1)
    out[j]=y;energy+=y*y
 }
 const scale=.198/Math.max(.01,Math.sqrt(energy/length))
 for(let j=0;j<length;j++)out[j]=Math.tanh(out[j]*scale)
 return buf
}
export function resonances(ctx){
 const samples=new Map()
 return function sample(index,variation){
   const key=index*4+variation%4
   if(!samples.has(key))samples.set(key,model(ctx,index,variation%4))
   return samples.get(key)
 }
}
