// Damped toys driven by impulses. Time in milliseconds at the interface.
// Solve analytically for x'' + 2 ζ ω x' + ω² x = 0 between any two impulses.
// This preserves residual velocity at 30 Hz, 60 Hz and irregular RAF cadence.
export function resonator(period,loss,limit=1.12){
 const a=2*Math.PI/period, lambda=loss*a
 const firstPeak=Math.atan2(a,lambda)/a
 const initial=a*Math.exp(firstPeak*lambda)/Math.sin(firstPeak*a)
 let t0=-1,u=0,v=0
 function at(t){
    if(t0===-1){t0=t;return 0}
    const dt=t-t0
    if(dt>0){
      const r=Math.exp(-lambda*dt),c=Math.cos(a*dt),s=Math.sin(a*dt)
      const e=(v+lambda*u)/a
      const next=r*(u*c+e*s)
      v=r*a*(e*c-u*s)-lambda*next
      u=next;t0=t
    }
    if(Math.abs(u)<1e-7&&Math.abs(v)<1e-8)u=v=0
    return limit*Math.tanh(u/limit)
 }
 function hit(t,amount){at(t);v+=initial*amount}
 return {at,hit}
}
export const half=(ms,d)=>ms<=0||ms>=d?0:Math.sin(Math.PI*ms/d)
export const ease=t=>t<=0?0:t>=1?1:.5-.5*Math.cos(Math.PI*t)
export function arch(t,up,stay,fall){
 return t<=0||t>up+stay+fall?0:t<up?ease(t/up):1-ease((t-up-stay)/fall)
}
// Track separate impulses. A fast paragraph must never cancel a bell, a
// petal, or a tail which has not yet returned from the previous character.
export function impulses(){
 const hits=[]
 function add(t,n,p,kind){hits.push({t,n,p,kind});if(hits.length>20)hits.shift()}
 function wave(now,start,up,stay,down,parity=-1,period=2){
   let pressure=0
   for(let j=hits.length-1;j>=0;j--){
     const h=hits[j],dt=now-h.t-start
     if(dt>up+stay+down)break
     if(parity<0||h.n%period===parity)pressure+=arch(dt,up,stay,down)*h.p
   }
   return Math.min(pressure,1.13)
 }
 return {add,wave}
}
// The last held pose is blended out against the moving idle pose. Never
// rewind absolute animation time when touching another control.
const collections=[
 ['Courier','Propeller'],['LocalTrain'],['Fry','Caudal'],['Medusa'],
 ['Loupe'],['Compass'],['ShadowDisk'],['DarkSlide'],['Butterfly','Lep'],
 ['Crane','Quill','Underwing'],['Tuner','Bak'],['Cassette','Fader']
]
export function storyMotion(m){
 const keys=collections[m.i*2+m.skin]
 const parts=Object.entries(m.arms).filter(([name])=>keys.some(p=>name.startsWith(p))).map(([,o])=>[o,o.position.clone(),o.quaternion.clone(),o.scale.clone()])
 let stop=-9999
 function fade(now){
    for(const [o,p,q,s] of parts){p.copy(o.position);q.copy(o.quaternion);s.copy(o.scale)}
    stop=now
 }
 function settle(now){
    const u=1-ease((now-stop)/166)
    if(u>0)for(const [o,p,q,s] of parts){
       o.position.lerp(p,u);o.quaternion.slerp(q,u);o.scale.lerp(s,u)
    }
 }
 return {fade,settle}
}
