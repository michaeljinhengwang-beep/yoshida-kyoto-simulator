import {money,cap,svg,label,section,bars,note,dial,icon,pills} from './electiveStudyTools.js'
import {newGame,basketball,playBall,teamResult} from './electiveStudyCourt.js'
import {playCut,stopCut} from './electiveStudyAudio.js'
import {studioPreview,studioStep,studioSetup,studioScore} from './electiveStudyStudio.js'

const tags=(a,b,op,sel)=>a.map((part,i)=>b(op+':'+i,part,sel?.includes(i)?'picked':'')).join('')
const yellow='#f4d894',teal='#10524d',paper='#fdf6dc',orange='#d26132'
const prices=[300,350,400,450,500,550,600],demand=[94,86,74,61,43,28,14]
function profit(x){
 const visitors=demand[x.price],price=prices[x.price],capacity=30*(1+x.helpers)
 const sold=Math.min(visitors,x.stock,capacity)
 const waste=x.stock-sold,cost=x.stock*180+x.helpers*2400
 const income=sold*price-cost
 return {price,stock:x.stock,helpers:x.helpers,visitors,sold,waste,cost,income,capacity}
}
function ledger(x,b){
 const rec=profit(x)
 const figure=svg(460,122,'<rect width="460" height="122" rx="10" fill="'+teal+'"/>'+
   prices.map((p,i)=>{
    const h=demand[i]*.73,u=32+i*66
    return '<rect x="'+(u-15)+'" y="'+(94-h)+'" width="30" height="'+h+'" rx="3" fill="'+(x.price===i?yellow:'#6da69e')+'"/>'+
     label(u,88-h,demand[i]+'人',paper,12)+label(u,112,'¥'+p,x.price===i?yellow:paper,12)
   }).join(''),'模拟客流随单价的变化')
 return section('球馆外的饭团套餐','试算至少两种售价')+figure+
  '<div class="els-dials">'+dial(b,'price','单价',money(rec.price))+dial(b,'stock','备货',x.stock+' 份')+dial(b,'helpers','雇员',x.helpers+' 人')+'</div>'+
  '<p class="els-hint">每份进价 ¥180。你能卖 30 份，每多请一人多卖 30 份，人工费 ¥2,400。剩货无法退回。</p>'+
  bars([['预计卖出',rec.sold+' 份'],['剩余',rec.waste+' 份'],['利润',money(rec.income),rec.income>0?'good':'bad']])+
  b('capture','记下 '+money(rec.price)+' 的方案','wide-cta')+
  (x.tests.length?section('选一份账本提交',x.tests.length+' 份记录')+
  '<div class="els-records">'+x.tests.map((r,i)=>b('prefer:'+i,
   '<strong>'+money(r.price)+'</strong><small>'+r.stock+' 份 · 雇 '+r.helpers+' 人</small><b>'+money(r.income)+'</b>',i===x.prefer?'picked':'')).join('')+'</div>':'')+
   '<p class="els-hint">同价方案会更新备货和人数。课堂账本不动用生活费。</p>'
}
function ledgerResult(x){
 const r=x.tests[x.prefer]
 if(!r||x.tests.length<2)return {ready:false,hint:'换一个售价再记一笔，比较净利润'}
 const other=x.tests.filter((_,i)=>i!==x.prefer).sort((a,b)=>b.income-a.income)[0]
 const why=r.waste?'多进的 '+r.waste+' 份吃掉了 '+money(180*r.waste)+'。':r.capacity<r.visitors?'有客人排到散场还没买上，试试增派人手。':r.sold<r.visitors?'套餐提前售罄，可以考虑多备一些。':'没有浪费。继续提价要留意流失的客人。'
 const score=cap(32+Math.round(r.income/176)-(r.income<other.income?8:0),10,100)
 return {ready:true,score,summary:'售价 '+money(r.price)+'，卖掉 '+r.sold+' 份，利润 '+money(r.income)+'。另一份 '+money(other.price)+' 的方案利润为 '+money(other.income)+'。'+why,details:r}
}

// Build the ten-second cut with three fixed editing windows.
const samples=['运球','急停与入网','欢呼','钟声']
const points=['球员通道','边线中段','观众席','顶棚下']
const audioHints=['运球清楚，远处的掌声很轻。','鞋底、篮网和人声都能分开听见。','人声压住了地板上的一连串响声。','屋顶反射会把落地声拖长半拍。']
function waves(x){
 let scene='<rect width="480" height="140" fill="'+teal+'" rx="11"/>'
 for(let i=0;i<3;i++){
   const u=[11,148,331][i],w=[136,182,137][i],k=x.clips[i]
   const c=[yellow,'#e78b67','#7fd7c0','#b4b9ed'][k]||paper
   scene+='<rect x="'+u+'" y="13" width="'+w+'" height="98" rx="5" fill="'+(k==null?'#0b3d3a':'#1a6460')+'"/>'+
    label(u+10,32,(i+1)+'　'+(samples[k]||'待剪入'),c,13,'start')+
    label(u,130,['00:00','00:03','00:07'][i],paper,12,'start')
   for(let j=0;j<w-15;j+=3){
    const n=j/(w-15)
    const m=k==null?0:k===0?Math.pow(1-((4*n+3*n*n)%1),2):k===1?(n>.8?1:.43)*(.5+.49*Math.sin(j*3.7)):k===2?Math.pow(1-n,.46):Math.exp(-n*3.7)
    const h=1+28*m*(.37+.6*Math.abs(Math.cos(j*4.09)))
    scene+='<path stroke="'+c+'" stroke-width="1.8" d="M'+(u+8+j)+' '+(71-h)+'v'+(h*2)+'"/>'
   }
 }
 scene+=label(467,130,'00:10',paper,12,'end')
 if(x.playing)scene+='<rect x="10" y="6" width="2" height="111" fill="#fff"><animate attributeName="x" values="10;468" dur="10s" fill="freeze"/></rect>'
 return svg(480,140,scene,'三段式球赛声音剪辑时间线')
}
function mix(x,b){
 return section('收音位置','模拟现场 · 无需麦克风')+pills(b,'pos',points,x.position)+
  note('耳返',audioHints[x.position])+
  section('十秒剪辑','依次点选片段，再点一次移除')+
  waves(x)+'<div class="els-pills">'+tags(samples,b,'clip',x.clips)+'</div>'+
  '<div class="els-pills">'+b('listen',icon('ear')+'试听原声')+
   (x.clips.length===3?b('preview',icon('play')+'播放成片','highlight'):'')+b('clear','清空')+'</div>'+
  (x.error?note('静音模式','设备未启用音频，可看波形提交。'):'')+
  '<p class="els-hint">让没看球的人听出球从手里离开、落进网里、全场起身的那一瞬。</p>'
}
function mixResult(x){
 const ready=x.clips.length===3
 const score=x.clips.reduce((v,k,i)=>v+(i===k?18:3),[32,46,29,21][x.position])
 const summary=points[x.position]+'收音，'+x.clips.map(i=>samples[i]).join(' → ')+'。'+(x.clips.join('')==='012'?'澪闭着眼，恰好在进球的时候抬起了手。':'澪倒回去又听了一遍。她问，到底是谁先进的球？')+audioHints[x.position]
 return {ready,score,summary,details:{position:x.position,clips:x.clips.slice()},hint:'剪入三个片段组成十秒声音作品'}
}
function mixAction(x,op,k,ctx){
 stopCut();x.playing=false
 if(op==='pos'&&points[k])x.position=k
 if(op==='clip'&&samples[k]){
   if(x.clips.includes(k))x.clips=x.clips.filter(v=>k!==v)
   else if(x.clips.length<3)x.clips.push(k)
   else ctx.tip('先点掉一段要替换的声音。')
 }
 if(op==='clear')x.clips=[]
 if(op==='listen'||op==='preview'){
   const cut=op==='preview'?x.clips:[x.clips.at(-1)??0]
   x.error=!playCut(cut,x.position)
   x.playing=op==='preview'&&!x.error
 }
}

// Side elevation, 0.55 drawing units per cm. A line of sight can
// clear the spectators yet miss the sign when it is mounted too high.
const poles=[148,274,404]
function visible(x,eye){
 const u=poles[x.pole]-42,delta=x.height-eye
 const clear=!([176,232,324].some(mid=>mid<poles[x.pole]&&eye+delta*(mid-42)/u<178))
 const slope=delta*.55/u
 return clear&&slope<=.56&&slope>=-.46
}
function queue(x){
 const a=visible(x,116),b=visible(x,162)
 const delay=(x.pole===0?29:0)+(a?0:31)+(b?0:18)
 return {a,b,delay}
}
function signBoard(x,b){
 const q=queue(x),eye=x.eye?162:116,h=186-.55*x.height,u=poles[x.pole],y=186-eye*.55
 let drawing='<rect width="480" height="211" rx="9" fill="#e3e4d7"/>'+
 '<path stroke="#c4cec6" stroke-width="1" d="M0 43H480M0 82H480M0 122H480M0 162H480M92 0V186M184 0V186M276 0V186M368 0V186"/>'+
 '<path stroke="#adbcac" stroke-width="2" d="M0 186H480"/>'+
 '<path d="M390 186V62h70v124" fill="#c0916a" stroke="#976545" stroke-width="3"/>'+
 '<path d="M399 186V72h52v114" fill="#688782"/>'+label(425,121,'入口',paper,14)+
 '<path d="M456 160H362" stroke="#babc87" stroke-width="4" stroke-dasharray="12 6"/>'
 function body(x,y,c){
  return '<g fill="'+c+'"><rect x="'+(x-12)+'" y="'+(y+11)+'" width="24" height="'+(184-y-11)+'" rx="7"/><circle r="10" cx="'+x+'" cy="'+y+'"/></g>'
 }
 drawing+=body(42,y,orange)
 for(const [i,v] of [176,232,324].entries())drawing+=body(v,99,['#87a39b','#78988d','#91aa9f'][i])
 drawing+='<path d="M42 '+y+'L'+u+' '+h+'" stroke="'+(visible(x,eye)?teal:'#c14c2b')+'" stroke-width="2.4" stroke-dasharray="6 3"/>'+
 '<circle r="3" cx="45" cy="'+y+'" fill="white"/>'+
 '<path stroke="#486c62" stroke-width="4" d="M'+u+' '+h+'V186"/>'+
 '<rect x="'+(u-39)+'" y="'+(h-14)+'" width="78" height="28" fill="'+teal+'" rx="6"/>'+
 label(u,h+5,'检票　→',paper,13)+label(42,203,'观众',teal,13)+label(u,203,x.height+' cm',teal,13)
 return section('入口侧视图','虚线是视线')+svg(480,211,drawing,'检票处人群、指示牌与视线')+
  bars([['低视点',q.a?'可读':'看不清',q.a?'good':'bad'],['高视点',q.b?'可读':'看不清',q.b?'good':'bad'],['额外排队',q.delay+' 秒']])+
  '<div class="els-dials">'+dial(b,'height','牌面中心',x.height+' cm')+
  '<div>'+section('观察者视线')+pills(b,'eye',['116 cm','162 cm'],x.eye)+'</div></div>'+
  section('移动检票牌')+pills(b,'pole',['队尾前','中段','入口旁'],x.pole)+
  '<p class="els-hint">把视线抬过排队的人头。牌子离队尾太近，停下来读字的人会挡路。离地过高，矮个子得仰头找。</p>'
}
function signResult(x){
 const q=queue(x)
 return {ready:x.moved,score:cap(100-q.delay,0,100),
  summary:['队尾前','中段','入口旁'][x.pole]+'，离地 '+x.height+' cm。'+(q.delay?'仍要多等 '+q.delay+' 秒。'+(!q.a?'低视点看不清检票牌。':'留出人流通道会更好。'):'第一个进门的同学没停下来问路。后面排队的人也没有挤成一团。'),
  details:{pole:x.pole,height:x.height,delay:q.delay},hint:'试着移动牌面或改变高度'}
}
export function startLab(id,s){
 if(id==='sport')return newGame(s)
 if(id==='econ')return {price:1,stock:60,helpers:0,tests:[],prefer:-1}
 if(id==='sound')return {position:0,clips:[],playing:false}
 if(id==='design')return {pole:1,height:165,eye:0,moved:false}
 return studioSetup(id,s)
}
export function labView(id,x,s,b){
 if(id==='sport')return basketball(x,b)
 if(id==='econ')return ledger(x,b)
 if(id==='sound')return mix(x,b)
 if(id==='design')return signBoard(x,b)
 return studioPreview(id,x,s,b)
}
export function labAction(id,x,op,arg,s,ctx){
 if(id==='sport')return playBall(x,op,arg)
 if(id==='econ'){
   if(op==='price')x.price=cap(x.price+arg,0,6)
   if(op==='stock')x.stock=cap(x.stock+arg*5,5,100)
   if(op==='helpers')x.helpers=cap(x.helpers+arg,0,3)
   if(op==='capture'){
    const r=profit(x),i=x.tests.findIndex(a=>a.price===r.price)
    x.prefer=i>=0?i:x.tests.length
    x.tests[x.prefer]=r
   }
   if(op==='prefer'&&x.tests[arg])x.prefer=arg
   return
 }
 if(id==='design'){
   if(op==='height')x.height=cap(x.height+arg*15,90,285)
   if(op==='eye')x.eye=arg
   if(op==='pole')x.pole=arg
   if(op!=='eye')x.moved=true
   return
 }
 if(id==='sound')return mixAction(x,op,arg,ctx)
 studioStep(id,x,op,arg,s)
}
export function labResult(id,x,s){
 if(id==='sport')return teamResult(x)
 if(id==='econ')return ledgerResult(x)
 if(id==='sound')return mixResult(x)
 if(id==='design')return signResult(x)
 return studioScore(id,x,s)
}
