// School days are discrete. Reading the phone and operating the camera cost no class time.
export const stampTime=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
export const week=d=>(d===7?'下':'')+'周'+'一二三四五六日一'[d]
export const date=d=>'4 月 '+(6+d)+' 日　'+week(d)
export const traits={academic:'学术',fitness:'体能',charm:'魅力',talk:'沟通',creative:'创造力',discipline:'自律',fame:'校园声誉',mind:'心理状态'}
export const entry={
 origin:['京都本地','异乡独居','留学新生'],look:['灰衫与牛仔裤','红色运动外套'],
 major:['文学部','工学部','经济学部'],fund:['节俭生活','家里资助','宽裕生活'],nature:['细心观察','主动搭话','说到做到']
}
export const names={lock:'玻璃后门',court:'球场边',corridor:'雨廊侧门',room:'新生研讨室',entry:'钟楼正门',hall:'研讨教室',tree:'大樟树',cafe:'学生食堂',gym:'体育馆',office:'教授办公室',gate:'校门',home:'公寓',clock:'钟楼表盘',vending:'自动售货机',plate:'研讨室门牌',junior:'看图的新生',library:'附属图书馆'}
export const tasks=['和玻璃门边的女生说话','从球场边或有顶的连廊绕过去','进钟楼正门，去新生研讨室','和澪重走一遍，取景拍一张路标','给路线加标签，发布到《空一节》','回到后门，看看新生怎样读图','空下来的时间，留给自己','回到食堂，看看那张靠窗的桌子']
export const audiences=['快要迟到的新生','独自吃饭的同学','背着大提琴的社员']
export const scopes={public:'公开到座位',group:'只发给同组',area:'只写区域与时段'}
export const sources={clock:'整点钟声',vending:'压缩机与球声',plate:'翻动纸页的声音'}
export const outcome={
 public:['窗边多了一排餐盘','照片里的桌子被认出来了。葵端着托盘从排队的人群里退出来，朝你笑了笑。','我本来只想带你来吃一次。下次找张大桌子吧。'],
 group:['还是那张空桌','组里的人全都找对了门。门口却有个没进群的新生，正把手机倒过来看地图。','座位是留住了。可是，不认识我们的人怎么找到这里？'],
 area:['两个相似的入口','安静的午餐角落还在。第一次来的人在两栋楼之间来回踱步，有人把你写的时间抄在了纸上。','只写午休和西边，有人把隔壁的门也试了一遍。']
}
export function startWeek(player){
 const {origin,major,fund,nature}=player
 const stats={academic:28,fitness:35,charm:30,talk:26,creative:27,discipline:36,fame:4,mind:75}
 stats[['talk','discipline','charm'][origin]]+=7
 stats[['creative','academic','talk'][major]]+=9
 stats[['creative','talk','discipline'][nature]]+=8
 return {version:1,player:{...player},d:0,time:505,p:0,rain:true,stats,money:[2100,5600,9400][fund],
  energy:86,fatigue:8,hunger:18,step:0,path:'',scope:'',flags:{photoQuality:0,sign:'',partner:'',wed:''},
  log:[],breakfast:true,photo:'',landmark:'',when:'午休',audience:0}
}
export function note(s,line){
 s.log.unshift({d:s.d,t:s.time,line})
 s.log.length=Math.min(s.log.length,48)
}
export function apply(s,effects){
 for(const [k,v] of Object.entries(effects)){
  const obj=k in traits?s.stats:s
  if(Number.isFinite(obj[k])&&Number.isFinite(v))obj[k]=Math.max(0,Math.min(k==='money'?1e6:100,obj[k]+Math.round(v)))
 }
}
export function passTime(s,minutes,effects={}){
 const before=s.time
 s.time=Math.min(1439,s.time+Math.max(0,Math.round(minutes)))
 const ticks=Math.floor(s.time/30)-Math.floor(before/30)
 apply(s,{hunger:ticks*3,fatigue:ticks,energy:-ticks*(s.hunger>=72?2:1)})
 apply(s,effects)
 s.p=s.time<705?0:s.time<960?1:s.time<1125?2:3
}
export function morning(s){
 if(s.d>=7||s.step<6)return false
 const late=s.time>=1380,ate=s.breakfast&&s.money>=180
 s.time=450;s.d++;s.rain=s.d===3||s.d===6;s.p=0
 s.energy=Math.min(100,Math.max(50,101-Math.floor(s.fatigue*.32)-(late?19:0)+(ate?4:0)))
 s.fatigue=Math.floor(s.fatigue*.14)+(late?16:0)
 s.hunger=ate?6:38
 apply(s,{money:ate?-180:0,mind:late?-3:4,discipline:late?-1:1})
 if(s.d===7)s.step=7
 return true
}
export function framing(x,y,visible,distance,landmark){
 if(!visible||Math.abs(x)>.96||Math.abs(y)>.96)return 0
 if(distance>(landmark==='clock'?68:14)||distance<1.75)return 1
 // A centred close-up identifies a landmark but crops the turn. Leave breathing room.
 if(Math.abs(x)>.76||Math.abs(y)>.73)return 1
 return Math.abs(x)>.17&&Math.abs(x)<.71&&Math.abs(y)<.53?3:2
}
export function takeaway(s){
 const f=s.flags
 if(f.helped)return '你亲自带了一遍路。那个新生今天正站在门口，给别人指方向。'
 if(f.reshoot)return '补拍的照片留出了转角，他认出了你，举起手机给你看。'
 if(f.photoQuality===3)return '他认出照片里的转角，自己走进了教室。'
 return '有人能认出'+f.sign+'，到了转角却还是得问人。'
}
