// Line-breaking in grapheme space. Evaluate the paragraph as a whole so
// moving a one-character particle to the next row cannot orphan the last row.
const atStart=/^[。，、：；！？…）》」』〉】〕）”’％°,.!:;?%\]\)]/u
const atEnd=/^[（【《“‘「『〈〔\(\[]/u
const sentence=/^[。！？!?…；;]/u
const seam=/^[，、,:：]/u
const wordBreak=new Intl.Segmenter('zh-CN',{granularity:'word'})
export function wordStops(tokens){
 const bounds=new Set(),ends=new Set()
 let line=''
 for(const b of tokens)line+=(b.spaces?' ':'')+b.c
 for(const b of wordBreak.segment(line))ends.add(b.index+b.segment.length)
 let at=0
 tokens.forEach(({c,spaces},j)=>{
   at+=(spaces?1:0)+c.length
   if(ends.has(at)||tokens[j+1]?.spaces)bounds.add(j+1)
 })
 return bounds
}
export function lineChoices(tokens,advances,gaps,stops,ratio,spacing,maxRows=18){
 const n=tokens.length,prefix=[0]
 for(let i=0;i<n;i++)prefix.push(prefix[i]+advances[i]+gaps[i])
 const width=(i,j)=>prefix[j]-prefix[i]-gaps[i]
 const penalty=new Float64Array(n+1)
 for(let j=1;j<n;j++){
   const prev=tokens[j-1].c,next=tokens[j].c
   let p=!stops.has(j)?3.8:sentence.test(prev)?-1.013:seam.test(prev)?-.648:0
   if(atStart.test(next)||atEnd.test(prev))p+=146
   if(/^[0-9]$/.test(prev)&&/^[0-9年月日%％点]$/u.test(next))p+=6
   if(/^(却|因|把|和|将|跟|从|在|向|给|被|与|为|或|而|也|第|一)$/u.test(prev))p+=.98
   if(/^(的|着|了|得|地|吗|吧|啊|呢|呀|么)$/u.test(next))p+=.82
   penalty[j]=p
 }
 const total=width(0,n),ideal=Math.sqrt(total/ratio/spacing),out=[]
 for(let m=Math.min(n,maxRows,Math.max(1,Math.floor(ideal*.58)));m<=Math.min(n,maxRows,Math.ceil(ideal*1.65+2));m++){
   const target=total/m
   const best=new Float64Array((m+1)*(n+1)).fill(Infinity)
   const prev=new Int16Array(best.length).fill(-1)
   best[0]=0
   for(let line=1;line<=m;line++){
     const k=(n+1)*line,last=k-(n+1)
     for(let end=line===m?n:line;end<=n-(m-line);end++){
       const q=k+end
       for(let start=end-1;start>=line-1;start--){
         const size=width(start,end)
         if(size>target*1.8+1.5&&start<end-1)break
         if(!Number.isFinite(best[last+start]))continue
         // The last row may be a little shorter, never a lone character.
         const diff=size-target
         const skew=diff*diff*(diff>0?1.44:line===m?.51:1.04)
         const single=m>1&&(end-start<2||size<target*.405)?19:0
         const value=best[last+start]+skew+single+penalty[end]
         if(value<best[q]){best[q]=value;prev[q]=start}
       }
     }
   }
   if(!Number.isFinite(best.at(-1)))continue
   const rows=[]
   let top=0,cuts=0,end=n
   for(let line=m;line>0;line--){
     const start=prev[line*(n+1)+end],w=width(start,end)
     rows.push({start,end,w})
     if(penalty[end]>120)cuts++
     top=Math.max(top,w);end=start
   }
   out.push({rows:rows.reverse(),width:top,cost:best.at(-1)/m,bad:cuts})
 }
 return out
}
export function paragraph(tokens,units,width,height,spacing,stops,limit){
 const short=tokens.length<=12
 const gaps=tokens.map(({spaces})=>Math.min(4,spaces)*(short?.43:.384))
 const advances=tokens.map(({mark},j)=>{
    const w=units[j].w
    if(short)return (mark?Math.max(.57,w*.78):Math.max(.43,w))+.207
    return (mark?Math.max(.497,w*.75):Math.max(.44,w))+(tokens.length>30?.118:.151)
 })
 let best=-Infinity,choice
 for(const opt of lineChoices(tokens,advances,gaps,stops,width/height,spacing)){
   const depth=(opt.rows.length-1)*spacing+1.19
   const size=Math.min(width/(opt.width+.115),height/depth,limit)
   // Once type has reached the body-relative cap, competing layouts
   // should spend horizontal space before adding another row.
   const wraps=(opt.rows.length-1)*(short?.055:tokens.length<=30?.028:.007)
   const merit=size*(1-Math.min(.25,opt.cost*.026))/(1+wraps)-opt.bad*24
   if(merit<=best)continue
   best=merit
   const rows=opt.rows.map(({start,end,w})=>{
      const row=[];let x=0
      for(let j=start;j<end;j++){
        if(j>start)x+=gaps[j]
        row.push({j,x:x+advances[j]/2})
        x+=advances[j]
      }
      row.w=w;return row
   })
   choice={rows,size,height:depth,width:opt.width}
 }
 return choice
}
