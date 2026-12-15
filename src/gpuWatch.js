import {mobile} from './platform.js'

// Diagnostics for this context only. Storage demand is an estimate, not
// process residency. The driver can additionally cache, align or evict data.
// Never call getParameter, finish or readPixels in the measured render path.
const MB=1048576
export const MiB=x=>Math.round(10*x/MB)/10
function bytesOf(gl){
 const bpp=new Map()
 const sizes=(b,names)=>{for(let s of names.split(' '))if(gl[s]!=null)bpp.set(gl[s],b)}
 sizes(1,'R8 R8_SNORM R8I R8UI RED ALPHA LUMINANCE STENCIL_INDEX8')
 sizes(2,'RG RG8 RG8_SNORM RG8I RG8UI R16F R16I R16UI DEPTH_COMPONENT16 RGBA4 RGB5_A1 RGB565 LUMINANCE_ALPHA')
 sizes(3,'RGB RGB8 SRGB8 RGB8_SNORM RGB8I RGB8UI')
 sizes(4,'RGBA RGBA8 RGBA8I RGBA8UI RGBA8_SNORM SRGB8_ALPHA8 R32F R32I R32UI R11F_G11F_B10F RGB9_E5 RGB10_A2 RGB10_A2UI RG16F RG16I RG16UI DEPTH_COMPONENT24 DEPTH_COMPONENT32F DEPTH_STENCIL DEPTH24_STENCIL8 DEPTH_COMPONENT')
 sizes(6,'RGB16F RGB16I RGB16UI')
 sizes(8,'RGBA16F RGBA16I RGBA16UI RG32F RG32I RG32UI DEPTH32F_STENCIL8')
 sizes(12,'RGB32F RGB32I RGB32UI')
 sizes(16,'RGBA32F RGBA32I RGBA32UI')
 // Desktop BC1/4, ETC2 and mobile block formats, then BC3/5/6/7, ASTC.
 for(let f of [0x83f0,0x83f1,0x8c4c,0x8c4d,0x8dbb,0x8dbc,0x9274,0x9275,0x9276,0x9277,0x9270,0x9271])bpp.set(f,-8)
 for(let f of [0x83f2,0x83f3,0x8c4e,0x8c4f,0x8dbd,0x8dbe,0x9272,0x9273,0x9278,0x9279,0x8e8c,0x8e8d,0x8e8e,0x8e8f,0x93b0,0x93d0])bpp.set(f,-16)
 return (fmt,w,h,d=1)=>{
  const m=bpp.get(fmt)??4
  return (m>0?w*h*m:Math.ceil(w/4)*Math.ceil(h/4)*-m)*d
 }
}
export function trackStorage(gl){
 // Keep every buffer and texture bind on the native WebGL path on phones.
 // The diagnostic panel reports the renderer's live object counts instead.
 if(mobile)return {bytes:null,read:()=>null,dispose(){}}
 let data=new WeakMap(),elements=new WeakMap(),va=null,bound={},boundIndex=null,rbuf=null,unit=0
 const units=Array.from({length:gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)},()=>({}))
 const totals={buffer:0,texture:0,renderbuffer:0}
 let peak=0,generation=0
 const size=bytesOf(gl),unhook=[]
 function record(obj,kind,value,slot){
  if(!obj||!Number.isFinite(value))return
  let ent=data.get(obj)
  if(!ent){
   ent={kind,bytes:0,gen:generation}
   data.set(obj,ent)
   freed?.register(obj,ent,obj)
  }
  const before=ent.bytes
  if(slot!==undefined){
   const levels=ent.levels??=Object.create(null)
   ent.bytes+=value-(levels[slot]||0);levels[slot]=value
  }else ent.bytes=value
  totals[kind]+=ent.bytes-before
  peak=Math.max(peak,totals.buffer+totals.texture+totals.renderbuffer)
 }
 function release(ent){
  if(ent&&ent.gen===generation)totals[ent.kind]-=ent.bytes
 }
 const freed=typeof FinalizationRegistry==='function'?new FinalizationRegistry(release):null
 function forget(obj){if(obj){release(data.get(obj));data.delete(obj);freed?.unregister(obj)}}
 function intercept(name,trace){
  const orig=gl[name]
  if(!orig)return
  gl[name]=function(){const answer=orig.apply(gl,arguments);trace.apply(null,arguments);return answer}
  unhook.push(()=>gl[name]=orig)
 }
 function target(t){return t>=gl.TEXTURE_CUBE_MAP_POSITIVE_X&&t<=gl.TEXTURE_CUBE_MAP_NEGATIVE_Z?gl.TEXTURE_CUBE_MAP:t}
 function immutable(t,n,f,w,h,d=1){
  let total=0
  for(let j=0;j<n;j++){
   total+=size(f,w,h,d)
   w=Math.max(1,w>>1);h=Math.max(1,h>>1)
   if(t===gl.TEXTURE_3D)d=Math.max(1,d>>1)
  }
  record(units[unit][t],'texture',total*(t===gl.TEXTURE_CUBE_MAP?6:1))
 }
 function image(t,l,f,w,h,b,format,type,src){
  if(arguments.length===6){w=b?.videoWidth||b?.width||0;h=b?.videoHeight||b?.height||0}
  record(units[unit][target(t)],'texture',size(f,w,h),t*100+l)
 }
 intercept('activeTexture',v=>{unit=v-gl.TEXTURE0})
 intercept('bindTexture',(t,v)=>{units[unit][t]=v})
 intercept('bindBuffer',(t,v)=>{
   if(t===gl.ELEMENT_ARRAY_BUFFER){if(va)elements.set(va,v);else boundIndex=v}
   else bound[t]=v
 })
 intercept('bindVertexArray',v=>{va=v})
 intercept('bufferData',(t,src,usage,offset=0,length)=>{
   const dst=t===gl.ELEMENT_ARRAY_BUFFER?(va?elements.get(va):boundIndex):bound[t]
   const k=src?.BYTES_PER_ELEMENT||1
   record(dst,'buffer',typeof src==='number'?src:length?length*k:(src?.byteLength||0)-offset*k)
 })
 intercept('bindRenderbuffer',(t,obj)=>{rbuf=obj})
 intercept('renderbufferStorage',(t,f,w,h)=>record(rbuf,'renderbuffer',size(f,w,h)))
 intercept('renderbufferStorageMultisample',(t,s,f,w,h)=>record(rbuf,'renderbuffer',size(f,w,h,Math.max(1,s))))
 intercept('texStorage2D',immutable);intercept('texStorage3D',immutable)
 intercept('texImage2D',image)
 intercept('texImage3D',(t,l,f,w,h,d)=>record(units[unit][target(t)],'texture',size(f,w,h,d),t*100+l))
 intercept('compressedTexImage2D',(t,l,f,w,h,b,src)=>record(units[unit][target(t)],'texture',src?.byteLength||size(f,w,h),t*100+l))
 intercept('deleteBuffer',forget);intercept('deleteTexture',forget);intercept('deleteRenderbuffer',forget)
 const reset=()=>{
  generation++;peak=0
  data=new WeakMap();elements=new WeakMap();va=rbuf=boundIndex=null;unit=0;bound={}
  units.forEach((u,i)=>{units[i]={}})
  totals.buffer=totals.texture=totals.renderbuffer=0
 }
 gl.canvas.addEventListener('webglcontextlost',reset)
 return {
  get bytes(){return totals.buffer+totals.texture+totals.renderbuffer},
  read(){return {...totals,total:this.bytes,peak}},
  dispose(){gl.canvas.removeEventListener('webglcontextlost',reset);unhook.forEach(f=>f());reset()}
 }
}

// WebGL 2 timestamp queries are optional. Poll only completed result sets,
// order them by frame, and discard disjoint batches (e.g. a clock change).
// CPU submission time is kept separate and never reported as GPU timing.
export function frameMeter(gl){
 const pool=[],pending=[],LIMIT=5,clock=()=>performance.now()
 let ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),active=false,round=0,stamp=-1
 let stats={},startMs=0,underway=null,query=null,seq=0,sampleCount=0,disjoint=0,lastGpu=0
 const intervals=[]
 const names=()=>Object.values(stats)
 const keep=(before,now)=>before==null?now:before*.773+now*.227
 function recycle(set){for(let p of set)pool.push(p.q)}
 function clearQueue(){while(pending.length)recycle(pending.pop())}
 function poll(){
  if(!ext||pending.length===0)return
  if(gl.getParameter(ext.GPU_DISJOINT_EXT)){clearQueue();disjoint++;lastGpu=0;for(let row of names())row.gpu=null;return}
  while(pending.length){
    let group=pending[0]
    if(!gl.getQueryParameter(group[group.length-1].q,gl.QUERY_RESULT_AVAILABLE))break
    let total=0
    for(let {id,q} of group){
      const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6
      stats[id].gpu=keep(stats[id].gpu,ms)
      total+=ms
    }
    recycle(pending.shift());lastGpu=total;sampleCount++
  }
 }
 function reset(){
  clearQueue();intervals.length=0;round=0;sampleCount=0;stamp=-1;lastGpu=0
  for(let row of names())row.gpu=row.cpu=null
 }
 function lost(){
  pending.length=pool.length=0;underway=query=null;ext=null
  reset()
 }
 function restored(){ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')}
 gl.canvas.addEventListener('webglcontextlost',lost)
 gl.canvas.addEventListener('webglcontextrestored',restored)
 return {
  configure(tasks){
   reset()
   stats=Object.fromEntries(tasks.map(t=>[t.id,{id:t.id,title:t.title,cpu:null,gpu:null}]))
   while(pool.length>tasks.length*LIMIT)gl.deleteQuery(pool.pop())
  },
  get active(){return active},set active(b){if(active!==!!b){reset();active=!!b}},
  reset,
  begin(){
   if(!active)return
   const now=clock(),dt=now-stamp
   if(stamp>0&&dt>0&&dt<1500){
     intervals.push(dt)
     if(intervals.length>143)intervals.shift()
   }
   stamp=now
   poll()
   underway=ext&&round++%5===0&&pending.length<LIMIT?[]:null
  },
  start(id){
   if(!active)return
   if(underway){
     query=pool.pop()||gl.createQuery()
     if(query)gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
   }
   startMs=clock()
  },
  endPass(id){
   if(!active)return
   const elapsed=clock()-startMs
   stats[id].cpu=keep(stats[id].cpu,elapsed)
   if(query){
    gl.endQuery(ext.TIME_ELAPSED_EXT)
    underway.push({id,q:query})
    query=null
   }
  },
  end(){
   if(!active)return
   if(underway?.length)pending.push(underway)
   underway=null;seq++
  },
  read(){
   const rows=names(),it=[...intervals].sort((a,b)=>a-b)
   const sum=(f,k)=>f.reduce((z,x)=>z+(k?x[k]||0:x),0)
   const ok=sampleCount>0&&rows.every(z=>z.gpu!=null)
   return {supported:!!ext,seq,sampleCount,disjoint,
    fps:it.length>0?it.length*1000/sum(it):0,p95:it[Math.floor(it.length*.95)]||0,
    cpu:sum(rows,'cpu'),gpu:ok?sum(rows,'gpu'):null,lastGpu:ok?lastGpu:null,
    rows:rows.map(r=>({...r}))}
  },
  dispose(){
   reset()
   while(pool.length)gl.deleteQuery(pool.pop())
   gl.canvas.removeEventListener('webglcontextlost',lost)
   gl.canvas.removeEventListener('webglcontextrestored',restored)
  }
 }
}
