// npm run build && node build.cjs webmobile && node pages.cjs
// Only use the public build. The offline file remains independently playable.
const fs = require('node:fs')
const path = require('node:path')
const {gzipSync,gunzipSync} = require('node:zlib')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
// Use exactly the same device check as the game, before downloading a pack.
const platform = require('esbuild').transformSync(fs.readFileSync('src/platform.js','utf8'),{
 format:'iife',globalName:'KyotoDevice',minify:true,target:'es2021',legalComments:'none'
}).code
const out = 'dist/pages'
fs.mkdirSync(out,{recursive:true})
const write = (name,data)=>fs.writeFileSync(path.join(out,name),data)
const hash = b=>createHash('sha256').update(b).digest('hex')
const step = 5*1024*1024
const emitted = new Map()
// Begin large data runs on a stable boundary. A new line of dialogue at
// the top of a bundle then changes the script chunk, not all the textures,
// motion and lighting after it. latin1 indices are byte offsets, even when
// UTF-8 Chinese text occurs between payloads.
function ranges(data){
 const raw=data.toString('latin1')
 const clusters=[]
 for(const m of raw.matchAll(/[A-Za-z0-9+/=]+/g)){
   if(m[0].length<19000)continue
   const end=m.index+m[0].length,last=clusters.at(-1)
   if(last&&m.index-last.end<42500)last.end=end
   else clusters.push({start:m.index,end})
 }
 const starts=[0]
 for(const {start,end} of clusters){
  if(end-start<900000||start-starts.at(-1)<390000)continue
  if(data.length-start<880000)break
  starts.push(start)
 }
 starts.push(data.length)
 const parts=[]
 for(let j=0;j<starts.length-1;j++){
  const end=starts[j+1]
  for(let x=starts[j];x<end;){
   let y=Math.min(end,x+step)
   if(y<end&&end-y<step/4)y=x+Math.floor((end-x)/2)
   parts.push(data.subarray(x,y))
   x=y
  }
 }
 return parts
}
function pack(input){
 // Cut directly from the file's UTF-8 bytes, keeping only the small UI
 // shell as text. Hash-identical sections are shared by both editions.
 const bytes=fs.readFileSync(input)
 const credits=bytes.indexOf('<script type="text/plain" id="credits">')
 const start=bytes.lastIndexOf('<script>',credits)
 const end=bytes.indexOf('</script>',start)
 assert(start>0 && credits>end && end-start>1e6,input+' must be built first')
 const head=bytes.toString('utf8',0,start),tail=bytes.toString('utf8',end+9)
 assert(head.includes('每周三，鸭川见 · 第一学期'),'Expected a public build in '+input)
 const files=[]
 let size=0
 const code=bytes.subarray(start+8,end),sections=ranges(code)
 assert(sections.every(block=>block.length>0&&block.length<=step))
 assert.equal(sections.reduce((n,b)=>n+b.length,0),code.length)
 for(const src of sections){
   const file=gzipSync(src,{level:6})
   assert(gunzipSync(file).equals(src))
   const digest=hash(file), name='kyoto-'+digest.slice(0,18)+'.bin'
   files.push({name,digest,size:file.length})
   size+=file.length
   if(emitted.has(name))assert.equal(emitted.get(name),digest)
   else{write(name,file);emitted.set(name,digest)}
 }
 return {head,tail,entry:{size,rawSize:end-start-8,files}}
}
const {head,tail,entry:desktop}=pack('dist/京都大学模拟器.html')
const {entry:mobile}=pack('dist/touch.html')
async function launch(files,mobile){
 const loading=document.getElementById('loading')
 const status=document.getElementById('status')
 const bar=document.querySelector('#bar i')
 const retry=document.getElementById('again')
 const count=document.getElementById('size')
 const done=new Array(files.length).fill(0)
 const total=files.reduce((n,f)=>n+f.size,0)
 const chunks=[]
 const hint=loading.querySelector('.hint')
 if(mobile){
   loading.dataset.touch='true'
   hint.textContent='左侧移动 · 右侧滑动转向 · 建议横屏游玩'
 }
 function refresh(message){
   if(message)status.textContent=message
   count.textContent=''
   retry.textContent='刷新重试'
   retry.onclick=()=>location.reload()
   retry.hidden=false
 }
 const paint=()=>{
   const n=done.reduce((a,b)=>a+b,0)
   const percent=Math.floor(n*100/total)
   status.textContent='载入吉田校区　'+percent+'%'
   bar.style.width=(n/total*100)+'%'
   count.textContent=(n/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB'
 }
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const unpack=blob=>new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob()
 async function load(i,reload){
   const f=files[i]
   for(let attempt=0;attempt<3;attempt++){
     const controller=new AbortController()
     let timer
     function resetTimer(){
       clearTimeout(timer)
       timer=setTimeout(()=>controller.abort(),27000)
     }
     try{
       resetTimer()
       const res=await fetch('./'+f.name,{signal:controller.signal,cache:attempt||reload?'reload':'force-cache'})
       if(!res.ok)throw Error('HTTP '+res.status)
       const reader=res.body.getReader(),data=new Uint8Array(f.size)
       let offset=0
       for(;;){
         const part=await reader.read()
         if(part.done)break
         resetTimer()
         data.set(part.value,offset)
         offset+=part.value.length
         done[i]=offset
         paint()
       }
       clearTimeout(timer)
       reader.releaseLock()
       if(offset!==f.size)throw Error('资源不完整')
       const hash=await crypto.subtle.digest('SHA-256',data)
       if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==f.digest)throw Error('校验失败')
       // Retain compressed packs on touch devices during the network phase.
       // Never concatenate the complete program into a JavaScript string.
       const blob=new Blob([data])
       chunks[i]=mobile?blob:await unpack(blob)
       return
     }catch(e){
       done[i]=0
       controller.abort()
       if(attempt===2)throw e
       await pause(600*(attempt+1))
     }finally{clearTimeout(timer)}
   }
 }
 async function run(reload=false){
   retry.hidden=true
   retry.onclick=null
   paint()
   const queue=files.map((_,i)=>i).filter(i=>!chunks[i])
   let error
   async function worker(){
     while(queue.length&&!error){
       try{await load(queue.shift(),reload)}catch(e){error=e}
     }
   }
   await Promise.all(Array.from({length:mobile?2:5},worker))
   if(error){
     console.warn('Asset transfer stopped',error)
     paint()
     status.textContent='网络中断，已保留载入进度'
     retry.onclick=()=>start(true)
     retry.hidden=false
     return
   }
   if(mobile){
     // One independent gzip stream at a time. Replacing each pack drops
     // the compressed reference before the next decompressor starts.
     status.textContent='正在解压资源'
     for(let i=0;i<chunks.length;i++){
       count.textContent=(i+1)+' / '+chunks.length
       chunks[i]=await unpack(chunks[i])
     }
   }
   if(gl.isContextLost()){
     chunks.length=0
     refresh('图形环境已中断，请关闭其他页面后重试')
     return
   }
   status.textContent='正在准备场景'
   count.textContent='2 / 2　·　场景'
   bar.style.transition='none'
   bar.style.width='0%'
   await pause(50)
   bar.style.transition=''
   const url=URL.createObjectURL(new Blob(chunks,{type:'text/javascript'}))
   chunks.length=0
   files.length=done.length=0
   // A script load event signals evaluation, not successful async init.
   // Keep the inline error reporter's diagnostics and add a way back.
   const startupFailure=()=>{if(!loading.hidden)refresh()}
   window.addEventListener('error',startupFailure)
   window.addEventListener('unhandledrejection',startupFailure)
   const observer=new MutationObserver(()=>{
     if(!loading.hidden)return
     observer.disconnect()
     window.removeEventListener('error',startupFailure)
     window.removeEventListener('unhandledrejection',startupFailure)
   })
   observer.observe(loading,{attributes:true,attributeFilter:['hidden']})
   const script=document.createElement('script')
   script.src=url
   const release=()=>{
     URL.revokeObjectURL(url)
     script.onload=script.onerror=null
     script.remove()
   }
   script.onload=release
   script.onerror=()=>{
     release()
     refresh('无法启动游戏，请刷新页面')
   }
   document.body.appendChild(script)
 }
 async function start(reload){
   try{await run(reload)}catch(e){
     chunks.length=0
     console.warn('Game startup failed',e)
     refresh('场景准备失败，请关闭其他页面后重试')
   }
 }
 if(!globalThis.crypto?.subtle?.digest){
   refresh('请通过 HTTPS 在新版浏览器中打开')
   return
 }
 try{
   if(typeof Blob.prototype.stream!=='function'||typeof ReadableStream.prototype.pipeThrough!=='function')throw Error()
   new DecompressionStream('gzip')
 }catch{
   refresh('浏览器无法解压游戏资源，请使用新版 Safari、Chrome 或 Edge')
   return
 }
 // Reuse the actual, still-small game canvas. A second test context can
 // consume a scarce graphics slot on mobile browsers.
 let gl
 try{
   gl=document.getElementById('world').getContext('webgl2',{
     alpha:true,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,
     preserveDrawingBuffer:false,powerPreference:'default',failIfMajorPerformanceCaveat:false
   })
 }catch{}
 if(!gl||gl.isContextLost()){
   refresh('无法启用 WebGL 2，请关闭其他页面后用系统浏览器重试')
   return
 }
 await start(false)
}
const styles='<style>'+[
 '#loading{background:linear-gradient(0deg,#061b1bf2 1%,#0a2228a8 65%,#0a1922a6),url("./campus.jpg") center 49% / max(142vw,253vh) auto no-repeat,#0f302f;padding:22px;place-content:end center;grid-template-columns:min(90vw,620px);padding-bottom:clamp(36px,12vh,160px);text-align:left}',
 '#loading h1{font-size:clamp(28px,5vw,55px);font-weight:500;letter-spacing:.12em;margin:12px 0 26px}',
 '#loading #bar{height:3px}#loading #status{margin:0;font-size:14px;letter-spacing:.06em;color:#fffaf1}',
 '#loading .row{display:flex;justify-content:space-between;align-items:center;gap:9px;margin-top:15px}',
 '#loading #size{font:500 13px/1.45 system-ui;font-variant-numeric:tabular-nums;color:#ffe2ae;white-space:nowrap}',
 '#loading .hint{margin-top:20px;color:#bcd1ce;font-size:13px;letter-spacing:.05em}',
 '#loading #again{border:1px solid #edc888;padding:9px 14px;margin-top:12px;justify-self:start}',
 '#loading[data-touch]{height:100%;height:100dvh;overflow:auto;align-content:safe end;grid-template-columns:minmax(0,620px);',
 'padding:max(16px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(8vh,calc(16px + env(safe-area-inset-bottom))) max(20px,env(safe-area-inset-left));background-size:cover}',
 '#loading[data-touch] h1{font-size:clamp(23px,6vw,36px);letter-spacing:.07em;margin:8px 0 18px}',
 '#loading[data-touch] .row{flex-wrap:wrap;margin-top:12px;line-height:1.5}',
 '#loading[data-touch] #status{overflow-wrap:anywhere;min-width:0}',
 '#loading[data-touch] .hint{margin-top:13px;line-height:1.65;letter-spacing:.02em;color:#def3ef}',
 '#loading[data-touch] #again{min-height:44px;touch-action:manipulation}',
 '@media(orientation:landscape){#loading[data-touch]{background-size:cover,max(158vw,281vh) auto}}',
 '@media(orientation:portrait){#loading[data-touch]{background-position:center 30%;padding-bottom:max(12vh,calc(env(safe-area-inset-bottom) + 20px))}}',
 '@media(max-height:420px){#loading[data-touch] h1{font-size:25px;margin:5px 0 12px}#loading[data-touch] .hint{margin-top:8px}}'
].join('')+'</style>'
const banner='<div class="row"><div id="status" role="status">正在连接</div><span id="size"></span></div>'+
 '<button id="again" hidden>继续载入</button><div class="hint">WASD 移动　·　拖动鼠标转向　·　C 选择角色　·　M 地图</div>'
const packs='<script type="application/json" id="kyoto-packs">'+JSON.stringify({desktop,mobile})+'</script>'
const boot='(()=>{'+platform+'\nconst packs=JSON.parse(document.getElementById("kyoto-packs").textContent);'+
 'const touch=KyotoDevice.mobile;('+launch.toString()+')(packs[touch?"mobile":"desktop"].files,touch)})()'
const page=head
 .replace(/<meta name="viewport" content="([^"]*)">/, (tag,content)=>content.includes('viewport-fit=')?tag:
    '<meta name="viewport" content="'+content+',viewport-fit=cover">')
 .replace('</style>',()=>'</style>'+styles)
 .replace('<div id="status">准备吉田校区</div>',banner)
 .replace('<title>', '<link rel="icon" href="data:,"><title>')
 +packs+'<script>'+boot+'</script>'+tail
assert(page.includes('id="again"')&&page.includes('id="credits"')&&page.length<1e6)
write('index.html',page)
write('.nojekyll','')
write('campus.jpg',fs.readFileSync('docs/yoshida.jpg'))
console.log('Pages build',emitted.size,'unique packs, desktop',desktop.size,'mobile',mobile.size,'compressed bytes')
