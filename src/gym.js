// Yoshida General Gymnasium. The court is on the upper level, and the
// external deck is kept separate from the ground-level covered walk.
import * as T from 'three'
import {roomEmitters} from './luminaires.js'
import {makeCourt} from './gymFloor.js'
const {PI,sin,cos,abs,hypot,min,max,atan2}=Math,Q=PI/2
const pair=[-1,1],B=4.129
export function sportsHall(c,tools,G){
 const {frame,ash,marble,cream,bronze,brass,slate,granite,glass,owned,lights,tree,lampPost,bicycle,bench}=tools
 const tint=c.mat('concrete',0xe7dfd0),chalk=c.mat('concrete',0xc7c4ba),chalk2=c.mat('concrete',0xa8a9a5)
 const stucco=c.mat('plaster',0xd9d2c1),rim=0x817f75,green=0x22544e,dark=0x383e40,alu=0x78878b,inner=0x536568
 const sand=c.mat('concrete',0xb1a99c),stone=c.mat('stone',0x8f8982)
 const E=G.sub(0,0,Q),front=E.sub(0,26.678)
 const gymLamps=roomEmitters(c,'Court',E,[-27.624,3.652,-26.67],[27.624,14.753,26.771],2.114)
 const decks=[],flights=[]
 const support=(u,v)=>{E.b(u,B*.488,v,.688,B*.976,.696,ash);E.b(u,B-.58,v,1.243,.527,1.241,marble)}
 function deck(l,r,d,f){
  decks.push([l,r,d,f])
  const w=r-l,h=f-d
  E.b((l+r)/2,B-.327,(d+f)/2,w,.544,h,chalk)
  E.b((l+r)/2,B-.037,(d+f)/2,w-.016,.067,h-.016,sand)
  for(let i=0;i<=Math.round(w/3);i++)E.b(l+w*i/Math.round(w/3),B-.003,(d+f)/2,.051,.008,h-.037,0xbcb3a2)
  for(let i=0;i<=Math.round(h/3);i++)E.b((l+r)/2,B-.002,d+h*i/Math.round(h/3),w-.025,.007,.057,0xbcb3a2)
 }
 function parapet(l,d,r,f,post=false){
  const line=E.sub((l+r)/2,(d+f)/2,Math.atan2(d-f,r-l)),w=hypot(l-r,d-f)
  line.b(0,B+.373,0,w,.946,.228,chalk)
  line.b(0,B+.902,0,w+.044,.113,.269,tint)
  if(post){
   line.b(0,B+1.071,0,w,.052,.049,alu)
   for(let i=0,n=Math.ceil(w/1.471);i<=n;i++)line.b(w*(i/n-.5),B+1.015,0,.045,.168,.045,alu)
  }
 }
 // Ascend westwards from Higashioji. Solid backing under the steps avoids
 // an allowance for walking under the very low end of a stringer.
 function flight(u,w,d=37.96,n=25,l=8.476){
  const q=E.sub(u,d),dh=(B-.061)/n,dx=l/n
  flights.push([u,w,d,l])
  for(let j=0;j<n;j++){
   const v=dx*(j+.5),y=B-dh*j
   q.b(0,y*.5,v,w,y,dx+.005,ash)
   q.b(0,y-.018,v+dx*.37,w+.005,.044,.101,tint)
  }
  const slope=atan2(B-.061,l)
  for(let s of pair){
   const x=s*(w/2+.119)
   q.b(x,B/2+.607,l/2,.244,1.173,hypot(l,B-.061)+.351,chalk,0,0,slope)
   q.b(x,B/2+1.234,l/2,.29,.087,hypot(l,B-.061)+.478,tint,0,0,slope)
   q.b(x,B+.488,0,.262,1.273,.35,tint)
   q.b(x,.563,l,.27,1.032,.366,tint)
   q.beam([x-s*.191,B+.811,0],[x-s*.191,.887,l],.033,alu)
   for(let k=0;k<=5;k++)q.b(x-s*.19,B+.372-(B-.055)*k/5,l*k/5,.052,.903,.062,alu)
  }
  if(w>10)for(let h of [-.21,.21])for(let i=0;i<8;i++)q.b(h,.083,l+.14+i*.08,.313,.024,.062,0xd7aa50)
 }
 deck(-42.333,31.512,26.678,32.325)
 deck(-15.444,12.091,32.325,37.96)
 deck(-42.333,-36.247,-30.214,26.678)
 deck(-61.683,-42.333,26.696,31.863)
 deck(-36.247,-27.621,-30.214,-24.779)
 deck(-36.247,-27.621,22.105,26.678)
 flight(-11.76,6.859);flight(2.118,19.432)
 flight(25.472,11.681,32.325)
 flight(-39.291,5.651,32.325)
 parapet(-42.332,26.696,-61.57,26.696,true);parapet(-42.332,31.861,-61.57,31.861,true)
 // The second-floor Co-op landing continues between the parapets.
 parapet(-42.33,-30.216,-42.33,26.696,true);parapet(-36.247,-24.776,-36.247,22.104,true)
 parapet(-36.247,-24.776,-27.619,-24.776);parapet(-36.247,22.109,-27.619,22.109)
 parapet(-42.33,-30.216,-27.62,-30.216,true);parapet(-27.62,-30.216,-27.62,-26.635)
 parapet(-36.24,32.325,-15.447,32.325,true);parapet(-15.444,32.325,-15.444,37.959)
 parapet(12.091,32.325,12.091,37.959);parapet(12.091,32.325,19.43,32.325)
 parapet(31.512,26.678,31.512,32.325,true);parapet(27.473,26.676,31.512,26.676)
 for(let k=-4;k<=4;k++)support(-39.331,1.223+k*7.048)
 for(let k=-4;k<=4;k++)support(-2.139+7.21*k,29.5)
 support(-50.078,29.22)
 E.b(0,-.172,0,55.283,B*2+.017,53.356,chalk)
 E.b(0,B-.37,0,55.256,.525,53.322,0x57432f)
 E.b(0,B-.081,0,55.173,.157,53.229,0xc18951)
 E.rect(0,0,55.285,53.356,'#b3ad93')
 // Roof monitors break the roof into three broad planes. Each has
 // horizontal glazing on one edge and short end caps under the folds.
 const sidelight=new T.MeshStandardMaterial({color:0x8e9a99,roughness:.24,emissive:0x657482})
 const clerestory=new T.MeshStandardMaterial({color:0xdfded6,roughness:.33,emissive:0xcddfeb,emissiveIntensity:1.45})
 owned.push(sidelight,clerestory)
 for(let j=-1;j<=1;j++){
   const x=j*18.442
   E.b(x,15.918,0,18.58,.256,53.875,tint,0,.0873)
   E.b(x+9.126,16.056,0,.161,1.688,53.63,clerestory)
   E.b(x+9.179,16.851,0,.323,.178,53.881,tint)
   for(let i=-16;i<=16;i++)E.b(x+9.12,16.064,i*1.644,.279,1.609,.061,0xb0b3aa)
   for(let s of pair){
    for(let i=0;i<8;i++){
     const h=2.817+i*.207
     E.b(x-8.061+2.308*i,12.75+h/2,s*26.468,2.327,h,.413,chalk)
    }
    E.b(x,15.834,s*26.715,18.587,.325,.26,tint,0,.0873)
    E.b(x+5.04,14.568,s*26.794,5.471,.494,.144,alu)
    for(let k=0;k<3;k++)E.b(x+5.04,14.433+.14*k,s*26.881,5.284,.051,.072,rim)
   }
   for(let k=-2;k<=2;k++)E.b(x+3.187*k,16.132+3.187*.0875*k,0,.067,.191,53.819,chalk)
 }
 for(let j=0;j<=8;j++){
   let f=E.sub(0,-25.914+j*6.48)
   f.b(0,14.936,0,54.879,.247,.441,alu);f.b(0,14.133,0,54.777,.136,.219,alu)
   for(let k=-6;k<=6;k++){
    let x=4.088*k
    f.b(x,14.554,0,.115,.899,.154,alu)
    f.b(x,14.564,0,4.193,.094,.09,0x7d8080,0,.197)
    if(k%2===0){
     gymLamps?.bar(x,13.502,-25.914+j*6.48,2.56,2.925,[.939,.921,.928],0,15.369)
     f.b(x,13.939,0,2.681,.165,.47,0x4b5657)
     f.b(x,13.845,0,2.56,.047,.398,clerestory)
    }
   }
 }
 // Recessed glazing and the projecting, perforated concrete sunscreens.
 const blueWall=c.mat('plaster',0x48535a)
 for(let side=0;side<4;side++){
   const span=side%2?53.356:55.28,edge=(side%2?55.28:53.356)*.5
   const f=E.sub(0,0,side*Q).sub(0,edge)
   const bay=(span-1.118)/11
   f.b(0,14.188,-.116,span+.132,2.473,.318,chalk)
   f.b(0,13.547,.341,span+.952,.541,1.174,tint)
   f.b(0,13.143,.18,span+.167,.29,.831,0x989689)
   f.b(0,7.212,.249,span+.371,.598,1.352,tint)
   f.b(0,6.849,-.498,span,.313,.781,rim)
   if(gymLamps)for(let k=-5;k<=5;k++){
     const [x,z]=E.inv(...f.p(bay*k,-.958))
     gymLamps.window(x,8.717,z,3.771,.812,side*Q,12.571)
   }
   f.b(0,8.694,-.249,span,2.644,.288,sidelight)
   f.b(0,11.631,-.249,span,3.302,.288,sidelight)
   f.b(0,12.349,-.609,span-.873,.183,.46,0x4d534e)
   f.b(0,7.158,-.615,span-.348,.277,.267,0x5b564b)
   for(let j=-19;j<=19;j++){
    let u=j*(span-1.156)/38
    f.b(u,10.225,-.514,.088,5.879,.191,0x646562)
    if(j%3===1||j%3===-2)f.b(u,10.02,-.703,.249,6.772,.482,0xc1b6a2)
    for(let y of [7.957,9.528,11.09,12.681]){
     f.b(u, y,-.651,(span-.9)/38,.079,.158,0x676960)
     if(j%3)f.b(u,y-.377,-.612,1.511,.081,.141,0x9b9f99,0,j%2?.441:-.441)
    }
   }
   f.b(0,3.873,.156,span+.083,.436,.763,ash)
   f.b(0,.548,.141,span,.974,.316,ash)
   if(side===0)f.b(0,6.809,.138,11.02,.531,.778,0x76746a)
   for(let i=0;i<=11;i++){
    const u=(i-5.5)*bay
    f.b(u,8.661,.235,.271,9.548,1.211,tint)
    f.b(u,2.021,.148,.439,4.026,.442,marble)
    if(i===11)break
    let x=u+bay/2
    f.b(x,2.314,.071,bay-.279,2.537,.141,glass[3])
    f.b(x,2.381,.201,.095,2.472,.163,alu)
    f.b(x,1.606,.164,bay-.292,.083,.136,alu)
    if(i===5&&side===0){
     for(let dir of pair){
      f.b(dir*2.114,5.455,.032,.583,2.812,.277,glass[2])
      f.b(dir*1.817,5.509,.041,.083,2.878,.387,bronze)
      f.b(dir*2.184,5.102,.275,.151,.123,.29,brass)
      f.b(dir*2.551,5.195,.927,.154,.326,.052,lights)
     }
    }else{
     f.b(x,5.564,-.079,bay-.243,2.985,.246,glass[side===2?2:1])
     f.b(x,4.369,.095,bay-.236,.402,.32,blueWall)
     f.b(x,5.577,.151,.094,2.746,.166,dark)
     f.b(x,6.207,.157,bay-.243,.114,.138,dark)
     f.bl(x,0,bay-.042,.417)
    }
    // Upper skylight blocks split into two tall rows and three deep bays.
    for(let k=0;k<3;k++){
      const p=x+(k-1)*bay/3
      f.b(p-bay/6,10.35,.33,.129,5.917,1.027,tint)
      f.b(p,10.209,.281,bay/3,.232,1.027,tint)
      for(let h of [8.796,11.744]){
       f.b(p,h,.373,bay/3,.157,1.049,tint)
       const m=i%2===1?1:-1
       f.b(p,h-.709,.439,2.047,.111,.591,tint,0,m*.728)
       f.b(p,h+.733,.44,2.047,.111,.591,tint,0,-m*.728)
      }
    }
    f.b(x,8.81,-.444,bay-.152,.14,.188,alu)
    f.b(x,11.84,-.444,bay-.152,.14,.188,alu)
   }
   for(let s of pair){
    f.b(s*(span/2-.271),8.27,.003,.896,13.232,1.236,tint)
    f.bl(s*(span/2-.271),0,.882,1.176)
   }
 }
 front.b(0,6.728,1.321,10.364,.264,2.202,tint)
 front.b(0,7.11,1.468,9.17,.822,.104,green)
 front.text('京都大学　総合体育館',0,7.122,1.568,6.148,.568,'#f1e8dc')
 front.text('GENERAL    GYMNASIUM',0,6.536,1.589,2.533,.188,'#eee8da',undefined,'sans-serif')
 c.box(...front.v(2.921,5.266,1.498),.92,1.399,.112,green,front.a)
 front.text('第２階\nメインフロア',2.921,5.331,1.573,.812,.571,'#eee8da',undefined,'sans-serif')
 front.b(2.921,B+.48,1.488,.119,.82,.145,green)
 front.spot('gym','综合体育馆',0,B+1.625,3.48,'从东大路通拾级而上，是西部构内的二楼主场。西侧有露天泳池，沿二层连廊可以走到食堂一端。进门后往球场中线走，可以参加投篮训练。','入馆',3.041)
 // Retain a route under the elevated walkway, the garden behind it and
 // the narrower path along the far side of the changing rooms.
 E.b(0,-.112,5.35,68,.291,89,'asphalt')
 E.b(0,-.118,43.841,62,.302,21.41,'paving')
 E.b(-38.001,-.17,2.24,15.48,.398,62.51,'paving')
 for(const [x,z,w,d] of [[-25.91,37.35,16.581,8.41],[15.675,37.266,5.423,7.664],[-31.744,-1.51,6.655,41.656]]){
   const garden=E.sub(x,z)
   garden.b(0,.045,0,w,.195,d,c.mat('earth',0x80733a))
   for(let s of pair){
    garden.b(s*w*.5,.122,0,.183,.181,d+.153,ash)
    garden.b(0,.122,s*d*.5,w,.181,.183,ash)
   }
   for(let k=-1;k<=1;k++){
    const [u,v]=garden.p(k*w*.304,-k*d*.341)
    tree(u,v,7.631+Math.sin(x+k),k===0?'cedar':'broad',.144)
    c.bush(u,.113,v,2.256,1.266,2.077,0x697843)
   }
 }
 for(let j=0;j<4;j++){
  const rack=E.sub(-48.1,-19+j*11.77)
  for(let k=0;k<4;k++)bicycle(rack.sub(0,k*.872,Q-.1),[green,slate,0x9f6e35][(j+k)%3])
  rack.bl(0,1.28,1.794,3.548)
 }
 for(let k=0;k<5;k++){
  let v=-18.5+k*9.82
  E.b(-52,.047,v,.541,.061,9.815,ash)
  E.b(-56.611,.059,v,5.073,.019,.112,cream)
  E.b(-58.614,.147,v+1.565,.183,.191,1.638,ash)
 }
 const sports=makeCourt(c,tools,E,B,clerestory)
 function level(x,z,reference=Infinity){
   const [u,v]=E.inv(x,z)
   if(u< -62||u>32||v< -30.28||v>46.61)return null
   if(abs(u)<=27.65&&abs(v)<=26.678)return B
   for(let [x,w,d,l] of flights)if(abs(x-u)<w*.5+.16&&v>d-.022&&v<=d+l)return B-(B-.061)*max(0,v-d)/l
   if(reference<B-.478)return null
   for(let [x,r,k,f] of decks)if(u>=x-.036&&u<=r+.036&&v>=k-.036&&v<=f+.036)return B
   return null
 }
 return {level,sports,approach:[...E.p(-1.452,54.237),-E.a,.174],hall:[...E.p(.3,22.314),-E.a-.173,.06],bridge:[...E.p(-33.67,30.091),-E.a-Q,.052]}
}
