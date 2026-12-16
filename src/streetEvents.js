import {life,remember,grow,earn,buy,bond} from './life.js'
import {line} from './term.js'
import {space} from './space.js'

const stories={
 flat:['轮胎瘪了','后轮贴在了地上。楼下的自行车店还没开，管理员倒是有个打气筒。',['借来打气　+5 分','推到修车铺　¥120']],
 id:['口袋里少了什么','车锁钥匙、零钱、早饭……学生证还放在昨天的外套里。',['回去拿　+7 分','请室友送到门口　+3 分']],
 rain:['一阵急雨','屋檐下的人越来越多。下一段路有点滑。',['穿上雨披　+2 分','骑慢一点']],
 shop:['路口的早餐','饭团刚从模具里压出来。早课开始之前，还有时间。',['买饭团和豆乳　¥260','继续骑']],
 bakery:['面包与灯','原来巷子里面还有这样一家店。老板说，早上第一盘的边角，总是烤得最脆。',['买菠萝包　¥170','记下位置']],
 rin:['收银台前的背影','凛把零钱数了两遍。今天是米色开衫，没抱那摞习题集。',['打个招呼','请她尝一口布丁　¥290','不打扰她']],
 cat:['堤岸的猫','护栏边那只白袜子橘猫，好像在等谁。',['蹲下打个招呼　+2 分','轻轻经过']],
 friend:['一个红灯','同班同学隔着人群朝我招手。他说，教授上午在习题集第七页画了一个很大的圈。',['记在错题本　+1 分','道声早安']],
 professor:['都在赶时间','教授的车篮里露出今天的讲义。他看了眼手表，和我一起冲向教室。',['悄悄帮他扶门']]
}
export function findStop(s,r){
 const b=life(s),e=r.route[r.i],left=e.length-r.dist,seen=k=>r.stops.includes(k)
 const at=k=>e.to===k&&left<9||e.from===k&&r.dist<6
 if(r.encounter&&!seen(r.encounter)&&(r.encounter==='rain'?r.total>48:r.total<3))return r.encounter
 if(e.city&&at('bakery')&&!seen('bakery'))return 'bakery'
 if(e.city&&at('store')&&!seen('rin')&&!seen('shop')){
  const here=s.met&&s.p<3&&s.d!==44&&(s.d<65||s.d>68)&&s.d<116&&(s.p===0&&s.d%7===4||s.p===2&&s.d%7===1||r.roll%5===0)
  if(here&&b.shopDay!==s.d)return 'rin'
  if(s.p===0&&b.breakfast!==s.d)return 'shop'
 }
 if(e.city&&e.kind==='river'&&at('bank')&&!seen('cat')&&(r.roll%4!==1||!b.catVisits))return 'cat'
 if(!e.city&&e.kind==='campus'&&r.dist>33&&!seen('friend')&&r.roll%5===2&&s.p===0&&s.d%7<5&&s.d<116)return 'friend'
}
export function streetStory(s,id){
 let [title,desc,options]=stories[id]
 const b=life(s)
 if(id==='cat'&&b.catVisits)desc=b.catVisits<3?'小白袜还记得铃声，沿着河堤追了十几步。':'它直接躺在车前。难道我今天也成了它的固定日程？'
 if(id==='rin'&&b.shopDay!=null)desc='「今天也在这个时间来？」她已经把两个饭团放在了收银台上。'
 return {title,desc,options}
}
export function resolveStop(s,r,id,pick){
 const b=life(s),first=pick===0,reply=t=>({text:t}),poor=()=>({text:'卡里没那么多钱。换个办法吧。',retry:true})
 if((id==='flat'&&!first&&b.balance<120)||(id==='rin'&&pick===1&&b.balance<290))return poor()
 r.stops.push(id)
 switch(id){
  case 'flat':
   if(first)r.extra+=5
   else{b.balance-=120;r.extra+=2}
   return reply(first?'打到第三十下，终于听到了久违的「嘭」。':'师傅只拧紧了一颗松动的气门芯。')
  case 'id':
   r.extra+=first?7:3
   if(!first)grow(s,{stress:3})
   return reply(first?'找到学生证了。它果然还和洗衣卡待在一起。':'室友发来一张煎蛋的照片。我欠了他一份早餐。')
  case 'rain':
   r.wet=true;b.shower=s.d
   if(first)r.extra+=2
   else grow(s,{stress:4})
   return reply(first?'雨点落在帽檐上。好在包里的书都干着。':'刹车比平时慢了。拐弯前多留一点距离。')
  case 'shop':return reply(first?buy(s,'breakfast'):'我记住了路口的暖帘。')
  case 'bakery':
   remember(s,'bakery','巷尾「面包与灯」，菠萝包七点半出炉。')
   return reply(first?buy(s,'melon'):'老板隔着窗户，朝我挥了挥沾满面粉的手。')
  case 'cat':
   remember(s,'cat','河边有只小白袜，认得我的车铃。')
   b.catVisits=(b.catVisits||0)+1
   if(first){
    r.extra+=2
    if(b.catDay!==s.d){b.catDay=s.d;grow(s,{stress:-5})}
    if(b.catVisits>=3&&earn(s,'鸭川的常客'))return reply('它用尾巴勾了一下我的裤腿。隐藏成就「鸭川的常客」')
   }
   return reply(first?'它弓起背，在车轮上蹭了一圈。':'它换了个姿势，接着晒太阳。')
  case 'rin':
   b.shopDay=s.d
   remember(s,'atStore','她周五上午常来买早餐，周二傍晚会来买布丁。')
   if(pick===1){
    b.balance-=290;grow(s,{heart:1,trust:1})
    line(s,false,'布丁谢谢啦。下次换我请客。')
    return reply('凛　「好。最上面那层脆脆的焦糖，分你一半。」')
   }
   if(first){
    grow(s,{trust:1})
    line(s,false,'刚才连早安都没说完。路上慢点骑。')
   }
   return reply(first?(bond(s)>=3?'凛　「我刚才就在想，今天应该会碰到你。」':'凛　「啊，早……等一下，我还没找到零钱。」'):'她推开了门。在玻璃的倒影里，有人朝我挥了挥手。')
  case 'friend':
   if(first){r.extra++;if(b.friendDay!==s.d){grow(s,{know:.54});b.friendDay=s.d}}
   return reply(first?'红笔在第七页画了颗星。':'信号灯变绿了。')
 }
}

export function whiteSocks(){
 const body=space(()=>570),tail=space(()=>570)
 const fur=0xc77b40,tip=0xfaf0d8,patch=0x8f482e
 body.ball(0,.192,0,.119,.123,.223,fur,14)
 body.ball(0,.315,-.168,.121,.116,.123,fur,14)
 body.ball(0,.281,-.252,.097,.074,.053,tip)
 body.ball(0,.308,-.311,.022,.016,.014,0xbf7c73)
 for(let f of [-1,1]){
  body.ball(f*.061,.347,-.265,.017,.019,.016,0x251e23)
  body.cyl(f*.071,.411,-.174,0,.061,.114,fur,5,0,-f*.245)
  body.cyl(f*.071,.414,-.201,0,.039,.071,0xeb9a89,5,0,-f*.245)
  body.cyl(f*.061,.116,-.138,.042,.036,.209,fur)
  body.ball(f*.061,.031,-.169,.051,.033,.071,tip)
  body.ball(f*.061,.118,.084,.069,.11,.118,patch)
  for(let j=0;j<3;j++)body.beam([f*.051,.279,-.293],[f*.162,.302-.024*j,-.275],.0029,tip,4)
 }
 for(let j=0;j<9;j++)tail.ball(.037*j,.04+.014*j+.0017*j*j,.044*j-.0028*j*j,.036,.039,.04,j===8?tip:j%3?fur:patch)
 tail.group.position.set(0,.105,.117)
 body.contact(0,0,0,.531,.854)
 body.finish();tail.finish();body.group.add(tail.group)
 return {root:body.group,update(t){tail.group.rotation.y=.74*sinWave(t)},dispose(){tail.group.removeFromParent();body.dispose();tail.dispose()}}
}
const sinWave=t=>Math.sin(t*3.6)
