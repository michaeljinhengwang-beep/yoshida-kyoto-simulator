// Law and Economics, No. 4. The twin towers have different stair
// levels and windows. The stone gallery remains walkable from end to end.
import {courses} from './courses.js'
import {facing} from './facings.js'
const {sin,cos,PI,round,max,min,abs,atan2}=Math,Q=PI/2,S=[-1,1]
export function hokei(c,t,M){
 const {frame,bench,occlude,lights,owned,paving}=t
 const {wall,horizontal}=M,{along,row}=courses(M,19331953)
 const clay=0xb08763,deep=0x563b2e,light=0xd0bfa6,stone=0xb5ab99
 const ceramic=facing('kiln',clay),cut=facing('ashlar',light),foot=facing('ashlar',stone),dusty=c.mat('concrete',0xafa596)
 owned.push(ceramic,cut,foot)
 const old={color:clay,trim:deep,blind:.299}
 const twin=[[-52.685,-110.45,.04881,14.347,false],[40.535,-117.45,.04936,14.187,true]]
 const lid=(p,y,col,g=0)=>horizontal([p],y,'concrete',col,!g)
 function tower(x,z,a,w,east){
  const f=frame(x,z,a),g=wall(x,z,a)
  const H=18.591,k=12.986,B=east?1.212:.556,half=w/2
  // Start with the recessed central plane. The wing towers project out
  // to either side. Their return joints meet the surveyed outer shell.
  const oct=[[-half,-.002],[-5.906,1.415],[-4.154,1.415],[-2.744,0],[2.744,0],[4.154,1.415],[5.906,1.415],[half,-.002]]
  const capRing=[[...oct[0].slice(0,1),-4.388],...oct,[half,-4.388]]
  const arc=(p,y,col)=>lid(p.map(q=>f.p(...q)),y,col)
  arc(capRing,H-.093,0x726962)
  for(let s of S){
   let poly=oct.slice(s<0?0:4,s<0?4:8).map(q=>f.p(...q))
   c.footprint([poly],'#bfa27e')
  }
  for(let i=0;i<7;i++){
   if(i===3)continue
   let [e,d]=along(f,oct[i],oct[i+1])
   const face=i===1||i===5,front=face||i===0||i===6
   e.panel(-d,d,0,B+.981,0,'ashlar',stone,.581,.874)
   e.band(-d-.048,d+.048,B+.957,B+1.084,-.016,.112,'ashlar',light,.989,true)
   row(e,-d,d,B+.98,k,B+1.111,k-1.887,front?[[0,face?.576:.457]]:[],{...old,blind:.051,rail:6,sill:.047})
   row(e,-d,d,k,H,k+.252,H-2.453,[[0,face?.639:.527]],{...old,blind:.071,rail:1})
   e.band(-d-.049,d+.049,k-.119,k+.016,-.013,.11,'kiln',0x87634d)
   e.band(-d-.018,d+.018,k+.218,k+.267,-.011,.062,'kiln',0xc49670)
   e.band(-d-.046,d+.046,H-.179,H-.052,-.123,.112,'concrete',stone)
   e.band(-d-.051,d+.051,H-.06,H+.018,-.141,.123,'alloy',0x54473d)
  }
  for(let i=0;i<3;i++){
   let [e,d]=along(f,...[[[half,-.002],[half,-4.388]],[[half,-4.388],[-half,-4.388]],[[-half,-4.388],[-half,-.002]]][i])
   e.panel(-d,d,15.78,H-.056,0,'kiln',clay)
   e.band(-d-.056,d+.056,H-.158,H+.011,-.152,.091,'concrete',stone)
  }
  // The articulated mid-section. There are 16 windows on the western
  // stairwell but only 8 on the eastern one.
  const doors=B+3.546
  g.panel(-2.744,2.744,.11,doors,0,'mortar',0x49372c,.617,.733)
  const strips=[-1.416,-.482,.482,1.416].map(v=>[v,east?.557:.446])
  row(g,-2.744,2.744,doors,5.843,doors+.113,doors+.812,[[-1.578,.811],[-.637,.814],[.637,.814],[1.578,.811]],old)
  let levels=east?2:4
  for(let i=0;i<levels;i++){
   const h=4.36/levels,v=5.843+i*h
   row(g,-2.744,2.744,v,v+h,v+.211,v+h-(east?.517:.172),strips,old)
  }
  g.panel(-2.744,2.744,10.203,H-.928,0,'kiln',clay,.905,.95)
  for(let y of [5.78,10.491,k-.111,H-1.061])g.band(-2.786,2.786,y,y+.126,-.035,.112,'kiln',0xa67958)
  g.band(-2.812,2.812,H-1.005,H-.836,-.168,.135,'concrete',stone)
  f.b(0,H-.68,-2.27,5.494,.821,4.414,ceramic)
  // Corner oriel and corbelled support.
  for(let j=0;j<8;j++){
   const w=.15+j*.152
   f.b(0,11.342+.156*j,.042,w,.19,w,ceramic,PI*.25)
  }
  for(let s of S){
   const ray=f.sub(s*.506,.495,PI*.25*s)
   ray.b(0,12.761,0,1.447,.704,.094,ceramic)
   ray.b(0,15.51,0,1.435,4.821,.071,ceramic)
   ray.b(0,14.117,.032,1.332,1.953,.086,c.mat('glass',0x2a3034))
   for(let y of [13.188,14.03,14.999])ray.b(0,y,.075,1.368,.047,.081,deep)
   ray.b(0,17.923,.012,1.571,.157,.223,0x786255)
   if(s>0)f.b(0,14.057,1.001,.093,2.303,.118,deep,PI*.25)
  }
  for(let y of [12.411,17.845])f.b(0,y,.015,1.468,.195,1.473,ceramic,PI*.25)
  const white=0xd6cec0
  for(let s of S){
   let d=f.sub(1.114*s,0)
   d.b(0,B+1.703,.049,1.825,3.398,.087,c.mat('glass',0x383131))
   for(let k=-4;k<=4;k++)d.b(k*.198,B+1.607,.141,k===0?.064:.048,3.156,.081,white)
   for(let h of [.05,1.199,2.187,3.171])d.b(0,B+h,.145,1.678,.086,.086,white)
   for(let j of S)d.b(j*.118,B+1.021,.206,.034,.47,.052,0xbba37e)
   d.b(0,B+3.31,.218,1.861,.229,.449,cut)
   const p=[[-.942,-.182],[-.942,1.777],[-.696,2.042],[.696,2.042],[.942,1.777],[.942,-.182]]
   for(let j=0;j<5;j++){
    const [wg,r]=along(d,p[j],p[j+1])
    wg.panel(-r,r,B+3.415,B+3.693,0,'kiln',clay)
   }
   let top=p.map(q=>d.p(...q))
   lid(top,B+3.692,0x8d7968);lid(top,B+3.416,0xd9c9ab,1)
   d.b(0,B+3.405,.981,1.261,.042,1.563,0xab9778)
   d.b(0,B+3.371,.981,1.184,.039,1.492,0xc9baa2)
   f.cy(s*3.564,(k-.033)/2,.912,.041,.046,k-.027,0x867260,7)
   f.beam([s*3.564,.328,.912],[s*3.564,.183,1.242],.061,0x6e675f)
  }
  // Faceted pale piers with the point of each capital carved on the diagonal.
  for(let u of [-2.967,-2.166,0,2.166,2.967]){
   let k=f.sub(u,abs(u)>2.84?.43:.171)
   let H=6.525-(abs(u)>2.95?.266:0),ws=u?.223:.268
   const p=[[-ws,-.293],[-ws,.301],[0,.622],[ws,.301],[ws,-.293]]
   let apex=k.v(0,H+.622,.298)
   for(let j=0;j<4;j++){
    const [g,r,v]=along(k,p[j],p[j+1])
    g.panel(-r,r,B-.063,H,0,'ashlar',light,.687,1)
    const run=M.bucket('concrete',x,z),l=run.p.length/3
    let tri=[v.v(-r,H,0),v.v(r,H,0),apex]
    let nd=[sin(v.a),.472,cos(v.a)]
    for(let [m,t] of tri.entries())run.point(...t,...nd,m*.327,m&1,light)
    run.i.push(l,l+1,l+2)
   }
  }
  const steps=east?7:3,clear=2.284+.335*steps
  for(let j=0;j<steps;j++){
   let h=B*(j+1)/steps,d=clear-.334*j
   f.b(0,h*.5,d*.5,8.128,h,d,dusty)
   f.b(0,h-.021,d-.042,8.162,.043,.103,0x926442)
  }
  for(let u of [-2.967,-2.166,0,2.166,2.967])f.bl(u,.396,.498,1.041)
  f.bl(0,.096,4.134,.216)
  occlude(f,0,.117,1.741,14.67,5.992)
  for(let s of S){
   let k=f.sub(s*4.673,2.162)
   k.b(0,.685,0,1.372,1.348,2.137,cut)
   k.b(0,1.357,0,1.426,.081,2.2,light)
   k.bl(0,0,1.38,2.144)
  }
  if(!east){
   const [X,Z]=f.p(0,5.291)
   c.landmarks.push({id:332,no:4,name:'法経本館',x:X,z:Z,yaw:a+PI})
  }
 }
 function balcony(f){
  // Pair recessed bronze-framed glazing at the centre joint with each
  // curved terrace. The old east and west bays meet at a slight angle.
  const tint=c.mat('glass',0x34434b)
  for(let h of [5.27,10.53]){
   f.b(0,h+1.895,-.054,3.775,3.786,.47,ceramic)
   f.b(0,h+1.756,.157,2.873,3.487,.185,deep)
   f.b(0,h+1.704,.262,2.592,3.353,.057,tint)
   for(let x of [-1.296,-.842,0,.842,1.296])f.b(x,h+1.72,.31,.063,3.41,.098,deep)
   for(let y of [.189,2.528,3.354])f.b(0,h+y,.312,2.633,.073,.104,deep)
   for(let s of S){
    f.b(s*.106,h+1.241,.381,.031,.411,.047,0xae935d)
    f.b(s*1.536,h+1.789,.189,.197,3.55,.309,cut)
    f.b(s*1.584,h+3.567,.205,.334,.136,.391,foot)
   }
   f.b(0,h+3.684,.18,3.442,.189,.409,foot)
   f.b(0,h+3.821,.191,3.531,.13,.553,cut)
  }
  // The upper walk overlooks the brick path and trimmed hedge.
  const n=16,arc=(r,i)=>[-r*cos(i*PI/n),r*sin(i*PI/n)]
  for(let i=0;i<n;i++){
   const [g,w]=along(f,arc(2.182,i),arc(2.182,i+1))
   for(let y of [5.27,10.53]){
    g.band(-w-.005,w+.005,y-.112,y+.91,-.175,0,'kiln',clay,1,true,true)
    g.band(-w-.014,w+.014,y+.91,y+1.008,-.21,.054,'concrete',light)
    g.band(-w-.011,w+.011,y-.21,y-.112,-.178,.051,'concrete',stone)
   }
  }
  let ring=Array.from({length:n+1},(_,i)=>f.p(...arc(2.182,i)))
  for(let y of [5.27,10.53]){
   lid(ring,y+.006,0x857c6e)
   lid(ring,y-.21,0xc1b69f,1)
  }
 }
 function facade(s,base,H,levels){
  const {x,z,w,a}=s
  if(twin.some(([u,v])=>abs(x-u)<.22&&abs(z-v)<.216))return true
  if(w<8.6)return false
  const g=wall(x,z,a),l=-w/2,h=w/2,f=frame(x,z,a)
  const inner=x> -43&&x< -40&&z> -140||x>29&&x<33&&z> -143
  const middle=x> -40&&x<27&&z> -154&&cos(a)>.6
  if(middle&&base<1&&w<=26)return true
  c.screen(...f.p(0,-.48),w-.981,a,base+.13,H-.052)
  const count=round((w-2)/(middle?5.775:4.55)),step=(w-1.549)/count
  const bays=[]
  for(let i=0;i<count;i++){
   const m=(i+.5-count*.5)*step
   if(middle){for(let j of [-1,0,1])bays.push([m+j*1.189,.804])}
   else for(let j of S)bays.push([m+j*.784,1.029])
  }
  if(!base){
   let pl=inner?1.839:middle?1.022:1.39
   let footBays=bays.filter((_,i)=>i%2===0).map(([u])=>[u+.514,.642])
   row(g,l,h,.015,pl,.171,pl-.452,footBays,{mat:'ashlar',color:stone,inset:.179,blind:.235,lit:0,sill:0})
   g.band(l,h,pl-.119,pl+.018,-.027,.128,'ashlar',light)

  }
  for(let j=0;j<levels;j++){
   const y=base+(H-base)*j/levels,Y=base+(H-base)*(j+1)/levels
   const p=y|| (inner?1.839:middle?1.022:1.39)
   const b=y?p+(middle?1.794:.953):p+.055
   row(g,l,h,p,Y,b,Y-(middle?.927:.754),bays,{...old,blind:.479,inset:.271,sill:.056,lit:.139})
   if(y)g.band(l,h,b-.107,b+.027,-.011,.088,'kiln',clay)
   g.band(l,h,Y-.786,Y-.652,-.027,.149,'kiln',0x996e4e)
   if(y&&middle)g.band(l,h,b-.247,b-.186,-.014,.103,'kiln',0x8f694b)
   if(!middle&&w>18)for(let k=0;k<2;k++){
    const dx=k?l+.311:h-.311
    g.band(dx-.069,dx+.069,p,Y,.021,.134,'alloy',0x95765c)
   }
  }
  if(base){
   g.band(l,h,H-.06,H+.44,-.173,.046,'kiln',clay,1,true,true)
   g.band(l-.047,h+.047,H+.413,H+.533,-.231,.127,'alloy',0x71675b)
  }
  return true
 }
 function sideGalleries(law,tile){
  // The east side is the upper volume of survey 314. Its projecting
  // span covers an open ground floor, not three stacked shop windows.
  // On the west, the passage is covered by a single terrace.
  let slate=0x685444
  for(let [east,x,z,a,len] of [[false,-41.06,-128.265,Q+.04835,28.13],[true,30.88,-133.935,-Q+.0502,29.41]]){
   const F=frame(x,z,a),w=len*.5,off=east?4.021:3.958
   F.b(0,.039,off*.534,len+.396,.102,off+.793,tile)
   F.b(0,.072,off+.441,len+.391,.054,.199,cut)
   F.b(0,4.993,off*.5,len+.091,.457,off+.155,east?cut:dusty)
   F.b(0,4.842,off-.081,len+.097,.539,.67,cut)
   F.b(0,5.181,off-.018,len+.146,.158,.791,foot)
   F.b(0,5.386,off,len+.133,.367,.504,ceramic)
   if(east){
    const g=wall(...F.p(0,off),F.a)
    for(let i=0;i<2;i++){
     const low=5.267+5.266*i,y=i?10.533:5.514,top=low+5.266
     let bays=[]
     for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++)bays.push([j*5.451+k*1.189,.803])
     row(g,-w,w,y,top,low+1.795,top-.927,bays,{...old,blind:.479,inset:.279,sill:.041,lit:.162})
     g.band(-w-.071,w+.056,low+1.582,low+1.732,-.012,.154,'kiln',clay)
    }
    g.band(-w,w,15.716,16.19,-.15,.042,'kiln',clay,1,true,true)
    g.band(-w-.08,w+.057,16.18,16.317,-.224,.185,'alloy',slate)
    F.b(0,15.731,off*.504,len,.137,off+.186,0x888172)
    for(let s of S){
     let E=F.sub(s*w,off*.468,s*Q),r=wall(...E.p(0,0),E.a)
     for(let y of [5.308,10.533]){
      row(r,-2.154,2.154,y,y+5.243,y+1.681,y+4.369,[[-.637,.808],[.637,.808]],old)
      r.band(-2.214,2.209,y+1.471,y+1.562,-.042,.115,'kiln',clay)
     }
     r.band(-2.147,2.14,15.736,16.199,-.168,.045,'kiln',clay,1,true,true)
     r.band(-2.248,2.26,16.19,16.326,-.244,.135,'alloy',slate)
    }
   }else{
    F.b(0,5.281,2.108,len,.118,4.121,dusty)
    F.b(0,5.795,off+.067,len,.626,.238,ceramic)
    F.b(0,6.161,off+.052,len+.176,.13,.344,cut)
    for(let s of S){
     F.b(s*(w-.106),5.722,off*.513,.211,.876,off,ceramic)
     F.b(s*(w-.106),6.151,off*.502,.311,.141,off+.414,cut)
    }
   }
   // Open bays with continuous soffits and individual lamps.
   const gap=(len-.971)/6
   for(let j=-3;j<=3;j++){
    const u=j*gap
    for(let [y,h,w,d,col] of [[.321,.53,.564,.671,foot],[2.527,4.043,.448,.493,cut],[4.463,.259,.602,.659,cut],[4.613,.161,.699,.745,foot]]){
     F.b(u,y,off-.259,w,h,d,col)
    }
    F.b(u,4.648,1.775,.396,.252,3.65,dusty)
    F.bl(u,off-.255,.503,.528)
    if(j===3||j===-3)F.cy(u-(j<0?-.286:.286),2.633,off-.154,.063,.067,5.23,0x866850,9)
    if(j===3)continue
    const v=(j+.5)*gap
    F.b(v,4.685,1.836,1.25,.206,.289,0x4a443b)
    F.b(v,4.571,1.841,1.166,.053,.129,lights)
    if(j===0||j===-2){
     F.b(v,.249,off+.604,2.581,.367,.617,foot)
     F.b(v,.453,off+.604,2.656,.143,.701,cut)
     F.bl(v,off+.604,2.656,.667)
     occlude(F,v,.074,off+.567,3.31,1.33)
    }else if(j!==2&&j!==-3){
     F.b(v,.149,off+.862,3.29,.318,1.158,foot)
     F.bl(v,off+.864,3.22,1.157)
     c.bush(...F.v(v,.26,off+.89),3.497,1.116,1.342,j%2?0x567239:0x607735)
    }
   }
   // The transverse gallery meets this one behind a deep cross-beam.
   F.b((east?-1:1)*(w-.237),4.817,2.009,.443,.731,4.78,cut)
   F.b((east?-1:1)*(w+1.14),4.982,1.967,2.367,.409,4.761,dusty)
  }
  balcony(frame(-8.55,-143.644,.048))
  law.b(-.172,5.091,1.712,5.215,.271,1.165,cut)
  law.b(-.155,5.307,1.916,5.114,.161,.493,ceramic)
  for(let j of S){
   let e=law.sub(j*3.652,-4.193)
   e.b(0,2.89,.224,.157,.372,.279,slate)
   e.b(0,2.762,.401,.353,.516,.157,lights)
   for(let i of [-1,1]){
    e.b(i*.164,2.764,.478,.035,.556,.061,deep)
    e.b(0,2.764+i*.251,.438,.416,.056,.253,deep)
   }
  }
 }
 function finish(){
  twin.forEach(data=>tower(...data))
  const law=frame(-8.16,-145.05,.058)
  law.b(-.209,5.077,-1.288,66.711,.396,7.203,c.mat('plaster',0xe3ddd2))
  law.b(0,4.912,1.938,66.521,.548,.638,cut)
  law.b(0,5.241,1.921,66.932,.126,.937,0x92795f)
  law.b(0,5.411,1.763,66.875,.279,.729,ceramic)
  let tile=facing('ashlar',0xb3aca5)
  tile.userData.scale=2.12
  owned.push(tile)
  law.b(0,.044,-.725,66.333,.086,8.107,tile)
  for(let i=-6;i<=6;i++){
   if(!i)continue
   let x=i*4.922
   // Slightly chamfered sandstone columns, darker on the bottom course.
   for(let [mat,y,h] of [[foot,.284,.497],[cut,2.602,4.187]]){
    for(let side of S)law.b(x,y,1.909,.457,h,.533,mat,side*.053)
    law.b(x,y,1.909,.461,h,.512,mat)
   }
   law.bl(x,1.909,.489,.563)
   if(i===6||i===-6){
    law.cy(x+.273,2.451,2.173,.062,.074,4.866,0x996c54,8)
    law.b(x,2.556,-3.76,.458,4.802,.471,cut)
    law.bl(x,-3.76,.477,.472)
   }
   let h=x-2.413*Math.sign(i)
   law.b(h,4.837,-1.049,1.475,.131,.234,0x5a554c)
   law.b(h,4.758,-1.047,1.334,.086,.097,lights)
   if(![-5,-3,-2,2,3,5].includes(i))continue
   // Free-standing limestone seats leave sight lines and cross-passages.
   let z=2.872
   law.b(h,.289,z,3.493,.377,.643,foot)
   law.b(h,.495,z,3.589,.115,.71,cut)
   law.bl(h,z,3.519,.676)
   occlude(law,h,.104,z,4.18,1.592)
  }
  const f=law.sub(0,-4.782)
  f.b(0,2.272,.139,8.67,4.496,.476,cut)
  f.b(0,2.01,.402,6.932,3.914,.22,c.mat('glass',0x354043))
  for(let j=-3;j<=3;j++)f.b(j*1.118,2.021,.526,.077,3.92,.124,0x564637)
  for(let s of S){
   f.b(s*.145,1.377,.624,.047,.624,.049,0xb3a380)
   f.b(s*3.949,2.319,.513,.389,4.448,.211,cut)
  }
  for(let y of [.302,2.711])f.b(0,y,.523,6.78,.147,.124,deep)
  f.b(0,4.228,.576,4.41,.515,.088,0x865436)
  f.text('法　経　本　館',0,4.224,.631,2.931,.321,'#f2dea5')
  f.bl(0,.265,8.716,.625)
  for(let i of [-4,-3,2,3,4])bench(...law.p((i+.5)*4.922,-2.869),law.a)
  sideGalleries(law,tile)
  // Service rooms set back from both public faces.
  const roof=t.roofWork
  roof.bank(frame(-56.006,-131.284,Q+.05),15.8,7,2)
  roof.duct(frame(-52.221,-133.614,Q+.05),15.8,23.731)
  roof.scrubber(frame(42.271,-145.558,.049),15.8,6.978,4.51,1.87)
  roof.bank(frame(36.678,-132.661,Q+.05),15.8,6,2)
  roof.duct(frame(38.863,-137.019,Q+.05),15.8,19.692)
 }
 const stairs=twin.map(([x,z,a,w,east])=>[frame(x,z,a),east?1.212:.556,.334*(east?7:3)])
 function steps(x,z){
  for(let [f,h,d] of stairs){
   let [u,v]=f.inv(x,z)
   if(v>-.05&&v<=2.284+d+.063&&abs(u)<4.067)return .058+(h-.041)*max(0,min(1,(2.284+d-v)/d))
  }
 }
 return {facade,finish,steps}
}
