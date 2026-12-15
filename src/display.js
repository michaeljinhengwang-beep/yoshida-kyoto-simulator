import {controls} from './quality.js'
import {MiB} from './gpuWatch.js'
import {mobile} from './platform.js'
const fixed=(n,k=1)=>n==null?'—':n.toFixed(k)
function el(parent,tag,cls='',msg=''){
 const node=document.createElement(tag)
 node.className=cls
 if(msg)node.textContent=msg
 parent.append(node)
 return node
}
export function instruments(canvas,composer,renderer,preset){
 const screen=el(canvas.parentNode,'aside','gpu-card')
 screen.hidden=true
 const header=el(screen,'header')
 const h=el(header,'strong')
 const size=el(header,'span')
 const line=el(screen,'div','gpu-line')
 const graph=el(screen,'canvas')
 graph.width=528;graph.height=58
 const ctx=graph.getContext('2d')
 const target=el(screen,'div','gpu-line')
 const memory=el(screen,'footer')
 const detail=el(screen,'section')
 let mode=0,last=0,history=[],rows=[],signature=''
 function toggle(){
  mode=(mode+1)%3
  screen.hidden=mode===0
  detail.hidden=mode!==2
  history.length=0;last=-1e6
  composer.meter.active=mode>0
  return mode
 }
 function tick(t){
  if(!mode||t-last<249)return
  last=t
  const r=composer.meter.read(),m=composer.storage.read()
  const config=composer.config,inf=renderer.info.render
  if(!config)return
  h.textContent=r.fps>0?fixed(r.fps,0)+' FPS':'采样中'
  size.textContent=config.w+' × '+config.h+'  /  '+preset.active.title
  const gpu=r.supported?fixed(r.gpu,2)+' ms':'不支持计时'
  line.textContent='GPU  '+gpu+'　提交  '+fixed(r.cpu,2)+' ms'
  target.textContent='P95 帧时  '+fixed(r.p95,1)+' ms　绘制  '+inf.calls
  memory.textContent=m?'显存估算　'+fixed(MiB(m.total),0)+' MiB　 ·　F3 '+(mode===1?'细分':'关闭'):
   '纹理 '+renderer.info.memory.textures+'　几何体 '+renderer.info.memory.geometries
  history.push([r.cpu,r.gpu,r.fps>0?1e3/r.fps:0])
  if(history.length>88)history.shift()
  ctx.clearRect(0,0,528,58)
  for(let [index,color] of [[2,'#d6e4e3'],[0,'#f9b465'],[1,'#67e5c5']]){
   ctx.fillStyle=color
   for(let i=0;i<history.length;i++){
    const ms=history[i][index]
    if(ms!=null)ctx.fillRect(528-(history.length-i)*6,56-Math.min(55,ms*1.61),6,2.3)
   }
  }
  if(mode!==2)return
  const labels=r.rows.map(v=>v.id).join('.')
  if(labels!==signature){
   signature=labels;detail.replaceChildren();rows=[]
   for(let v of r.rows){
    const row=el(detail,'div')
    el(row,'span','',v.title)
    rows.push([el(row,'i'),el(row,'b')])
   }
   el(detail,'p')
  }
  r.rows.forEach((v,i)=>{
   rows[i][0].style.width=Math.round(100*Math.min(1,(v.gpu||0)/Math.max(.01,r.gpu||1)))+'%'
   rows[i][1].textContent=v.gpu==null?'—':fixed(v.gpu,3)+' ms'
  })
  detail.lastChild.textContent=m?'纹理 '+fixed(MiB(m.texture),0)+'　网格等 '+fixed(MiB(m.buffer),0)+'　渲染缓冲 '+fixed(MiB(m.renderbuffer),0)+' MiB':
   '着色程序 '+renderer.info.programs.length+'　渲染阶段 '+r.rows.length
 }
 return {toggle,tick,get mode(){return mode}}
}

export function graphicsPanel({panel,button,paper,preset,canvas,pause,change,setGraphics,save,close,monitor}){
 panel('display','YOSHIDA　 /　 GRAPHICS','画面设置')
 paper.classList.add('graphics')
 const top=el(paper,'div','display-head'),size=el(top,'b'),hint=el(top,'span')
 const settings=[]
 const group=(name,values,act,key)=>{
  let wrap=el(grid,'div','setting')
  wrap.dataset.setting=key
  const select=el(wrap,'label','',name)
  const items=[]
  for(let [value,label] of values){
   let b=button(wrap,label,()=>{
    if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur()
    act(value);paint()
   })
   b.type='button';b.dataset.value=value
   b.setAttribute('aria-label',name+' '+label)
   if(key!=='tier')b.disabled=!preset.accepts(key,value)
   items.push([value,b])
  }
  if(key!=='tier'){
   select.title='恢复跟随预设'
   const auto=button(wrap,'↶',()=>{preset.override(key,null);change();save();paint()},'inherit')
   auto.title='本项跟随预设';auto.setAttribute('aria-label',name+' 跟随预设')
  }
  settings.push({key,items,wrap,select})
 }
 const grid=el(paper,'section','display-controls')
 group('预设',[[-1,'自动'],[0,'精细'],[1,'平衡'],[2,'流畅']],n=>{preset.defaults();setGraphics(n)},'tier')
 for(let [k,name,values] of controls){
  group(name,values,v=>{preset.override(k,v);change();save()},k)
 }
 function paint(){
  size.textContent=canvas.width+' × '+canvas.height+' px'
  hint.textContent='当前画面　'+preset.name
  for(let {key,items,wrap} of settings){
    const v=key==='tier'?preset.option:preset.active[key]
    for(let [n,b] of items)b.setAttribute('aria-pressed',n===v?'true':'false')
    wrap.classList.toggle('custom',key in preset.changes)
  }
 }
 paint()
 let tips=el(paper,'footer','display-info','选预设可重置全部参数。按行尾的 ↶ 恢复单项。')
 if(mobile)tips.textContent='手机采用快速抗锯齿。画面卡顿时可选「流畅」。↶ 恢复单项设置。'
 else if(!preset.availability.float)tips.textContent='设备不支持浮点画面缓冲。接触暗部与柔光已关闭。'
 const actions=el(paper,'div','display-actions')
 button(actions,'返回菜单',pause)
 button(actions,mobile?'性能监测':'F3　性能',()=>{monitor.toggle()})
 button(actions,'继续游戏',close,'go',true)
}
