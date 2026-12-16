// Track keys and touch contacts separately. A lost pointer, a notification
// or a tab switch must not leave a brake or a pedal permanently held.
export function holds(screen,mapping,onChange=()=>{}){
 const sources=new Map()
 const has=key=>{for(const item of sources.values())if(item===key)return true;return false}
 function down(id,key){
  if(!key||sources.has(id))return
  const already=has(key)
  sources.set(id,key)
  if(!already)changed(key,true)
 }
 function up(id){
  const key=sources.get(id)
  if(!key)return
  sources.delete(id)
  if(!has(key))changed(key,false)
 }
 function changed(key,state){
  screen.querySelector('[data-hold="'+key+'"]')?.classList.toggle('held',state)
  onChange(key,state)
 }
 const start=e=>{
  const key=e.target.closest('[data-hold]')?.dataset.hold
  if(!key)return
  e.preventDefault()
  screen.setPointerCapture(e.pointerId);down(e.pointerId,key)
 }
 const end=e=>up(e.pointerId),listeners={pointerdown:start,pointerup:end,pointercancel:end,lostpointercapture:end}
 for(let [k,f] of Object.entries(listeners))screen.addEventListener(k,f)
 const clear=()=>{for(const key of [...sources.keys()])up(key)}
 return {has,down:e=>down(e.code,mapping[e.code]),up:e=>up(e.code),clear,
  dispose(){clear();for(let [k,f] of Object.entries(listeners))screen.removeEventListener(k,f)}}
}
export const holdButton=(key,title,kbd='',css='')=>'<button class="hold-key '+css+'" type="button" data-hold="'+key+'">'+title+(kbd?'<kbd>'+kbd+'</kbd>':'')+'</button>'
export function fxTime(minute){
 const m=Math.floor(minute)%1440
 return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
