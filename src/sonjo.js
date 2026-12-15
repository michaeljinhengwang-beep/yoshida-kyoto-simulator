// Sonjodo, Honbu 20. The short eastern end, aligned to the approach
// between the two larger schools, is the entrance. The north elevation
// and the turned porch are based on Honbu photographs 0086 and 0016.
import {dressed} from './cladding.js'
import {kawara} from './kawara.js'
import {cutSection} from './vault.js'
const {PI,hypot,sin,cos,min,max,atan2}=Math,Q=PI/2,both=[-1,1]
export function sonjo(c,t){
 const {frame,ash,granite,marble,slate,glass,oak,brass,lights,owned,wood,paving,kit,occlude}=t
 const H=6.761,D=20.633,W=8.792
 const building=frame(-167.668,-155.987,.0297),front=building.sub(D*.5,0,Q)
 const face=dressed('dressed',0xcec1a4)
 if(face)owned.push(face)
 const lime=face||c.mat('plaster',0xd2c4a9)
 const cream=0xe6e0ce,timber=0x352929,plum=c.mat('wood',0x502822),pearl=0xece8dc
 const ridge=0x383538,silver=0x999485
 const block=(g,x,y,z,w,h,d,m)=>g.b(x,y+h/2,z,w,h,d,m)
 building.bl(0,0,D,W)
 building.rect(0,0,D,W,'#c7bcaa')
 building.b(0,H*.5,0,D-1.116,H,W-1.117,lime)
 kawara(c,building,D+.801,W+.809,H+.127,2.216,{hip:4.233,curve:.012,bend:1,cap:ridge,wood:0x514c44,tile:0x595963,pitch:.284})

 function rail(g,w,front=false){
   for(let [y,h,z,d,m] of [[.267,.521,.007,.155,granite],[.673,.29,.056,.182,ash],[.905,.181,.079,.245,marble],[3.936,.16,.014,.09,ash],[5.998,.132,.064,.218,ash],[H-.177,.123,.137,.341,marble],[H-.064,.126,.265,.423,silver]]){
    if(front&&y===3.936){
     for(let x of both)g.b(x*(w+4.336)*.25,y,z,(w-4.336)*.5,h,d,m)
    }else g.b(0,y,z,w+.111,h,d,m)
   }
   g.b(0,H+.029,.429,w+.21,.099,.09,ridge)
 }
 function pane(f,w,bottom,top,n,m){
  let h=top-bottom
  f.b(0,bottom+h*.5,-.34,w+.066,h+.047,.141,timber)
  for(let i=0;i<n;i++){
    let y=bottom+h*(i+.5)/n
    f.b(0,y,-.269,w-.097,h/n-.051,.041,glass[m])
    f.b(0,y,-.225,.038,h/n,.045,0x5a5347)
    f.b(0,y,-.206,w-.111,.027,.042,0x796857)
    f.b(0,y-h/(2*n),-.218,w,.06,.079,timber)
  }
  for(let s of both){
    f.b((w-.039)*.5*s,bottom+h*.5,-.201,.069,h+.021,.117,timber)
    f.b((w+.114)*.5*s,bottom+h*.5,-.114,.138,h+.117,.276,ash)
  }
  f.b(0,bottom-.085,-.061,w+.318,.164,.416,ash)
  f.b(0,top+.128,-.061,w+.316,.242,.377,ash)
  f.b(0,top,-.232,w,.075,.079,timber)
 }
 function roundel(g,x){
  for(let [R,z,d,m] of [[.478,.051,.152,ash],[.405,.094,.121,marble],[.344,.151,.077,0x7f7868],[.21,.195,.052,0x43433c]]){
    g.cy(x,5.002,z,R,R,d,m,32,0,0,Q)
  }
  for(let j=-2;j<=2;j++)g.b(x,5.002+.068*j,.222,.339,.015,.025,0x938c82)
 }
 function side(g,n,w){
   let step=(w-.671)/n,ww=1.284,sy=1.702,ty=4.947
   block(g,0,0,-.25,w,sy,.508,lime)
   block(g,0,ty,-.25,w,H-ty,.508,lime)
   let prev=-w/2
   for(let j=0;j<n;j++){
     let x=step*(j+.5-n/2)
     block(g,(prev+x-ww/2)*.5,sy,-.25,x-ww/2-prev,ty-sy,.508,lime)
     let f=g.sub(x,0)
     pane(f,ww,sy,ty,3,j%2?0:3)
     const r=ty+.155
     cutSection(c,f,[[-.973,r],[.973,r],[0,r+.414]],.094,.33,granite)
     for(let k of both){
        f.b(k*.476,r+.247,.142,1.159,.115,.439,ash,0,-k*.408)
        f.b(k*.47,r+.342,.184,1.237,.075,.528,0x8a725b,0,-k*.417)
        f.b(k*.733,r-.337,.019,.204,.715,.188,granite)
        f.b(k*.719,r-.341,.115,.144,.56,.037,0x939184)
        f.cy(k*.729,r-.215,.153,.089,.089,.048,0xb1a88c,12,0,0,Q)
     }
     f.b(0,r-.013,.183,2.033,.111,.348,0x847358)
     f.b(0,r+.073,.201,1.994,.086,.424,0xa49578)
     prev=x+ww*.5
   }
   block(g,(prev+w/2)*.5,sy,-.25,w/2-prev,ty-sy,.508,lime)
   rail(g,w)
   for(let i=1;i<n;i+=max(1,n-3)){
    let u=(i-n/2)*step
    g.cy(u,H/2,.166,.069,.084,H-.051,0x61534d,10)
    for(let v=.854;v<H-.446;v+=1.65)g.cy(u,v,.166,.086,.089,.051,0x3e3835,10)
   }
 }
 for(let s of both)side(building.sub(0,W*.5*s,s>0?0:PI),5,D)
 side(building.sub(-D*.5,0,-Q),2,W)
 // Front two outside bays and inner stepped entry recess.
 const f=front
 for(let s of both){
   const g=front.sub(s*2.721,0)
   g.b(0,.884,-.27,3.378,1.77,.546,lime)
   block(g,0,3.941,-.27,3.378,H-3.94,.546,lime)
   for(let k of both)block(g,k*1.051,1.711,-.27,1.271,2.246,.546,lime)
   pane(g,.896,1.936,3.938,2,3)
   roundel(f,s*2.755)
   f.b(1.21*s,2.559,.02,.372,3.112,.265,ash)
   f.b(1.22*s,4.041,.051,.448,.191,.311,marble)
 }
 block(f,0,0,-.25,2.147,1.083,.504,ash)
 block(f,0,4.131,-.242,2.157,H-4.125,.505,lime)
 rail(f,W,true)
 f.b(0,2.574,-.325,2.132,3.047,.25,timber)
 for(let s of both){
   f.b(s*.466,2.25,-.171,.901,2.306,.091,plum)
   f.b(s*.466,3.726,-.165,.896,.702,.079,glass[3])
   for(let i of [-1,0,1]){
     f.b(s*.466+.283*i,2.274,-.117,.259,1.939,.076,0x522c23)
   }
   f.b(s*.137,2.346,-.041,.036,.376,.046,brass)
   f.b(s*.477,3.048,-.094,.884,.136,.073,timber)
   f.b(s*.97,2.623,-.106,.128,3.087,.258,timber)
 }
 f.b(0,3.826,-.097,.076,.852,.085,timber)
 f.b(0,3.318,-.136,1.913,.124,.19,timber)
 f.b(0,4.103,-.087,2.026,.119,.274,timber)
 // Six treads use the very same extents as the floor query below.
 const steps=6,run=.314,landing=.794,h=.164
 f.b(0,.516,landing*.5,3.261,1.054,landing,ash)
 for(let j=0;j<steps;j++){
  const y=.064+(steps-j)*h,x=landing+(j+.5)*run
  f.b(0,y*.5,x,3.291,y,run+.003,ash)
  f.b(0,y-.02,x+.14,3.293,.041,.08,marble)
 }
 for(let k of both){
  let q=f.sub(1.545*k,1.137)
  q.b(0,.649,0,.42,1.314,1.213,ash)
  q.b(0,.921,.877,.426,.611,1.238,ash,0,0,.465)
  q.b(0,1.235,.861,.46,.119,1.287,marble,0,0,.465)
  q.b(0,.538,1.263,.479,1.064,.486,granite)
  q.b(0,1.012,1.263,.516,.157,.535,marble)
  q.b(0,1.231,1.263,.311,.364,.324,ash)
  q.cy(0,1.414,1.263,.211,.253,.069,marble,8)
  q.bl(0,.392,.457,2.329)
  for(let [y,a,b,l,m] of [[1.479,.179,.234,.081,marble],[1.588,.124,.16,.188,pearl],[1.719,.124,.143,.129,cream],[3.087,.073,.095,2.672,pearl],[4.376,.084,.099,.157,cream],[4.516,.113,.099,.148,pearl],[4.633,.145,.122,.093,cream],[4.721,.171,.163,.105,pearl]]){
    q.cy(0,y,1.263,a,b,l,m,12)
  }
  q.b(0,4.912,.199,.214,.349,2.637,pearl,0,-k*.523)
 }

 // Timber porch with lace-cut verge boards and a pendant.
 for(let s of both){
  let q=f.sub(0,2.761)
  f.b(s*1.248,5.462,1.361,2.948,.144,3.017,ridge,0,-s*.512)
  f.b(s*1.243,5.363,1.361,2.821,.126,2.839,oak,0,-s*.512)
  q.b(s*1.254,5.512,.11,2.889,.094,.296,0x473d32,0,-s*.512)
  q.b(s*1.221,5.335,.024,2.805,.232,.124,pearl,0,-s*.512)
  for(let i=0;i<8;i++){
   let x=.226+i*.298,y=5.957-x*.562
   q.cy(x*s,y,.042,.173,.169,.084,pearl,14,0,0,Q)
   q.cy(x*s,y,.092,.034,.034,.027,0x74695a,9,0,0,Q)
  }
 }
 for(let j=0;j<5;j++)for(let s of both){
   f.b(s*1.184,5.342,.219+j*.579,2.624,.103,.111,0x837457,0,-s*.512)
 }
 f.b(0,6.187,1.42,.177,.149,3.074,0x3d352f)
 f.cy(0,5.223,1.724,.019,.024,1.502,0x504338,8)
 f.cy(0,4.621,1.724,.061,.356,.32,0xc7b698,16)
 f.cy(0,4.427,1.724,.243,.227,.072,lights,16)
 f.b(0,4.268,.039,.677,.067,.261,lights)
 // Small dormer at the east slope with a lit two-pane oculus.
 const dorm=f.sub(0,-1.412)
 dorm.b(0,7.762,-.517,.877,1.288,1.119,0x413731)
 dorm.b(0,7.898,.052,.592,.618,.074,glass[2])
 dorm.b(0,7.897,.091,.046,.652,.056,pearl)
 for(let s of both)dorm.b(.233*s,8.475,-.367,.667,.119,1.238,0x292626,0,-s*.393)
 dorm.cy(0,8.791,-.165,.067,.071,.394,ridge,8)
 dorm.cy(0,9.022,-.165,.14,.095,.182,ridge,8)
 const sign=f.sub(2.873,2.248)
 sign.b(0,.148,0,.503,.241,.51,slate)
 sign.b(0,1.013,0,.337,1.716,.417,marble)
 sign.b(0,1.922,0,.386,.104,.474,granite)
 sign.text('尊\n攘\n堂',0,.969,.217,.241,1.198,'#423626')
 sign.bl(0,0,.365,.468)
 let [x,z]=f.p(0,2.163)
 c.landmarks.push({id:686,no:20,name:'尊攘堂',x,z,yaw:f.a+PI})
 const height=(x,z)=>{
  let [u,v]=f.inv(x,z)
  if(Math.abs(u)>1.628||v<-.154||v>landing+run*steps+.033)return null
  return .064+h*(steps-min(steps,max(0,Math.floor((v-landing)/run))))
 }
 return {height,view:['尊攘堂',...f.p(.548,13.737),-.5*PI+.03,.169],f}
}
