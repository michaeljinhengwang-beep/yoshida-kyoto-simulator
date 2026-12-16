// A single local notebook, added lazily so progress from the first edition
// remains usable. No flags for relationship strength are exposed in the HUD.
export const clamp=(x,hi=100,lo=0)=>Math.min(hi,Math.max(lo,x))
export function life(s){
 if(s.life&&s.life.balance==null)s.life.balance=1320
 if(!s.life){
   const q=Math.max(0,Math.min(1,(s.fit-16)/60))
   s.life={balance:1320,bag:{water:0,matcha:0,card:true},recall:{},feats:[],trainings:0,commutes:0,
    body:{strength:18+q*22,endurance:16+q*52,fat:24-q*4,recovery:26+q*23,balance:23+q*24},
    bottleDay:-1,chatDays:[],rides:[],district:'campus',visits:{},timetable:{},course:null,
    paper:null,plans:{},deskDays:{},outcomes:{},prompts:[],snacks:0,runHistory:[],bikeMinutes:0}
 }
 return s.life
}
export function bond(s){
 if(s.ending===0)return 5
 if(!s.met||s.missed>=7)return 0
 // A spark needs opportunities to meet as well as mutual trust.
 return s.heart>=31&&s.trust>=55&&s.nightTalk&&s.d>=93?5:
   s.heart>=22&&s.trust>=40&&s.d>=56?4:
   s.heart>=12&&s.trust>=26&&s.d>=25?3:s.trust>=16?2:1
}
export function earn(s,name){
 const b=life(s)
 if(b.feats.includes(name))return false
 b.feats.push(name);s.note.push({d:s.d,p:s.p,body:'隐藏成就　「'+name+'」'})
 return true
}
export function remember(s,id,text){
 const memo=life(s).recall
 if(id in memo)return false
 memo[id]=s.d
 if(text)s.note.push({d:s.d,p:s.p,body:text})
 return true
}
export function grow(s,effects){
 const body=life(s).body
 for(const [id,v] of Object.entries(effects)){
  if(id in body)body[id]=Math.round((id==='fat'?clamp(body[id]+v,39,15):clamp(body[id]+v))*100)/100
  else if(typeof s[id]==='number')s[id]=Math.round(clamp(s[id]+v)*100)/100
 }
}
export function rememberRun(s,r){
 const b=life(s)
 const notes=[]
 if(r.water){
  if(b.bag.water)b.bag.water--
  else if(!r.fountain)b.balance=Math.max(0,b.balance-180)
  grow(s,{energy:7,stress:-3,trust:1});b.bottleDay=s.d
  remember(s,'water',r.fountain?'跑到桥下，轮流到饮水台接水。':'跑到桥下，分了两瓶冰水。她拧开又拧紧，才递给我。')
 }
 if(r.rested){
  if(r.spare&&earn(s,'其实我还能跑'))notes.push('隐藏成就「其实我还能跑」')
  remember(s,'rest','她问我还跑不跑得动，我指了指长椅。')
  grow(s,{energy:3,trust:2,heart:1})
 }
 if(r.chat&&s.d>=25&&s.d!==65&&r.match>.26)grow(s,{heart:1})
 if(r.crash){
  grow(s,{energy:-8,fatigue:5})
  remember(s,'sprint','逞强冲出去，又蹲在了鸭川旁边。')
 }
 if(r.observed)remember(s,'glance','她认真跑步的时候会在心里数拍。')
 if(r.waited&&!r.crash)grow(s,{stress:-2,trust:1})
 if(r.bestTogether>=12&&r.match>.84&&earn(s,'同一拍'))notes.push('隐藏成就「同一拍」')
 grow(s,{endurance:1.08+r.match,balance:.38,fat:-.043})
 b.runHistory.push({d:s.d,crash:r.crash,talk:r.chat,waited:r.waited,match:+r.match.toFixed(2),rest:r.rested})
 return notes
}

export const goods={
 breakfast:['烤饭团和豆乳',260,'当天上午买，免除空腹考试的额外消耗。'],
 water:['两瓶冰水',180,'下次双人跑可直接喝水。'],
 matcha:['宇治抹茶布丁',290,'放进保冷袋，见到她时送一份。'],
 melon:['刚烤好的菠萝包',170,'现在吃掉，补充一点精力。']
}
// A separate weekly co-op account travels with save slots. It cannot
// consume or duplicate the player's existing open-world souvenir wallet.
export function buy(s,id){
 const b=life(s),item=goods[id]
 if(!item)return ''
 const [name,price]=item
 if(id==='breakfast'&&(s.p>0||b.breakfast===s.d))return s.p?'早餐只供应到上午。':'今天已经吃过早饭了。'
 if(b.balance<price)return '生协卡余额不足。周一会收到下一周的生活费。'
 if((id==='water'||id==='matcha')&&b.bag[id]>=3)return '包里还有三份，先用完吧。'
 if(id==='melon'&&b.bun===s.d)return '今天的面包已经卖完了。'
 b.balance-=price
 if(id==='breakfast'){b.breakfast=s.d;grow(s,{energy:13,food:22})}
 else if(id==='melon'){b.bun=s.d;grow(s,{energy:8,food:11,stress:-4})}
 else b.bag[id]++
 b.snacks++
 return '¥'+price+'　'+name+(id==='melon'||id==='breakfast'?' · 吃完了。':' · 已放进包里。')
}

export function dailyMessage(s,send){
 const b=life(s),r=b.recall
 if(s.d%7===0)b.balance+=1050
 b.bikeMinutes=0;b.rideStops=0;b.district='home';b.lateToday=false
 if(b.compare==='mid'&&s.d>=65||b.compare==='final'&&s.d>=119)b.compare=''
 if(!s.met||s.d>=116)return
 const k=bond(s)
 if(s.d===10||s.d===19&&!('matcha' in r)){
  send('那家便利店今天出了抹茶布丁。我最喜欢略微发苦的那一种。')
  remember(s,'matcha','她只随口说了一次。抹茶，稍苦一点的。')
 }
 if(s.d===16&&k>=1)send('今天的月亮，和跑完那天长椅边的路灯一样圆。')
 if(s.d===32&&k>=2)send('教授说「容易看出」之后，用了两块黑板。','turtle')
 if(s.d===41&&k>=2)send('刚看到有人骑着车，后座坐了一棵比他高的葱。')
 if(s.d===51&&k>=3)send('今天早上吃饭了吗？我买饭团的时候顺手拿了两个。')
 if(s.d===61&&k>=2)send('复习到头有点晕。今天先把手机放在书包里。')
 if(s.d===72&&s.nightTalk)send('我今天没有熬夜。想让你第一个知道。')
 if(s.d===81&&k>=3)send('教授的粉笔写断了三次，最后说今天的极限就到这里。','turtle')
 if(s.d===89&&k>=4)send(r.paper!==undefined?'整理笔记的时候又看到那张纸条了。没什么事，就是想和你说句话。':'也没有题想问。可以跟你聊一会儿吗？')
 if(s.d===98&&k>=4)send('路过一家刨冰店。下次去吃，一人挑一个味道好吗？')
 if(s.d===108&&k>=5)send('下学期课表出来以后，可以先给我看一眼吗？想知道哪天能一起回去。')
 if(s.d===112&&k>=4)send('考试结束，你会马上回家吗？')
 if(s.d===113&&k>=3)remember(s,'lateWalk')
}

export function chatMemory(s,key,msg,body){
 const b=life(s),k=bond(s),r=b.recall
 const text=msg.replace(/[，。？！、,.?!\s]/g,'')
 const same=b.lastWords===text&&s.d-(b.lastSaid??0)<6
 b.repeats=same?(b.repeats||1)+1:1
 b.lastWords=text;b.lastSaid=s.d
 if(same&&b.repeats>=3)return '你是不是有什么事情要求我？这句话我快背下来了。'
 if(same&&key!=='more')return '你刚刚说过同一句话。我看见啦。'
 if(/三楼|3楼|3F/i.test(msg))return '附图三楼，出电梯往媒体共享空间走。门上有个很大的红色耳机。'
 if(/抹茶|布丁/.test(msg)){
  if(r.gift!=null)return '那杯布丁的勺子我还留着。木头的，正好可以夹在书里。'
  if(r.matcha!=null)return '你记住啦？有一点苦的，比纯甜的好吃。'
  if(s.met)remember(s,'matcha','她喜欢微苦的抹茶布丁。')
  return s.met?'我喜欢抹茶布丁，稍微苦一点的。':'等第一次跑完再聊吃的吧。'
 }
 if(/车票|书签|乌龟/.test(msg)&&s.bookmark)return s.ending===0?'那两只小乌龟，我画了整整一页，才敢画上车票。':s.pledge?'还夹在习题集里。我等着把两个方格都打上勾。':'纸车票很薄，用来做书签刚好。那天是东风。'
 if(/下雨|雨伞|那把伞/.test(msg)&&b.umbrella)return b.umbrella.bought?'那把透明伞还在。我想，下次我会自己记得带伞。':b.umbrella.returned?'你的左肩都湿透了，还说一点都没淋到。':'下雨的话，还是去那家餐厅吧？'
 if(/肌肉|健身/.test(msg)&&b.fitnessReply===4)return '……可以，但今天别再举起胳膊了。'
 if(/猫/.test(msg)&&r.cat!=null)return '桥下那只？它很会挑人。上次我叫它，它都没回头。'
 if(/纸条|传纸/.test(msg)&&r.paper!=null)return '我把那张纸夹在函数图像那一页了。翻到就想笑。'
 if(/休息|跑不动|等我/.test(msg)&&r.rest!=null)return '其实我知道，有一次你是特意为了我才停下来的。'
 if(/骑车|自行车|爬坡/.test(msg))return b.commutes>5?'以前你推着上坡的地方，现在骑着就过去了呢。':'上坡前先换轻一点的挡。别等蹬不动了才换。'
 if(/紧张|怕失败|没考好/.test(msg)&&s.nightTalk)return '上次在图书馆，你说想见我的时候，我还没教过你一道题。今天换我陪你一会儿。'
 if(/下学期|以后|将来/.test(msg)&&k>=4)return '你会选周三下午的课吗？如果还空着的话……我们下学期也一起？'
 if(/厉害|完美|漂亮|好看|好棒|可爱|好美|最棒/.test(msg)){
  b.praise=(s.d-(b.praised??-99)<5?(b.praise||0):0)+1;b.praised=s.d
  if(b.praise>=3)return '你是不是有什么事情要求我？'
 }
 if(key==='place'&&s.met&&s.d%3===1&&s.p<3&&s.d<116){
  return s.p===0?'我在附图二楼靠窗那排。左手边是楼梯。':'我在正门旁边的楠树餐厅。靠窗的位子还空着。'
 }
 if(key==='place'&&s.d>=121)return s.ending===0?'在想下次跟你去哪里。':'在收拾暑假要带回家的书。你呢？'
 if(key==='care'&&k>=4)return s.ending===0?'我也想见你。现在已经不用等到星期三了。':'我本来正打算发消息给你。你先发来了。'
 if(key==='greet'&&k>=3)return s.p===0?'早。你吃过早饭了吗？':'等一下，我刚走出附图。今天过得怎么样？'
 if(!s.met&&!['study','place','river','weather','greet'].includes(key))return '嗯……我们先把周三见面的事说好吧。'
 return body
}
