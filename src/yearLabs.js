import {cue,tracks,trackIds,extraTrips,sites,lineUp} from './yearScript.js'
import {cap,canAssign,helperPool,userName,has} from './yearRecord.js'
import {scopes,stampTime as hm} from './electiveWeek.js'
import {basketball,newGame,playBall,teamResult} from './electiveStudyCourt.js'
import {playCut} from './electiveStudyAudio.js'

const times=['午休 12:15','傍晚 17:30','开馆后 09:00'],readers=['小组讨论','独自复习','背琴搬运']
const pubs=Object.keys(scopes),questions={
 quiz:[
 ['20 人中有 8 人走了连廊。能写进记录的数字是？',['20%','40%','60%'],1],
 ['问卷全部在食堂门口收回。谁最可能没被问到？',['打第二份饭的人','刚拿到餐盘的人','从不进这间食堂的人'],2]
 ],
 exam:[
 ['走球场需要 75 秒，连廊只要 65 秒。等候时间算哪一段？',['从离开出发点起，两边都记全程','只算抬脚走的时间','用两段里最快的那一段'],0],
 ['雨天人多，晴天人少。怎样判断雨本身有没有影响？',['只问同一支球队','在人流相近的两个时段各走几次','把雨天的观测全部删除'],1]
 ]
}
const slotLabels=['12:00','12:10','12:20','12:30','12:40']
const slots=[['高桥葵',[1,1,1,0,0]],['林舟',[0,1,1,1,0]],['鼓手田中',[0,1,0,1,1]],['窗边插座',[1,1,0,0,0]]]
const tools=['杠铃片','饭团','落单的伞'],lessons=['支点离得越远，越容易举起','第二只饭团，未必还值原价','错过末班车的机会成本']
const survey=['普通步行','雨天排队','运输琴盒'],signals=['一路畅通','雨伞占道','不能走窄楼梯']
const pairs=[[58,74],[108,82],[126,89]]
const takes=['球鞋与球声','食堂的门','雨落在廊檐','正午的钟','售货机低鸣','翻一页纸']
const posNames=['贴近声源','走廊中段','屋檐尽头']
const secret=['原采访 · 仅限在场播放','已撤下的午休地点']
const guests=['新郎祖母','拾音师','花艺师','双语司仪','留学生','摄影师']
const charges={screen:'投影仪租借',court:'球馆场地',print:'全校免费纸图'}
const menu=['热汤饭','冷面','炒面'],price=[280,360,460],amount=[20,34,48],staff=[0,1,2]
const finalWeather=s=>s.year.at==='final'
const last=x=>x.at(-1)
const coin=n=>(n<0?'−':'')+'¥ '+Math.abs(n).toLocaleString('en-US')
const opts=(ar,i)=>ar.includes(i)?ar.filter(x=>x!==i):ar.concat(i)
export function prepareLab(s){
 const y=s.year,q=cue(s)
 if(y.lab?.serial===y.serial)return y.lab
 const lab={kind:q.lab,serial:y.serial}
 const init=({
  map:{when:0,reader:0,scope:2},lunch:{slot:1,job:1},quiz:{answers:[]},exam:{answers:[]},
  teach:{tool:1,idea:0},survey:{rows:[],sample:0,measure:'pair',claim:''},
  wedding:{seats:[2,5,3,1,0,4],selected:-1,absence:false},
  kitchen:{menu:2,price:1,amount:1,staff:1,open:false,strategy:'',pay:true},
  sound:{pos:1,parts:[],live:false},budget:{slips:[]},helpers:{roles:{}},home:{pick:0},
  cycle:{time:0,balance:0,speed:.65,distance:0,hits:0,finished:false},
  bench:{weight:1,reps:0,failed:0,done:false}
 })[q.lab]||{}
 if(q.lab==='ball'){
  init.team=newGame(s)
  if(y.facts.rikuTeam)init.team.energy[1]=91
  if(finalWeather(s)){
   init.team.energy[0]+=Math.round((y.scores.sport||0)*.12)
   init.mode=y.facts.cut==='court'?'rotation':''
  }
 }
 if(q.lab==='survey'&&y.studyData?.length&&y.at!=='research')init.rows=y.studyData.map(p=>({...p}))
 if(q.lab==='sound'&&y.mix&&finalWeather(s)){init.parts=[...y.mix.parts];init.pos=y.mix.pos}
 return y.lab={...lab,...init}
}
export function recipe(s,x){
 const wet=finalWeather(s)
 const unit=price[x.price],count=amount[x.amount],hands=staff[x.staff],hourly=1040
 const supply=[149,113,159][x.menu]*count
 const demand=(wet?[42,17,31]:[27,39,33])[x.menu]+[9,0,-12][x.price]+(s.stats.talk>=34?3:0)
 const weekend=has(s.year,'saki','wedding','schedule')?3:0
 const early=Math.min(Math.floor(demand*.5),count,10+hands*5+weekend)
 const spare=count-early
 const late=Math.min(spare,Math.max(0,demand-early),x.strategy==='stop'?0:x.strategy==='limit'?8:10+hands*6+weekend)
 const overtime=x.strategy==='rush'&&late>9?hands*290:0
 const wages=hands*hourly+overtime,turnover=(early+late)*unit
 const profit=turnover-supply-wages-860
 return {unit,count,hands,supply,demand,early,spare,late,wages,turnover,profit,overtime}
}
function experiment(x){
 const n=survey.map((_,k)=>x.rows.filter(a=>a.sample===k&&a.mode==='pair'))
 const times=n.map(a=>a.length?[Math.round(a.reduce((v,b)=>v+b.a,0)/a.length),Math.round(a.reduce((v,b)=>v+b.b,0)/a.length)]:null)
 return {n,times,complete:n.every(a=>a.length>=1),repeat:n.some(a=>a.length>=2)}
}
export function takeSample(x){
 if(x.rows.length>=9)return
 const i=x.sample,m=x.measure
 const [a,b]=pairs[i]
 const t=x.rows.filter(q=>q.sample===i).length
 x.rows.push({sample:i,mode:m,a:a+[-2,1,0,3][t%4],b:b+[1,-1,2,0][t%4]+(m==='uneven'?-13:0)})
}
const suit=x=>x.seats[0]===0&&x.seats[3]===5&&Math.abs(x.seats.indexOf(3)-x.seats.indexOf(4))===1
function checkSeat(x){
 return [x.seats[0]===0,x.seats[3]===5,Math.abs(x.seats.indexOf(3)-x.seats.indexOf(4))===1]
}
export function labResult(s){
 const y=s.year,x=prepareLab(s),f=y.facts
 const final=finalWeather(s)
 const result=(success,feedback,info={},score=success?92:38)=>({success,score,feedback,...info})
 switch(x.kind){
 case 'map':{
  const valid=x.reader===1?x.when>0:x.reader===0?x.when===0:false
  return result(valid,times[x.when]+' · '+readers[x.reader]+' · '+scopes[pubs[x.scope]]+'。'+(valid?'时间和用途对上了。':'试走者没找到合适的空间。'),
   {valid,card:{title:'学习共享空间',when:times[x.when],forWho:readers[x.reader],scope:pubs[x.scope]}})
 }
 case 'lunch':{
  const common=slots.filter(([,row])=>row[x.slot]).length
  return result(common===4,slotLabels[x.slot]+'　'+['你上台敲了三下门铃','你去调低了返听音量','你坐在第一排听'][x.job]+'。'+(common===4?'最后一拍赶在上课铃之前。':'能准时到场的条件只有 '+common+' 项。'),{job:x.job})
 }
 case 'quiz':case 'exam':{
  const exam=x.kind==='exam',qs=questions[x.kind]
  if(qs.some((_,i)=>x.answers[i]==null))return
  const count=qs.filter((a,i)=>a[2]===x.answers[i]).length
  const other=Math.min(9,Math.floor((s.stats.academic-21)*.27))+(exam?(f.winter==='review'?15:0)+(f.proof?6:0):Math.min(y.week.passed*2,8))
  const score=cap(21+count*33+other-(s.energy<28?9:0))
  return result(score>=60,'答对 '+count+' / 2　·　'+score+' 分。'+(score<60?(exam?'下学期有一次重修机会。':'十二月整理错题，可以在冬季考核补回来。'):'独立答题通过。')+' '+(exam?'全程计时，比较相近的人流。':'8 ÷ 20 = 40%。门口问不到从不来的人。'),{},score)
 }
 case 'teach':return result(x.tool===x.idea,tools[x.tool]+' × '+lessons[x.idea]+'。'+(x.tool===x.idea?'下周的借用单上多了一个名字。':'这个演示出乎全班意料。'))
 case 'survey':{
  if(!x.claim||!x.rows.length)return
  const b=experiment(x),ok=b.complete&&x.claim==='sometimes'
  return result(ok,'记录 '+x.rows.length+' 组，配对可用 '+b.n.filter(a=>a.length).length+' / 3 种。'+(ok?'普通步行时球场快，排队或搬琴时连廊快。'+(b.repeat?'复测仍然如此。':'建议再测一次。'):'缺失组、不同步速和过度概括都不能支持结论。'),{rows:x.rows,valid:ok},(b.complete?48:18)+(x.claim==='sometimes'?39:6)+(b.repeat?10:0))
 }
 case 'wedding':{
  if(!x.absence||!x.fix)return
  const ok=suit(x)&&x.fix==='card'
  return result(ok,(ok?'第七桌没有重新洗牌。':'开场晚了十分钟，纱季临时接过话筒。')+'　本班所得 ¥ 1,190。')
 }
 case 'ball':{
  const t=teamResult(x.team)
  if(!t.ready||final&&!x.mode)return
  const tied=t.team.points[0]===t.team.points[1]
  const win=t.team.won||tied&&x.mode==='rotation'&&(t.team.benchShot||t.team.delegated)
  return result(win,t.summary+(x.mode==='rotation'&&tied?'轮换同分按替补贡献定名次。':''),{team:t.team},t.score)
 }
 case 'kitchen':{
  if(!x.open||!x.strategy)return
  const b=recipe(s,x),success=b.profit>=0&&b.early+b.late>=16
  const pay=1150+Math.round(Math.max(0,b.profit)*.2)
  return result(success,'卖出 '+(b.early+b.late)+' / '+b.count+' 份，工钱 '+coin(b.wages)+'，净收入 '+coin(b.profit)+'。'+(final?'':'值班所得 '+coin(pay)+'。'),{ledger:b,pay},cap(38+Math.round(b.profit/91)+b.hands*6))
 }
 case 'sound':{
  if(x.parts.length!==3||new Set(x.parts).size!==3||x.parts.some(i=>!Number.isInteger(i)||i<0||i>5))return
  const ok=x.parts.includes(3)||x.parts.includes(2)&&x.parts.includes(1)
  return result(ok,x.parts.map(i=>takes[i]).join(' → ')+'。'+(x.live?'已试听。':'收下剪辑草稿。')+(final?'离场前请把耳机留在桌上。':''),{parts:x.parts.slice(),pos:x.pos},(ok?78:53)+(x.live?15:0))
 }
 case 'budget':{
  if(x.slips.length<2||x.slips.length>(f.sponsor?3:2))return
  return result(true,x.slips.map(k=>charges[k]).join('、')+'，共 '+coin(x.slips.length*10000)+'。',{slips:x.slips.slice()})
 }
 case 'helpers':return result(true,'交接 '+Object.keys(x.roles).length+' 处。',{roles:{...x.roles}})
 case 'home':return result(true,['钟楼的日落','河堤边的脚印','没有写字的明信片'][x.pick]+'。你把它留在了家里的冰箱门上。')
 case 'bench':return x.done?result(x.reps>=2,'完成 '+x.reps+' 次，杠铃已回架。',{reps:x.reps}):null
 case 'cycle':return x.finished?result(x.time>=17&&x.hits===0&&x.distance>=29.99,'用时 '+x.time.toFixed(1)+' 秒　·　落脚 '+x.hits+' 次。'):null
 }
}
export function changeLab(s,code){
 const y=s.year,x=prepareLab(s),[op,v,r]=code.split(':'),i=+v
 switch(x.kind){
  case 'map':case 'lunch':case 'teach':case 'home':{
   const data={when:times,reader:readers,scope:pubs,slot:slotLabels,job:[0,1,2],tool:tools,idea:lessons,pick:[0,1,2]}
   if(data[op]?.[i]!=null)x[op]=i
   break
  }
  case 'quiz':case 'exam':if(op==='ans'&&questions[x.kind][i]?.[1]?.[+r])x.answers[i]=+r;break
  case 'survey':
   if(op==='sample'&&survey[i])x.sample=i
   if(op==='measure')x.measure=v
   if(op==='record')takeSample(x)
   if(op==='erase')x.rows.pop()
   if(op==='claim')x.claim=v
   break
  case 'ball':
   if(op==='format')x.mode=v
   else playBall(x.team,op,i)
   break
  case 'wedding':
   if(op==='seat'&&x.seats[i]!=null&&!x.absence){
    if(x.selected<0)x.selected=i
    else{const a=x.selected;[x.seats[a],x.seats[i]]=[x.seats[i],x.seats[a]];x.selected=-1}
   }
   if(op==='host')x.absence=true
   if(op==='fix')x.fix=v
   break
  case 'sound':
   if(op==='position'&&posNames[i]){x.pos=i;x.live=false}
   if(op==='sound'&&takes[i]&&x.parts.length<3&&!x.parts.includes(i)){
    x.parts.push(i);x.live=false;playCut([i],x.pos,.67)
   }
   if(op==='drop'){x.parts.splice(i,1);x.live=false}
   if(op==='play')x.live=playCut(x.parts,x.pos,.71)
   break
  case 'budget':
   if(op==='slip'&&charges[v]&&(x.slips.includes(v)||x.slips.length<(y.facts.sponsor?3:2)))x.slips=opts(x.slips,v)
   break
  case 'helpers':
   if(op==='give'){
    if(!r||x.roles[v]===r)delete x.roles[v]
    else if(canAssign(y,v,r,x.roles))x.roles[v]=r
   }
   break
  case 'kitchen':
   if(!x.open&&['price','menu','amount','staff'].includes(op)&&[0,1,2].includes(i))x[op]=i
   if(op==='open')x.open=true
   if(op==='strategy'&&['rush','limit','stop'].includes(v))x.strategy=v
   break
  case 'bench':if(op==='weight'&&!x.done&&[0,1,2].includes(i))x.weight=i;break
 }
}
// Button helpers shared by the touch and desktop sheets.
const B=(id,title,css='',disabled=false)=>'<button type="button" class="'+css+'" data-e="y:'+id+'"'+(disabled?' disabled':'')+'>'+title+'</button>'
const act=(id,title,on=false,disabled=false)=>B('edit:'+id,title,'yr-chip'+(on?' on':''),disabled)
const pad=(...b)=>'<div class="yr-line">'+b.join('')+'</div>'
const picks=(title,code,items,key)=>'<h4>'+title+'</h4>'+pad(...items.map((v,i)=>act(code+':'+i,v,key===i)))
const paper=(label,body)=>'<div class="yr-paper"><small>'+label+'</small><div>'+body+'</div></div>'
const tag=(role,label,copy)=>'<small>'+role+'</small><strong>'+label+'</strong><span>'+copy+'</span>'
export function directions(y,summer=false){
 const chosen=summer?null:y.track,v=summer?{...tracks,wedding:extraTrips.wedding,cycling:extraTrips.cycling,hometown:extraTrips.hometown}:tracks
 return '<div class="yr-options">'+Object.entries(v).map(([key,t])=>B('choice:'+key,tag((chosen===key?'当前方向　·　':'')+sites[t.place],t.title,t.task+(y.trips.includes(key)?'　已体验':'')),'yr-option'+(chosen===key?' on':''))).join('')+'</div>'+
 (summer?B('choice:end','留点空白，去赴八月的约','yr-alt'):'')
}
export function labView(s){
 const y=s.year,x=prepareLab(s),wet=finalWeather(s),result=labResult(s)
 let html='',submit='确认这次选择'
 switch(x.kind){
 case 'direction':case 'summer':return directions(y,x.kind==='summer')
 case 'map':
  html=paper('观察笔记','午间能交谈，早晚要安静。大件乐器请留在寄存区。')+picks('何时去','when',times,x.when)+picks('适合谁','reader',readers,x.reader)+picks('给谁看','scope',Object.values(scopes),x.scope)
  submit='把学习空间加到地图';break
 case 'lunch':
  html='<div class="yr-rota"><span></span>'+slotLabels.map((t,i)=>act('slot:'+i,t,x.slot===i)).join('')+
   slots.map(([name,a])=>'<strong>'+name+'</strong>'+a.map((free,i)=>act('slot:'+i,free?'空':'忙',x.slot===i)).join('')).join('')+'</div>'+
   '<p class="yr-note">选一列。每个时间表示从此时起可借用十五分钟。</p>'+picks('这场演出，你来做什么','job',['上台','调音','第一排听众'],x.job)
  submit='借插座，演一首歌';break
 case 'quiz':case 'exam':
  html=questions[x.kind].map(([a,b],i)=>picks((i+1)+'　'+a,'ans:'+i,b,x.answers[i])).join('')
  submit='独立交卷';break
 case 'teach':
  html=picks('从背包里拿出来','tool',tools,x.tool)+picks('写在黑板上的标题','idea',lessons,x.idea)+
   '<div class="yr-board">第六节　·　今日开讲<strong>'+lessons[x.idea]+'</strong><em>教具　/　'+tools[x.tool]+'</em></div>'
  submit='开始三分钟演示';break
 case 'survey':{
  const g=experiment(x)
  html=picks('选择试走者','sample',survey,x.sample)+pad(act('measure:pair','两路步速相同',x.measure==='pair'),act('measure:uneven','让连廊组快走',x.measure==='uneven'))+
   '<div class="yr-meter"><small>整段用时　/　秒</small>'+survey.map((t,i)=>{
    const a=g.times[i]
    return '<div><b>'+t+'</b><span>'+['球场','连廊'].map((side,j)=>'<i style="--t:'+(a?a[j]/1.38:0)+'%">'+side+'　'+(a?a[j]:'—')+'</i>').join('')+'</span><em>'+g.n[i].length+' 次</em></div>'
   }).join('')+'</div>'+
   pad(act('record','计时一次　＋',true,x.rows.length>=9),act('erase','撤回',false,!x.rows.length))+
   '<p class="yr-note">'+(last(x.rows)?.mode==='uneven'?'步速不同，无法配对。保留原始记录，不计入上表。':signals[x.sample]+'。最多记九组，重复观测会取均值。')+'</p>'+
   '<h4>你要写下的结论</h4>'+pad(...[['always','近路总是更快'],['sometimes','排队和搬琴可能让近路更慢'],['never','所有人都应该走连廊']].map(([k,t])=>act('claim:'+k,t,x.claim===k)))
  submit=wet?'接受新井的质询':'把原始表格递给教授';break
 }
 case 'ball':
  html=(wet?picks('赛制','format',['小场地淘汰赛','全员轮换计分'],x.mode==='rotation'?1:x.mode==='eliminate'?0:-1).replace('format:0','format:eliminate').replace('format:1','format:rotation'):'')+
   '<div class="els">'+basketball(x.team,(key,t,cl='')=>B('edit:'+key,t,'els-btn '+cl))+'</div>'
  submit='记录最后一球';break
 case 'wedding':{
  const check=checkSeat(x)
  html='<div class="yr-seats">'+x.seats.map((v,i)=>act('seat:'+i,'<small>'+['门旁','窗边','窗边','通道','靠墙','靠墙'][i]+' · '+(i+1)+'</small>'+(x.absence&&v===2?'临时缺席':guests[v]),i===x.selected,x.absence)).join('')+'</div>'
  if(!x.absence)return html+paper('先后点两个人交换座位',['祖母坐 1 号靠门','摄影师坐 4 号靠通道','双语司仪与留学生连号'].map((t,i)=>(check[i]?'✓ ':'○ ')+t).join('<br>'))+B('edit:host','拉开宴会厅的门','yr-main')
  html+=paper('开门后，花艺师临时缺席','来宾已经就座，热汤快端上来了。')+pad(act('fix:card','撤一份餐具，通知后厨',x.fix==='card'),act('fix:move','让每个人往前挪一位',x.fix==='move'))
  submit='交给纱季开场';break
 }
 case 'sound':
  html=picks('话筒位置','position',posNames,x.pos)+
    '<div class="yr-tape">'+[0,1,2].map(i=>act('drop:'+i,'<small>'+['00—03″','03—07″','07—10″'][i]+'</small>'+(takes[x.parts[i]]||'空声轨')+(i<x.parts.length?'　×':''),x.parts[i]!==undefined,x.parts[i]===undefined)).join('')+'</div>'+
   pad(...takes.map((name,i)=>act('sound:'+i,'＋ '+name,false,x.parts.length>=3||x.parts.includes(i))))+
   (wet?paper('锁定素材',secret.join('　／　')+'。公开版只使用重新采集的环境声。'):'')+
   pad(act('play','▷　试听剪辑',true,x.parts.length!==3),'<small>点上方片段可移除。'+(x.live?'正在播放十秒试听。':'选三段不同的声音。')+'</small>')
  submit=wet?'播放公开版':'保存声音草稿';break
 case 'kitchen':{
  const b=recipe(s,x)
  html=paper(wet?'暴雨 · 热食需求更高':'晴天 · 午间人流更多','摊租 ¥ 860　·　帮厨每人 ¥ 1,040　·　高峰加班另算。')
  if(!x.open)return html+picks('今天的菜单','menu',menu.map((v,i)=>v+' · 成本 '+[149,113,159][i]),x.menu)+
   picks('每份价格','price',price.map(coin),x.price)+picks('备料','amount',amount.map(n=>n+' 份'),x.amount)+picks('招聘','staff',['自己来','1 人','2 人'],x.staff)+
   B('edit:open','付 '+coin(b.supply+b.wages+860)+' 开摊','yr-main')
  html+=paper(menu[x.menu]+'　/　'+coin(b.unit)+' 一份','已出 '+b.early+' 份，还能做 '+b.spare+' 份，又来了 '+(b.demand-b.early)+' 位客人。')+
    '<h4>晚高峰怎么安排？</h4>'+pad(...[['rush','加开窗口 · 超过九份算加班'],['limit','限接八份'],['stop','现在停单']].map(([k,v])=>act('strategy:'+k,v,x.strategy===k)))
  if(x.strategy)html+=paper('收支预览　/　工钱优先','营业额 '+coin(b.turnover)+'　·　成本与摊租 '+coin(b.supply+860)+'<br>工钱 '+coin(b.wages)+'　·　余额 '+coin(b.profit))
  submit='停单，结清工钱';break
 }
 case 'home':html=picks('从车站捎回家','pick',['一张日落','一对脚印','一张留白'],x.pick);submit='寄出明信片';break
 case 'budget':
  html=paper('已用 '+coin(x.slips.length*10000)+'　/　'+coin(y.facts.sponsor?30000:20000),y.facts.sponsor?'封底署名谈妥。可以把第三张也带走。':'三张单据，每张一万。只能先保住两项。')+
   '<div class="yr-options">'+Object.entries(charges).map(([k,v])=>{
    const on=x.slips.includes(k)
    return B('edit:slip:'+k,tag(on?'✓ 已列入':'¥ 10,000',v,({print:'每人一份路线单',court:'室内完整场地',screen:'大屏幕与备用灯泡'})[k]),'yr-option'+(on?' on':''),!on&&x.slips.length>=(y.facts.sponsor?3:2))
   }).join('')+'</div>'
  submit='签下预算';break
 case 'helpers':
  html=paper('你亲自去　/　'+lineUp[y.track],'同学只能接手一处。没有人接手的场地会缩减活动。')+
   trackIds.filter(t=>t!==y.track).map(task=>'<h4>'+lineUp[task]+'</h4>'+pad(...helperPool(y,task).map(([id,why,ready])=>{
    const allowed=canAssign(y,task,id,x.roles)
    return act('give:'+task+':'+id,userName(id)+'<small>'+(allowed?why:ready?'已去别处':y.mistakes.includes(id)?'上次失约没说开':'未约好 · '+why)+'</small>',x.roles[task]===id,!allowed)
   }),act('give:'+task,'提前收队',!x.roles[task]))).join('')
  submit='通知大家，去自己的场地';break
 case 'bench':case 'cycle':
  if(!result)return (x.kind==='bench'?picks('训练杆与配重','weight',['轻杆','标准','进阶'],x.weight):'')+
   paper(x.kind==='bench'?'协同训练':'比赛规则',x.kind==='bench'?'陆在架后保护。按住向上推，在绿色位置松开。三次后自动回架，随时可以中止。':'到终点前保持平衡，等对手先过线。轻踩提速，滑行减速，左右纠偏。')+
   B('stage',x.kind==='bench'?'躺上训练凳':'到起跑线','yr-main')
  html=paper('现场记录',result.feedback)+B('retry','再试一次','yr-alt');submit='收好器材';break
 }
 return html+B('submit',submit,'yr-main',!result)
}
