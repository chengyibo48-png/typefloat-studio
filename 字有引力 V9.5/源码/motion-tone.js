// Small material accents. The flex of a cone, skin or vessel changes
// pitch while the material relaxes. Each impulse ends without a steady tone.
// [centre Hz, spread, decay in ms, initial bend, three mass ratios, follow-through]
const body=[
 [574,.19,27,.19,[1,1.53,2.31],.55],  // a rubber seal springing off a letter
 [342,.14,35,.06,[1,1.84,2.37],.44],  // weight on a timber sleeper
 [778,.26,22,-.34,[1,1.93,2.7],.82],  // small thin soda film
 [479,.22,39,-.35,[1,1.71,2.06],.73], // oscillating water bell
 [460,.19,24,.13,[1,1.51,2.64],.63],  // platen pad
 [690,.24,21,-.07,[1,1.64,2.12],.46], // flexing stylus
 [796,.11,49,.023,[1,2.09,2.79],.39], // lens glass
 [318,.18,39,.16,[1,1.54,2.27],.47],  // bellows
 [814,.154,51,.045,[1,1.48,2.26],.54], // enamel petals
 [549,.069,39,.08,[1,1.97,2.95],.47],// two bamboo pipes
 [299,.175,45,.11,[1,1.69,2.38],.5], // cone in a wooden case
 [405,.215,41,-.12,[1,1.49,2.12],.58]// tape roller
]
export function flex(e,group,take,stroke,S){
 const [centre,spread,decay,bend,modes,answer]=body[e]
 const wet=e===2||e===3,glass=e===6||e===8
 const link=group===7,end=group===1,rest=group===2,air=group===6
 const f=centre*(e===9&&take%2?.798:1)*S(1-spread,1+spread)
 const n=decay*S(.84,1.15)
 const d=bend*S(.68,1.22)
 const focus=[.77,.73,1.03,.95,.62,.52,.83,.68,.91,.88,.76,.91][e]
 if(group===0||link||rest){
   const offset=S(1,7)+(link?S(3,11):0)
   const lift=link?S(.91,1.23):rest?.88:1
   stroke(offset,f*lift,n*(link?.73:1),focus*S(.79,1.14),link?d*.64:d,modes,wet?4:link?9:5)
   if((!link&&!rest&&take%4!==2)||wet&&take%2===0){
     const lift=wet?S(1.34,1.71):glass?S(1.12,1.39):S(.8,1.36)
     stroke(offset+S(28,66),f*lift,n*.59,focus*answer*S(.49,.93),d*.64,modes,6)
   }
 }else if(air){
   stroke(S(35,57),f*(wet?1.24:1.04),n*1.73,.51,d*.3,modes,23)
 }else if(end){
   stroke(S(1,7),f*(wet?.93:.86),n*1.41,.88*focus,d,modes,10)
   stroke(S(67,118),f*(wet?1.46:glass?1.16:.7),n*1.09,answer*.77,d*.55,modes,12)
 }else{
   // Seat and rebound at unequal distances inside the chamber.
   const length=group===4?448:group===3?212:78
   stroke(5,f*.84,n*1.07,.76*focus,d*.85,modes,9)
   stroke(length+S(-16,14),f*1.11,n,.73,d*.64,modes,7)
   if(wet||glass)stroke(length+S(57,83),f*1.4,n*.77,.29,d*.72,modes,11)
 }
}
