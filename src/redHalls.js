// Yoshida, registered heritage buildings 37 and 39. Dimensions are fitted to
// the eaves and returns of MLIT PLATEAU 364 / 325. Elevations reconstructed
// from the University's March 2015 pairs, checked against the current roofs.
// Coordinates are in metres local to each wall with its outer normal at +z.
import * as T from 'three'
import {dressed} from './cladding.js'
import {kawara} from './kawara.js'
export function redHalls(c,t){
 const {frame,mass,lawn,bench,owned,occlude,ash,granite,marble,cream,slate,ink,bronze,brass,pine,glass,french,oak,trim}=t
 const {PI,cos,sin,asin,tan,abs,hypot,atan2,sqrt}=Math,A=.055,Q=PI/2,both=[-1,1]
 function mineral(type,color,fallback){
  const m=dressed(type,color)
  if(m){owned.push(m);return m}
  return fallback
 }
 const rouge=mineral('clinker',0xa04e37,c.mat('brick',0x9c4e38))
 const azuki=mineral('azuki',0x694545,c.mat('brick',0x744b46))
 const carbon=mineral('basalt',0x544f4e,slate)
 const porcelain=0xefeadc,putty=0xc8c2b2,brindle=0x716c60,steel=0x303236
 const ashBlack=0x252324,iron=0x4d4841,shale=0x535960
 const patina=c.mat('copper',0x56756c)
 // Close one end of a pitched roof or small pediment with a solid wedge.
 function triangle(g,x,y,z,w,h,d,mat){
  const positions=[],faces=[]
  for(let s of both)for(let [u,v] of [[-w/2,0],[w/2,0],[0,h]])positions.push(u,v,s*d/2)
  faces.push(2,1,0,3,4,5,0,1,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,4)
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1,0,0,1,0,.5,1],2))
  geo.setIndex(faces);geo=geo.toNonIndexed();geo.computeVertexNormals()
  c.mesh(geo,mat,...g.v(x,y,z),g.a)
 }
 function lintel(g,y,z,w,h,d,m){
  for(let s of both)g.b(s*w*.25,y+h/2,z,hypot(w/2,h)+.079,.143,d,m,0,-s*atan2(2*h,w))
 }
 function drain(g,x,z,high,s=1){
  g.cy(x,high/2+.101,z,.052,.067,high-.081,iron,9)
  for(let y=.551;y<high;y+=2.341){
   g.cy(x,y,z,.072,.076,.094,steel,10)
   g.b(x,y,z-.081,.098,.06,.155,iron)
  }
  g.beam([x,.276,z],[x,.119,z+.195],.063,iron)
  g.beam([x,high-.04,z],[x+s*.165,high+.197,z+.109],.061,iron)
 }
 function pilaster(g,x,z,y,h,w,d,m){
  g.b(x,y+h/2,z,w,h,d,m)
  for(let k=0;k<3;k++)g.b(x,y+h-.48+k*.162,z,w+.107+k*.096,.158,d+.121+k*.085,k===1?ash:m)
  for(let k=0;k<2;k++)g.b(x,y+.13+.23*k,z,w+.27-.13*k,.234,d+.331-.14*k,k?m:granite)
 }
 // A sash sits against an inset dark reveal. High windows use a circular
 // segment drawn from individual voussoirs, with a higher center mullion.
 function sash(g,x,y,z,w,h,n=3,archH=0,style=0,detail=true){
  let bar=style>=2?porcelain:style===1?putty:cream
  let base=y,high=y+h,edge=style>1?.081:.066,depth=z-.134
  g.b(x,y+h/2,depth-.051,w+.069,h+.142,.068,ashBlack)
  g.b(x,y+h/2,depth,w-.085,h-.069,.062,french)
  // Profile returns and the sill have depth even when the camera is parallel.
  for(let s of both){
   g.b(x+s*(w/2-.031),y+h/2,depth+.045,.097,h+.081,.134,bar)
   if(style===0)g.b(x+s*(w/2+.031),y+h/2,z-.028,.088,h+.144,.207,marble)
  }
  for(let k=1;k<n;k++)g.b(x+(k/n-.5)*w,y+h/2,depth+.074,edge*(style>1?1.46:1.251),h,.118,bar)
  for(let j of detail?[.014,.262,.533,.794,.992]:[.014,.599,.992]){
   if(archH&&j>.97)continue
   g.b(x,y+h*j,depth+.066,w,.016+(j===.533||j>.9||j<.02?.059:.015),.094,bar)
  }
  if(detail&&w/n>1.08)for(let k=0;k<n;k++)g.b(x+((k+.5)/n-.5)*w,y+h/2,depth+.058,.035,h,.062,putty)
  if(archH){
   const radius=(w*w*.25+archH*archH)/(2*archH),cy=high+archH-radius,a=asin(w/(2*radius))
   const segments=detail?14:8
   for(let k=0;k<segments;k++){
    const q=(2*(k+.5)/segments-1)*a,x0=x+radius*sin(q),yh=cy+radius*cos(q),l=2*radius*tan(a/segments)
    g.b(x0,high+(yh-high)*.5-.016,depth,l*cos(q)+.006,yh-high+.05,.062,french)
    g.b(x+(radius+.081)*sin(q),cy+(radius+.081)*cos(q),z-.029,l*1.075,.172,.241,marble,0,-q)
    g.b(x0,yh-.029,depth+.053,l+.03,.073,.129,bar,0,-q)
   }
   for(let k=1;k<n;k++){
    let u=(k/n-.5)*w,rise=sqrt(radius*radius-u*u)+cy-high
    g.b(x+u,high+rise/2-.02,depth+.073,edge*1.25,rise+.058,.122,bar)
   }
   g.b(x,high+.012,depth+.05,w,.065,.091,bar)
  }
  if(style<2)g.b(x,base-.089,z-.027,w+.329,.17,.413,marble)
  else g.b(x,base-.059,z-.031,w+.157,.093,.348,ash)
 }
 // Across solid parts build the masonry infill proud of the frames. Base
 // course and cornice continue over the corners. Window dimensions include
 // the stone sill and the brick pocket left for the head arch.
 function facade(g,w,h,mat,rows,detail=true,start=0){
  let cut=start
  const band=(a,b,u,v,m=mat)=>{
    if(b>a+.021&&v>u+.008)g.b((a+b)/2,(u+v)/2,-.126,b-a,v-u,.252,m)
  }
  for(const [y,mH,items] of rows){
    band(-w/2,w/2,cut,y)
    let at=-w/2
    for(let [x,w0,n=3,archH=0,style=0] of items){
     band(at,x-w0/2,y,y+mH)
     at=x+w0/2
     sash(g,x,y,0,w0,mH-archH,w0<1.125?1:n,archH,style,detail)
     if(archH){
      const r=(w0*w0/4+archH*archH)/(2*archH),N=detail?16:10
      for(let i=0;i<N;i++){
       let x0=w0*((i+.5)/N-.5),t0=r-sqrt(r*r-x0*x0)
       if(t0>.066)band(x+x0-w0*.5/N,x+x0+w0*.5/N,y+mH-t0+.025,y+mH)
      }
     }
    }
    band(at,w/2,y,y+mH)
    cut=y+mH
  }
  band(-w/2,w/2,cut,h)
 }

 // Civil, with flanking cross roofs over the three rear stairwells.
 const fc=frame(106.433,-276.956,A),civil=fc.sub(0,5.328)
 const east=frame(208.347,-281.802,A),architecture=east.sub(0,5.367)
 const H=10.27,D=10.656,W=79.432
 const cap=c.mat('concrete',0x707679)
 const roof=(f,w,d,r,opt={})=>kawara(c,f,w,d,H+.076,r,{curve:0,bend:1,edge:.173,material:cap,wood:steel,cap:shale,pitch:.307,...opt})
 function civilRow(g,w,slots,rich=true){
  let high=slots.map(([x,width,n,i])=>[x,width,n,i??.284,0])
  facade(g,w,H,rouge,[[1.483,2.679,slots.map(([x,width,n])=>[x,width,n,0,1])],[6.126,2.946,high]],rich)
  g.b(0,.431,.017,w,.84,.088,carbon)
  for(let [y,h] of [[.943,.188],[4.276,.155],[5.911,.162],[8.728,.129]]){
   g.b(0,y,.012,w,h,.056,marble)
  }
  g.b(0,H-.242,.068,w+.017,.144,.229,rouge)
  g.b(0,H-.116,.169,w+.049,.146,.093,steel)
  for(let [x,sw] of slots){
   g.b(x,4.141,.037,sw+.328,.19,.184,marble)
   if(rich){
    for(let s of both)g.b(x+s*(sw*.5-.155),1.304,.03,.218,.198,.169,ash)
    if(sw>1.794){
     g.b(x,1.104,.074,.644,.427,.058,iron)
     for(let j=0;j<5;j++)g.b(x,.96+j*.075,.117,.614,.033,.049,brindle)
    }
   }
  }
 }
 function outerWall(g,w,n,r=true){
  civilRow(g,w,Array.from({length:n},(_,i)=>[(i-(n-1)/2)*w/n,Math.min(w/n*.616,2.957),3]),r)
 }
 mass(fc,0,0,W-.484,D-.484,H-.15,rouge,'#ae735d')
 roof(fc,W+.692,D+.694,2.692,{hip:5.322})
 // Returns recessed by one quarter of a metre create deep reveals.
 for(let s of both){
  let x=34.74*s
  mass(fc,x,-8.654,9.352,7.344,H-.161,rouge)
  let r=fc.sub(x,-6.196,Q)
  roof(r,13.47,10.339,2.531,{hip:4.77})
  outerWall(fc.sub(x,-12.499,PI),9.848,2,false)
  outerWall(fc.sub(s*39.716,-3.59,s*Q),17.838,4)
  outerWall(fc.sub(s*29.822,-8.923,-s*Q),7.141,2,false)
  outerWall(fc.sub(s*17.457,-5.328,PI),24.958,5,false)
  outerWall(civil.sub(s*15.052,0),10.685,2)
  outerWall(civil.sub(s*34.866,0),9.702,2)
  outerWall(civil.sub(s*7.267,0),4.883,1)
  for(let x0 of [4.81,9.83,20.07,30.16,39.28])drain(civil,s*x0,.174,H-.237,s)
  // Red risalits carry a second shallow front gable over five lights.
  let ris=civil.sub(s*25.197,.79)
  let pw=9.654
  mass(ris,0,-.555,pw,.671,H-.048,rouge)
  civilRow(ris,pw,[[-2.714,.812,1,0],[0,3.119,3,.303],[2.714,.812,1,0]])
  for(let k of both){
   ris.b(k*(pw/2-.536),5.197,.084,.826,10.068,.178,rouge)
   ris.b(k*(pw/2-.535),.931,.178,.898,.18,.103,marble)
  }
  triangle(ris,0,H-.208,-.391,3.73,.877,1.069,rouge)
  lintel(ris,H-.091,.231,3.643,.839,.361,marble)
  lintel(ris,H+.037,.074,3.894,.883,.719,shale)
  ris.cy(0,H+.047,.206,.193,.217,.096,marble,16,0,0,Q)
  ris.cy(0,H+.047,.276,.139,.139,.078,bronze,16,0,0,Q)
  roof(ris.sub(0,-3.45,Q),7.113,pw+.49,2.472,{hip:3.261})
  for(let i=0;i<4;i++){
   let xx=s*[7.771,13.948,21.876,31.957][i],z=(i%2?-1:1)*.831
   fc.b(xx,12.697,z,.601,1.875,.551,rouge)
   fc.b(xx,13.648,z,.707,.142,.664,marble)
   fc.b(xx,13.726,z,.439,.067,.392,iron)
   for(let v of both)fc.b(xx+v*.259,12.899,z,.086,1.336,.577,marble)
  }
 }
 mass(fc,0,-7.831,9.682,5.749,H-.051,rouge)
 roof(fc.sub(0,-5.025,Q),12.232,10.79,2.43,{hip:5.157})
 outerWall(fc.sub(0,-10.856,PI),10.14,2)
 for(let s of both)outerWall(fc.sub(s*5.015,-8.081,s*Q),5.524,1,false)
 const g=civil.sub(0,1.159)
 // The central section rises above the tiled eave, with a three-light
 // stair window and a triangular white cap over an inset wooden door.
 mass(g,0,-.86,9.895,.731,11.514,rouge)
 g.b(0,8.095,-.224,9.892,6.799,.449,rouge)
 for(let s of both)g.b(s*3.644,11.611,-.323,2.517,.148,1.219,marble)
 for(let s of both){
  g.b(s*3.372,2.495,-.238,3.139,4.987,.477,rouge)
  g.b(s*3.372,.516,.038,3.138,.899,.088,carbon)
  g.b(s*4.577,5.904,.089,.728,11.642,.287,rouge)
  g.b(s*4.598,11.51,.131,.838,.241,.405,marble)
  for(let [y,h,w] of [[.998,.15,3.242],[2.136,.127,3.241],[4.367,.18,3.244],[5.037,.23,3.255],[9.593,.177,3.433],[10.371,.12,3.441]]){
   g.b(s*3.356,y,.027,w,h,.092,marble)
  }
  for(let [y,h] of [[2.255,1.966],[6.139,3.236]])sash(g,s*3.421,y,.208,.952,h,1,0,1)
  g.b(s*3.436,9.539,.21,1.201,.197,.318,marble)
  g.b(s*3.454,9.737,.211,.776,.208,.372,ash)
  g.b(s*4.545,3.274,.266,.148,.282,.145,bronze)
  g.b(s*4.545,3.366,.307,.142,.174,.14,putty)
  for(let r of [1.977,2.253])g.b(s*r,7.47,.127,.099,4.881,.218,rouge)
  // Square, independent stone jambs on either side of the stair.
  pilaster(g,s*1.816,.321,.059,4.776,.293,.802,marble)
  g.bl(s*1.846,.281,.595,1.019)
  g.b(s*1.894,.432,1.241,.296,.784,1.547,granite)
  g.bl(s*1.894,1.303,.312,1.492)
  for(let k=0;k<2;k++)g.b(s*(1.973+.118*k),11.222+k*.163,.062,.161,.619,.148,marble)
 }
 for(let x of [-1.247,0,1.247]){
  sash(g,x,6.114,.254,1.041,3.069,1,0,1)
  g.b(x,9.224,.207,1.116,.162,.274,marble)
  g.b(x,9.388,.211,.813,.159,.288,ash)
 }
 for(let [y,h,w] of [[5.671,.138,4.22],[5.911,.211,3.834],[9.602,.233,4.087],[10.407,.153,9.832],[11.376,.188,9.629]])g.b(0,y,.204,w,h,.317,marble)
 triangle(g,0,11.348,-.46,5.008,1.048,1.162,rouge)
 lintel(g,11.451,.129,5.021,1.095,.309,marble)
 lintel(g,11.615,.109,5.147,1.091,.484,shale)
 lintel(g,10.372,.259,3.865,.751,.186,marble)
 g.b(0,11.491,.238,.251,1.961,.181,marble)
 triangle(g,0,4.768,.253,2.339,.834,.928,marble)
 lintel(g,4.891,.444,2.496,.869,.843,patina)
 g.b(0,4.692,.383,4.251,.349,1.077,marble)
 g.b(0,4.921,.391,4.508,.107,1.197,patina)
 g.b(0,4.638,.946,3.467,.069,.051,ash)
 g.b(0,2.646,-.433,3.513,3.934,.162,ashBlack)
 g.b(0,2.561,-.337,2.839,3.654,.169,oak)
 for(let s of both){
  g.b(s*.663,2.596,-.23,1.159,1.842,.071,glass[4])
  g.b(s*.677,1.206,-.221,1.104,.676,.071,iron)
  g.b(s*.677,1.206,-.171,1.011,.613,.061,oak)
  g.b(s*.089,1.911,-.096,.046,.457,.106,brass)
  g.b(s*.663,2.801,-.183,1.18,.084,.086,oak)
 }
 for(let k=-1;k<=1;k++)g.b(k*.867,3.88,-.217,.803,.562,.086,glass[0])
 g.b(0,4.297,-.171,2.261,.319,.163,bronze)
 g.text('土 木 工 学 教 室',0,4.308,-.082,1.956,.237,'#e6d6ad')
 g.b(0,.406,.195,3.478,.763,1.363,granite)
 for(let k=0;k<5;k++){
  const h=.064+.144*(5-k)
  g.b(0,h/2,.957+.316*k,3.518,h,.321,granite)
  g.b(0,h-.029,1.113+.316*k,3.544,.059,.084,ash)
 }
 // Two narrow paths, shrubbed lawn and a hatched emergency forecourt.
 g.b(0,.047,5.081,4.572,.021,5.796,'paving')
 for(let s of both){
  lawn([[5.505,1.188],[W/2-.473,1.188],[W/2-.473,7.762],[5.505,7.762]].map(([u,v])=>civil.p(u*s,v)))
  for(let j=0;j<9;j++){
   let [x,z]=civil.p((7.139+3.78*j)*s,1.617)
   c.bush(x,.077,z,2.941+(j%3)*.192,.58+(j%4)*.056,1.194,j%2?0x466443:0x5b7932)
  }
  bench(...civil.p(8.004*s,8.967),A)
 }
 const lot=civil.sub(0,12.32)
 for(let s of both){
  lot.b(s*3.694,.063,0,.094,.009,6.861,0xd6a64e)
  lot.b(0,.064,s*3.396,7.464,.009,.098,0xd6a64e)
  lot.b(0,.065,0,10.016,.008,.096,0xd6a64e,s*.748)
 }

 // Architecture. Art Deco tile panels sit between the concrete plinth and
 // stepped coping. The two wings wrap *north*, not towards the entrance.
 const w=48.712,d=10.734,h=10.205
 function chevron(q,x,y,z,w,pattern=1){
  const tone=pattern===1?0x996052:0x8d6450
  for(let s of both)for(let k of both){
   q.b(x+s*.25*w,y+k*.216*w,z,.642*w,.068*w,.071,tone,0,-s*k*.717)
   q.b(x+s*.139*w,y+k*.12*w,z+.015,.35*w,.052*w,.063,tone,0,-s*k*.717)
  }
 }
 function comb(q,w,y=9.28){
  q.b(0,y+.491,-.094,w,.977,.417,ash)
  q.b(0,y+.967,-.06,w+.043,.111,.497,marble)
  q.b(0,y+.128,.117,w,.118,.048,granite)
  for(let k of [-1,0,1]){
   q.b(k*.365,y+.589,.167,.166,.725,.159,marble)
   q.b(k*.365,y+.286,.133,.208,.123,.156,granite)
  }
 }
 function brickFret(g,x,y,w,len){
  for(let j=0;j<len;j++)for(let s of both){
   const d=w/len
   g.b(x+(j+.5-len*.5)*d+s*.184*d,y,.037,.072,d*.507,.058,0x8e644d,0,s*.797)
  }
 }
 function base(g,w){
  g.b(0,.714,.011,w,1.381,.141,granite)
  g.b(0,1.391,.047,w,.137,.19,ash)
  g.b(0,.208,.049,w,.32,.191,carbon)
 }
 function bay(g,w,n,historical=true,details=true){
  let step=w/n,slots=Array.from({length:n},(_,i)=>[(i-(n-1)*.5)*step,step*(historical?.647:.573),step<3.47?2:step<5.75?3:4,0,2])
  facade(g,w,h-.242,azuki,[[1.712,2.683,slots],[5.67,2.826,slots]],details)
  base(g,w)
  g.b(0,9.752,-.137,w,1.025,.596,ash)
  g.b(0,10.283,-.146,w+.091,.119,.669,marble)
  g.b(0,9.291,.155,w,.126,.108,granite)
  for(let [x,width,n] of slots){
   g.b(x,.811,.077,width*.818,.595,.071,iron)
   for(let i=0;i<3;i++)g.b(x,.651+i*.158,.123,width*.817,.059,.077,brindle)
   g.b(x,.981,.147,.067,.237,.063,ash)
   if(historical){
    brickFret(g,x,5.007,width,Math.ceil(width/.571))
    chevron(g,x,8.866,.052,.547,0)
    for(let s of both)g.b(x+s*(width*.5+.127),6.928,.031,.094,3.069,.082,azuki)
   }
   if(details)comb(g.sub(x+step/2-.446,.061),.906)
  }
 }
 mass(east,0,0,w-.484,d-.484,9.706,azuki,'#936e62')
 east.b(0,9.712,0,w-.123,.12,d-.184,c.mat('concrete',0x89898c))
 for(let s of both){
  bay(architecture.sub(s*15.756,0),17.21,3)
  drain(architecture,s*23.991,.191,9.496,s)
  drain(architecture,s*7.36,.181,9.433,s)
  east.b(s*19.168,4.786,-9.11,9.802,9.549,8.148,azuki)
  east.bl(s*19.175,-9.356,10.074,7.984)
  east.rect(s*19.175,-9.356,10.074,7.984,'#936e62')
  east.b(s*19.115,9.699,-9.107,10.128,.171,8.227,0x878b8d)
  bay(east.sub(s*24.357,-4.021,s*Q),18.819,4,false)
  bay(east.sub(s*19.101,-13.381,PI),10.56,2,false)
  bay(east.sub(s*13.864,-9.41,-s*Q),8.093,2,false,false)
  bay(east.sub(s*8.998,-5.368,PI),9.911,2,false)
  drain(east.sub(s*13.864,-9.41,-s*Q),-3.583,.136,9.242)
 }
 // Convex staircase shaft, distributed brick reveals and a semicircular
 // parapet. Piecewise tangent planes keep the normal maps stable at 1 m.
 const rear=east.sub(0,-5.29,PI)
 const N=19,R=4.284
 rear.cy(0,4.337,0,R-.232,R-.232,8.587,azuki,40)
 rear.cy(0,9.664,0,R-.096,R-.096,.204,0x878b8d,40)
 for(let j=0;j<N;j++){
  let ang=((j+.5)/N-.5)*PI,o=rear.sub(0,0,ang).sub(0,R),span=2*R*tan(Q/N)
  o.bl(0,-.435,span+.172,.94)
  // Concrete jacket with three groups of narrow stair lights.
  if(j>=2&&j<=16&&abs((j+3)%5-2)<2){
   let y0=1.89+(j<7?.29:j<12?.918:1.617)
   facade(o,span+.014,9.274,azuki,[[y0,5.157,[[0,.478,1,0,2]]]],false)
   o.b(0,y0+2.583,.015,.581,.17,.293,ash)
  }else o.b(0,4.703,-.236,span+.041,9.312,.474,azuki)
  o.b(0,.737,-.113,span+.028,1.425,.471,granite)
  o.b(0,9.751,-.197,span+.047,1.121,.63,ash)
  o.b(0,10.351,-.092,span+.067,.151,.632,marble)
  if(j%3===0)o.b(0,9.907,.196,.137,.901,.188,marble)
 }
 rear.bl(0,1.473,5.351,2.881)
 // Recessed double doors behind the stone balcony. The central three
 // curved bays stand off from the wall instead of using a painted shadow.
 const arm=architecture.sub(0,.604)
 for(let s of both){
  const z=s*4.803
  arm.b(z,5.12,-.536,4.779,10.191,.593,azuki)
  arm.bl(z,-.319,4.752,.717)
  facade(arm.sub(z,0),4.736,h,azuki,[[1.697,2.624,[[0,2.809,3,0,2]]],[5.236,3.287,[[0,2.559,2,0,2]]]])
  base(arm.sub(z,0),4.73)
  comb(arm.sub(z,0),4.792,9.346)
  chevron(arm,z,8.965,.078,.698)
  for(let k of both){
   arm.b(z+k*1.866,5.253,.057,.264,9.172,.136,azuki)
   arm.b(z+k*1.867,9.957,.075,.329,1.312,.365,ash)
  }
  let x=s*2.37
  pilaster(arm,x,.42,.018,4.034,.586,1.741,ash)
  arm.bl(x,.448,.745,1.796)
  arm.b(x,2.925,1.343,.171,.811,.139,steel)
  arm.cy(x,2.953,1.527,.139,.124,.481,cream,8)
  for(let y of [2.72,3.211])arm.cy(x,y,1.527,.157,.173,.074,bronze,8)
  for(let k of both)arm.b(x+.119*k,2.955,1.551,.031,.499,.036,bronze)
 }
 arm.b(0,1.946,-.466,4.327,3.874,.113,steel)
 for(let j=-2;j<=2;j++){
  let x=j*.79
  arm.b(x,1.954,-.372,.736,3.496,.085,j===0?iron:glass[j+3])
  for(let y of [.33,.968,2.694,3.403])arm.b(x,y,-.303,.804,.087,.117,ashBlack)
  if(j)arm.b(x*.5,1.527,-.203,.046,.583,.139,brass)
 }
 arm.b(0,3.564,-.202,2.543,.311,.113,bronze)
 arm.text('建 築 学 教 室',0,3.572,-.139,2.106,.271,'#ede3c9')
 arm.b(0,.057,.354,4.228,.059,2.149,'paving')
 arm.b(0,4.161,.388,13.789,.437,1.751,ash)
 arm.b(0,4.358,.476,13.969,.148,1.792,marble)
 arm.b(0,7.243,-.197,5.239,5.817,1.281,azuki)
 arm.b(0,9.91,-.036,5.265,.987,1.523,ash)

 const rot=arm.sub(0,-2.529),r0=4.18,spread=.699
 for(let j=-1;j<=1;j++){
  let o=rot.sub(0,0,j*spread*2/3).sub(0,r0),ww=2*r0*tan(spread/3)
  o.b(0,7.469,-.866,ww+.023,5.114,1.29,azuki)
  facade(o,ww+.012,10.336,azuki,[[5.219,3.295,[[0,1.172,1,0,2]]]],true,4.144)
  o.b(0,4.218,-.454,ww+.039,.229,.911,ash)
  comb(o,ww+.131,9.589)
  if(j===0)chevron(o,0,9.021,.041,1.018)
 }
 // Clear the three oriel faces below the balcony in the geometry itself
 // (the windows start upstairs, with the entrance behind). Railing follows
 // its real curve in short chords and turns into two straight wings.
 function rail(g,span,n,baseZ=0){
  g.b(0,4.041,baseZ-.417,span,.262,1.228,granite)
  g.b(0,4.215,baseZ-.433,span+.041,.116,1.346,marble)
  g.b(0,5.091,baseZ+.034,span+.041,.157,.321,ash)
  g.b(0,5.191,baseZ+.026,span+.059,.062,.373,granite)
  for(let i=0;i<n;i++){
   let x=span*((i+.5)/n-.5)
   g.b(x,4.631,baseZ,.141,.78,.187,ash)
   for(let y of [4.329,4.955])g.b(x,y,baseZ,.192,.129,.226,marble)
  }
 }
 const rr=5.077
 for(let k=0;k<13;k++){
  const angle=((k+.5)/13-.5)*2*spread,o=rot.sub(0,0,angle).sub(0,rr),width=2*rr*tan(spread/13)
  rail(o,width+.013,1)
 }
 for(let s of both){
  let o=arm.sub(s*5.11,1.397)
  rail(o,3.804,8)
  rail(arm.sub(s*6.971,.671,s*Q),1.349,3)
  for(let k of [3.27,6.951])arm.b(s*k,4.655,1.435,.298,1.213,.331,ash)
  let pos=rot.sub(0,0,s*spread)
  pos.b(0,7.472,4.157,.366,5.707,.387,azuki)
  pos.b(0,10.174,4.159,.422,1.216,.465,ash)
 }
 arm.b(0,.041,5.97,5.987,.044,9.62,'asphalt')
 for(let s of both){
  arm.b(s*2.911,.078,6.254,.09,.018,5.728,0xd09a41)
  arm.b(0,.079,6.215,7.855,.018,.097,0xd09a41,s*.768)
  arm.b(s*.161,.077,6.215,5.607,.018,.097,0xd09a41)
 }
 function level(x,z){
  const [u,v]=g.inv(x,z)
  if(abs(u)>1.779||v<-.49||v>2.431)return null
  return .064+.72*Math.max(0,Math.min(1,(2.424-v)/1.578))
 }
 return {civil,architecture,level}
}
