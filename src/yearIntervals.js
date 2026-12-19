import {cue,festival,anniversary,sites} from './yearScript.js'
import {userName} from './yearRecord.js'

// Short, optional scenes in the gaps between classes. Players can walk past,
// come in halfway, or finish the conversation. Nobody needs a quest marker.
const moments={
 key:['court','第八次借钥匙','riku','chiharu',[
  '登记本上有我八个签名。你把钥匙给我一把，咱们俩都省事。',
  '那上面还有七行我的签名。每一回都是我替你还的。',
  '……这一次你坐着。我还完钥匙，再回来给你开门。'],
  '我真的在长椅上等了他十二分钟。很久没这么闲了。'],
 bell:['tree','十二点二十七分','zhou','aoi',[
  '我把进站铃改成了四拍。你看，这样手就不会忙不过来了。',
  '可是第三拍得早一点。那一下是我听见铃声，开始跑了。',
  '那我录两遍吧。一次你走，一次你跑。'],
  '刚才那段给林舟听了。他说脚步可以当鼓。你下次也来走一遍？'],
 hand:['vending','两罐汽水','riku','arai',[
  '能不能别把替补的名字印在下一行？把我的往右移一点。',
  '你认识他多久了？昨天校报说你们从小学就一起打球。',
  '昨天刚认识。所以，这一行你得替我改掉。'],
  '我给小野打了电话，问他名字怎么写。刚才谢谢你没催我。'],
 office:['cafe','没写完的自我介绍','saki','kiryu',[
  '老师，我把报名表填了三遍。写到“想进哪间实验室”就填不下去了。',
  '你刚才隔着半间餐厅，就知道哪一桌还没上菜。怎么记的？',
  '我没记桌号。我先看谁坐立不安，再看她旁边那个人有没有动筷子。',
  '那你已经找到一个很好的研究问题了。'],
  '我去听了一节行为观察的课。老师说，可以坐最后一排。'],
 margins:['library','写在页边','arai','kiryu',[
  '校报想引用您的报告。就这一句，“从连廊走快二十秒”。',
  '读一下我在下面写的那一行。',
  '“仅限雨天，一人，不带行李。”……您这行字比句号还小。',
  '借我支粗一点的笔。'],
  '刚拿到校样。那行小字现在跟标题一样大了。'],
 spare:['court','给第四个人','chiharu','riku',[
  '你把球场时间都分完了。这五分钟为什么单独留出来？',
  '上次小野来晚了五分钟，我们三个人已经分好了队。',
  '那我把五分钟印上去。就叫“等人”。'],
  '队员群里有人问，没报上名能不能也来。我说，来啊。'],
 credits:['entry','片尾多了七秒','mio','chiharu',[
  '灯亮之后先别开门。我想让大家听完这七秒。',
  '怎么听起来这么耳熟？这是谁在掏钥匙？',
  '每周五来得最早的那个人。还没想好片尾应该怎么写她。',
  '就写“看完电影才走的人”。'],
  '我想过了，不写社长，只写千春。她自己挑的。'],
 beat:['tree','有一站不用跑','aoi','zhou',[
  '我今天多等一班车。能不能把最后一个和弦再弹一遍？',
  '真没关系？还有两分钟就到站了。',
  '没关系。我想知道，最后那个声音是怎么停下来的。'],
  '录到了电车离站以后她弹的那一遍。我说这回该我送她去车站。'],
 news:['vending','末班车后的更正','arai','zhou',[
  '这是留学生栏目最后一张校样。你还打算写中文标题吗？',
  '给我两行。第一行中文，下一行放读音。有人愿意问的话，我自己解释。',
  '两行不够。我把自己的编后记剪短一点。'],
  '新井把报纸举起来，试着把第一行念给我听了。']
}
const byDate={reunion:'key',library:'bell',training:'news',research:'hand',project:'bell',offer:'hand',
 direction:'margins',return:'spare',deadline:'hand',budget:'beat',interview:'office',rehearsal:'beat',
 winter:'news',exam:'credits',setsu:'margins'}
const normalize=k=>({studio:'room',press:'gym',fork:'corridor'})[k]||k
export function interlude(s){
 const y=s.year,k=byDate[y.at]
 if(!k||y.follow||y.echo['overheard/'+k]&&y.echo['overheard/'+k]!==y.serial)return null
 const [place,title,a,b,lines,after]=moments[k]
 const appt=y.promise?.due===y.serial?y.promise:null
 if(appt&&([a,b].includes(appt.id)||appt.place===place))return null
 if([a,b].includes(cue(s).who))return null
 return {k,place,title,duo:[a,b],lines,after,heard:!!y.echo['overheard/'+k]}
}
export function timetable(s,q=cue(s)){
 const y=s.year,t=s.time,f=y.facts,out={},ap=y.promise,deadlines=festival(y),spring=anniversary(y)
 const event=interlude(s)
 function at(id,place,tag='',slot=0){
  if(!out[id])out[id]={place,tag,slot}
 }
 if(ap&&ap.due===y.serial)at(ap.id,ap.place,'meet')
 if(q.who&&q.id!=='bell')at(q.who,q.place,'story')
 if(event)event.duo.forEach((id,i)=>at(id,event.place,'pair',i))
 if(q.id==='separate')at('aoi','tree','story')
 if(['reunion','return','shift'].includes(q.id)){
  at('saki','cafe','story')
  if(q.id!=='shift')at('mio','cafe','story')
 }
 if(q.id==='library'||q.id==='winter')at('kiryu','stacks','story')
 if(['project','budget','negotiation'].includes(q.id)){
  for(const id of ['kiryu','riku','mio'])at(id,'room','story')
 }
 if(q.id==='visit'||q.id==='stones')at('mio',q.place,'story')
 if(spring){
  if(f.rikuTeam||y.track==='sport')at('riku','court','story')
  if(f.legacy==='guide')at('arai','lock','story')
  if(y.at==='walk')at('mio','entry','story')
 }
 if(q.id==='lunch'||deadlines){
  at('aoi','band','stage');at('zhou','band','stage')
  if(deadlines){
   at('saki','market','stage');at('chiharu','expo','stage')
   at('mio','studio','stage');at('riku','gym','stage');at('kiryu','market','stage')
  }
  return {out,event}
 }
 const places=new Set([normalize(q.place), ...Object.values(out).map(v=>normalize(v.place))])
 function choose(id,options){
  if(out[id])return
  for(const v of options)if(v&&!places.has(v)){
   at(id,v)
   places.add(v)
   return
  }
 }
 const late=t>1095,breakTime=t>=673&&t<813
 // Graduates no longer turn up at the same table in the new year.
 if(!spring&&!late&&q.id!=='graduate')choose('chiharu',[breakTime?'library':'room','entry','library'])
 if(!['absence','shift'].includes(q.id)&&!late)choose('riku',[t<650||f.rikuTeam?'gym':'court','court','gym'])
 if(t>=546&&!late&&y.month!==8)choose('kiryu',[t<842?'room':'office','office','room'])
 if(t>=545&&t<965)choose('aoi',[breakTime?'cafe':t>860?'gate':'stacks','entry','tree'])
 if(!late)choose('mio',[s.rain?'corridor':t>883?'tree':t<635?'gate':'vending','vending','stacks'])
 if(t>=553&&t<1090)choose('zhou',[t<850?'gate':'vending','tree','gate'])
 if(t>=810&&t<=1133)choose('saki',['cafe'])
 if(!late&&q.id!=='graduate')choose('arai',['library','entry','gate'])
 return {out,event}
}
const home={
 aoi:'已经在回去的车上了，进隧道之前先回你一句。',riku:'工作服还没换。等我打完卡再说。',
 chiharu:'今天没去活动室，钥匙簿上有负责人的名字。',mio:'我在听昨天的录音，先不开定位。',
 arai:'我在等最后一位受访者回信。',saki:'还没轮到我的班，我先去办点自己的事。',
 kiryu:'今天不在研究室。有问题，先把原始记录发来。',zhou:'我在外面找零件，别等我。'
}
export function whereabouts(s,id){
 const y=s.year,{out,event}=timetable(s),a=out[id]
 if(!a)return id==='chiharu'&&anniversary(y)?'在新工作的地方。以前常坐的那张桌子，你们接着用吧。':home[id]
 const v=sites[a.place]
 if(a.tag==='pair')return '在'+v+'，和'+userName(event.duo.find(k=>k!==id))+'一起。你路过就来坐一会儿。'
 if(a.tag==='meet')return '在'+v+'，'+(y.promise.done?'刚才谢谢你过来。':'给你留了位置。')
 if(a.tag==='stage')return '在'+v+'帮忙。等手上这件事忙完再聊。'
 if(a.tag==='story')return '我在'+v+'。你过来就看得到我。'
 return '我在'+v+'。'+({aoi:'电车到站之前还能待一会儿。',kiryu:'把笔记也带来。',mio:'到的时候走慢一点，我在听脚步声。',riku:'球在我这里。',zhou:'在试一个开关。',saki:'我在看排班表。',arai:'正在对明天的稿子。',chiharu:'来帮我认一下片单上的字？'})[id]
}
