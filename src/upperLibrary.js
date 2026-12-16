// East-facing entry, right = north. Main Library public floor plan,
// 2026-10-01. The staff attic and closed stacks are beyond the visit.
// Vertical movement uses the same physical treads that appear on screen.
import * as T from 'three'
import {roomEmitters} from './luminaires.js'
import {finishes,volumes} from './folio.js'
import {rng} from './space.js'
const {PI,sin,cos,abs,max,min}=Math,Q=PI/2,S=[-1,1]
const steel=0x454c52,plum=0x954451,white=0xfaf6ec,blue=0x163969,soot=0x282f37,cedar=0x7e4b31
const levels=[.736,4.84,9.02],front=[4.356,-7.79,7.53],back=[11.205,-21.422,7.52]
const around=(u,v,[x,z,l])=>Math.abs(u-x)<1.65&&v<=z&&v>=z-l
export const libraryLevel=i=>levels[i-1]
const angle=Q+.058
export const libAt=(x,z,yaw=0,p=-.07,level=1)=>[-92.8+cos(angle)*x+sin(angle)*z,-124-sin(angle)*x+cos(angle)*z,yaw-angle,p,levels[level-1]]
export function libraryNavigation(L){
 const inside=(u,v)=>v<=.02&&v>(u>.13?-52.2:-40.95)&&abs(u)<25.37
 function localY(u,v,ref=.736){
  const [a,b,c]=levels
  if(!inside(u,v))return null
  const core=around(u,v,front)?front:around(u,v,back)?back:null
  if(core){
   const r=(core[1]-v)/core[2]
   const y=a+r*(b-a),z=core===back?b+r*(c-b):c
   return abs(y-ref)<=abs(z-ref)?y:z
  }
  return ref<2.8?a:ref<6.94?b:c
 }
 function where(x,z,y){
  const [u,v]=L.inv(x,z)
  if(!inside(u,v)||y>12.69)return null
  return {u,v,n:y<2.8?1:y<6.94?2:3,stair:around(u,v,front)||around(u,v,back),angle:L.a}
 }
 function afloat(x,z,ref){
  if(x< -147||x> -89||z< -151||z> -94)return false
  const y=localY(...L.inv(x,z),ref)
  return y!=null&&y>.75
 }
 return {where,localY,afloat,L,levels}
}
function floor(L,low,top,holes,mat,roof,isUpper){
 const {b}=L
 const cuts=[-41.075,0,...holes.flatMap(v=>[v[1],v[3]])].sort((a,b)=>a-b)
 const slab=(a,z,r,e)=>{
  if(e-z<.001||r-a<.001)return
  b((a+r)/2,(low+top)/2,(z+e)/2,r-a,top-low,e-z,roof)
  if(mat)b((a+r)/2,top+.009,(z+e)/2,r-a,.018,e-z,mat)
 }
 for(let i=1;i<cuts.length;i++){
  const z=cuts[i-1],e=cuts[i]
  let u=-25.45
  for(const [x,v,w,t] of holes.filter(h=>h[1]<e&&h[3]>z).sort((a,b)=>a[0]-b[0])){
   slab(u,z,x,e);u=w
  }
  slab(u,z,25.45,e)
 }
 slab(isUpper?13.32:0,-52.27,25.46,-41.075)
}
export function upperLibrary(c,L,t){
 const {occlude,book,marble,trim,granite,slate,ash,lights,cream}=t
 const {b,sub,cy,beam,text}=L,F=finishes(c)
 const {desk,oak,walnut,enamel,pane,carpets,glow,ceiling}=F
 const rnd=rng(241008)
 const navigation=libraryNavigation(L)
 const walls=c.mat('plaster',0xf0e7d9),stone=marble,basalt=granite
 let bookSeed=0
 const [a,y,h]=levels
 const hole=([x,z,l])=>[x-1.715,z-l,x+1.715,z]
 const voidSpace=[-5.985,-14.718,2.641,-6.824]
 floor(L,4.475,y-.026,[hole(front),hole(back),voidSpace],carpets[1],ceiling,false)
 floor(L,8.689,h-.026,[hole(back)],carpets[0],ceiling,true)
 floor(L,12.535,12.693,[],null,ceiling,true)
 b(19.439,12.159,-46.678,12.118,.129,11.226,ceiling)
 // Real double-height opening above the lending desk, visible between levels.
 function rail(f,x,z,w,Y){
  f.b(x,Y+.07,z,w,.14,.123,basalt)
  f.b(x,Y+.939,z,w,.064,.095,walnut)
  f.b(x,Y+.482,z,w,.752,.034,pane)
  f.b(x,Y+.493,z,w,.037,.048,steel)
  const n=Math.ceil(w/1.267)
  for(let i=0;i<=n;i++)f.b(x+w*(i/n-.5),Y+.487,z,.042,.953,.042,steel)
 }
 for(let z of [-6.832,-14.7])rail(L,-1.695,z,8.599,y)
 rail(sub(-5.97,-10.778,Q),0,0,7.871,y)
 function sign(f,msg,x,Y,z,w,d=.348,r=0,pigment=blue){
  const g=f.sub(x,z,r)
  g.b(0,Y,0,w,d,.051,pigment)
  g.text(msg,0,Y,.031,w-.102,d-.041,0xfffcf0,'transparent','sans')
 }
 function stairs(core,base,high,index){
  const [x,z,len]=core,n=24,rise=(high-base)/n,tread=len/n
  const g=sub(x,z)
  for(let k=0;k<n;k++){
   const e=base+rise*(k+1)-.01,u=-(k+.5)*tread
   g.b(0,e-.117,u,3.414,.235,tread+.003,stone)
   g.b(0,e-.011,u,3.41,.023,tread,basalt)
   g.b(0,e+.003,u+tread*.37,3.339,.011,.027,0xcacaad)
   if(!(k%4))for(let s of S)g.b(s*1.54,e+.39,u,.036,.804,.045,steel)
  }
  const mid=(base+high)/2
  g.b(0,mid-.214,-len/2,3.42,.16,Math.hypot(len,high-base),walls,0,0,Math.atan((high-base)/len))
  for(let s of S){
   g.b(s*1.721,mid+.436,-len/2,.145,high-base+.905,len+.056,trim)
   for(let k of [.491,.939])g.beam([s*1.533,base+k,.016],[s*1.533,high+k,-len-.017],.035,k>.6?oak:enamel,10)
   for(let k=0;k<11;k++)g.b(s*1.641,base+.46+k*(high-base)/11,-len*(k+.52)/11,.018,.047,.18,lights)
  }
  // At the lower landing the soffit leaves over two metres of clearance.
  sign(g,index===1?'2F  ↑   開架閲覧室':'3F  ↑   閲覧席 ・ メディア',0,base+3.05,.24,3.208,.482)
  sign(g,(index===1?'1F   玄関  ↓':'2F   書架  ↓'),0,high+2.773,-len-.116,2.999,.404,PI)
  for(let s of S)g.b(s*1.408,high+3.072,-len-.135,.033,.478,.035,steel)
 }
 stairs(front,a,y,1);stairs(back,a,y,1);stairs(back,y,h,2)
 // Elevator beside the rear stair. Its doors are level-specific interactive
 // surfaces; maintaining the same landing keeps the phone shortcut intuitive.
 function elevator(Y,i){
  const u=15.046,z=-21.761
  b(u,Y+1.766,z-1.329,3.811,3.559,2.645,basalt)
  b(u,Y+1.278,z,2.015,2.552,.174,enamel)
  for(let s of S){
   b(u+s*.44,Y+1.2,z+.107,.868,2.339,.073,0xa9aaa1)
   b(u+s*.71,Y+1.2,z+.15,.014,2.281,.018,0x80817a)
   b(u+s*1.156,Y+1.158,z+.077,.14,.431,.077,soot)
   cy(u+s*1.156,Y+1.154,z+.12,.036,.036,.019,glow,8,0,0,Q)
  }
  sign(L,'EV    '+i+'F',u,Y+2.82,z+.039,1.911,.352)
  L.spot('lift'+i,'馆内电梯',u,Y+1.53,z+1.633,'附属图书馆一至三楼','选层',2.78)
 }
 for(let i=0;i<3;i++)elevator(levels[i],i+1)
 function partition(f,w,Y,solid=false,ribbon=''){
  if(solid)f.b(0,Y+1.731,0,w,3.471,.17,walls)
  else{
   const n=Math.ceil(w/1.49)
   f.b(0,Y+1.461,0,w,2.884,.025,pane)
   for(let k=0;k<=n;k++)f.b(w*(k/n-.5),Y+1.48,0,.055,2.987,.074,enamel)
   f.b(0,Y+2.998,0,w,1.072,.128,walls)
   f.b(0,Y+1.221,0,w,ribbon?.476:.081,.054,ribbon?blue:0xc4cba8)
   if(ribbon)f.text(ribbon,0,Y+1.232,.033,min(w-.136,2.532),.302,white,'transparent','sans')
   // Transparent glass has no triangles in the collision BVH.
   const [x,z]=f.p(0,0)
   c.proxies.push([x,Y+1.525,z,f.a,w,3.124,.093])
  }
  f.b(0,Y+.074,0,w,.151,.174,enamel)
 }
 function windowBay(f,w,Y,i,glowLevel=1){
  const low=i===2?1.26:1.432,high=i===2?3.282:3.342
  f.b(0,Y+low/2,0,w,low,.214,walls)
  f.b(0,Y+high+.32,0,w,.662,.217,walls)
  f.b(0,Y+low,.059,w,.091,.469,desk)
  f.b(0,Y+.11,.107,w,.137,.092,slate)
  f.b(0,Y+(low+high)/2,0,w,high-low,.041,pane)
  for(let j=-2;j<=2;j++)f.b(w*j*.249,Y+(low+high)/2,.03,.069,high-low,.109,enamel)
  f.b(0,Y+high-.13,.093,w,.073,.247,stone)
  const count=3+Math.floor(rnd()*5)
  for(let j=0;j<count;j++)f.b(0,Y+high-.218-j*.066,.138,w-.05,.03,.079,0xfaf7e6,0,0,-.421)
  const [x,z]=f.p(0,0)
  c.proxies.push([x,Y+1.796,z,f.a,w,3.627,.15])
 }
 function seams(Y,i){
  for(let z of [-.24,-40.863]){
   for(let j=0;j<(z< -4?6:8);j++)windowBay(sub((j-3.5)*6.31,z,z< -4?0:PI),6.32,Y,i)
   if(z< -4)partition(sub(13.154,z),1.256,Y,true)
  }
  for(let s of S){
   const f=sub(s*25.147,-20.53,-Q*s)
   for(let j=0;j<6;j++)windowBay(f.sub((j-2.5)*6.786,0),6.801,Y,i)
  }
  // The north projection on the plan holds the foreign-language end bays
  // and the two small group rooms above. Cut an actual door through the wall.
  for(let x of [13.533,25.156])partition(sub(x,-46.561,Q),11.53,Y,true)
  for(let j=0;j<2;j++)windowBay(sub(16.472+j*5.801,-51.913),5.817,Y,i)
 }
 function seat(f,x,Y,z,turn=0,fabric=0x534246,round=false){
  const a=f.sub(x,z,turn)
  for(let s of S){
   a.b(.198*s,Y+.225,0,.031,.434,.398,enamel)
   a.b(.199*s,Y+.543,-.186,.025,.346,.056,enamel)
  }
  a.b(0,Y+.434,0,.459,.068,.455,fabric)
  a.b(0,Y+.693,-.233,.471,.355,.064,fabric,0,0,-.122)
  a.b(0,Y+.84,-.225,.441,.027,.067,round?blue:oak,0,0,-.122)
  occlude(a,0,Y+.019,0,1.15,.915)
 }
 function monitor(f,x,Y,z,r=0){
  const g=f.sub(x,z,r)
  g.b(0,Y,0,.312,.038,.189,enamel)
  g.b(0,Y+.109,0,.078,.219,.059,enamel)
  g.b(0,Y+.315,0,.542,.341,.049,soot)
  g.b(0,Y+.32,.027,.512,.287,.015,0x86b1cc)
  g.b(0,Y+.423,.039,.48,.049,.011,blue)
  for(let i=0;i<4;i++)g.b(-.026,Y+.361-i*.045,.038,.31,.017,.01,i===1?0x25546c:0xeee9e0)
  g.b(0,Y+.008,.211,.404,.02,.13,0xbcbec2)
  g.orb(.27,Y+.018,.215,.038,.025,.055,soot)
 }
 function table(f,x,Y,z,count=3,divided=true,col=0x644436,pc=false,both=true){
  const g=f.sub(x,z),width=count*1.044,deep=both?1.52:.84
  g.b(0,Y+.718,0,width,.071,deep,desk)
  g.b(0,Y+.676,0,width-.033,.043,deep-.011,oak)
  for(let s of S){
   g.b(s*(width/2-.071),Y+.35,0,.084,.699,deep-.069,oak)
   g.b(s*(width/2-.071),Y+.034,0,.115,.062,deep-.087,steel)
  }
  g.b(0,Y+.452,0,width-.122,.35,.091,oak)
  if(divided){
   g.b(0,Y+.974,0,width-.071,.455,.024,0xe9ded2)
   g.b(0,Y+.767,0,width,.039,.081,enamel)
   for(let k=0;k<count;k++)g.b((k+.5)*1.044-width/2,Y+.808,0,.132,.065,.092,steel)
  }
  occlude(g,0,Y+.018,0,width*1.14,deep*1.52,true)
  for(let s of both?S:[1])for(let i=0;i<count;i++){
   const u=(i+.5)*1.044-width/2
   if(pc)monitor(g,u,Y+.783,s*(both?.323:-.221),s===1?0:PI)
   else if(rnd()>.48){
    book(g,u-.153,Y+.759,s*.364,Math.floor(rnd()*9))
    if(rnd()>.6){
     g.cy(u+.172,Y+.874,s*.412,.041,.039,.245,0x598681,8)
     g.cy(u+.172,Y+1.003,s*.412,.033,.043,.029,cream,8)
    }
   }
   seat(g,u,Y,s*(deep/2+.415),s===1?PI:0,col,pc)
  }
 }
 function stacks(x,z,rot,w,caption,rows=6){
  const f=sub(x,z,rot),R=.331,H=.229+rows*R
  const wood=bookSeed%3?oak:walnut
  f.b(0,y+.078,0,w-.033,.138,.534,soot)
  f.b(0,y+H/2,0,w-.049,H-.107,.418,0x373332)
  for(let i=0;i<=rows;i++)f.b(0,y+.16+i*R,0,w,.028,.634,i===rows?wood:soot)
  for(let j=0;j<=Math.round(w/1.24);j++){
   f.b(w*(j/Math.round(w/1.24)-.5),y+H/2,0,.036,H,.657,j===0||j===Math.round(w/1.24)?wood:steel)
  }
  for(let s of S)sign(f,caption,w*.5*s+.041*s,y+H-.29,0,.632,.268,s*Q,blue)
  volumes(c,f,0,y+.177,0,w,rows,++bookSeed,R,.279)
  occlude(f,0,y+.013,0,w*1.16,1.373,true)
 }
 function libraryLights(Y,i){
  const height=i===2?3.86:3.517
  const lamps=roomEmitters(c,'MainLibrary'+i,L,[-25.32,Y-.225,-52.29],[25.31,Y+height+.183,.48],2.46)
  for(let j=0;j<6;j++)for(let s of S)lamps?.window(s*24.5,Y+2,-3.55-j*6.74,4.56,1.046,Q,8.675)
  for(let j=0;j<8;j++)for(let z of [-1,-39.942])lamps?.window((j-3.5)*6.31,Y+2,z,4.647,.922)
  for(let x=-22.41;x<24;x+=5.645)for(let k=0;k<10;k++){
   const z=-2.309-k*4.806
   if(z<-40.4&&x<14.8||i===2&&abs(x-back[0])<3&&z>-29.4&&z<-20.8)continue
   const H=Y+(z< -40.8&&i===3?2.983:height-.148)
   b(x,H,z,2.511,.103,.359,0xc3bfb4)
   b(x,H-.053,z,2.43,.062,.256,glow)
   b(x,H-.087,z,2.352,.012,.024,0xc6c5b9)
   lamps?.bar(x,H-.27,z,2.63,1.79,[1,.953,.898],0,8.168)
  }
  for(let [x,z] of [[-15.514,-6.578],[-6.973,-6.851],[6.951,-6.851],[13.822,-6.851],[-15.514,-17.445],[-6.973,-17.445],[6.951,-17.445],[13.822,-17.445],[-15.514,-30.495],[-6.973,-30.495],[6.951,-30.495],[13.172,-30.495]]){
   b(x,Y+height/2,z,.378,height,.382,stone)
   b(x,Y+.113,z,.442,.229,.442,slate)
  }
 }
 // 2F — low paperback island, open edge of the atrium, Japanese and
 // foreign collections, then the Katada collection at the north windows.
 seams(y,2);libraryLights(y,2)
 for(let j=0;j<7;j++){
  const z=-4.489-j*5.287
  stacks(-19.986,z,0,6.747,['U','S','P','M','KC','K','KE'][j],5)
 }
 for(let j=0;j<6;j++){
  const x=-13.016+j*3.873
  stacks(x,-33.21,Q,9.34,['F','EF','DM','C','B','A'][j])
 }
 for(let j=0;j<5;j++)stacks(18.332,-36.203+j*2.592,0,6.46,['G','H','K','N','U'][j],5)
 for(let j=0;j<3;j++)stacks(18.057,-49.851+j*3.294,0,5.727,j===0?'人権':'洋書',5)
 for(let j=0;j<3;j++)stacks(18.597,-16.886+j*2.707,0,5.578,j===2?'片田':j===1?'日本':'洋書',5)
 for(let j=0;j<3;j++)stacks(-2.2,-17.018-j*2.681,0,5.144,j===0?'文庫':j===1?'新書':'大型',3)
 // Reading assistance room and catalogue station.
 for(let z of [-10.322,-23.83])partition(sub(-10.828,z),6.988,y,true)
 partition(sub(-14.323,-17.12,Q),13.743,y,true)
 partition(sub(-7.34,-14.327,Q),8.019,y,true)
 partition(sub(-7.34,-22.341,Q),3.182,y)
 sign(L,'対面朗読室',-7.248,y+2.569,-19.692,2.401,.371,Q)
 table(L,-10.579,y,-19.82,3,false)
 b(2.109,y+.497,-21.838,1.34,1.012,.861,oak)
 monitor(L,2.109,y+1.027,-21.838,Q)
 sign(L,'蔵書検索',2.116,y+1.827,-21.838,.929,.231,Q)
 for(let i=0;i<4;i++)table(L,-10.967+i*6.557,y,-3.064,4,true,0x745e47)
 for(let x of [16.235,20.025])table(sub(x,-5.275,Q),0,y,0,6,true,0x5b493b)
 for(let z of [-16.22,-28.48,-36.622])table(sub(23.965,z,-Q),0,y,0,5,false,0x6f4b3c,false,false)
 for(let i=0;i<2;i++){
  const x=8.136+i*3.236
  b(x,y+1.736,-16.445,3.22,3.51,3.788,walls)
  b(x,y+1.079,-14.52,1.142,2.171,.107,walnut)
  sign(L,i?'WC   ♀':'WC   ♂',x,y+2.451,-14.48,1.012,.269,0,i?plum:blue)
 }
 sign(L,'2F     開架閲覧室',4.366,y+2.67,-16.486,3.079,.451,PI)
 sign(L,'和図書   ←       ↑   洋図書     ・    3F',4.423,y+2.63,-26.172,6.625,.416)
 L.spot('paperbacks','文库 · 新书',-2.29,y+1.531,-15.892,'楼梯口的矮书架放着文库本。你从中抽到一本折了角的数学小册。','翻阅',2.38)
 L.spot('stacks','日文开架',-3.273,y+1.51,-28.083,'按书脊的索书号找书。先辨认字母，再看数字。来往脚步在地毯上轻了下来。','找书',2.871)
 L.spot('foreign','外文与人权资料',16.541,y+1.5,-39.919,'北侧尽头的书架有外文与人权主题资料，窗前还设有连续阅览席。','查阅',3.039)
 L.spot('desk2','二楼窗边自习席',2.129,y+1.5,-5.35,'把书翻到昨天夹着车票的那一页。这里适合一个人做完整张练习卷。','坐下',3.134)
 L.spot('katada','片田文库',17.993,y+1.5,-10.175,'这排书架有单独的馆藏标识。向前走是北侧的阅览席。','查阅',2.698)
 // 3F — a loop around Library Hall, including bookable study rooms,
 // individual cubicles, the black-ceilinged media area and the silent wing.
 seams(h,3);libraryLights(h,3)
 const enclosure=c.mat('plaster',0xd7c5aa)
 b(-2.187,h+1.721,-18.473,15.336,3.504,17.352,enclosure)
 for(let x of [-4.7,-3.56]){
  b(x,h+1.186,-9.736,1.117,2.367,.118,walnut)
  b(x+.37,h+1.139,-9.648,.04,.53,.042,0xc7ab75)
 }
 sign(L,'ライブラリーホール',-4.17,h+2.592,-9.63,3.322)
 for(let j=0;j<7;j++){
   const x=4.788-j*1.317
   b(x,h+1.213,-28.419,1.279,2.445,2.473,0xe1d4c2)
   for(let s of S)b(x+.618*s,h+1.211,-29.686,.043,2.433,.054,white)
   b(x,h+.957,-29.699,1.198,1.913,.021,0xbcc2ba)
   sign(L,String(j+7),x,h+1.631,-29.741,.631,.527,PI,blue)
 }
 for(let k=0;k<5;k++){
  b(6.762,h+1.208,-25.986+1.268*k,2.573,2.438,1.246,0xd5d4c9)
  sign(L,String(6-k),8.099,h+1.712,-25.986+1.268*k,.62,.55,Q)
 }
 for(let k=0;k<2;k++){
  b(14.518,h+1.211,-39.822+1.337*k,1.611,2.431,1.265,0xe3d9cc)
  sign(L,String(13+k),15.39,h+1.762,-39.822+1.337*k,.651,.536,Q)
 }
 // Marking the study cubicles; common rooms have an open door and real seating.
 function groupRoom(i,x,z,w,d,r){
  const f=sub(x,z,r)
  partition(f.sub(-w/2,0,Q),d,h,true)
  partition(f.sub(0,-d/2),w,h,true)
  partition(f.sub(w/2,0,Q),d,h,true)
  partition(f.sub(-1.147, d/2),w-2.294,h,false)
  sign(f,'共 '+i+'   共同研究室',0,h+2.374,d/2+.127,min(w-1,2.792))
  const torus=new T.RingGeometry(.595,1.31,36);torus.rotateX(-Q)
  c.mesh(torus,trim,...f.v(0,h+.719,0),f.a);torus.dispose()
  for(let j=0;j<8;j++){
    const a=PI*j/4,g=f.sub(sin(a)*.953,cos(a)*.953,a)
    g.b(0,h+.68,0,.72,.065,.686,0xeae8e2)
    g.cy(0,h+.338,0,.038,.044,.687,steel,8)
    if(j%2===0)seat(g,0,h,.817,PI,0x29516a)
  }
 }
 groupRoom(5,-20.007,-2.872,5.456,9.93,Q)
 groupRoom(4,-22.55,-7.997,4.801,5.223,PI)
 groupRoom(3,-17.408,-7.997,4.814,5.223,PI)
 groupRoom(1,22.157,-48.976,5.697,5.76,0)
 groupRoom(2,16.454,-48.976,5.679,5.76,0)
 partition(sub(-14.87,-19.992,Q),13.624,h,true)
 partition(sub(-12.511,-13.195),4.833,h,true)
 sign(L,'WC',-12.2,h+2.646,-13.071,1.18)
 for(let j=0;j<2;j++){
  b(-12.321+1.428*j,h+1.067,-13.072,1.121,2.172,.103,0x505a5e)
 }
 for(let j=0;j<3;j++)table(L,-19.433,h,-15.563-j*5.12,4,true,0x435b62)
 for(let j=0;j<5;j++)table(sub(-18.697+5.677*j,-35.145,Q),0,h,0,6,true,0x6b6f63)
 for(let j=0;j<2;j++)table(sub(17.134+j*5.585,-34.242,Q),0,h,0,6,true,0x675957)
 // Media Commons. Vivid red door, glass wall with headphone pictogram,
 // display cases, dark ceiling, suspended battens and a screening room.
 b(.934,h-.003,-4.306,21.595,.027,8.335,carpets[4])
 b(.934,h+3.43,-4.306,21.5,.078,8.369,soot)
 for(let j=0;j<6;j++)b(.931,h+3.264,-.789-j*1.378,20.817,.039,.117,glow)
 partition(sub(-8.327,-4.433,Q),8.455,h,true)
 partition(sub(-13.735,-4.433,Q),8.455,h,true)
 partition(sub(-11.904,-8.615),3.671,h,false)
 sign(L,'メディア・シアター',-11.221,h+2.426,-8.696,3.807,.326,PI)
 b(-11.016,h+1.738,-.512,4.284,2.436,.057,soot)
 b(-11.016,h+1.768,-.563,4.048,2.187,.049,0xdbdcd6)
 for(let j=-2;j<=2;j++)for(let k=0;k<3;k++)seat(L,-11.13+j*.674,h,-3.68-k*1.249,0,plum)
 partition(sub(.431,-8.579),17.611,h)
 partition(sub(11.761,-4.359,Q),8.624,h)
 for(let x of [9.126,11.75])b(x,h+1.344,-8.608,.157,2.719,.163,plum)
 b(10.44,h+2.661,-8.615,2.694,.175,.163,plum)
 sign(L,'メディア・コモンズ',10.42,h+2.982,-8.713,3.09,.375,PI,plum)
 const ring=new T.TorusGeometry(.456,.027,6,38,PI)
 c.mesh(ring,plum,...L.v(6.825,h+1.354,-8.648),PI+L.a);ring.dispose()
 for(let s of S)b(6.825+s*.451,h+1.252,-8.669,.096,.233,.122,plum)
 for(let x of [-5.189,-.022,5.276])table(L,x,h,-4.363,3,false,0x305886,true)
 for(let x of [-6.751,-2.321,2.327,6.834]){
  b(x,h+1.133,-.945,4.248,2.247,.417,oak)
  for(let i=0;i<5;i++){
   b(x,h+.206+i*.381,-1.129,4.227,.059,.298,desk)
   for(let j=0;j<19;j++)b(x+(.208*j-1.931),h+.376+i*.381,-1.176,.189,.266,.116,[0x79959a,0x654a35,0x987954,0xf2ebca,0x6d3648][(i+j*3)%5])
  }
 }
 // The silent room's entrance faces the PC desks.
 partition(sub(14.805,-5.033,Q),9.943,h,true)
 partition(sub(20.984,-9.928),8.591,h,false,'サイレントエリア')
 sign(L,'Silent Area',19.386,h+2.111,-10.015,2.899,.426,PI)
 for(let i=0;i<2;i++)table(L,20.255,h,-2.744-4.276*i,6,true,0x426079)
 for(let j=0;j<2;j++)table(L,20.421,h,-13.79-j*4.52,6,false,0x295470,true)
 for(let i=0;i<2;i++)table(L,20.287,h,-23.606-i*4.383,5,false,0x245069,true)
 sign(L,'3F   閲覧席     研究個室     共同研究室',11.291,h+2.658,-32.173,6.316,.424)
 sign(L,'PC   →        サイレントエリア   ↑',13.965,h+2.663,-11.06,5.899,.387,PI)
 L.spot('reading3','三楼阅览席',-6.7,h+1.514,-31.094,'走廊内侧是研究个室，外侧是一排排阅览座。研究个室另有申请条件。','读书',2.772)
 L.spot('groups','共同研究室',18.576,h+1.54,-44.87,'这一层有五间共同研究室。可预约使用，适合做小组报告。','讨论',2.857)
 L.spot('silent','安静区',16.126,h+1.5,-9.235,'静音区里不敲键盘。关掉提示音，用纸笔把错题重做一次。','复盘',2.912)
 L.spot('computers','电脑区',17.067,h+1.477,-15.747,'这里是学内电脑席，可以整理报告、查找文献。','检索',2.884)
 L.spot('theatre','媒体放映厅',-9.238,h+1.39,-7.904,'沿走廊走到这道门，里面的银幕上正在放一部无声动画。','入座',2.522)
 L.spot('media','媒体共享空间',10.373,h+1.478,-7.78,'红色耳机标记的玻璃门后有视听席和影碟资料。旁边是小型放映厅。','观影',2.78)
 for(let [x,z,Y,r,v] of [[-11.488,-4.239,y,PI,4],[-11.487,-1.889,y,0,3],[2.664,-4.239,y,PI,5],[9.22,-1.889,y,0,6],[23.13,-28.48,y,Q,4],[-19.955,-16.738,h,PI,3],[19.899,-14.965,h,PI,5],[5.276,-5.538,h,PI,4]]){
  c.npc(...L.v(x,Y,z),r-L.a,v,true)
 }
 navigation.views=[['附图 1F · 学習室24',...libAt(-6.48,-3.18,-.926)],['附图 2F · 日文开架',...libAt(-3.244,-26.012,0,-.06,2)],['附图 2F · 窗边自习席',...libAt(5.344,-5.89,-2.479,-.082,2)],['附图 3F · 电脑与安静区',...libAt(15.846,-15.771,1.213,-.114,3)],['附图 3F · 媒体共享空间',...libAt(10.559,-7.328,-2.183,-.047,3)],['附图 3F · 共同研究室',...libAt(18.497,-43.432,.012,-.055,3)]]
 return navigation
}
