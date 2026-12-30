import {clamp,E,mix,sat,pi} from './loader'
// A glyph clears the exit along its actual projected tangent. The capture
// field then bends it into an open lane just outside the printed line.
// The two percentages are measured relative to the entire travel time.
const profiles=[
//  short  long    kick  gate  buoyancy  entry tilt   ring-down
   [570,396,1.03,.292,.257,.49,.71], // postal cancellation
   [551,397,.831,.315,.122,.31,.26], // steady coupling and joint
   [671,442,.628,.319,.424,.49,1.06],
   [742,468,.706,.352,.316,.41,.69],
   [436,336,.413,.297,.032,.08,0],
   [482,354,.449,.326,.065,.12,0],
   [554,381,.929,.278,.066,.096,0],
   [649,437,.919,.308,.119,.199,.125],
   [613,419,.871,.314,.397,.761,.45],
   [581,401,.784,.354,.262,.418,.14],
   [663,435,.866,.286,.261,.203,.713],
   [536,361,.748,.269,.165,.14,.164]
]
export function duration(edition,n,index,jitter){
 const v=profiles[edition]
 const ms=mix(v[0],v[1],E((n-9)/25))
 // The two wheel sounds alternate, but each pair moves at the same rate.
 return ms+(edition===1?11*(Math.floor(index/2)%2):jitter*17)
}
export const tumble=p=>profiles[p][5]
export function rebound(p,sec){
 if(sec<=0||sec>.59)return 0
 const height=profiles[p][6]
 if(!height)return 0
 if(p===10)return height*Math.sin(pi*sat(sec/.223))*Math.exp(-4.8*sec)
 return Math.abs(Math.sin((p%2?23:20)*sec))*Math.exp(-10*sec)*height
}
export function pathFor(q,art,x0,y0,aim,w,h,portrait,top,bottom,reduced){
 if(reduced)return t=>({x:q.tx+7*(1-sat(t)),y:q.ty+5*(1-sat(t))})
 const p=q.palette,branch=q.i%2?-1:1,profile=profiles[p],long=art.units.length>12
 const len=Math.min(w*.286,h*.262),r=art.region
 const side=art.east&&!portrait?-1:1
 const dx=aim.x,dy=aim.y
 const accel=len*(.718+q.kick*.173)*profile[2]
 const fork=profile[4]*(p===8||p===9?branch:p===2||p===3?1:q.lobe)
 const port=profile[3],stretch=len*(long?.436:portrait?.725:1)
 const high=Math.min(h-top-14,h-8),low=bottom+14
 const target=portrait?r.y-r.height*.5:r.x+r.width*.521*side
 const curve=mix(q.lobe,branch,.43)
 return t=>{
    const phase=sat(t),tail=sat((phase-.72)/.28)
    const u=phase+.28*tail*tail*(1-tail),v=1-u
    // Evaluate a smooth, skin-specific propulsion profile. Deceleration
    // vanishes at the destination, keeping final lines perfectly static.
    const fly=u*u*(3-2*u),gate=E(u/port),b=4*u*v,z=b*v
    let along=fly,arc=stretch*fork,wobble=0
    switch(p){
      case 0:along+=.043*Math.sin(2*pi*u)*b;arc*=1-.53*u;break
      case 1:along+=.036*Math.sin(4*pi*u)*b;arc=stretch*(.044+.027*(q.i%2));break
      case 2:arc*=1.18-.603*u;wobble=.099*stretch*Math.sin(u*7.3+q.i)*b;break
      case 3:arc*=.75+.47*u;wobble=.14*stretch*Math.sin(u*5.46+q.i*.88)*b;break
      case 4:along=1-v**2.342;arc=0;break
      case 5:along=.921*E(u/.748)+.079*E((u-.795)/.205);arc=-.027*stretch;break
      case 6:arc*=.518;break
      case 7:arc*=(.664+.41*u);break
      case 8:arc*=1.04+.134*Math.cos(2.7*u);break
      case 9:arc*=.86;wobble=.038*stretch*Math.sin(8.41*u)*b;break
      case 10:arc=stretch*.238*Math.sin(pi*u*3.21)*v;break
      case 11:arc=stretch*.209*Math.sin(pi*u*4.31)*v*v;along=1-v**2.35;break
    }
    along=sat(along)
    if(long){
       // The current line is approached from below, then the moving
       // character settles onto its baseline. The mouth stays a clear,
       // independent source, even when the text contains 100 graphemes.
       const glide=1-(1-sat((u-.034)/(port+.14)))**2
       const settle=sat((u-port*.661)/(1-port*.661))
       const ease=settle*settle*(3-2*settle)
       const lead=(p===4||p===11)?.46:p===5?.266:.19
       const capture=mix(ease,along,lead)
       const lift=clamp(r.size*.974,20,66)*(1+.24*curve)
       const lane=clamp(q.ty-lift,low,high)
       const guided=portrait?target+clamp(arc*.347,-32,32):lane
       const mid=portrait?q.tx+curve*len*.329:target+branch*len*.071
       const shot=z*v*accel*(portrait?.664:.682)
       return {x:mix(mix(x0,mid,glide),q.tx,capture)+shot*dx+gate*wobble*v,
               y:mix(mix(y0,guided,glide),q.ty,capture)+shot*dy+gate*b*(arc*.638+wobble*.41)}
    }
    const release=z*accel*(portrait?.631:q.row>0?.67:.824)
    const lower=q.row>0&&p!==8&&p!==9&&p!==4&&p!==5?Math.max(0,y0-q.ty)*.291:0
    const lift=arc*(.783+.43*u)-lower
    const x=mix(x0,q.tx,along)+release*dx+gate*(wobble+(portrait?b*stretch*curve*.27:0))
    const y=mix(y0,q.ty,along)+release*dy+gate*b*(lift+(portrait?0:wobble*.471))
    return {x,y}
 }
}
