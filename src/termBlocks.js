import {life,clamp,grow,remember} from './life.js'
import {learn} from './calculus.js'
export const first=102,last=115
export const times=['08','10','12','14','16','18','20','22']
export const pieces={
 lecture:['上课',2,'blue','工作日的上午，解锁课程'],
 practice:['模拟卷',2,'blue','连做两格，独立解题'],
 review:['订正',1,'blue','整理一道错题'],
 read:['自习',1,'blue','翻阅教材'],
 meal:['吃饭',1,'sand','补充精力和营养'],
 gym:['健身',2,'green','增加力量，消耗体能'],
 jog:['慢跑',1,'green','缓解压力，提升耐力'],
 bath:['洗澡',1,'green','缓解疲劳'],
 date:['约会',2,'rose','傍晚见面，挤占复习时间'],
 social:['娱乐',1,'rose','暂时放下习题集'],
 nap:['小睡',1,'purple','恢复精力'],
 sleep:['回家睡觉',1,'purple','22 点前准备好睡觉'],
 cram:['突击',1,'blue','夜里强记，隔天会忘记一部分'],
 spare:['机动',1,'sand','留给意外，或为以后储备一格']
}
const incidentData={
 homework:['多了一份作业','助教发来一张两面都有题的纸，今晚就要收。','现在就写','明天再交'],
 group:['百万遍聚餐','同班同学在门口等。有人难得订到了四人桌。','去吃饭','这次不去了'],
 sore:['起床就腿酸','昨天还能跑，今天要扶着栏杆下楼。','改成拉伸','照原计划'],
 seats:['图书馆满座','沿着二楼绕了两圈，只找到一张放了书包的椅子。','到一楼等位','换去寝室'],
 ping:['凛发来了一张照片','「河堤那边的天好好看。要不要出来喝杯冰茶？」','去找她','这次走不开'],
 storm:['没有带伞','去上课的路上突然下起大雨。','在屋檐下等等','冒雨出发']
}
export const inReview=d=>d>=first&&d<=last
export const current=(s,d=s.d,p=s.p)=>inReview(d)&&s.life?.timetable?.using?s.life.plans[d]?.slice(p*2,p*2+2)||[]:[]
export const planned=(s,d=s.d,p=s.p)=>current(s,d,p).some(Boolean)
export const planText=(s,d=s.d,p=s.p)=>current(s,d,p).map(o=>o?pieces[o.id][0]:'留白').filter((n,i,a)=>i===0||a[i-1]!==n).join('、')
export function constraint(s,d,k){
 if(d===116&&k<2)return '期末'
 if(!inReview(d))return '—'
 if(d<s.d||d===s.d&&k<s.p*2)return '已过'
 if(s.invite?.d===d&&s.invite.p===Math.floor(k/2))return '见面'
 if(!s.independent&&d%7===2&&k>=2&&k<6)return k<3?'赴约':k===3?'跑步':k===4?'自习':'晚饭'
 return ''
}
export function placeBlock(s,table,d,k,id,move=null){
 if(!inReview(d)||k<0||k>=8||!Number.isInteger(k))return '请放在考前两周的格子里。'
 const marks=table[d]??Array(8).fill(null)
 if(constraint(s,d,k))return '这格已有固定安排，或者已经过去了。'
 const item=marks[k]
 if(id==='erase'){
  if(!item)return '这个格子原本就是空的。'
  if(d===s.d&&item.k<s.p*2)return '这项活动已经开始了。'
  for(let i=item.k;i<item.k+pieces[item.id][1];i++)marks[i]=null
  return ''
 }
 const spec=pieces[id]
 if(!spec)return '先在下方选一项活动。'
 if(id==='lecture'&&(d%7>4||k!==0))return '上课从工作日早上八点开始。'
 if(id==='date'&&(!s.met||s.missed>=7))return '现在还不能约她。'
 if(id==='date'&&(k!==4&&k!==5))return '从 16 点或 18 点开始，留出两格一起吃饭散步。'
 if(id==='sleep'&&k!==7)return '把回家睡觉放在最下面一格。'
 if(id==='cram'&&k<6)return '考前突击安排在夜间。'
 if(k+spec[1]>8)return '排不下了，换个开始时间吧。'
 if(move&&move.d===s.d&&move.k<s.p*2)return '这项活动已经开始了。'
 for(let i=k;i<k+spec[1];i++){
  if(constraint(s,d,i))return '会碰到考试、见面或周三的约定。'
  if(marks[i]&&!(move?.d===d&&marks[i].k===move.k))return '时间冲突。先挪走已有的安排吧。'
 }
 if(move&&table[move.d]?.[move.k]?.id===id){
  for(let j=0;j<spec[1];j++)table[move.d][move.k+j]=null
 }
 for(let j=0;j<spec[1];j++)marks[k+j]={id,k}
 table[d]=marks
 return ''
}
export function suggest(s,table){
 for(let d=s.d;d<=last;d++){
  if(!inReview(d))continue
  const style=d%7===5?'gym':d%3?'practice':'lecture'
  for(const [i,id] of [[0,style],[0,'practice'],[2,'meal'],[3,d%2?'spare':'review'],[4,d%3===1?'jog':'read'],[5,'meal'],[6,'review'],[7,'sleep']])
   placeBlock(s,table,d,i,id)
 }
}
export function reviseEvent(s,d,p){
 const b=s.life
 if(!inReview(d))return ''
 if(!b?.timetable?.seen&&d===first&&p===0)return 'unlock'
 if(s.met&&d===113&&p===2&&s.missed<7)return 'evening'
 if(!b?.timetable?.using||b.outcomes[d]||d===113)return ''
 const hour=d%7===2?0:(d*13+3)%4
 return hour===p?'incident':''
}
export function incident(s){
 const b=life(s),t=b.timetable
 if(t.issueDay!==s.d){
  const schedule=b.plans[s.d]||[]
  const yesterday=b.plans[s.d-1]||[]
  const activeGym=yesterday.some(o=>o?.id==='gym')||b.lastTraining>=s.d-1
  let pool=['homework','group','seats',s.met?'ping':'storm',activeGym?'sore':'storm']
  if(activeGym&&s.d-1===b.lastTraining)pool.unshift('sore','sore','sore')
  if(schedule.some(o=>o?.id==='practice'))pool.push('seats')
  const index=(s.d*137+b.commutes*17+s.hours*3+s.runs+Math.floor(s.stress))%pool.length
  t.issue=pool[index];t.issueDay=s.d
 }
 return {key:t.issue,words:incidentData[t.issue],spare:t.spare||0}
}

// Resolve surprises before spending the slot. An unspent buffer carries
// over so doing the work early can protect an evening later in the week.
export function resolveIncident(s,choice){
 const b=life(s),t=b.timetable,{words,key,spare}=incident(s)
 const yes=choice!=='keepPlan',reserve=choice==='buffer'
 if(reserve&&!spare)return
 if(reserve)t.spare--
 b.outcomes[s.d]={choice,key}
 const result=({
  homework:yes?[{solve:.74,stress:-2},'按时交了作业。']: [{stress:8,know:-.61},'明早要先向助教解释了。'],
  group:yes?[{energy:14,food:18,stress:-12},'室友又把最后一块炸鸡塞给了我。']:[{stress:2},'同学发了张合照，空着的椅子很显眼。'],
  sore:yes?[{fatigue:-18,recovery:.45},'放松下来，走楼梯轻松了不少。']:[{fatigue:11,energy:-8},'扶着栏杆，坚持把计划做完。'],
  seats:yes?[{know:.6,stress:-3},'靠窗的座位居然空出来了。']:[{solve:-.52,stress:4},'宿舍里太吵，把同一道题读了三遍。'],
  ping:yes?[{trust:2,heart:2,stress:-7},'她把杯子上那张蓝色的小贴纸送给了我。']:[{stress:1},'凛说没关系。明天也有晚霞。'],
  storm:yes?[{stress:-3},'顺手把讲义按章节整理好了。']:[{energy:-7,stress:3},'鞋里又进水了。']
 })[key]
 grow(s,result[0])
 if(yes&&key==='ping'){s.dates++;s.lastDate=s.d}
 if(yes&&key==='homework')learn(s,'practice')
 return {title:words[0],message:result[1],key,spend:yes&&!reserve,yes}
}
function effect(s,id,quality,last){
 const b=life(s),t=b.timetable,fresh=s.energy>34&&s.fatigue<54
 const q=quality*(fresh?1:.61)
 const vals={
  lecture:{know:.73*q,energy:-6,stress:2},practice:{solve:.728*q,know:.131*q,energy:-9,stress:3.2},
  review:{solve:(s.wrong?.82:.34)*q,know:.24*q,stress:1,energy:-7},
  read:{know:.487*q,stress:-1,energy:-5},
  meal:{food:17,energy:15,stress:-5},
  gym:{strength:.94*q,endurance:.52*q,fit:1.018*q,balance:.432*q,energy:-11,fatigue:8,fat:-.045},
  jog:{endurance:.69*q,fit:.75*q,energy:-9,fatigue:4,stress:-5},
  bath:{fatigue:-7,recovery:.342,stress:-4},
  date:{energy:-3,trust:1,heart:1,stress:-5},social:{energy:7,stress:-10},
  nap:{energy:14,stress:-7,fatigue:-6},
  sleep:{energy:6,fatigue:-6,stress:-5},cram:{energy:-15,solve:.221*q,stress:7},
  spare:{stress:-3,energy:3}
 }
 grow(s,vals[id])
 if(pieces[id][2]==='blue'&&last){
  learn(s,id);s.hours++
  if(id==='review')s.wrong=maxZero(s.wrong-1)
  if(id==='practice'||id==='review')t.finished=(t.finished||0)+1
 }
 if(id==='spare')t.spare=Math.min(5,(t.spare||0)+1)
 if(id==='gym'&&last){b.trainings++;b.lastTraining=s.d}
 if(id==='date'&&last){s.dates++;s.lastDate=s.d}
}
const maxZero=n=>Math.max(0,n)
export function execute(s,override=false){
 const b=life(s),t=b.timetable,cells=current(s)
 if(!cells.some(Boolean)&&!override)return
 const done=[],subjects=[],quality=clamp(1-s.stress*.004,1,.46)
 for(let j=0;j<2;j++){
  const mark=cells[j]
  if(override&&j===0){
   if(mark&&pieces[mark.id][1]>1)t.interrupted=s.d+'-'+mark.k
   done.push('临时安排');continue
  }
  if(!mark){grow(s,{energy:4,stress:-2});done.push('留白');continue}
  const {id,k}=mark,second=s.p*2+j-k
  if(second&&t.interrupted===s.d+'-'+k){
   done.push('补回时间');grow(s,{stress:-1});continue
  }
  subjects.push(id)
  effect(s,id,quality,second+1===pieces[id][1])
  const label=pieces[id][0]
  if(done.at(-1)!==label)done.push(label)
 }
 const late=s.p===3&&subjects.some(id=>['lecture','practice','cram','gym','date'].includes(id))&&!subjects.includes('sleep')
 const place=subjects.includes('gym')?'gym':subjects.includes('date')?'bank':subjects.includes('lecture')?'hall':subjects.includes('practice')||subjects.includes('read')||subjects.includes('review')?'books':subjects.includes('meal')?'cafe':'home'
 const summary=done.join(' · ')
 t.log??=[];t.log.push({d:s.d,p:s.p,summary})
 return {summary,late,place,subjects}
}
export function evening(s,answer){
 const b=life(s),t=b.timetable,done=t.finished||0,reserve=t.spare||0
 const helped=reserve>0||done>=6
 const listen=answer==='stroll',early=answer==='makeRoom'
 if(early&&!helped)return
 if(early&&reserve)t.spare--
 if(listen||early){
  grow(s,{trust:4,heart:3,stress:-12,energy:-5})
  if(early){learn(s,'review');grow(s,{solve:.941})}
  s.dates++;s.lastDate=s.d
 }else{learn(s,'practice');grow(s,{solve:1.47,know:.38,stress:5,energy:-14})}
 const text=early?'提前做完的那些题，今晚替我留出了两个小时。':listen?'最后一套模拟卷还没写。今晚先陪她走走。':'那天没有出门。我拍了张窗外的晚霞，和她说了晚安。'
 t.walkAnswer=answer;remember(s,'evening',text)
 return {text,listen:listen||early}
}
