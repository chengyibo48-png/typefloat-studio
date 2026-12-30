import {$,spec} from './loader'
import {chars} from './type'
import {sentenceParts} from './sentence'

const site=!!$('part0')?.dataset.src
const web=/^https?:$/.test(location.protocol)
const compress=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
function unpack(raw){
 if(!raw||raw.length>3200||!/^[\w-]+$/.test(raw))return
 try{
   const bytes=Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
   const [i,k,text]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
   if(!Number.isInteger(i)||!spec[i]||![0,1].includes(k)||typeof text!=='string')return
   if(text&&(chars(text).length>100||sentenceParts(text).length!==1||text.trim()!==text||/[\u0000-\u001f\u2028\u2029]/.test(text)))return
   return {i,k,text}
 }catch{}
}
const frag=new URLSearchParams(location.hash.slice(1)).get('note')
const seed=$('typefloat-invite')
export const incoming=unpack(frag||seed?.content)
export const broken=!!(frag||seed?.content)&&!incoming
// Capture just the authored shell before a visitor interacts. The model data
// and executable are static script elements. Never serialize a live editor,
// a user's previous invitation, a draft, or the remaining queue.
const marker='__TF95_INVITATION__'
function shell(){
 if(site||web)return null
 seed.content=marker
 const head=document.head.outerHTML
 seed.content=''
 const body=Array.from(document.body.children,node=>node.tagName==='SCRIPT'?node:node.outerHTML)
 return token=>new Blob(['<!doctype html><html lang="zh-CN">',head.replace(marker,token),'<body>',
    ...body.map(part=>typeof part==='string'?part:part.outerHTML),'</body></html>'],{type:'text/html;charset=utf-8'})
}
const exportLocal=shell()
const pending=new Map()
export function readyPart(i){
 const el=$('part'+i)
 return !el.dataset.src||!!el.workingData
}
export function loadPart(i){
 if(readyPart(i))return Promise.resolve()
 if(pending.has(i))return pending.get(i)
 const el=$('part'+i)
 const job=(async()=>{
   const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),30000)
   try{
     const response=await fetch(el.dataset.src,{signal:abort.signal,credentials:'same-origin'})
     if(!response.ok)throw Error('model unavailable')
     const data=new Uint8Array(await response.arrayBuffer())
     if(data.byteLength!==Number(el.dataset.size)||data[0]!==31||data[1]!==139)throw Error('invalid model')
     el.workingData=data
   }finally{clearTimeout(timeout)}
 })()
 pending.set(i,job)
 const done=()=>pending.delete(i)
 job.then(done,done)
 return job
}

export function invitations(params){
 const panel=$('shareBox'),field=$('linkValue'),info=$('shareStatus'),send=$('nativeShare')
 let ref,token
 function open(item){
   ref=item
   const {i,k,text=''}=item
   token=compress(JSON.stringify([i,k,text]))
   $('shareTitle').textContent=text?'把这句话送给朋友':'分享这款玩具'
   $('sharePreview').textContent=text||spec[i].skins[k].sample
   $('shareSkin').textContent=spec[i].name+'　/　'+spec[i].skins[k].name
   $('shareImage').src=$('thumbs').children[i*2+k].src
   $('shareHelp').textContent=(text?'只带上这句和当前皮肤。':'使用自带的示例句，保留当前皮肤。')+
     (web?'朋友打开链接，扣动扳机就能发射。':'朋友收到文件后，用电脑浏览器打开，扣动扳机就能发射。')
   $('sharePrivacy').textContent=text?'收到的人可以读到这句话，请勿填写隐私信息。':'你装填的文字不会一起分享。'
   $('onlineOptions').hidden=!web
   $('saveToy').hidden=web
   send.hidden=!web||typeof navigator.share!=='function'
   if(web){
     const link=new URL(location.href)
     link.search='';link.hash='note='+token
     field.value=link.href
     if(link.hostname==='localhost'||link.hostname==='127.0.0.1'||link.hostname==='[::1]')$('shareHelp').textContent='这是本机预览地址。部署到公开网址后，朋友才能通过链接打开。'
   }
   info.textContent=''
   panel.showModal()
 }
 $('closeShare').onclick=()=>panel.close()
 $('shareToy').onclick=()=>{const m=params.model();open({i:m.i,k:m.skin})}
 $('saveToy').onclick=()=>{
   if(!exportLocal||!ref)return
   if(!unpack(token)){info.textContent='这句内容过长，可返回保存图片。';return}
   const url=URL.createObjectURL(exportLocal(token))
   const a=document.createElement('a')
   a.download='字有引力-'+spec[ref.i].skins[ref.k].name+(ref.text?'·给你的话':'·试玩')+'.html';a.href=url
   document.body.appendChild(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),45000)
   info.textContent='已请求下载。请把保存的 HTML 文件发给朋友。'
 }
 function select(){field.focus();field.select();field.setSelectionRange(0,field.value.length)}
 field.onclick=select
 $('copyLink').onclick=async()=>{
   const value=field.value
   try{await navigator.clipboard.writeText(value);info.textContent='已复制，粘贴到聊天里即可。'}
   catch{select();info.textContent='已选中链接，请长按或按 Ctrl / ⌘ + C 复制。'}
 }
 send.onclick=async()=>{
   try{await navigator.share({title:'字有引力',text:ref.text?'我在枪里藏了一句话，扣一下扳机看看。':'来发射一句你想说的话。',url:field.value})}
   catch(e){if(e.name!=='AbortError')info.textContent='当前无法调用分享，请复制链接。'}
 }
 return open
}
