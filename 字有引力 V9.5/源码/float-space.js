// A signed distance to each supporting edge of the actual model window.
// All dimensions are local; rotating or zooming the camera does not
// change these constraints.
export function supports(w,inset=0){
 const a=w.outline,edges=[]
 for(let i=0;i<a.length;i++){
   let u=a[i],v=a[(i+1)%a.length],dx=v[0]-u[0],dy=v[1]-u[1],len=Math.hypot(dx,dy)
   if(len<1e-6)continue
   let x=-dy/len,y=dx/len,d=(u[0]-w.x)*x+(u[1]-w.y)*y
   if(d>0){x=-x;y=-y;d=-d}
   if(d>-.01)continue
   edges.push({x,y,d:d+inset})
 }
 return edges
}
export function randomStream(text,edition,iteration){
 let a=1664525*edition+1013904223*(iteration+7)
 for(const c of text)a=Math.imul((a^c.codePointAt(0))>>>0,1664525)+1013904223
 return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}
}
export function clearance(edges,x,y){
 let m=Infinity
 for(const e of edges)m=Math.min(m,x*e.x+y*e.y-e.d)
 return m
}
// The staggered second arrangement allows long paragraphs to use both
// shoulders of the curved sound cabinet. Short labels retain reading order.
export function berths(n,w,walls,i,rnd){
 const area=w.w*w.h*(w.shape==='arch'?.736:w.shape==='oval'?.765:.945)
 const span=Math.min(Math.sqrt(area/Math.max(1,n)*.693),w.h*.635,[.644,.968,.634,.638,.881,.733][i])
 const cy=w.shape==='arch'?-.081*w.h:0
 let rooms=[],s=span
 let points=[]
 if(n<=5){
   const width=Math.min(s*1.318*n,w.w*.879)
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*width/n
     const y=cy+(rnd()-.5)*Math.min(s*(i===2?.189:.467),w.h*.236)
     s=Math.min(s,width/n*.817,clearance(walls,x,y)/.685)
     points.push([x,y])
   }
   if(s>=span*.675)return {s,points}
   points=[]
 }
 for(let index=0;index<80;index++){
   const dense=n>12
   const dx=s*(dense?1.205:1.217),dy=s*(dense?1.167:1.209)
   const rows=Math.max(1,Math.floor((w.h-s*1.235)/dy+1))
   const cols=Math.max(1,Math.floor(w.w/dx))
   let best=0
   for(const offset of [0,cy,cy*.42,-s*.181,s*.186]){
     const active=[]
     let available=0
     for(let r=0;r<rows;r++){
       const y=(.5*(rows-1)-r)*dy+offset,shift=dense&&r%2?.319:0
       let line=[]
       for(let j=-1;j<=cols;j++){
         const x=(j-.5*(cols-1)+shift)*dx
         if(clearance(walls,x,y)>s*.652)line.push([x,y])
       }
       if(line.length){active.push(line);available+=line.length}
     }
     if(available>best){best=available;rooms=active}
     if(available>=n)break
   }
   if(best>=n)break
   s*=.952
 }
 const total=rooms.reduce((v,row)=>v+row.length,0)
 if(total<n){
    // A conservative, guaranteed-inside square for imported custom windows.
    const side=Math.ceil(Math.sqrt(n)),c=clearance(walls,0,0)
    const h=c*1.34/side
    return {s:h*.72,points:Array.from({length:n},(_,j)=>[(j%side-(side-1)/2)*h,((side-1)/2-Math.floor(j/side))*h])}
 }
 let num=0,done=0
 for(const line of rooms){
    done+=line.length
    const amount=Math.round(done/total*n)-num
    num+=amount
    const left=line[0][0],right=line.at(-1)[0],mid=(left+right)*.5
    const width=Math.min(right-left,Math.max(0,amount-1)*s*(n>12?1.29:1.354))
    for(let j=0;j<amount;j++){
       const x=amount===1?mid:mid+width*(j/(amount-1)-.5)
       const y=line[0][1],u=clearance(walls,x,y)-s*.604
       const shift=Math.max(0,Math.min(s*(n>12?.086:.106),u*.624))
       points.push([x+(rnd()*2-1)*shift,y+(rnd()*2-1)*shift])
    }
 }
 if(n>12||(i===1&&n>8)){
   for(let j=n-1;j>0;--j){
     const k=Math.floor(rnd()*(j+1))
     ;[points[k],points[j]]=[points[j],points[k]]
   }
 }
 return {s,points}
}
export function bump(q,walls,restitution){
 let moved=false
 for(const e of walls){
   const nx=e.x,ny=e.y,pen=q.radius-(q.x*nx+q.y*ny-e.d)
   if(pen<=1e-8)continue
   q.x+=pen*nx;q.y+=pen*ny;moved=true
   const vn=nx*q.vx+ny*q.vy
   if(vn<0){
      const h=vn*(1+(vn<-.024?restitution:0))
      q.vx-=h*nx;q.vy-=h*ny
      q.omega+=Math.max(-.073,Math.min(.073,(q.vx*ny-q.vy*nx)*.185))
   }
 }
 return moved
}
export function separate(a,b,restitution){
 const x=b.x-a.x,y=b.y-a.y,r=b.radius+a.radius
 if(Math.abs(x)>=r||Math.abs(y)>=r)return false
 const sq=x*x+y*y
 if(sq>=r*r-1e-9)return false
 const dx=Math.sqrt(sq),nx=dx<1e-7?1:x/dx,ny=dx<1e-7?0:y/dx
 const total=a.mass+b.mass,fa=b.mass/total,fb=1-fa
 const depth=r-dx
 a.x-=nx*depth*fa;a.y-=ny*depth*fa
 b.x+=nx*depth*fb;b.y+=ny*depth*fb
 const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny
 if(v<0){
    const impulse=v*(1+(v<-.041?restitution:0))
    a.vx+=nx*impulse*fa;a.vy+=ny*impulse*fa
    b.vx-=nx*impulse*fb;b.vy-=ny*impulse*fb
 }
 return true
}
