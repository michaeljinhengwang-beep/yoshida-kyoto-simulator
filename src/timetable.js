import {life} from './life.js'
import {pieces,first,last,times,constraint,suggest,placeBlock} from './termBlocks.js'
import {dayInfo,days} from './term.js'
import {btn,icon} from './handset.js'
const {min,max,floor}=Math,clone=v=>JSON.parse(JSON.stringify(v))
export function timetable({s,finish,cancel,screen,tip}){
 const b=life(s),memory=b.timetable
 let table=clone(b.plans),week=floor(s.d/7)*7,id='practice',drag=null,moving=null
 const undo=[],recent=floor(s.d/7)*7
 const count=()=>Object.entries(table).reduce((n,[d,row])=>n+row.filter((v,k)=>v&&!constraint(s,+d,k)).length,0)
 function periodGrid(){
  let w='<div class="headcell">时间</div>'
  for(let j=0;j<7;j++){
   const d=week+j,info=dayInfo(d)
   w+='<div class="headcell '+(d===s.d?'today':'')+'"><span>'+days[d%7]+'</span><b>'+info.t+'</b></div>'
  }
  for(let k=0;k<8;k++){
   w+='<strong>'+times[k]+'<i>00</i></strong>'
   for(let d=week;d<week+7;d++){
    const key=d+'-'+k,mark=table[d]?.[k],lock=constraint(s,d,k)
    const item=mark&&pieces[mark.id],source=moving&&moving.d===d&&moving.k===mark?.k
    const label=lock||(mark?item[0]:'')
    const style=lock?lock==='期末'?'exam-day':lock==='—'||lock==='已过'?'past':'fixed':
       mark?item[2]+(item[1]>1?(k===mark.k?' cap':' tail'):'')+(source?' chosen':''):'free'
    w+=btn('cell:'+key,mark&&!lock&&k>mark.k?'<span></span>':label,'piece '+style,dayInfo(d).date+' '+times[k]+'点 '+(label||'空闲'))
   }
  }
  return '<div class="period-grid">'+w+'</div>'
 }
 function buttons(){
  let c=''
  for(let [key,[name,len,tone]] of Object.entries(pieces))
    c+=btn('tile:'+key,name+'<small>'+len+'</small>',tone+(key===id?' selected':''))
  return '<div class="pieces">'+c+btn('tile:erase','擦除',id==='erase'?'selected':'')+'</div>'
 }
 function render(){
  const back=week>recent?btn('week:-1',icon('back'),'tin','上一周'):'<i></i>'
  const forward=week<112?btn('week:1',icon('next'),'tin','下一周'):'<i></i>'
  const note=moving?'已选中「'+pieces[moving.id][0]+'」，点目标格移动。':id==='erase'?'点一个已排好的活动，移除整块。':pieces[id][3]+' · 占 '+pieces[id][1]+' 格'
  screen.innerHTML='<section class="timebook"><div class="semester-grid"><div class="planner-head"><div><small>七月　·　期末前 '+(116-s.d)+' 天</small><h2>两周课表</h2></div>'+
   '<div>'+back+'<b>'+dayInfo(week).t+' — '+dayInfo(week+6).t+' 日</b>'+forward+'</div>'+btn('closeGrid',icon('close'),'tin','取消未保存的修改')+'</div>'+
   periodGrid()+'<p class="plan-note">浅灰为固定或已过时段。每格约 2 小时，每两格合并推进。</p></div>'+
   '<div class="planner-tools"><h3>安排活动</h3><p>点选活动，再点格子放入。已有安排可以拖动或点选挪走。</p>'+
   buttons()+'<p class="chosen-info">'+note+'</p><div class="plan-spread">'+btn('suggest','补全空位','wide')+btn('undo','撤销','wide')+btn('clearWeek','清空本周','wide')+'</div>'+
   '<div class="reserve"><span>已安排 <b>'+count()+'</b> 格</span><span>机动余额 <b>'+(memory.spare||0)+'</b> 格</span></div>'+
   '<div class="commit-grid">'+btn('pauseGrid','改用日常计划','wide')+btn('saveGrid','应用课表 '+icon('ok'),'solid')+'</div></div></section>'
 }
 function push(old){
  undo.push(old);if(undo.length>24)undo.shift()
  moving=null;render()
 }
 function reset(){
  moving=null;drag=null
 }
 function cell(value,from=null){
  const [d,k]=value.split('-').map(Number)
  const tile=table[d]?.[k],piece=from?.id||moving?.id||id
  if(!from&&!moving&&tile&&!constraint(s,d,k)&&id!=='erase'){
   moving={id:tile.id,d,k:tile.k};render();return
  }
  const before=clone(table),error=placeBlock(s,table,d,k,piece,from||moving)
  if(error){tip(error);return}
  push(before)
 }
 function action(op,v){
  if(op==='cell')cell(v)
  if(op==='tile'&&(pieces[v]||v==='erase')){id=v;reset();render()}
  if(op==='week'){week=max(recent,min(112,week+7*Number(v)));render()}
  if(op==='undo'){if(undo.length){table=undo.pop();reset();render()}else tip('还没有可撤销的改动。')}
  if(op==='clearWeek'){
   const old=clone(table)
   for(let d=week;d<week+7;d++)for(let k=0;k<8;k++)if(table[d]?.[k]&&!constraint(s,d,k))placeBlock(s,table,d,k,'erase')
   push(old)
  }
  if(op==='suggest'){const old=clone(table);suggest(s,table);push(old);tip('已保留原来的安排，并补上可用时段。')}
  if(op==='closeGrid')cancel()
  if(op==='pauseGrid'||op==='saveGrid'){
   if(op==='saveGrid'&&!count()){tip('先放一块活动，或点「补全空位」。');return}
   finish({table,using:op==='saveGrid'})
  }
 }
 const locate=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-w^="cell:"]')
 const start=e=>{
  const tag=e.target.closest('[data-w]')?.dataset.w
  if(!tag||drag)return
  const [op,v]=tag.split(':')
  if(op==='cell'){
   const [d,k]=v.split('-').map(Number),src=table[d]?.[k]
   if(src&&!constraint(s,d,k))drag={from:{id:src.id,k:src.k,d}}
  }
  if(op==='tile')drag={id:v}
  if(drag)Object.assign(drag,{x:e.clientX,y:e.clientY,pointer:e.pointerId})
 }
 const move=e=>{
  if(!drag||e.pointerId!==drag.pointer)return
  if(!drag.ghost&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>8){
   const token=drag.id||drag.from.id
   const g=document.createElement('div')
   g.className='block-ghost';g.textContent=pieces[token]?.[0]||'擦除'
   screen.appendChild(g);screen.setPointerCapture(e.pointerId);drag.ghost=g
  }
  if(drag.ghost){
   const q=drag.ghost;q.style.left=e.clientX+'px';q.style.top=e.clientY+'px'
   drag.mark?.classList.remove('drop');drag.mark=locate(e);drag.mark?.classList.add('drop')
  }
 }
 function stop(e){
  if(!drag||e&&e.pointerId!==drag.pointer)return
  const last=drag;drag=null
  if(!last.ghost)return
  last.ghost.remove();last.mark?.classList.remove('drop')
  if(!e||e.type!=='pointerup')return
  if(last.id){id=last.id;moving=null}
  const slot=locate(e)?.dataset.w
  if(slot)cell(slot.split(':')[1],last.from)
  else render()
 }
 const inputs={pointerdown:start,pointermove:move,pointerup:stop,pointercancel:stop,lostpointercapture:stop}
 for(let [k,f] of Object.entries(inputs))screen.addEventListener(k,f)
 render()
 return {action,key(e){
  if(e.repeat)return
  if(e.code==='Escape'){if(moving){reset();render()}else cancel()}
  if(e.code==='ArrowRight')action('week','1')
  if(e.code==='ArrowLeft')action('week','-1')
  if(e.code==='Enter')action('saveGrid')
 },get table(){return table},blur(){stop()},dispose(){
  stop()
  for(let [k,f] of Object.entries(inputs))screen.removeEventListener(k,f)
 }}
}
