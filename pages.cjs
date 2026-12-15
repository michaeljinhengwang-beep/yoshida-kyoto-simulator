// npm run build && node pages.cjs
// Only use the public build. The offline file remains independently playable.
const fs = require('node:fs')
const path = require('node:path')
const {gzipSync,gunzipSync} = require('node:zlib')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const html = fs.readFileSync('dist/京都大学模拟器.html','utf8')
assert(html.includes('吉田的秋天 IV · 公开版'))
const credits = html.indexOf('<script type="text/plain" id="credits">')
const start = html.lastIndexOf('<script>',credits)
const end = html.indexOf('</script>',start)
assert(start>0 && credits>end && end-start>1e6)
const bytes = Buffer.from(html.slice(start+8,end))
const out = 'dist/pages'
fs.mkdirSync(out,{recursive:true})
const write = (name,data)=>fs.writeFileSync(path.join(out,name),data)
const hash = b=>createHash('sha256').update(b).digest('hex')
const files = []
const step = 5*1024*1024
for(let at=0;at<bytes.length;at+=step){
 const src=bytes.subarray(at,at+step)
 const file=gzipSync(src,{level:6})
 assert(gunzipSync(file).equals(src))
 const digest=hash(file), name='kyoto-'+digest.slice(0,18)+'.bin'
 files.push({name,digest,size:file.length})
 write(name,file)
}
async function launch(files){
 const status=document.getElementById('status')
 const bar=document.querySelector('#bar i')
 const retry=document.getElementById('again')
 const count=document.getElementById('size')
 const done=new Array(files.length).fill(0)
 const total=files.reduce((n,f)=>n+f.size,0)
 const chunks=[]
 const paint=()=>{
   const n=done.reduce((a,b)=>a+b,0)
   const percent=Math.floor(n*100/total)
   status.textContent='载入吉田校区　'+percent+'%'
   bar.style.width=(n/total*100)+'%'
   count.textContent=(n/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB'
 }
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 async function load(i){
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
       const res=await fetch('./'+f.name,{signal:controller.signal,cache:attempt?'reload':'force-cache'})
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
       if(offset!==f.size)throw Error('资源不完整')
       const hash=await crypto.subtle.digest('SHA-256',data)
       if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==f.digest)throw Error('校验失败')
       const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
       chunks[i]=await new Response(stream).blob()
       return
     }catch(e){
       done[i]=0
       controller.abort()
       if(attempt===2)throw e
       await pause(600*(attempt+1))
     }finally{clearTimeout(timer)}
   }
 }
 async function run(){
   retry.hidden=true
   paint()
   const queue=files.map((_,i)=>i).filter(i=>!chunks[i])
   let error
   async function worker(){
     while(queue.length&&!error){
       try{await load(queue.shift())}catch(e){error=e}
     }
   }
   await Promise.all(Array.from({length:5},worker))
   if(error){
     console.warn('Asset transfer stopped',error)
     status.textContent='网络中断，已保留载入进度'
     retry.hidden=false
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
   const script=document.createElement('script')
   script.src=url
   script.onload=()=>URL.revokeObjectURL(url)
   script.onerror=()=>{
     URL.revokeObjectURL(url)
     status.textContent='无法启动游戏，请刷新页面'
     retry.onclick=()=>location.reload()
     retry.hidden=false
   }
   document.body.appendChild(script)
 }
 if(!globalThis.DecompressionStream||!globalThis.crypto?.subtle){
   status.textContent='请用新版 Edge 或 Chrome 通过 HTTPS 打开'
   return
 }
 retry.onclick=run
 await run()
}
const styles='<style>'+[
 '#loading{background:linear-gradient(0deg,#061b1bf2 1%,#0a2228a8 65%,#0a1922a6),url("./campus.jpg") center 49% / max(142vw,253vh) auto no-repeat,#0f302f;padding:22px;place-content:end center;grid-template-columns:min(90vw,620px);padding-bottom:clamp(36px,12vh,160px);text-align:left}',
 '#loading h1{font-size:clamp(28px,5vw,55px);font-weight:500;letter-spacing:.12em;margin:12px 0 26px}',
 '#loading #bar{height:3px}#loading #status{margin:0;font-size:14px;letter-spacing:.06em;color:#fffaf1}',
 '#loading .row{display:flex;justify-content:space-between;align-items:center;gap:9px;margin-top:15px}',
 '#loading #size{font:500 13px/1.45 system-ui;font-variant-numeric:tabular-nums;color:#ffe2ae;white-space:nowrap}',
 '#loading .hint{margin-top:20px;color:#bcd1ce;font-size:13px;letter-spacing:.05em}',
 '#loading #again{border:1px solid #edc888;padding:9px 14px;margin-top:12px;justify-self:start}'
].join('')+'</style>'
const banner='<div class="row"><div id="status" role="status">正在连接</div><span id="size"></span></div>'+
 '<button id="again" hidden>继续载入</button><div class="hint">WASD 移动　·　拖动鼠标转向　·　C 选择角色　·　M 地图</div>'
const page=html.slice(0,start)
 .replace('</style>',()=>'</style>'+styles)
 .replace('<div id="status">准备秋季学期</div>',banner)
 .replace('<title>', '<link rel="icon" href="data:,"><title>')
 +'<script>('+launch.toString()+')('+JSON.stringify(files)+')</script>'+html.slice(end+9)
assert(page.includes('id="again"')&&page.includes('id="credits"')&&page.length<1e6)
write('index.html',page)
write('.nojekyll','')
write('campus.jpg',fs.readFileSync('docs/yoshida.jpg'))
console.log('Pages build',files.length,'packs,',files.reduce((a,f)=>a+f.size,0),'compressed bytes')
