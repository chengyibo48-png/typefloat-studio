import {spec,$,clamp,tau} from './loader'
import {skyArt} from './world'
import {chars} from './type'
import {parseMessage} from './letters'
import {manuscript,edition,longForm} from './edition'
import {pigment,rim} from './printing'
import {wordStops,lineChoices} from './composition'
import {cssFont,edge,block,readFont,readStroke} from './faces'
// Offline keepsake printed with the edition that fired the sentence. Loadouts may have changed since then.
function typeset(g,str,p){
 const letters=chars(str)
 const words=new Intl.Segmenter('zh-CN',{granularity:'word'})
 const stops=new Set([...words.segment(str)].map(x=>x.index+x.segment.length))
 const isClose=c=>/^[…，。？！—）》】、：；,.!?’”]/u.test(c)
 const zw=/[\p{Extended_Pictographic}\uFE0F\u20E3\u{1F1E6}-\u{1F1FF}]/u
 const print=longForm(letters.filter(t=>t.trim()).length)
 const glyphs=letters.map(c=>{
   const emoji=zw.test(c)
   g.font=print&&!emoji?readFont(p,126):cssFont(p,126,emoji)
   const m=g.measureText(c)
   const width=Math.max(m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
   return {c,emoji,w:c.trim()?Math.max(.28,width/126*(emoji?1:block[p]))+.058:.41,space:!c.trim()}
 })
 if(print){
   const t=parseMessage(str),marks=glyphs.filter(q=>!q.space)
   let best=-Infinity,choice
   const gaps=t.map(q=>Math.min(q.spaces,4)*.378)
   const advances=marks.map((q,j)=>t[j].mark?Math.max(.648,q.w*.765):q.w+.033)
   for(const c of lineChoices(t,advances,gaps,wordStops(t),1.12,1.34,14)){
     const size=Math.min(882/c.width,860/(1.34*c.rows.length),t.length<21?113:95)
     const value=size*(1-Math.min(.35,c.cost*.024))-c.bad*16-c.rows.length*.249
     if(value<=best)continue
     best=value
     const rows=c.rows.map(({start,end,w})=>{
       const items=[]
       for(let j=start;j<end;j++){
         if(j>start&&gaps[j])items.push({space:true,w:gaps[j]})
         items.push({...marks[j],w:advances[j]})
       }
       return {items,len:w}
     })
     choice={size,rows}
   }
   if(choice)return choice
 }
 const pos=[];let count=0
 for(const t of glyphs){count+=t.c.length;pos.push(count)}
 const cap=letters.length<=3?1:letters.length<14?2:letters.length<26?3:Math.ceil(letters.length/9)
 let best,score=-1e6
 for(let n=1;n<=Math.min(cap+2,letters.length);n++){
    const total=glyphs.reduce((a,b)=>a+b.w,0)
    let rows=[],width=0,used=0,breaks=0
    for(let j=0;j<glyphs.length;){
      let len=0,y=j,items=[],goal=(total-used)/Math.max(1,n-rows.length)
      while(y<glyphs.length){
        const item=glyphs[y]
        if(items.length&&len+item.w*.48>goal&&!item.space&&!isClose(item.c)&&!/[（《【“‘]$/u.test(glyphs[y-1].c))break
        len+=item.w;items.push(item);y++
      }
      if(y<glyphs.length&&!stops.has(pos[y-1]))breaks++
      if(y===j){y++;len+=glyphs[j].w;items.push(glyphs[j])}
      width=Math.max(width,len);used+=len;rows.push({items,len});j=y
    }
    const size=Math.min(196,882/width,letters.length<26?595/rows.length/1.21:81)
    const value=size-Math.max(0,rows.length-cap)*47-breaks*(letters.length<26?19:1.5)-rows.length*1.57
    if(value>score){score=value;best={size,rows}}
 }
 return best
}
function paint(canvas,entry,image){
 const {i,k,text}=entry,p=i*2+k,skin=spec[i].skins[k]
 const g=canvas.getContext('2d'),{size,rows}=typeset(g,text,p),step=size*1.31
 const tokens=parseMessage(text)
 const print=longForm(tokens.length)?manuscript(p,tokens,rows.flatMap((r,i)=>r.items.filter(t=>!t.space).map(()=>i))):null
 const W=1080,H=Math.round(Math.max(1288,804+step*rows.length))
 canvas.width=W;canvas.height=H
 const bg=document.createElement('canvas'),dark=skyArt(bg,{i,skin:k},false,W,H)
 g.drawImage(bg,0,0,W,H)
 const ink=dark?'#fff7df':'#192e39',mono='Consolas,monospace'
 const [wash,alpha]=edition(p).veil
 g.fillStyle=print?'#'+wash+Math.round(255*alpha).toString(16).padStart(2,'0'):dark?'#0a18324D':'#fffced52';g.fillRect(0,0,W,H)
 function outline(x,y,w,h,r,col,weight=2){
   g.lineWidth=weight;g.strokeStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.stroke()
 }
 function label(s,x,y,z,bold=true,align='left',font='"Microsoft YaHei",sans-serif',spacing=0){
   g.fillStyle=ink;g.font=(bold?'800 ':'500 ')+z+'px '+font;g.textAlign=align;g.letterSpacing=spacing+'px';g.fillText(s,x,y)
 }
 outline(35,35,W-70,H-70,[48,16,6,55,41,32][i],ink+'B8',2.6)
 if([1,5,6,9].includes(p))outline(46,46,W-92,H-92,[38,16,6,55,41,32][i],ink+'83',1.5)
 label('字有引力',81,117,42,true,'left',undefined,2)
 label('TYPE FLOAT',294,115,27,true,'left',mono,3)
 label('0'+(i+1)+'  /  '+'AB'[k],994,115,34,true,'right',mono,2)
 g.strokeStyle=ink+'87';g.lineWidth=2;g.setLineDash([[8,10],[5,12],[17,8],[],[4,9],[14,8]][i])
 g.beginPath();g.moveTo(82,164);g.lineTo(998,164);g.stroke();g.setLineDash([])
 g.letterSpacing='0px'
 const space=H-804,margin=194+(space-step*rows.length)*.5
 let at=0
 for(let j=0;j<rows.length;j++){
   const row=rows[j]
   let x=.5*(W-(tokens.length>30?Math.max(...rows.map(r=>r.len)):row.len)*size)
   for(const t of row.items){
      const advance=t.w*size
      const cx=x+advance*.5
      x+=advance
      if(t.space)continue
      g.save()
      const phase=print?0:(i===1?.059:i===4?.048:0)*size*Math.sin(at*1.72)
      g.translate(cx,margin+(j+.5)*step+phase)
      g.scale(t.emoji?1:block[p],1)
      g.font=print&&!t.emoji?readFont(p,size):cssFont(p,size,t.emoji);g.textAlign='center';g.textBaseline='middle'
      if(!t.emoji){
        const color='#'+(print?print[at]:pigment(p,at,false))
        if(print){g.lineWidth=Math.max(.35,size*readStroke[p]);g.strokeStyle=color;g.strokeText(t.c,0,0)}else{
        g.lineJoin='round';g.lineWidth=Math.max(2,size*.054);g.strokeStyle='#'+edge[p]
        g.strokeText(t.c,0,size*.047)
        g.lineWidth=Math.max(1,size*.016);g.strokeStyle='#'+rim[p];if(i!==4||k===0)g.strokeText(t.c,0,0)
        }
        g.fillStyle=color
      }
      g.fillText(t.c,0,0);g.restore();at++
   }
 }
 const scale=Math.min(804/image.width,476/image.height)
 const sw=image.width*scale,sh=image.height*scale
 g.save();g.shadowColor='#162d424D';g.shadowBlur=22;g.shadowOffsetY=24
 g.drawImage(image,(W-sw)*.5,H-365-sh*.5,sw,sh)
 g.restore()
 label(spec[i].name+'　·　'+skin.name,82,H-82,36,true)
 for(let j=0;j<3;j++){
    g.fillStyle='#'+skin.colors[[1,0,2][j]]
    g.beginPath();g.arc(899+j*37,H-97,20,0,tau);g.fill()
    g.strokeStyle='#ffffed';g.lineWidth=2.8;g.stroke()
 }
}
export function postcards(params){
 const modal=$('postcard'),sheet=$('paper'),hot=$('readText')
 let archive=null,cache=null
 function clear(){archive=null;cache=null;hot.hidden=true}
 function set(text,i,k){
    archive={text,i,k}
    hot.setAttribute('aria-label','放大刚发出的文字，保存字卡')
    $('spoken').textContent=text
 }
 function spot(region,H,show){
   if(!archive||!region||!show){hot.hidden=true;return}
   hot.hidden=false
   const w=region.width+16,h=region.height+10
   Object.assign(hot.style,{width:w+'px',height:h+'px',left:region.x-w*.5+'px',top:H-region.y-h*.5+'px'})
 }
 function close(){modal.close();params.focus()}
 async function open(){
   if(params.blocked()||!archive)return
   const ref=archive,{i,k,text}=ref
   const image=cache??=params.photograph(ref)
   paint(sheet,ref,image)
   sheet.setAttribute('aria-label',text)
   $('printName').textContent=spec[i].name+'　 /　'+spec[i].skins[k].name
   modal.showModal();$('readScroll').scrollTop=0;params.noise('click')
 }
 hot.onclick=e=>{if(e.detail===0)open()}
 $('shareLine').onclick=()=>{if(archive)params.share(archive)}
 $('closePrint').onclick=close
 modal.addEventListener('cancel',()=>params.focus())
 modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}})
 $('exportPrint').onclick=()=>{
    if(!archive)return
    const {i,k}=archive
    const a=document.createElement('a')
    a.download='字有引力-'+spec[i].skins[k].name+'.png';a.href=sheet.toDataURL('image/png')
    a.click();params.noise('lock')
 }
 return {open,clear,set,spot,hide:()=>hot.hidden=true,active:()=>modal.open}
}
