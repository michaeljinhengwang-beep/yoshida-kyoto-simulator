// Small specialist bookshop inside the east end of Shop Renais. Stock
// is drawn as individual volumes and three-dimensional display stacks.
import {rng} from './space.js'
const {PI,cos,sin,floor,min}=Math,Q=PI/2,pair=[-1,1]
const palette=[0x904d35,0xd6ae59,0x354157,0xe5ddce,0xa0b7af,0x8c3831,0x292a2e,0x364957,0xb48162,0xc6c9b5,0x846359,0x415853,0x617a92,0xbe8b35,0xe0dac9,0x949589]
const type=['京都\nの水','写 真','都市と人','京の塔','景観','神社\n紀行','樹木図鑑','文脈','京 都','くらし','庭','地図帳','建築','古書','木と光','文化']
const ivory=0xeee4cf,page=0xd8cfb9,lead=0x343638,steel=0x60625f,green=0x26564e
export function bookshop(c,t,f,glow,lighting){
 const {kit,ash,occlude,oak,honey}=t
 const wood=c.mat('wood',0xb79067),ply=c.mat('wood',0xd4ad7e),elm=c.mat('planks',0xa47954)
 const pin=c.mat('wood',0x644635),r=rng(78991)
 const color=()=>palette[floor(r()*palette.length)]
 function shadow(g,w,d){
   occlude(g,0,.088,0,w*1.23+.42,d*1.34+.495,true)
 }
 // Several spines per book series. Slight irregularities break up the rows.
 function series(g,y,l,w,limit,z=.107){
  for(let x=l;x<l+w-.051;){
   let count=1+floor(7*r()),ink=color(),h=limit*(.693+.294*r()),a=.021+r()*.046
   let lighter=r()>.424?ivory:steel
   for(let i=0;i<count&&x<l+w-a*.58;i++,x+=a){
    let u=x+a*.5,T=h*(.977+.023*r()),v=z-.032*r()
    g.b(u,y+T/2,v,a-.002,T,.191,ink)
    if(i===0||i===count-1||r()>.561)g.b(u,y+T*.799,v+.099,a*.879,.015+r()*.011,.006,lighter)
    if(r()<.24)g.b(u,y+.021,v+.098,a*.608,.019,.007,0xcfc9af)
   }
   x+=.012+.037*r()
  }
 }
 function shelf(g,n,rows,label){
   const module=.948,w=n*module,H=rows*.323+.248
   g.b(0,H*.5+.101,-.172,w,H,.077,oak)
   g.b(0,.173,.011,w+.067,.183,.422,pin)
   g.b(0,H+.097,0,w+.087,.068,.451,ply)
   for(let i=0;i<=n;i++)g.b((i-n*.5)*module,H*.51+.051,0,.038,H,.416,wood)
   for(let j=0;j<rows;j++){
    let y=.256+j*.323
    g.b(0,y,.016,w,.036,.406,ply)
    g.b(0,y+.011,.213,w,.021,.026,oak)
    for(let i=0;i<n;i++)series(g,y+.022,(i-n/2)*module+.036,module-.083,.295)
   }
   g.b(0,H+.269,-.052,w+.028,.326,.099,elm)
   g.text(label,0,H+.277,.012,min(w-.126,label.length*.186),.161,'#fff5df')
   shadow(g,w,.55)
 }
 function book(g,j,h,stack=false){
   const w=.168+(j%3)*.033,H=.237+.036*(j%4),col=palette[j]
   if(stack){
    let n=2+floor(r()*6)
    for(let i=0;i<n;i++){
     let b=g.sub((r()-.5)*.015,(r()-.5)*.013,(r()-.5)*.154)
     b.b(0,h+.018,0,w,.028,H,page)
     b.b(0,h+.034,0,w+.012,.007,H+.009,col)
     b.b(-w*.498,h+.019,0,.009,.033,H+.006,col)
     h+=.038
    }
    g.b(.002,h,.059,w*.589,.009,.035,0xddd8c7)
   }else{
    g.b(0,h+H*.5,0,w,.999*H,.061,col)
    g.b(0,h+H*.411,-.056,w*.903,H*.768,.072,steel,0,0,-.216)
    g.b(0,h+.034,.033,w,.049,.005,j%2?0x886749:0xe5cda5)
    if(j%3===0){
     g.cy(-.026,h+.15,.037,w*.267,w*.267,.006,0xda9473,13,0,0,Q)
    }
    let bright=[1,3,4,9,14,15].includes(j)
    g.text(type[j],0,h+H*.694,.038,w*.814,.069,bright?'#273537':'#f5eddc')
   }
 }
 function table(g,h=.907,label='今月の本'){
  const W=2.816
  g.b(0,.161,0,W-.171,.166,1.192,oak)
  g.b(0,.493,0,W-.093,h-.227,1.289,wood)
  g.b(0,h,0,W,.076,1.443,ply)
  g.b(0,h+.098,0,W-.119,.128,.391,pin)
  for(let s of pair){
   let arc=g.sub(0,0,s>0?0:PI)
   for(let j=0;j<8;j++){
    let v=(j-3.5)*.331
    book(arc.sub(v,.114),floor(r()*16),h+.161)
    book(arc.sub(v,.434+.024*r()),floor(r()*16),h+.046,true)
   }
   for(let j=0;j<3;j++){
    let x=(j-1)*.884
    arc.b(x,h-.26,.644,.833,.353,.014,elm)
    arc.b(x,h-.251,.665,.205,.039,.044,steel)
    series(arc,h-.674,x-.402,.817,.213,.536)
   }
   arc.b(0,h-.131,.678,1.257,.166,.066,ivory)
   arc.text(label,0,h-.139,.728,.986,.117,'#4d3c28')
  }
  shadow(g,W,1.457)
 }
 for(let [x,l] of [[-7.578,'人文　・　社会'],[-3.305,'理工　・　自然科学'],[1.135,'芸術　・　建築']])shelf(f.sub(x,-15.649),4,6,l)
 for(let [x,z,a,n,rows,label] of [[3.977,-12.558,-Q,4,5,'専門書　・　新刊'],[-9.357,-12.95,Q,3,4,'雑誌'],[-9.282,-6.644,Q,3,3,'写真集'],[3.95,-5.377,-Q,3,4,'ノート・文具']])shelf(f.sub(x,z,a),n,rows,label)
 for(let [x,z,l] of [[-5.737,-6.037,'新 学 期'],[-5.778,-10.656,'今月の本'],[-.971,-12.129,'京都を歩く']])table(f.sub(x,z),.861,l)
 // Tall reading table, red-and-cream desk lamps and two stools.
 let read=f.sub(-8.577,-9.006,Q)
 read.b(0,1.013,0,2.219,.061,.784,ply)
 for(let d of pair){
   read.b(.889*d,.526,0,.097,1,.544,oak)
   let x=.546*d
   read.cy(x,1.095,-.246,.149,.162,.066,lead)
   read.cy(x,1.276,-.246,.024,.021,.373,lead)
   read.beam([x,1.451,-.25],[x,1.54,.031],.025,steel)
   read.cy(x,1.452,.087,.094,.141,.162,0x854336,12)
   read.cy(x,1.361,.085,.117,.102,.021,glow)
   lighting?.bar(-8.458,1.294,-9.006-x,.247,.737,[1,.736,.437])
   read.cy(x,.678,.627,.235,.226,.096,pin)
   for(let k=0;k<3;k++)read.b(x+sin(k*2.094)*.145,.368,.627+cos(k*2.094)*.145,.048,.588,.045,steel)
   book(read.sub(x,.003),d===1?12:4,1.049,true)
   occlude(read,x,.083,.63,.619,.614)
 }
 // Checkout counter runs north-south on the customer's right.
 let pay=f.sub(1.734,-7.894,-Q)
 pay.b(0,.574,0,3.737,.926,.812,wood)
 pay.b(0,.17,.041,3.811,.178,.861,oak)
 pay.b(0,1.039,.051,3.901,.086,.973,ivory)
 pay.b(.052,.661,.413,3.051,.418,.042,green)
 pay.text('書籍カウンター　　レジ',0,.671,.446,2.564,.239,'#fff4dd')
 pay.b(-.716,1.137,-.063,.417,.097,.42,lead)
 pay.b(-.703,1.296,-.069,.08,.221,.088,lead)
 pay.b(-.715,1.475,-.038,.578,.367,.058,lead,0,0,.19)
 pay.b(-.712,1.477,.003,.463,.266,.026,0x4e6567,0,0,.19)
 pay.b(.062,1.104,.144,.433,.042,.273,0x35644e)
 pay.b(.563,1.213,.121,.133,.233,.125,steel)
 pay.b(.561,1.321,.112,.21,.122,.131,lead,0,0,.344)
 book(pay.sub(1.271,.086),8,1.085,true)
 pay.b(0,2.591,0,2.378,.396,.091,green)
 pay.text('お会計　/　CHECKOUT',0,2.59,.061,2.181,.193,'#fff4db','transparent','sans-serif')
 for(let s of pair)pay.cy(.905*s,3.063,0,.014,.014,.586,lead,5)
 shadow(pay,3.977,.993)
 c.npc(...pay.v(.337,.078,-.922),PI-pay.a,5)
 c.vendor('renaisBooks','生协书店 · 教材柜台',...pay.v(0,1.482,1.297),'教材和手账都在这里。准备做田野笔记的话，试试这本可以摊平的方格笔记本。',[['方格笔记本',160,'课堂与实地观察都能用'],['京都建筑读本',650,'收录校内建筑的结构与材料速写'],['校园明信片',120,'把你最喜欢的风景寄给朋友']],2.231)
 // Continuous ceiling grid; a suspended fitting always has its wires.
 for(let j=0;j<4;j++){
   let x=-8.13+j*3.628
   f.b(x,3.319,-9.548,.094,.069,13.343,steel)
   for(let k=0;k<5;k++){
    let z=-3.922-k*2.417
    lighting?.bar(x,2.836,z,2.071,.939,[1,.89,.763])
    f.b(x,3.124,z,2.166,.094,.261,0xccc9ba)
    for(let s of pair){
     f.b(x+.851*s,3.241,z,.022,.161,.028,steel)
     f.b(x,3.066,z+.063*s,2.081,.049,.074,glow)
    }
   }
 }
 for(let j=0;j<9;j++)f.b(-2.809,3.329,-3.438-1.498*j,14.379,.053,.055,0x9d9c94)
 for(let [x,z] of [[-7.977,-4.037],[-5.317,-12.945],[3.784,-8.71]]){
  let g=f.sub(x,z)
  g.b(0,1.744,0,.341,3.373,.331,ash)
  g.b(0,.317,0,.387,.553,.393,pin)
  g.b(0,1.983,0,.358,.444,.358,green)
  g.b(0,1.737,0,.361,.041,.361,0xbb9947)
 }
 kit.extinguisher(f.sub(-9.152,-4.029,Q))
 return ['生协 · 书店',...f.p(-1.409,-6.229),-f.a-.621,-.069]
}
