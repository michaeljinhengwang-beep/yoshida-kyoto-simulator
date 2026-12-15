import {mobile} from './platform.js'

// 3-D resolution limits in device pixels. The interface and Japanese
// typography always keep the actual browser resolution.
const desktop=[
 {title:'精细',people:0,size:0,shadowMap:0,samples:4,occlusion:2,bloom:2,detail:0,relief:2,reflections:1,mips:0,sharp:.77,look:0,exposure:1},
 {title:'平衡',people:1,size:1,shadowMap:1,samples:2,occlusion:1,bloom:1,detail:1,relief:1,reflections:1,mips:0,sharp:.77,look:0,exposure:1},
 {title:'流畅',people:2,size:2,shadowMap:2,samples:0,occlusion:0,bloom:0,detail:2,relief:0,reflections:0,mips:1,sharp:.53,look:0,exposure:1}
]
// Mobile keeps edge smoothing in the colour pass. Keep the same texture
// budget across presets so changes never require another KTX2 transcode.
export const profiles=mobile?[
 {...desktop[2],title:'精细',size:0,shadowMap:0,people:1,detail:1,bloom:1,sharp:.77},
 {...desktop[2],title:'平衡',size:1,shadowMap:1,people:1},
 {...desktop[2]}
]:desktop
const widths=mobile?[1280,1024,854]:[1920,1600,1280]
const heights=mobile?[720,576,480]:[1080,900,720]
const atlases=mobile?[1024,768,512]:[3072,2048,1024]
const actorRadii=mobile?[68,52,39]:[106,83,58]
const shadowRadii=mobile?[21,16,12]:[36,28,21]
const options=[
 ['size','画面上限',[2,1,0].map(i=>[i,heights[i]+'p'])],
 ['samples','边缘抗锯齿',[[0,'快速'],[2,'2×'],[4,'4×']]],
 ['shadowMap','日光阴影',[[2,'轻量'],[1,'标准'],[0,'清晰']]],
 ['occlusion','接触暗部',[[0,'关'],[1,'半分辨率'],[2,'全分辨率']]],
 ['detail','远景与人群',[[2,'简约'],[1,'标准'],[0,'完整']]],
 ['people','人物纹理',[[2,'节省'],[1,'标准'],[0,'精细']]],
 ['mips','建筑纹理',[[1,'1024'],[0,'2048']]],
 ['relief','砖石凹凸',[[0,'法线'],[1,'视差'],[2,'深度遮挡']]],
 ['reflections','环境反射',[[0,'关'],[1,'开']]],
 ['bloom','柔光',[[0,'关'],[1,'轻量'],[2,'细腻']]],
 ['sharp','细节锐化',[[0,'关'],[.53,'柔和'],[.77,'标准'],[1.15,'清晰']]],
 ['look','色调',[[0,'秋日'],[1,'自然'],[2,'高对比']]],
 ['exposure','画面亮度',[[.833,'−'],[1,'正常'],[1.22,'＋']]]
]
// Remove unsupported settings here so stale saved overrides cannot bring
// expensive desktop rendering paths back when the page is reopened.
const fixedOnMobile=['samples','occlusion','mips','relief','reflections']
export const controls=mobile?options.filter(([key])=>!fixedOnMobile.includes(key))
 .map(([key,title,list])=>[key,title,key==='bloom'?list.slice(0,2):list]):options
export const budget={value:mobile?2:0}
export function quality(renderer,initial,saved){
 const gl=renderer.getContext(),cap=renderer.capabilities
 let pick=initial,level=0,stat=[],lock=0,slow=0,last=0,rendered=0
 const maxSize=Math.min(cap.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE))
 const float=renderer.extensions.has('EXT_color_buffer_float')
 const active={},changes={},availability={
  mips:!!(gl.getExtension('EXT_texture_compression_bptc')||gl.getExtension('WEBGL_compressed_texture_astc')||
   gl.getExtension('WEBGL_compressed_texture_s3tc')||(mobile&&gl.getExtension('WEBGL_compressed_texture_etc')))&&maxSize>=2048,
  float,maxSize,maxSamples:cap.maxSamples
 }
 function accepts(key,v){
  const row=controls.find(e=>e[0]===key)
  if(!row||!row[2].some(([n])=>n===v))return false
  if((key==='occlusion'||key==='bloom')&&v>0&&!float)return false
  if(key==='samples'&&v>cap.maxSamples)return false
  if(key==='shadowMap'&&atlases[v]>maxSize)return false
  if(key==='mips'&&v===0&&!availability.mips)return false
  return true
 }
 for(let [key,v] of Object.entries(saved||{}))if(accepts(key,v))changes[key]=v
 function merge(){
  Object.assign(active,profiles[level],changes)
  if(!float)active.occlusion=active.bloom=0
  if(!availability.mips)active.mips=1
  active.samples=Math.min(active.samples,cap.maxSamples)
  active.width=widths[active.size]
  active.height=heights[active.size]
  active.atlas=Math.min(maxSize,atlases[active.shadowMap])
  active.actors=actorRadii[active.detail]
  active.shadow=shadowRadii[active.shadowMap]
  budget.value=active.detail
 }
 function override(key,v){
  if(v===null)delete changes[key]
  else if(accepts(key,v))changes[key]=v
  else return false
  merge()
  return true
 }
 function defaults(){
  for(let k of Object.keys(changes))delete changes[k]
  merge()
 }
 const cores=navigator.hardwareConcurrency||8,memory=navigator.deviceMemory||8
 // Prefer observed behaviour over a model-name database. Never send adapter
 // details or frame timings anywhere. Fixed profiles bypass the governor.
 let start=cores<=4||memory<4||maxSize<2048||cap.maxSamples<2?2:
  cores<=6||memory<=4||maxSize<3072||cap.maxSamples<4?1:0
 if(mobile)start=cores<=4||memory<=4||maxSize<2048?2:1
 function update(n){
  level=Math.max(maxSize<atlases[1]?2:maxSize<atlases[0]?1:0,n)
  merge()
  stat.length=0;slow=0;lock=0;last=0;rendered=0
 }
 update(pick<0?start:pick)
 function set(v){pick=[-1,0,1,2].includes(v)?v:-1;update(pick<0?start:pick)}
 function check(t,allowed,fps){
  if(pick>=0||level>=2)return false
  if(!allowed||!last||t<last||t-last>280){
   last=t;rendered=0;stat.length=0;lock=t+1050;return false
  }
  const ms=t-last;last=t
  if(t<lock||rendered++<20||ms<1)return false
  stat.push(ms)
  if(stat.length<39&&stat.length*ms<2600)return false
  stat.sort((a,b)=>a-b)
  const typical=stat[stat.length>>1]
  const high=stat[Math.floor(stat.length*.83)]
  const floor=mobile?30:level===0?47:38,target=Math.min(fps||60,floor)
  const wait=1000/target
  if(typical>wait*1.15||typical>wait*.89&&high>wait*1.48)slow++
  else slow=0
  stat.length=0
  if(slow>=2){update(level+1);return true}
  return false
 }
 return {
  set,check,override,defaults,changes,accepts,availability,
  next(){set(pick===2?-1:pick+1)},
  get tier(){return level},get option(){return pick},
  get active(){return active},
  get name(){return (pick<0?'自动 · ':'')+profiles[level].title+(Object.keys(changes).length?' · 自定':'')},
  get maxAtlas(){return active.atlas}
 }
}
