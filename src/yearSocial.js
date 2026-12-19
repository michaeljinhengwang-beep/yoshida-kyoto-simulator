import {whereabouts} from './yearIntervals.js'
import {sites,festival,anniversary,enters,cue} from './yearScript.js'
import {cap,has,send,remember,userName} from './yearRecord.js'
import {apply} from './electiveWeek.js'

const everyone={
 mio:['tree','去听一段没有剪完的声音','在树下也能听见自行车。你先别动，我要留一段你的脚步。','把耳机线分颜色再卷好','耳机有点漏音，你听见她剪掉的那一声笑。','我会按时还你的书。书签能借我留下吗？'],
 riku:['gym','早一点一起练球','时间对上了。你带球，我先去借一把气筒。','接下还球和锁门的活','轮到你去还球，他已经换好工服，在门口等着跟你道别。','今天换小野跟你打，我闭店以后再回。'],
 kiryu:['office','把原始记录带去答疑','来吧。把最没把握的一组带上，别只带结论。','校对勘误页和原始表','他在你的记录上写了两个小字，复测。','问题留在信箱。先让我把同学们的作业看完。'],
 aoi:['cafe','赶车前一起吃午饭','好，我拿两双筷子。十二点四十以前要走。','替她把琴架还回去','吃到一半，站台铃响了。她笑得把汤洒在课表上。','车快开了，下次把见面时间放在中午吧。'],
 zhou:['vending','一起调试路口发声器','带两节电池，我把多余的开关给你。','重焊松动的插头','回形针连上触点，路口的信号灯被他做成了一组和弦。','我和葵在试音，等下给你留个焊台。'],
 arai:['library','约一次没有提示的试走','行。我不带地图，你别偷偷在后面指路。','走完缺的那条无障碍路线','新井把标题里的「所有人」删了。你们又去试了另一条路。','校报要付印，等我跟编辑对完最后一页。'],
 saki:['cafe','去聊聊兼职和转专业','下次想跟桐生老师聊聊，你先帮我听听怎么开口。','接手一段点名和排桌','她在点名单背后写下两个未来。实验室，还有一支麦克风。','还在带新人，今天你来可能得自己吃饭了。'],
 chiharu:['room','去活动室收拾片单','钥匙交给你，我坐窗边等你。','还钥匙，替她清点延长线','你把备用钥匙给了低年级生。千春第一次比所有人先回家。','今天我想一个人坐坐。你走的时候，替我把门带上吧。']
}
export function personal(s,id){
 const y=s.year,f=y.facts
 if(y.mistakes.includes(id))return '上回等了你一会。没事，今天我自己来。'
 const pairs={
  mio:f.relation==='love'?'今天能早点来吗？不带话筒，像上次那样。':f.relation==='partner'?'一人剪一版，最后听两遍。还有个片尾要请你签字。':has(y,id,'river')?'那辆车刚刚路过，我愣是没来得及按录音。':'收音的时候先别看我，脚步就会自然一点。',
  riku:f.rikuTeam?'七点老地方。你要是先到，帮我盯一下那只总漏气的球。':f.shift==='pay'?'那笔钱我记着。名单的事我想自己去说。':'我在换班。小野左手比右手准，你让他试试。',
  kiryu:f.proof?'勘误我发出去了。这次换你跟一年级生解释。':'一次没走错，能证明门永远开着吗？',
  aoi:f.lunchOK?'我把进站铃当成副歌了。林舟说下周再加一拍。':f.consent?'谢谢你当场把那一页撤了。饭还是要一起吃的。':'下课我得赶车。说真的，午休比晚上更像放假。',
  zhou:f.lunchOK?'葵能听出每一站的区别。下一版，我打算让她自己焊最后一颗。':'上次聚餐没来得及讲完。我想把信号灯装进书包里。',
  arai:f.return?'报上已经更正了。给你看校样，留意右下角那行小字。':'下次开放新教室，先把消息登在没进群的人也看得到的地方吧。',
  saki:has(y,id,'paid','wedding')?'主持词写好了。教授那边，我打算自己去约。':'我在餐厅带新人，他们记人的本事比记菜名强。',
  chiharu:f.handover?'电影很好看，谢谢你没让我在门口点票。':'如果下学期我不在，谁最早来开门？'
 }
 return has(y,id,'outing')&&!y.echo['echo'+id]?'上次一起去'+sites[everyone[id][0]]+'，回去路上我还在想你说的那件事。':pairs[id]
}
export function suggest(s,id){
 const y=s.year,f=y.facts
 const [place,action,yes,help,did,no]=everyone[id]
 const locked=y.at==='ending'||anniversary(y)&&id==='chiharu'||y.at==='bell'
 const pending=y.promise&&!y.promise.done
 const busy=locked||y.follow||festival(y)||['guide','walk','spring','graduate'].includes(y.at)
 const daytime=({aoi:s.time<990,kiryu:s.time<1086&&y.month!==8,riku:!['absence','shift'].includes(y.at)&&(!f.shift||f.rikuTeam||s.time<975),
   zhou:y.at!=='lunch',chiharu:y.at!=='rehearsal',saki:y.at!=='shift'})[id]
 const missed=y.mistakes.includes(id),asked=y.echo['asked'+id]===y.serial
 const why=missed?'先把上次的事说开':busy?'这段时间没空赴约':pending?'有一份未完成的约定':asked?'已经约过了':''
 return {place,action,yes,no,help,did,missed,why,willing:daytime!==false}
}
export function invite(s,id){
 const y=s.year,a=suggest(s,id)
 if(a.why)return false
 send(y,id,a.action+'，下一站有空吗？',true)
 y.echo['asked'+id]=y.serial
 if(!a.willing){
  send(y,id,a.no);return true
 }
 y.promise={id,place:a.place,due:y.serial+1,done:false,action:a.action}
 send(y,id,a.yes)
 return true
}
export function attend(s){
 const y=s.year,a=y.promise
 if(!a||a.done||a.due!==y.serial)return false
 a.done=true
 const id=a.id,info=suggest(s,id)
 send(y,id,'我到啦。',true)
 remember(y,id,'outing')
 if(id==='kiryu')apply(s,{academic:2})
 else if(id==='riku')apply(s,{fitness:2})
 else if(id==='mio')apply(s,{creative:2})
 else apply(s,{talk:1})
 apply(s,{energy:-7,mind:4})
 send(y,id,info.did)
 y.journal.unshift({at:'meet',title:a.action,date:y.date,who:id,reply:info.did,detail:sites[a.place]})
 return true
}
export function cancelMeet(s){
 const y=s.year,a=y.promise
 if(!a||a.done)return
 send(y,a.id,'今天赶不过去了，先告诉你一声。',true)
 send(y,a.id,'那我先找别人了。谢谢你说一声。')
 y.promise=null
}
export function repair(s,id){
 const y=s.year,a=suggest(s,id)
 if(!a.missed||s.energy<12||y.pending||y.at==='ending')return
 send(y,id,'上次对不起。这次我来'+a.help+'。',true)
 y.mistakes=y.mistakes.filter(k=>k!==id)
 remember(y,id,'repair')
 send(y,id,'我看到了，谢谢。这次你把事情接过去，我终于能歇会儿。')
 apply(s,{energy:-12,mind:3})
}
export function ping(s,id,text){
 const y=s.year
 const msg=text.trim().slice(0,112)
 if(!msg)return false
 send(y,id,msg,true)
 const repeated=y.echo[id]===y.serial
 let reply=personal(s,id)
 if(has(y,id,'outing'))y.echo['echo'+id]=true
 if(/在哪|哪里|哪儿|位置|人呢|在不在|什么地方|找你/.test(msg)){
  reply=whereabouts(s,id);y.echo['askedPlace/'+id]=y.serial
 }else if(/拜拜|晚安|睡了|早安|早上好/.test(msg))reply=msg.includes('早')?'早。今天也在吉田见。':'路上当心。回去早点休息。'
 else if(/约|一起|有空|见面/.test(msg)){
  const a=suggest(s,id)
  reply=y.promise?.id===id&&!y.promise.done?'约好了，在'+sites[a.place]+'。':a.willing?'可以商量。下次在'+sites[a.place]+'碰面？':'刚看见。'+a.no
 }else if(/谢谢|多谢/.test(msg))reply=id==='kiryu'?'把你没明白的那一行圈出来，比说谢谢有用。':'下次换你帮我看一下就好。'
 else if(/喜欢你|爱你/.test(msg)&&id==='mio')reply=y.facts.relation==='love'?'我也是。刚才那句，能不能当面再说一遍？':'我想当面认真回答你，等我们都准备好了，好吗？'
 else if(repeated)reply=suggest(s,id).no
 y.echo[id]=y.serial
 send(y,id,reply)
 return true
}
export const errands={
 tree:['靠着树坐一会儿','精力 +16　·　身心放松',{energy:16,mind:5,fatigue:-13},'风把别人夹在书里的车票吹到了脚边。'],
 cafe:['点一份学生套餐','¥ 320　·　饱腹',{money:-320,energy:18,hunger:-47},'味噌汤还冒着热气。'],
 library:['独立整理两道错题','精力 −10　·　学术 +2',{energy:-10,academic:2,discipline:1},'你在页边补了一行，当时漏看的条件。'],
 gym:['跟着晨训表热身','精力 −12　·　体能 +2',{energy:-12,fitness:2,fatigue:9},'记下今天的状态。下回早点来。'],
 shift:['帮餐厅收一批餐盘','精力 −18　·　获得 ¥ 710',{energy:-18,money:710,fatigue:13,talk:1},'你第一次赶在最后一班校车前收完了盘子。']
}
export function lifeReason(s,k){
 const y=s.year,a=errands[k]
 if(!a||y.at==='ending'||y.at==='bell')return '今天休息'
 if(y.life.includes(k))return '今天做过了'
 if(y.life.length>=2)return '今天的空当已经用完'
 if(s.energy<-(a[2].energy||0))return '精力不够'
 if(s.money<-(a[2].money||0))return '生活费不足'
 return ''
}
export function job(s,k){
 if(lifeReason(s,k))return
 const a=errands[k]
 s.year.life.push(k);apply(s,a[2])
 s.year.journal.unshift({at:'break',title:a[0],date:s.year.date,detail:a[1],reply:a[3],who:''})
 return a[3]
}
