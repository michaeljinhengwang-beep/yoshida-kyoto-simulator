// Restaurant under the great camphor. The seating and server line are a
// playable interpretation. Positions are shared with the dinner close-ups.
import {finishes} from './folio.js'
import {roomEmitters} from './luminaires.js'
const {PI,sin,cos}=Math,half=PI/2,both=[-1,1]
export const dining=(u,v,yaw=0,pitch=-.1)=>{
 const a=PI+.019
 return [-30.011+cos(a)*u+sin(a)*v,-11.949-sin(a)*u+cos(a)*v,yaw-a,pitch,.064]
}
export function diningRoom(c,C,{terra,trim,marble,slate,honey,pine,cream,lights,clay,occlude}){
 const {b,cy,text,beam,orb,bl,sub}=C
 const {desk,oak,walnut,carpets,ceiling,glow,pane,enamel}=finishes(c)
 const black=0x24282a,gilt=0xa5723f,porcelain=0xf7efdf,ox=0x622926
 const lamps=roomEmitters(c,'Camphora',C,[-14.65,-.31,-14.19],[14.65,4.56,.51],3.4)
 C.rect(0,-7.16,29.253,13.968,'#b8997e')
 b(0,.018,-7.16,29.253,.091,13.968,marble)
 b(0,4.212,-7.16,29.253,.352,13.968,ceiling)
 b(0,2.091,-14.063,29.228,4.169,.254,terra)
 b(0,2.11,-13.879,28.96,4.031,.114,clay)
 b(0,3.785,-.051,29.243,.855,.314,terra)
 b(0,3.481,-.051,28.196,.147,.441,walnut)
 b(0,3.176,-.016,28.363,.079,.217,oak)
 b(0,3.075,-.017,2.93,.804,.052,pane)
 b(0,2.771,.048,2.96,.077,.191,walnut)
 b(0,.073,-.136,2.991,.035,.204,gilt)
 b(0,.078,-1.053,3.019,.037,1.578,carpets[4])
 function glass(f,w,h){
  const [x,z]=f.p(0,0)
  f.b(0,1.924,0,w,h,.029,pane)
  c.proxies.push([x,1.924,z,f.a,w,h,.062])
 }
 for(let s of both){
  const end=sub(s*14.468,-7.105,s*half)
  end.b(0,.48,0,14.085,.948,.301,terra)
  end.b(-4.746*s,2.228,0,4.576,3.29,.309,terra)
  end.b(2.293*s,3.777,0,9.44,.763,.318,terra)
  glass(end.sub(2.293*s,0),9.427,2.98)
  for(let j=0;j<6;j++)end.b(s*(-2.4+j*1.83),2.11,.014,.096,3.224,.22,walnut)
  lamps?.window(14.019*s,2.148,-5,7.519,.731,half)
  b(s*14.09,2.069,-.083,.947,4.071,.352,terra)
  b(s*7.562,.374,-.04,12.139,.753,.211,terra)
  b(s*7.562,.746,-.068,12.188,.076,.293,walnut)
  glass(sub(7.562*s,-.059),12.131,3.071)
  lamps?.window(7.538*s,2.107,-.647,11.12,1.179)
  for(let j=1;j<=10;j++){
   let u=j*1.347+.11
   b(s*u,1.942,-.016,.091,3.274,.222,walnut)
   if(j<=3)b(s*u,1.569,-.021,.035,2.746,.256,gilt)
  }
  for(let j=0;j<2;j++){
   let x=s*(6.672+5.723*j)
   cy(x,2.07,-6.459,.163,.163,4.037,trim,12)
   cy(x,.593,-6.459,.212,.22,1.064,walnut,12)
   cy(x,1.128,-6.459,.232,.232,.046,gilt,12)
  }
 }
 const pendant=(x,z,h=2.414,d=.231)=>{
  cy(x,3.307+(h-2.4)/2,z,.014,.014,4.137-h,black,6)
  cy(x,h+.144,z,.071,.071,.204,gilt,8)
  cy(x,h,z,d*.229,d,.271,pine,20)
  cy(x,h-.136,z,d,d,.026,gilt,20)
  cy(x,h-.161,z,.818*d,d*.807,.03,glow,20)
  lamps?.bar(x,h-.27,z,.454,.334,[1,.765,.495],0,4.15)
 }
 for(let i=-4;i<=4;i++){
  b(3.151*i,3.938,-7,.138,.247,13.839,walnut)
  for(let z of [-3.713,-9.54]){
   b(3.151*i+1.375,3.943,z,.914,.096,.354,glow)
   lamps?.bar(3.151*i+1.375,3.81,z,1.043,.639,[1,.865,.667])
  }
 }
 function chair(f,x,z,r){
  const g=f.sub(x,z,r)
  g.b(0,.524,0,.507,.092,.489,carpets[3])
  for(let s of both){
   g.b(s*.207,.298,.163,.042,.462,.042,walnut)
   g.b(s*.207,.571,-.195,.042,1.027,.047,walnut,0,0,-.061)
  }
  for(let j=0;j<3;j++)g.b(0,1.052-j*.086,-.224,.468,.061,.045,walnut,0,0,-.064)
  g.bl(0,0,.503,.491)
 }
 function tray(f,x,z,turn,tea){
  const g=f.sub(x,z,turn)
  g.b(0,.858,0,.55,.016,.359,ox)
  g.b(0,.869,0,.516,.017,.316,walnut)
  g.cy(-.044,.892,.018,.134,.112,.039,porcelain,20)
  g.cy(-.044,.916,.018,.105,.12,.032,tea?0xb35e22:0xc0722d,16)
  g.orb(-.091,.935,.012,.058,.041,.083,porcelain,10)
  for(let k=0;k<4;k++)g.orb(-.014+.047*sin(k),.952,.051*cos(k),.021,.016,.018,[0x659134,0xef8f23,0x6a381a,0x864b1e][k])
  g.cy(.166,.929,-.081,.044,.034,.117,porcelain,12)
  g.cy(.166,.987,-.081,.041,.044,.016,tea?0x799148:0x392116,12)
  for(let i of both)g.b(.157+i*.012,.887,.066,.009,.01,.206,honey)
 }
 function table(x,z,r,double=false,food=false){
  const f=sub(x,z,r),w=double?1.937:1.046
  f.b(0,.801,0,w,.09,1.022,oak)
  f.b(0,.743,0,w-.04,.028,.98,walnut)
  for(let u of (double?[-.443,.443]:[0])){
   f.cy(u,.406,0,.056,.077,.695,black,8)
   f.b(u,.102,0,.547,.076,.577,black)
   for(let s of both){
    chair(f,u,s*.879,s===1?PI:0)
    if(food)tray(f,u,.288*s,s===1?0:PI,s>0)
   }
  }
  f.bl(0,0,w,.981)
  f.b(w/2-.123,.912,0,.117,.132,.068,gilt)
  f.b(w/2-.123,.972,0,.104,.133,.057,porcelain)
  pendant(x,z);occlude(f,0,.086,0,w+.851,1.851)
 }
 for(let s of both)for(let i=0;i<4;i++){
  const x=s*(3.44+2.877*i)
  table(x,-2.008,half,false,i===1||s===1&&i===2)
  table(x,-5.059,half,i!==1,i===3)
  if(i===2||(!i&&s<0))table(x,-8.351,0,true,i===0)
 }
 // Side counter, curved-edge serving dishes and a small kitchen pass.
 b(0,.613,-10.166,12.074,1.169,1.283,walnut)
 b(0,1.196,-10.166,12.139,.096,1.384,marble)
 b(0,.196,-9.491,12.04,.227,.074,black)
 for(let i=0;i<86;i++)b((i-42.5)*.139,.706,-9.491,.072,.824,.071,oak)
 for(let i=-3;i<=3;i++)pendant(i*1.525,-9.846,2.617,.288)
 for(let s of both){
  let f=sub(9.127*s,-13.428)
  f.b(0,1.655,0,4.322,3.243,.693,walnut)
  for(let k=0;k<4;k++){
   f.b(0,1.115+.56*k,.422,4.377,.067,.343,oak)
   for(let i=0;i<9;i++){
    let x=(i-4)*.436,h=1.149+.56*k
    f.cy(x,h+.117,.464,.083,.088,.232,i%2?pine:porcelain,10)
    f.cy(x,h+.207,.464,.089,.089,.021,gilt,10)
   }
  }
 }
 b(0,2.526,-13.819,12.544,2.111,.084,walnut)
 b(0,2.537,-13.756,12.319,1.944,.056,pine)
 for(const [i,s] of ['TODAY\'S LUNCH\n季節のパスタ\nチキンカレー','C A M P H O R A\n京都大学\n本日のおすすめ','CAFÉ    &    TEA\nブレンド珈琲\n和紅茶とケーキ'].entries()){
  text(s,(i-1)*3.709,2.477,-13.688,3.285,1.548,'#fff4dd')
  lamps?.bar((i-1)*3.709,3.484,-13.062,2,.627)
 }
 b(0,.597,-13.211,10.561,1.116,1.053,walnut)
 b(0,1.177,-13.211,10.679,.064,1.109,enamel)
 for(let j=0;j<2;j++){
  const f=sub(3.985*j-4.257,-10.318)
  f.b(0,1.55,0,1.138,.604,.587,j?ox:pine)
  f.b(0,1.746,.314,1.179,.21,.208,enamel)
  for(let s of both){
   f.cy(s*.317,1.513,.359,.033,.046,.237,enamel,9)
   f.cy(s*.317,1.334,.342,.073,.056,.151,porcelain,13)
   f.b(s*.317,1.761,.429,.187,.054,.036,black)
  }
  for(let j=-3;j<=3;j++)f.cy(j*.133,1.902,.121,.054,.048,.131,porcelain,9)
 }
 for(let i=0;i<11;i++)cy(2.596,1.242+i*.032,-10.247,.177,.159,.047,porcelain,16)
 b(4.623,1.493,-9.968,.622,.45,.052,black,0,0,.23)
 text('ご注文はこちら',4.614,1.624,-9.862,.582,.129,cream)
 for(let x of [-13.24,-1.92,1.92,13.24])for(let z of [-1.057,-7.718]){
  cy(x,.345,z,.302,.184,.57,porcelain,12)
  for(let k=0;k<8;k++){
   let u=x+cos(k*2.49)*.341,v=z+sin(k*2.49)*.341,h=1.521-.09*k
   beam([x,.582,z],[u,h,v],.014,pine,6)
   orb(u,h,v,.177,.216,.11,k%2?0x406138:0x214d43,8)
  }
 }
 for(let [u,z,a,id] of [[-6.317,-2.008,half,4],[-6.317,-2.008,-half,5],[12.071,-5.502,-half,3],[-3.883,-9.23,PI,6]]){
  c.npc(...C.v(u+(a===PI?0:-sin(a)*.879),.064,z),a-C.a,id,true)
 }
 c.npc(...C.v(3.907,.064,-11.278),PI-C.a,5,false)
 C.spot('order','餐厅 · 今日定食',3.526,1.53,-8.613,'厨房里传来烤咖啡豆的味道。把托盘放在木桌上，坐下来好好吃顿饭。','用餐',2.82)
 C.spot('dining','靠窗的双人座',6.317,1.49,-3.388,'窗外能望见大楠树。放下书包，给对面的人留一个座位。','坐下',2.462)
}
// A small notice board near the main gate. The ivory sheet is fully legible at eye height.
export function notice(c,f,board){
 const {oak,walnut}=finishes(c)
 const {b,text,cy}=f
 board(f,0,0,2.544,1.608)
 b(0,1.34,.053,2.427,1.297,.031,oak)
 b(0,.654,.037,2.566,.081,.163,walnut)
 text('京 大 生 の 掲 示 板',0,2.092,.059,1.378,.148,'#fff2d8')
 for(let [i,u] of [-.88,-.484,.812].entries()){
  b(u,1.35,.081,.359,.674,.012,[0x98afa2,0xe6bd95,0xd3dfda][i])
  text(['春の演奏会\n吹奏楽団','自転車部\n部員募集','京都\n映画研究会'][i],u,1.52,.098,.314,.168,'#293952')
  for(let j=0;j<4;j++)b(u,1.321-.059*j,.094,.293-(j===3?.102:0),.011,.008,0x5f6974)
 }
 b(.113,1.353,.087,.728,.956,.017,0xfff4d6)
 text('一緒に走りませんか',.113,1.695,.107,.655,.092,'#20435c')
 text('毎週水曜　鴨川で\n一緒に走ってくれる方を\n探しています。\n微積分、教えます！',.113,1.357,.107,.587,.461,'#314657')
 b(.109,.999,.102,.672,.103,.008,0x708f9c)
 text('浅野　凛   ・  １回生',.109,1,.117,.491,.071,'#ffffff')
 for(let j=0;j<4;j++)cy([-.88,-.484,.812,.113][j],[1.636,1.636,1.636,1.798][j],.119,.021,.024,.044,j===3?0x9c2f33:0xe1b456,10,0,0,half)
 f.spot('signup','手写的招募纸',.119,1.429,1.432,'每周三下午，到鸭川跑步。作为交换，我可以教你微积分。落款是大一的浅野凛。','读招募纸',2.82)
}
