import {rng} from './space.js'
const {PI,cos,sin,hypot,max,min,abs,floor}=Math,Q=PI/2,both=[-1,1],A=.063
// Four linked streets by the Engineering precinct. The main service
// drive runs just south of the old civil and architecture halls.
export function engineeringYard(c,t){
 const {frame,paving,road,polygon,lawn,tree,bench,occlude,bikes,kit,parking,marble,granite,glass,ash,cream,pine,lights,bronze,slate}=t
 const {segment,stroke,run,curb,wall,rail,light,upright,power,noCar,serviceBox,parking:spaces,loading,iron,pipe,concrete,amber,line,nickel,dark,extinguisher}=kit
 const r=rng(425438)
 const gravel=c.mat('gravel',0x84745f)
 function grove(f,w,d,n=1,h=8.48,k='avenue',plant=true){
  let [x,z]=f.p(0,0)
  if(c.solid(x,z,min(1.225,w*.395)))return
  const rim=min(.492,.11*min(w,d))
  const strip=[[-w*.5,-d*.5+rim],[-w*.5+rim,-d*.5],[w*.5-rim,-d*.5],[w*.5,-d*.5+rim],[w*.5,d*.5-rim],[w*.5-rim,d*.5],[-w*.5+rim,d*.5],[-w*.5,d*.5-rim]]
  const pp=strip.map(([x,z])=>f.p(x,z))
  if(w*d>27)lawn(pp,.142)
  else {
   f.b(0,.08,0,w,.14,d,concrete)
   f.b(0,.147,0,w-.251,.059,d-.22,gravel)
  }
  const step=w/n
  for(let j=0;j<n;j++){
   let u=(j-(n-1)/2)*step,v=(r()-.5)*d*.34
   if(c.solid(...f.p(u,v),1.284))continue
   tree(...f.p(u,v),h*(.865+r()*.264),k)
   if(plant&&r()<.778)for(let side of both){
     c.bush(...f.v(u+side*min(w*.212,.622),.113,v+side*.217),min(1.63,w*.668),.432+r()*.476,min(d,1.463),[0x506830,0x5f7434,0x536427][floor(r()*3)])
   }
  }
 }
 function lantern(f,a=0){
  const g=f.sub(0,0,a)
  if(!c.solid(...g.p(0,0),.52))light(g,0,5.643)
 }
 const zi=x=>x<13?-247.823-x*.0607:x<110?-248.342-x*.0614:-247.617-x*.0716
 for(let side of both){
  const ranges=side<0?
   [[-72,-33],[-20,20],[32,58],[69,100.5],[113,144],[155,172],[180,204],[212,233],[242,256],[266,282]]:
   [[-71,-23],[-7,15],[27,49],[59,79],[91,105],[115,142],[154,193.5],[204,228],[237,252],[264,282]]
  for(let [u,v] of ranges){
   let [f,l]=segment([u,zi(u)+side*3.053],[v,zi(v)+side*3.053])
   let lane=f.sub(0,0,side>0?PI:0)
   curb(lane,l,.178,.14,true)
   f.b(0,.059,-side*.232,l,.009,.061,0xd9d3c1)
   // Thin flights of paving and service bays alternate behind the tree line.
   if(l>18.341)f.b(0,.011,side*2.892,l,.071,5.216,paving.flags)
   let n=Math.max(1,Math.round(l/10.541))
   for(let j=0;j<n;j++){
    let x=(j+.5-n*.5)*l/n+(r()-.5)*1.276
    let k=(j+floor(v))%7===0?'ginkgo':(j+floor(u))%3?'avenue':'keyaki'
    if(v>65&&u<148&&side<0&&j%2===0)continue
    grove(f.sub(x,side*1.537),min(l/n-.433,3.644),2.18,1,7.21+r()*3.151,k,side<0)
   }
   if(l>15)lantern(lane.sub(-l*.341,-.56))
  }
 }
 for(let x of [-69.42,-39.22,-2.16,38.49,83.81,130.49,175.426,225.691,254.71,279.164])paving.cover(x,zi(x)+(r()-.52)*3.869,.542,r()<.21,.062,.059)
 // A pair of low granite gate piers and the returns on the east street.
 function marker(f,which,en){
  for(let s of both){
   const g=f.sub(s*5.217,0)
   g.b(0,.861,0,.846,1.686,.934,granite)
   g.b(0,.231,0,.964,.381,1.036,slate)
   for(let y of [.51,.853,1.193,1.529])g.b(0,y,.002,.854,.032,.945,ash)
   g.b(0,1.753,0,.929,.174,1.041,ash)
   g.b(0,1.885,0,.996,.11,1.13,marble)
   g.b(0,1.987,0,.866,.146,1.018,ash)
   g.b(0,1.153,.476,.312,.847,.038,pine)
   g.text(s<0?'京\n都\n大\n学':which.split('').join('\n'),0,1.158,.498,.217,.742,'#e3c889')
   g.bl(0,0,.957,1.038)
   occlude(g,0,.07,0,2.213,2.417,true)
   rail(g.sub(-s*.536,-1.472,Q),2.5,iron)
   upright(f.sub(s*3.187,-1.106),.923,0)
   upright(f.sub(s*3.96,-1.109),.957,0)
  }
  const board=f.sub(6.796,-.269)
  board.b(0,1.449,0,2.331,1.402,.127,pine)
  board.b(0,2.217,0,2.48,.159,.233,0x556665)
  board.text('京都大学',0,1.864,.078,1.58,.338,'#e8e4cf')
  board.text('本部構内  '+which,0,1.455,.077,2.149,.246,'#f4ebde')
  board.text(en,0,1.102,.077,1.923,.182,'#d4b974','transparent','sans-serif')
  for(let d of both)board.b(.881*d,.51,0,.073,.952,.079,iron)
  board.bl(0,0,2.34,.165)
 }
 const East=frame(289.831,-268.185,Q-.15)
 marker(East,'東門','Main Campus  /  East Gate')
 for(let fence of [
  [[245.31,16.222],[255.217,-40.7],[267.691,-118.5],[278.137,-186.8],[289.059,-262.993]],
  [[290.632,-273.368],[296.036,-310.572],[299.84,-338.263]]]){
  run(fence,(f,width)=>{
   wall(f,width,true,.558,1.886,true)
   for(let j=0,n=floor(width/9.321);j<n;j++){
    let x=(j+.5-n*.5)*width/n
    if(!c.solid(...f.p(x,-2.288),2.51))tree(...f.p(x,-2.288),7.67+3.04*r(),j%3?'garden':'avenue')
   }
   for(let j=0,n=floor(width/27.01);j<n;j++)lantern(f.sub((j+.5-n*.5)*width/n,.974))
  })
 }
 const roadEast=[[248,26],[258,-33],[270,-106],[280,-170],[294,-253],[307,-342]]
 const poles=[]
 run(roadEast,(f,L)=>{
  for(let s of both)f.b(0,.052,s*3.191,L+.224,.007,.122,line)
  let n=max(1,floor(L/26.416))
  for(let i=0;i<n;i++)poles.push(f.p((i+.416-n*.5)*L/n,3.767))
 })
 power(poles,{short:true,start:2})
 // East of the gate. Keep the last, diagonal part of Shigagoe-dori,
 // including the two residential spurs, at full scale beside the approach.
 const spurs=[
  [[293.625,-252.611],[321.16,-274.62],[338.23,-292.33]],
  [[290.671,-233.759],[295.385,-232.924],[311.452,-226.551]],
  [[284.017,-194.275],[324.422,-178.747]],
  [[280.13,-169.483],[322.04,-152.751]],
  [[276.933,-149.548],[314.245,-138.282]],
  [[269.951,-106.833],[302.428,-98.194]],
  [[265.126,-84.171],[309.231,-70.332]]
 ]
 spurs.forEach((line,i)=>road(line,[5.18,3.267,4.184,3.743,3.72,3.16,3.26][i],paving.lane,.033+.0006*i))
 for(let [a,b] of [[-8,-29],[-34,-80.1],[-88,-103],[-110.9,-144.761],[-151,-165],[-174.77,-189.69],[-197.45,-230.33],[-236.91,-251.95],[-260.68,-302],[-302,-339]]){
  let u=z=>z< -253?294+(-z-253)*.146068:z< -170?280+(-170-z)*.168675:252.28-z*.16327
  let [f,d]=segment([u(b)+3.723,b],[u(a)+3.723,a])
  curb(f,d,.255,.081,true)
  f.b(0,.036,-.772,d,.057,1.46,paving.flags)
 }
 // Small motor pool at the end of the service lane. Garden returns
 // follow the alley rather than cutting across the through street.
 let court=frame(302.972,-235.132,-.376)
 court.b(0,.011,0,19.101,.04,6.447,paving.dusty)
 parking.lot(...court.p(0,0),court.a,7,[0,1,3,6])
 let garden=frame(305.501,-241.413,-.376)
 lawn([[-10,-2.36],[8.34,-2.39],[9.2,2.19],[-10.125,2.24]].map(p=>garden.p(...p)),.097)
 for(let [x,y,h] of [[4,.256,9.197],[7.01,-1.292,6.216],[-4,.615,8.531],[-7.964,-.65,7.65]]){
  let loc=garden.p(x,y)
  if(!c.solid(...loc,1.117))tree(...loc,h,'garden')
 }
 wall(garden.sub(.16,2.131),17.98,false,1.073,1.175,true)
 serviceBox(frame(314.801,-233.319,-.395),1.53,2.119)
 parking.lot(289.781,-117.646,-.225,4,[0,2],2.491,1)
 for(let [x,z,a] of [[293.043,-223.726,1.408],[292.264,-229.191,1.408],[286.294,-190.323,1.394],[283.656,-165.276,1.421],[276.718,-127.444,1.408]]){
  let f=frame(x,z,a)
  if(!c.solid(...f.p(0,2.632),1.967))tree(...f.p(0,2.632),6.117,'garden')
 }

 for(let [a,b] of [[20,-29],[-34,-106],[-106,-170],[-170,-223],[-223,-261],[-275,-302],[-302,-339]]){
  const east=z=>z> -33?248+(26-z)*.16949:z> -106?258+(-z-33)*.164384:z> -170?270+(-z-106)*.15625:z> -253?280+(-z-170)*.168675:294+(-z-253)*.146068
  const [f,L]=segment([east(a)-3.798,a],[east(b)-3.798,b])
  curb(f,L,.18,.139)
  f.b(0,.028,-1.224,L+.009,.046,2.252,paving.flags)
 }
 for(let j of [-1,1]){
  upright(East.sub(j*1.489,-.611),.864,2)
  East.b(j*2.132,.063,-3.349,3.421,.009,.122,line)
 }
 // Inner service court between II and the old Civil Engineering building.
 parking.lot(84.874,-296.301,.059,12,[1,3,4,5,8,9,11],2.473,1)
 parking.lot(137.31,-295.917,.055,5,[1,3],2.532,1)
 bikes.line(frame(114.084,-301.489,.052),12,.921,.674,true)
 grove(frame(114.177,-293.993,A),15.658,5.318,2,7.883,'garden')
 serviceBox(frame(102.303,-291.948,.055),2.814,1.872)
 noCar(frame(97.773,-286.978,-1.217))
 for(let [x,z] of [[80.841,-300.151],[123.665,-298.517],[167.561,-290.616]])light(frame(x,z),0,4.681)
 // The tree garden off the Pure Stairs and the lower architectural lab row.
 grove(frame(214.04,-308.787,A),26.132,8.389,4,8.351,'avenue')
 tree(235.125,-311.806,8.28,'garden')
 parking.lot(253.714,-307.923,Q+A,5,[1,2,3],2.538,-1)
 parking.lot(200.679,-295.164,.058,5,[0,2,3],2.472,-1)
 bikes.line(frame(217.313,-294.311,A),9,.836,.71)
 bikes.line(frame(267.354,-304.854,Q+A),12,.831,.686)
 grove(frame(194.583,-271.349,.055),15.483,3.603,2,7.296,'keyaki')
 grove(frame(222.886,-272.518,.055),14.512,3.089,2,6.752,'garden')
 for(let k of [-1,1])bench(208.67+6.287*k,-269.175,A)
 // A path with pocket gardens inside General Research Building II.
 const hall=frame(-24.16,-300.171,.072)
 function booth(f,w,d,h=3.248){
  f.b(0,h/2,0,w,h,d,c.mat('plaster','#ddd9ca'))
  f.b(0,.237,0,w+.14,.418,d+.138,ash)
  f.b(0,h+.117,0,w+.47,.183,d+.444,0x7a8586)
  f.b(0,h+.217,0,w+.36,.09,d+.325,0xabb3b0)
  f.b(w*.307,1.307,d*.5+.032,1.268,2.495,.106,pipe)
  f.b(w*.307,1.273,d*.5+.094,1.114,2.367,.078,glass[2])
  f.b(w*.307,2.651,d*.5+.433,2.362,.137,1.046,cream)
  f.b(-w*.112,1.922,d*.5+.081,w*.488,1.17,.212,0xabaca7)
  f.b(-w*.112,1.917,d*.5+.203,w*.465,.972,.054,glass[3])
  for(let j of [-1,0,1])f.b(-w*.112+j*w*.121,1.916,d*.5+.241,.056,1.077,.072,cream)
  f.bl(0,0,w,d)
  occlude(f,0,.082,0,w+3.292,d+2.989,true)
 }
 booth(hall.sub(16.817,-10.17),8.382,5.843)
 serviceBox(hall.sub(9.073,-11.67),2.241,1.651)
 grove(hall.sub(2.121,-7.242),6.884,5.961,1,7.346,'garden')
 grove(hall.sub(9.57,11.78),10.641,3.746,2,7.495,'avenue')
 grove(hall.sub(3.426,15.441),4.982,3.655,1,5.936,'maple')
 for(let [x,z] of [[-14.386,-12.688],[-25.646,-8.911],[-5.921,-9.178],[-23.125,11.929]])bench(...hall.p(x,z),.076)
 parking.lot(...hall.p(29.614,-12.585),Q+.072,6,[1,2,4],2.442,-1)
 parking.lot(...hall.p(14.631,6.275),.072,5,[1,3],2.51,-1)
 bikes.line(hall.sub(-19.49,7.142,PI),19,.742,.682,true)
 bikes.line(hall.sub(-16.69,18.49),26,.88,.68)
 bikes.line(hall.sub(-2.92,8.221,PI),9,.526,.685)
 for(let u of [-26.89,-16.561,-6.672,7.74,28.62]){
  if(u!==28.62)paving.cover(...hall.p(u,1.076),.553,false,.071,.053)
  lantern(hall.sub(u,-3.618))
 }
 return {grove,marker,lantern,booth}
}
