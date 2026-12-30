import designs from './read-palettes.json'
// The same proof is used by the compositor and by postcard reflow, which can
// have different line breaks. Word positions refer to original UTF-16 offsets.
const wordBreak = new Intl.Segmenter('zh-CN',{granularity:'word'})
const marks=/^[\p{P}…～~—]/u
const ends=/^[。！？!?…；;.]/u
export const longForm=n=>n>12
export const edition=p=>designs[p]
const C=h=>[0,2,4].map(k=>parseInt(h.slice(k,k+2),16))
const hex=v=>v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('').toUpperCase()
const blend=(x,y,v)=>{
 const b=C(y)
 return hex(C(x).map((a,k)=>a+(b[k]-a)*v))
}
export function manuscript(p,tokens,rows){
 const [A,B,C]=designs[p].colors,n=tokens.length
 const text=tokens.map(t=>(t.spaces?' ':'')+t.c).join('')
 const words=[...wordBreak.segment(text)].filter(s=>s.isWordLike)
 // Adjacent single ideographs at the end of a clause often form one
 // compound. Do not absorb a preceding particle or cross a space.
 let tail=words.at(-1)?.index??text.length
 const a=words.at(-2),b=words.at(-1)
 if(a&&b&&a.index+a.segment.length===tail&&[a,b].every(x=>/^\p{Script=Han}$/u.test(x.segment))
    &&!/[的得地着了过把被在和与从到给向对将让于之]/u.test(a.segment))tail=a.index
 const first=[],last=[],sign=tokens.map(t=>marks.test(t.c)),end=tokens.map(t=>ends.test(t.c))
 const cut=end.lastIndexOf(true)
 let offset=0,head=true,leadEnd=-1,ink=0
 const lineCount=(rows.at(-1)??0)+1,lines=Array.from({length:lineCount},()=>[])
 for(let j=0;j<n;j++){
   if(tokens[j].spaces)offset++
   const isWord=words.find(s=>s.index===offset)
   if(head&&isWord){head=false;leadEnd=offset+isWord.segment.length}
   first.push(!sign[j]&&offset<leadEnd)
   last.push(offset>=tail)
   if(end[j])head=true
   lines[rows[j]].push(j);offset+=tokens[j].c.length
 }
 return tokens.map(({c},j)=>{
   const mark=sign[j],l=rows[j],line=lines[l],t=(j-line[0])/Math.max(1,line.length-1)
   const count=ink
   ink=mark?0:ink+1
   switch(p){
    case 0:return last[j]||j===n-1?C:mark?B:A
    case 1:return mark?C:(j>>1)%2?B:A
    case 2:return mark?C:count<2?A:B
    case 3:return t<=.5?blend(A,B,t*2):blend(B,C,2*t-1)
    case 4:return mark?B:first[j]?C:A
    case 5:return end[j]?C:mark?B:A
    case 6:return j===cut?C:blend(A,B,Math.abs(2*t-1)**1.32)
    case 7:return mark?C:blend(A,B,l/Math.max(1,lineCount-1))
    case 8:return j===n-1?C:l%2?B:A
    case 9:return mark?B:blend(A,C,Math.min(1,count/7))
    case 10:return mark?A:sign[j+1]?C:sign[j+2]?B:A
    default:return [C,A,B,A][j%4]
   }
 })
}
// Build a quiet wash only behind the printed area. No new panel on the stage.
export function paperLight(){
 const wash=document.getElementById('wash')
 let bounds='',last=-1
 return (art,h,amount=0)=>{
    if(!wash)return
    if(!art?.region||!longForm(art.units.length)){
      wash.style.opacity='0';last=-1;return
    }
    const p=art.palette,a=art.region,[color,opacity]=designs[p].veil
    const key=[h,p,a.x,a.y,a.width,a.height].join('/')
    if(bounds!==key){
       bounds=key
       const dx=Math.min(61,a.width*.16),dy=Math.min(57,a.height*.15)
       Object.assign(wash.style,{backgroundColor:'#'+color,left:(a.x-a.width/2-dx)+'px',top:(h-a.y-a.height/2-dy)+'px',
         width:(a.width+dx*2)+'px',height:(a.height+dy*2)+'px',filter:'blur('+Math.round(Math.min(dx,dy)*.71)+'px)'})
    }
    if(last!==amount){last=amount;wash.style.opacity=String(opacity*amount)}
 }
}
