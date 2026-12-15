// Yoshida Co-op western hall. The short end on Higashioji is a low
// covered entrance. The shop and two stairways lead to the second level,
// which meets the gym gallery. X increases toward the north end of the shop.
import {roomEmitters} from './luminaires.js'
import * as T from 'three'
import {rng} from './space.js'
import {bookshop} from './bookshop.js'
import {dining} from './dining.js'
import {westLane} from './westLane.js'
const {PI,sin,cos,atan2,hypot,abs,min,max,round}=Math,Q=PI/2,pair=[-1,1]
const west=-67.426,north=9.293,south=-10.916,B=4.129
const slab=0xc2c0b9,seal=0x827e75,chrome=0x92999a,night=0x323a39,green=0x1e5748
const skin='precast',metal='alloy',paper=0xe7e6de
export function renais(c,t){
 const {frame,owned,glass,lights,ash,marble,paving,kit,occlude,bikes}=t
 const {wall,room}=t.fabric
 const f=frame(-213.73,-198.025,atan2(19.55,4.7)),r=rng(867947)
 const lighting=roomEmitters(c,'Renais',f,[-11.08,-.046,-67.138],[10.171,8.383,1.25],3.912)
 const renderWall=(g,x=0,z=0)=>wall(...g.p(x,z),g.a)
 const skim=c.mat('concrete',0xe1ded8),white=c.mat('plaster',0xe8e7df)
 const tile=c.mat('concrete',0xb1aaa0)
 const sight=new T.MeshStandardMaterial({roughness:.18,metalness:.229,color:0x9bb8b9,opacity:.179,transparent:true,depthWrite:false,side:T.DoubleSide})
 sight.forceSinglePass=true;sight.userData.noShadow=true;owned.push(sight)
 const wallArt=new T.MeshBasicMaterial({color:0xe7f2f2});owned.push(wallArt)
 const xMid=(north+south)/2,w=north-south
 let extent=[[-10.054,0],[10.054,0],[10.038,-15.979],[north,west], [south,west],[south,-17.347],[-9.925,-17.433]]
 c.outline(extent.map(p=>f.p(...p)),'#b7ae96')
 f.rect(.014,-7.805,19.517,15.468,'#e3d4b6')
 occlude(f,-.473,.069,-41.98,23.84,54.112,true)
 // Delivery and stockrooms behind the entrance hall remain shut. The
 // public rooms above them use the full footprint and an independent floor.
 const end=-16.137,short=-16.263
 const base=f.sub(xMid,(west+end)*.5)
 base.b(0,.074,0,w,.124,end-west,ash)
 f.b(xMid,1.954,end,w,3.885,.227,white)
 f.b(xMid,1.963,west,w,3.897,.234,ash)
 f.b(xMid,3.76,(west+end)*.5,w,.608,end-west,skim)
 // Warm floor and roof bands shade the clerestories.
 const upperZ=(west+end)/2,D=end-west
 f.b(xMid,B-.101,upperZ,w+.061,.167,D+.095,slab)
 f.b(xMid,B-.019,upperZ,w+.019,.033,D,paving.flags)
 f.b(xMid,8.516,upperZ,w+.153,.364,D+.206,skim)
 f.b(xMid,8.718,upperZ,w-.071,.074,D-.065,0x7e8181)
 const windowBay=(g,x,span,y,h,inside=false)=>{
   let half=span*.5
   if(inside){
    g.b(x,(y+h)/2,-.077,span,h-y,.057,sight)
    // A sill and a high crossbeam form the physical boundary. There
    // is no collision surface floating in front of the view.
    g.b(x,y+.074,-.108,span,.164,.344,chrome)
    g.b(x,h-.057,-.096,span,.132,.33,chrome)
   }else{
    let G=renderWall(g,x)
    G.panel(-half,half,y,h,-.172,metal,0x445151)
    for(let i of [-1,1])G.pane(i<0?-half:0,i<0?0:half,y+.05,h-.04,-.098,room,new T.Color().setRGB(.58*r(),.116+.487*r(),r()))
   }
   for(let u of [-1,0,1])g.b(x+u*(half-.025),(h+y)/2,-.037,.061,h-y,.132,chrome)
   g.b(x,h-.577,.006,span,.061,.108,seal)
   g.b(x,y+.17,-.16,span,.063,.077,0xa7afaf)
   for(let u of [-1,1])g.b(x+u*(half-.027),h-.269,-.162,.127,.523,.081,0xabb1b2)
 }
 // The exposed belt facing the BOX buildings and the north gallery.
 for(let s of pair){
  const side=f.sub(s<0?south:north,upperZ,s*Q),g=renderWall(side)
  let distance=D/2
  let n=13,bay=D/n
  g.band(-distance,distance,0,.827,-.254,.034,skin,slab,.768)
  g.band(-distance,distance,3.254,B+.827,-.265,.072,skin,slab,.861)
  g.band(-distance-.041,distance+.041,7.806,8.982,-.283,.153,skin,slab,.923)
  g.band(-distance-.08,distance+.083,8.96,9.02,-.297,.214,metal,chrome)
  side.b(0,B+.288,-.227,D,.961,.204,white)
  side.b(0,8.099,-.224,D,.638,.237,white)
  for(let i=0;i<=n;i++){
   let x=bay*i-distance
   side.b(x,4.201,-.148,.361,8.37,.422,skim)
   if(i<n){
    let u=x+bay*.5
    if((s>0&&i<2)||(s<0&&i>10)){
     g.panel(x+.158,x+bay-.166,.798,3.285,0,skin,slab)
     side.b(u,2.966,.129,.449,.147,.383,chrome)
    }else windowBay(side,u,bay-.346,.791,3.285)
    if((s>0&&i<3)||(s<0&&i>=10)){
     g.panel(x+.166,x+bay-.166,B+.786,7.862,.008,skin,slab)
     side.b(u,6.374,-.163,bay-.215,3.375,.201,white)
    }else windowBay(side,u,bay-.342,B+.767,7.834,true)
    if(i===0||i===5||i===n-1){
     side.cy(x+.277,4.517,.167,.082,.089,8.941,chrome,9)
     side.b(x+.277,8.831,.167,.317,.297,.263,seal)
     for(let j=0;j<3;j++)side.b(x+.279,.484+3.771*j,.136,.214,.048,.299,seal)
    }
    if(s<0)for(let v of [-.549,.544]){
      let u=x+bay/2+v
      side.cy(u,3.848,.167,.146,.146,.218,chrome,9,0,0,Q)
      side.cy(u,3.85,.281,.102,.11,.032,night,9,0,0,Q)
      side.b(u,3.966,.219,.279,.114,.258,paper,0,0,.373)
    }
   }
  }
  side.b(0,3.568,-.154,D,.515,.204,ash)
  c.screen(...side.p(0,-.229),D-.152,side.a,.162,B+.744)
 }
 // Solid west service wall and the cooking side. Upper vent banks.
 const back=f.sub(xMid,west,PI),g=renderWall(back)
 g.panel(-w/2,w/2,0,8.962,.092,skin,0xc1bfbb,.693,.939)
 g.band(-w/2-.033,w/2+.033,8.929,9.026,-.287,.141,metal,chrome)
 back.b(0,B+2.569,-.09,w,5.27,.227,white)
 for(let x of [-6.247,1.322,6.493]){
  back.b(x,6.483,.169,2.876,1.489,.114,night)
  for(let i=0;i<11;i++)back.b(x,5.816+.133*i,.258,2.862,.069,.139,chrome,0,0,.389)
 }
 t.roofWork.duct(f.sub(1.433,-43.689,Q),8.742,38.141,1.117)
 t.roofWork.bank(f.sub(-4.113,-54.363,Q),8.73,4,2)
 t.roofWork.scrubber(f.sub(4.71,-53.214,Q),8.748,5.019,2.682,1.667)
 // Retain an opening in the front wall for the upper gallery.
 const diningEntry=f.sub(xMid,end),fg=renderWall(diningEntry)
 let left=3.465,right=6.211
 for(let [a,b] of [[-w/2,left],[right,w/2]]){
  fg.panel(a,b,B,7.354,.039,skin,slab)
  diningEntry.b((a+b)/2,5.69,-.048,b-a,3.32,.146,white)
 }
 fg.band(-w/2,w/2,7.353,8.972,-.235,.047,skin,slab)
 fg.band(-w/2-.019,w/2+.019,8.924,9.031,-.274,.136,metal,chrome)
 diningEntry.b(0,8.114,-.154,w,1.669,.166,white)
 function automatic(g,l,r,h,y=0,col=green){
   let w=r-l,x=(l+r)*.5
   for(let u of [l,r]){
    g.b(u,y+h/2,0,.109,h,.212,chrome)
    let d=u===l?-1:1
    g.b(u+d*w*.197,y+h*.485,-.104,.371*w,h*.929,.061,sight)
    g.b(u+d*w*.368,y+h*.49,-.098,.056,h*.952,.128,chrome)
    g.b(u+d*w*.185,y+.336,.028,w*.38,.512,.127,seal)
    g.b(u+d*w*.185,y+1.264,.064,w*.371,.108,.058,col)
    g.b(u+d*.162,y+.972,.117,.052,.219,.102,seal)
   }
   g.b(x,y+h-.003,0,w+.138,.146,.288,chrome)
   g.b(x,y+h+.121,.195,.172,.086,.144,night)
   g.b(x,y+.016,0,w+.042,.021,.366,chrome)
 }
 automatic(diningEntry,left,right,2.611,B)
 diningEntry.b((left+right)/2,7.059,.111,right-left,.551,.259,green)
 diningEntry.text('カフェテリア ルネ',(left+right)/2,7.05,.255,2.419,.269,'#fffbe9')
 // Stair runs clear under an open slot and joins the end of the gym walkway.
 const start=-4.033,top=-11.87,S=6.461,SX=3.467
 const span=top-end
 const sx=7.848
 f.b((sx-10.021)/2,3.689,(end+short)/2,17.869,.719,.447,marble)
 f.b((1.092+north)/2,B-.219,end+span*.5,north-1.076,.429,span+.11,skim)
 f.b((1.078+north)/2,B-.038,end+span*.5,north-1.063,.071,span+.07,paving.flags)
 f.b((9.957+north)/2,B-.211,-13.057,9.957-north+.086,.411,5.638,skim)
 f.b(9.919,B-.185,-13.012,.946,.363,5.64,tile)
 f.b(9.9,B-.036,-12.977,.959,.067,5.561,tile)
 // Lintel, stepped stringers, aluminium rails, tactile edge.
 const dh=(B-.074)/25,dz=(start-top)/25
 for(let k=0;k<25;k++){
  let y=.074+dh*(k+1),z=start-(k+.5)*dz
  f.b(S,y*.5,z,SX,y,dz+.009,ash)
  f.b(S,y-.019,z+dz*.352,SX+.027,.039,.096,marble)
  if(k===0||k===12||k===24)f.b(S,y+.004,z,SX-.47,.009,.083,0xc7ab55)
 }
 for(let h of pair){
  let x=S+h*(SX*.5+.098)
  const dz=start-top,dy=B-.074
  f.b(x,(B+.074)*.5+.402,(start+top)*.5,.185,.964,hypot(dz,dy)+.214,skim,0,0,atan2(dy,dz))
  f.beam([x,.989,start],[x,B+.903,top],.046,chrome)
  for(let k=0;k<=7;k++)f.b(x,.732+dy*k/7,start-dz*k/7,.062,.702,.064,chrome)
 }
 for(let [a,b] of [[1.068,S-SX/2],[S+SX/2,9.842]]){
  const x=(a+b)/2
  f.b(x,B+.431,top,b-a,.898,.189,ash)
  f.b(x,B+.931,top,b-a+.037,.102,.209,marble)
 }
 for(let [x,z,d] of [[1.151,-14.033,4.187],[9.987,-11.064,1.077]]){
  f.b(x,B+.448,z,.186,.941,d,skim)
  f.b(x,B+.949,z,.224,.103,d+.066,marble)
 }
 f.b(6.553,7.63,-14.058,7.221,.243,4.096,skim)
 for(let x of [3.121,9.72])f.b(x,5.819,-12.291,.191,3.511,.176,chrome)
 f.b(6.604,7.478,-13.671,3.114,.041,.133,wallArt)
 // The first-floor facade is set back to make room for a public arcade.
 // Stop the flat canopy short of the stairwell, which is open above.
 const sign=f.sub(0,0)
 const fascia=renderWall(sign),label=sign.sub(-.518,.162)
 fascia.band(-10.135,10.131,3.167,4.467,-.248,.06,skin,0xcdccc7)
 fascia.band(-10.149,10.19,4.416,4.502,-.273,.106,metal,chrome)
 fascia.band(-10.032,-9.834,.013,3.348,-.411,.039,skin,slab)
 sign.b(.014,3.467,-2.029,20.012,.451,3.963,skim)
 sign.b(.057,3.71,-2.032,19.892,.047,3.986,0x898982)
 sign.b(-4.381,3.549,-10.038,11.102,.351,12.132,skim)
 sign.b(-4.396,3.762,-10.073,11.099,.089,12.162,0x8e8982)
 sign.b(2.792,3.723,-7.962,3.492,.238,7.963,slab)
 sign.b(9.269,3.764,-7.962,1.568,.177,7.963,slab)
 for(let s of pair){
  let x=s<0?-9.927:9.926,z=-8.218
  let face=f.sub(x,z,s*Q),g=renderWall(face)
  const cut=s<0?8.141:2.588
  g.band(-8.141,cut,3.313,4.445,-.153,.119,skin,slab)
  g.band(-8.148,cut+.007,4.414,4.494,-.195,.143,metal,chrome)
  if(s>0){
   g.band(7.538,8.141,3.313,4.445,-.153,.119,skin,slab)
   g.band(7.541,8.148,4.414,4.494,-.195,.143,metal,chrome)
  }
  if(s<0){
   g.panel(-5.59,8.142,.053,.746,.026,skin,0xc6c3ba)
   face.b(1.267,.387,-.062,13.671,.693,.147,skim)
   for(let i=0;i<6;i++){
    let u=-5.624+i*2.278
    face.b(u,1.971,-.087,.192,2.997,.247,chrome)
    windowBay(face,u+1.141,2.167,.743,3.403,true)
   }
  }else{
   g.band(-7.986,5.63,.077,.855,-.142,.106,skin,0xb8b7b1)
   for(let i=0;i<7;i++)face.b(-7.712+2.133*i,2.149,-.065,.171,3.911,.184,skim)
   face.b(-1.372,1.054,.029,13.266,.088,.083,chrome)
  }
 }
 const textMat='#265077',red='#b53e51'
 label.b(0,3.836,0,3.934,1.046,.071,0xf4f0df)
 for(let i of [0,1]){
   const y=4.043-i*.408
   label.text(i?'1F   ショップ':'2F   カフェテリア',-.156,y,.048,1.991,.318,textMat,'transparent','sans-serif')
   label.text('ルネ',1.411,y,.051,.903,.379,red,'transparent','sans-serif')
 }
 for(let s of pair){
  for(let d of pair)label.beam([s*1.94,3.845+d*.53,.022],[s*2.113,3.845+d*.617,-.11],.012,0x76746b,5)
 }
 label.text('COOP',-1.527,3.679,.052,.528,.153,'#253e44','transparent','sans-serif')
 label.text('KYOTO',-1.533,3.526,.052,.454,.097,'#28404d','transparent','sans-serif')
 for(let [x,y,m] of [[-1.617,4.163,0x387989],[-1.474,4.074,0xddb531],[-1.603,3.96,0x4e9071]])label.cy(x,y,.054,.102,.102,.008,m,13,0,0,Q)
 for(let x of [-9.59,-5.34,-1.16,3.961,9.242]){
  const g=f.sub(x,-1.965)
  g.b(.021,3.041,0,.271,.392,3.481,skim)
  g.b(.022,3.271,.03,.647,.136,3.484,slab)
  g.b(.182,2.835,-.302,.032,.034,2.822,chrome)
  g.b(.047,2.81,.158,.187,.096,1.294,white)
  lighting?.bar(x+.047,2.45,-1.773,1.228,.611,[.884,.991,1],Q)
  g.b(.047,2.749,.167,.137,.026,1.218,wallArt)
 }
 for(let x of [-9.541,-5.272,1.433,9.687]){
  f.cy(x,1.632,-1.546,.218,.218,3.242,skim,15)
  f.cy(x,.261,-1.546,.233,.241,.415,ash,15)
  f.bl(x,-1.546,.443,.443)
 }
 f.b(-.121,3.054,-.896,19.102,.095,.091,chrome)
 // Doorways remain open at normal and low draw distances.
 const shopfront=f.sub(-.561,-2.77)
 automatic(shopfront,-1.557,1.557,2.489,.072,green)
 shopfront.b(0,2.898,-.011,3.105,.541,.177,night)
 shopfront.text('ショップ ルネ',0,2.903,.094,2.515,.303,'#e5dfc3')
 shopfront.b(-.11,.089,.349,3.283,.043,1.02,0x3f4a40)
 for(let [l,h] of [[-9.363,-1.584],[1.582,5.051]]){
  let n=round((h-l)/1.934)
  for(let i=0;i<n;i++){
   let a=l+(h-l)*i/n,b=l+(h-l)*(i+1)/n
   windowBay(shopfront,(a+b)*.5,b-a,.24,3.157,true)
   shopfront.b((a+b)*.5,.162,-.063,b-a,.226,.193,0x757671)
   shopfront.b((a+b)*.5,2.384,-.102,b-a,.122,.227,0x85837b)
   shopfront.b((a+b)*.5,1.277,.041,b-a,.059,.062,green)
  }
 }
 // Storage runs the full height under the kitchen, no wall cuts through the stair.
 const store=f.sub(-9.944,-2.817)
 store.b(7.281,.042,-6.673,14.402,.063,13.396,c.mat('concrete',0xc2b8a6))
 store.b(14.442,1.819,-6.617,.193,3.622,13.441,white)
 store.b(20.033,1.62,-11.538,.317,3.289,3.812,skim)
 store.b(17.131,1.799,-10.61,5.384,3.381,.23,skim)
 store.b(16.841,3.582,-.014,3.237,.563,.157,green)
 store.text('2F    カフェテリア  ルネ   ↑',16.853,3.558,.071,2.976,.294,'#feedd6','transparent','sans-serif')
 for(let z=-19.34;z> -55;z-=3.944)for(let x of [-10.285,8.74])lighting?.window(x,5.952,z,3.74,.746,Q)
 for(let x=-8;x<=3;x+=2.638)lighting?.window(x,1.813,-2.568,2.314,.573)
 for(let z=-4.33;z> -16;z-=2.81)lighting?.window(-9.624,1.758,z,2.884,.641,Q)
 let book=bookshop(c,t,f,wallArt,lighting)
 let lunch=dining(c,t,f,B,wallArt,lighting)
 let lane=westLane(c,t,f)
 function level(x,z,from=Infinity){
   if(x< -292||x> -207||z> -183||z< -232)return null
   const [X,Z]=f.inv(x,z)
   if(Z<west-.308||Z>1.615||X>10.652||X< -11.29)return null
   if(X>S-SX/2-.089&&X<S+SX/2+.089&&Z>top-.088&&Z<=start+.236)return B-min(1,max(0,(Z-top)/(start-top)))*(B-.074)
   if(from>=B-.436&&((X>1.012&&X<10.572&&Z<top+.097)||(X<sx+2&&Z<end+.123)))return B
   if(Z>=end-.154)return .075
   return null
 }
 const views=[['西部生协 · 入口',...f.p(-4.49,8.372),-f.a+.312,.143],book,lunch,lane]
 return {views,level}
}
