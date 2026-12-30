import {V,$,E,mix,clamp,sat,pi} from './loader'
import {chars,lines} from './type'
import {sentenceLines} from './sentence'
import {receipt} from './tokens'
import {cssFont} from './faces'
const others=['今天准时下班！','不许偷走我的周末。','先喝杯奶茶再说！','给今天一个大大的拥抱。','再睡五分钟……','灵感请降落！']
export function entry(params){
 const pane=$('editor'),input=$('input'),ok=$('ok'),canvas=$('pour'),g=canvas.getContext('2d')
 let tied=false,current=null,chosen=0,last=''
 function validate(){
   const text=lines(input.value).join('\n'),num=chars(text).length
   $('count').textContent=num+' / 100'
   $('rule').textContent=num>100?'超出 '+(num-100)+' 字，请缩短后再装填。':(num?'共 '+sentenceLines(text).length+' 句 · 扣一次发一句':'句末标点或换行分句，扣一次发一句。')
   pane.classList.toggle('over',num>100);ok.disabled=tied||!num||num>100
   return text
 }
 function layout(){
   if(!pane.open||current)return
   const vp=visualViewport,w=vp?.width||innerWidth,h=vp?.height||innerHeight
   const top=vp?.offsetTop||0,left=vp?.offsetLeft||0
   pane.style.maxHeight=Math.max(96,h-19)+'px'
   const r=pane.getBoundingClientRect(),gr=params.spot('grip')
   const narrow=w<628||h<465
   pane.style.top=(top+(narrow?Math.max(8,(h-r.height)*.5):clamp(gr.y-r.height*.15,12,h-r.height-20)))+'px'
   pane.style.left=(left+(narrow?.5*(w-r.width):clamp(gr.x-36,12,w-r.width-20)))+'px'
 }
 function open(raw){
   if(pane.open||current)return
   const m=params.model()
   $('editHead').textContent=m.plan.name+'　 /　握把装填'
   tied=false
   // Preserve the original separators. Inserting a newline after every stop
   // would push an unchanged, full 100-character draft over the limit.
   const old=sentenceLines(last),offset=old.length-raw.length
   let start=0
   for(const part of old.slice(0,Math.max(0,offset)))start=last.indexOf(part,start)+part.length
   input.value=!raw.length?last:offset>=0&&raw.every((s,i)=>old[offset+i]===s)
     ?last.slice(start).trimStart():raw.join('\n')
   pane.classList.remove('sending')
   validate();pane.showModal();layout()
   input.focus({preventScroll:true});input.select()
   pane.scrollTop=0
 }
 function cancel(){if(!current){pane.close();params.focus()}}
 function measure(){
   const mirror=document.createElement('div'),style=getComputedStyle(input),r=input.getBoundingClientRect()
   Object.assign(mirror.style,{position:'fixed',top:r.top+'px',left:r.left+'px',font:style.font,visibility:'hidden',width:input.clientWidth+'px',padding:style.padding,lineHeight:style.lineHeight,whiteSpace:'pre-wrap',overflowWrap:'break-word',wordBreak:'normal',letterSpacing:style.letterSpacing})
   mirror.textContent=input.value||' ';document.body.append(mirror)
   const range=document.createRange(),text=mirror.firstChild,dots=[]
   let offset=0
   for(let c of chars(input.value)){
     range.setStart(text,offset);offset+=c.length
     if(!c.trim())continue
     range.setEnd(text,offset)
     const t=range.getBoundingClientRect()
     const y=t.y+t.height/2-input.scrollTop
     dots.push({c,x:t.x+t.width/2,y:clamp(y,r.top+12,r.bottom-16),hidden:y<r.top+2||y>r.bottom-5})
   }
   mirror.remove()
   return dots
 }
 function submit(ev){
   ev.preventDefault()
   if(tied||current)return
   const msg=validate()
   if(!msg||ok.disabled)return
   const dots=measure(),dur=params.reduced?220:clamp(738+dots.length*6,757,1170)
   // A trigger emits one sentence.  Punctuation and explicit line breaks
   // become queue boundaries, while the remaining sentences stay in the grip.
   const parts=sentenceLines(msg,lines)
   const first=chars(parts[0]||'').filter(c=>c.trim()).length
   last=msg;current={first,dots,dur,beg:params.time(),i:params.model().i,skin:params.model().skin}
   // The fading receipt is decoration. Let the stage buffer a trigger
   // immediately, even on the first keydown after a mouse or IME submit.
   pane.classList.add('sending');input.blur();pane.close();pane.inert=true;pane.show();params.focus()
   pane.style.pointerEvents='none';pane.style.animation='none'
   canvas.style.zIndex=18;g.globalAlpha=1
   params.start([msg],dur,.47*dur)
   frame(params.time())
 }
 function frame(now){
   if(!current)return
   const {first,dots,beg,dur,i,skin}=current
   const w=innerWidth,h=innerHeight
   const dpi=Math.min(devicePixelRatio,1.7)
   if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){
     canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi)
   }
   g.setTransform(dpi,0,0,dpi,0,0);g.clearRect(0,0,w,h)
   let t=(now-beg)/dur
   if(t>=1){pane.close();pane.inert=false;pane.style.pointerEvents='';pane.style.animation='';pane.classList.remove('sending');current=null;params.focus();return}
   if(params.reduced){if(pane.open)pane.close();return}
   const m=params.model(),palette=m.style.letters
   const B=params.spot('grip'),D=params.spot('tank'),C=params.world(m.body.localToWorld(new V(...m.info.inlet)))
   if(pane.open&&t>.446)pane.close()
   const density=sat((dots.length-14)/44)
   const S=clamp(w*.019,14,29)*(1-density*.27)
   const step=Math.max(1,Math.ceil(dots.length/(w<650?14:19)))
   for(let j=0;j<dots.length;j++){
     const spare=j>=first
     let a=dots[j],f=spare?(j-first+1)/Math.max(1,dots.length-first):j/Math.max(1,first-1),u=(t-(spare?.18+.465*f:.428*f))/.48
     if(spare&&u>=.54)continue
     if(u>=1)continue
     let X=a.x,Y=a.y,r=17
     if(u<=0){if(a.hidden)continue}
     else if(u<.54){
       const s=mix(E(u/.54),u/.54,.42),lift=4*s*(1-s)
       X=mix(a.x,B.x,s)+lift*(18+Math.sin(j*1.75)*13)
       Y=mix(a.y,B.y,s)-lift*clamp(w*.069,34,87)
       r=mix(17,S*.87,s)*(1-density*.19*s)
     }else{
       const b=mix(E((u-.54)/.46),(u-.54)/.46,.62),v=1-b
       X=B.x*v*v+2*b*v*C.x+b*b*(D.x+clamp((C.x-D.x)*.48,-w*.056,w*.056))
       Y=B.y*v*v+2*b*v*C.y+b*b*(D.y+9)
       r=S*(.87-.38*b)*(1-density*.19*v)
     }
     g.save();g.translate(X,Y);g.textAlign='center';g.textBaseline='middle'
     g.font=cssFont(i*2+skin,r,true)
     if(u>0){
       g.globalAlpha=spare?sat((.54-u)*9):sat((1-u)*4)
       const c='#'+palette[j%6]
       const minor=j%step!==0&&j!==first-1&&j!==dots.length-1&&u>.064
       receipt(g,i*2+skin,r,u,j,c,minor)
       if(minor){g.restore();continue}
       g.lineJoin='round';g.strokeStyle='#17354c';g.lineWidth=i||skin?1.69:2.16;g.strokeText(a.c,0,1)
       g.fillStyle=c
     }else g.fillStyle='#142f40'
     g.fillText(a.c,0,1);g.restore()
   }
 }
 function other(){
   input.value=((chosen++%2)===0?params.model().style.sample:others[(chosen/2-1)%6])
   validate();input.focus();input.select()
 }
 input.addEventListener('input',validate);input.addEventListener('compositionstart',()=>{tied=true;validate()})
 input.addEventListener('compositionend',()=>{tied=false;validate()})
 input.addEventListener('keydown',e=>{if(!tied&&!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey))submit(e)})
 $('form').onsubmit=submit;$('cancel').type='button';$('cancel').onclick=cancel;$('restore').onclick=other
 pane.addEventListener('cancel',e=>{e.preventDefault();cancel()})
 pane.addEventListener('click',e=>{if(e.target===pane){const r=pane.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancel()}})
 visualViewport?.addEventListener('resize',layout);visualViewport?.addEventListener('scroll',layout)
 return {open,frame,layout,active:()=>pane.open&&!current,submitting:()=>!!current}
}
