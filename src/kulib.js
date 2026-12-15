// Main Library. Front proportioned from the library's own straight-on
// view. Layered rooms behind one thin glazing plane keep their parallax.
import * as T from 'three'
import {roofKit} from './roofs.js'
import {courses} from './courses.js'
import {facing} from './facings.js'
import {rng} from './space.js'
const {PI,abs,round,sin,cos}=Math,Q=PI/2,S=[-1,1]
export function mainLibrary(c,L,M,t){
 const {owned,frame,tree,lights,occlude,ash,slate,paving,trim,french,bronze,glass,pine}=t
 const {b,bl,rect,sub,text}=L
 const {row}=courses(M,197580)
 const e=(f)=>M.wall(...f.p(0,0),f.a)
 const tile=facing('mosaic',0xaf704e),cap=facing('kiln',0x9c6648)
 owned.push(tile,cap)
 const ceramic=0xad714d,pebble=0x955b40,metal=0x302c2a,alloy=0x614336
 const root=13.07,H=19.522,r=rng(55862)
 const skin={mat:'mosaic',color:ceramic,trim:metal,frame:'alloy',sill:.052,blind:.386,lit:.086}
 const wing={...skin,color:0xa3694b,inset:.298}
 const belt={...skin,blind:.422,lit:.288}
 rect(0,-20.55,51.11,41.1,'#af775b')
 // A separate shell around the upper lobby prevents the original opaque
 // backing from intersecting the first stack or its entrance.
 b(0,9.002,-23.99,50.872,8.641,34.097,tile)
 for(let s of S)b(s*15.789,8.932,-3.411,19.245,8.471,7.135,tile)
 b(12.727,8.351,-46.671,25.62,7.801,11.31,tile)
 b(0,16.093,-20.55,51.09,6.771,41.083,tile)
 b(0,H-.149,-20.551,51.772,.255,41.83,cap)
 b(0,H+.017,-20.549,51.354,.198,41.28,'copper')
 b(12.711,12.327,-46.63,26.119,.284,11.811,'copper')
 // Reading wings. Three storeys of glazing below the long brick attic.
 const front=e(sub(0,3.004))
 row(front,-25.832,25.832,root,H,14.843,17.073,Array.from({length:20},(_,i)=>[(i-9.5)*2.414,.864]),{...skin,inset:.257,blind:.125,lit:.021})
 front.band(-25.868,25.868,H-.04,H+.087,-.189,.052,'alloy',0x867668)
 front.band(-25.853,25.853,root-.115,root+.012,-1.782,.023,'alloy',metal,.692)
 front.flat(-25.832,25.832,root,-3.235,.01,'mortar',0x514136,false,.468,.753)
 front.flat(-25.832,25.832,H,-3.241,.013,'mortar',0xb2aa94,true,.831)
 c.screen(...L.p(0,2.688),51.635,L.a,root+.079,H-.052)
 for(let s of S){
  const f=sub(s*15.819,1.629),g=e(f)
  const strip=[[-1.121*s,14.273]]
  const low=[-7.736,-5.771,-3.816,-1.865,.07].map(x=>[x*s,1.004]).sort(([x],[z])=>x-z)
  const d=9.799
  row(g,-d,d,.047,5.633,1.761,3.828,low,{...wing,blind:.924})
  row(g,-d,d,5.633,9.365,6.053,8.215,strip,belt)
  row(g,-d,d,9.365,root,10.564,12.987,strip,{...belt,lit:.044})
  for(let y of [6.053,10.564]){
   g.band(-7.138-1.126*s,7.14-1.126*s,y-.09,y+.01,-.24,.091,'mortar',0x624331)
   for(let j=-5;j<=5;j++){
    let x=j*1.1894-1.121*s
    g.band(x-.037,x+.037,y,y+2.153,-.237,-.183,'alloy',metal)
   }
  }
  g.band(-d,d,.056,.461,-.03,.042,'ashlar',0x716961,.902)
  g.side(-d*s,.05,root,-1.704,0,'mosaic',pebble,s<0,.813,.639)
  g.side(d*s,.05,root,-1.704,0,'mosaic',ceramic,s>0,.999,.938)
  f.bl(0,-.825,d*2,1.68)
  c.screen(...f.p(0,-.274),d*2-.157,f.a,.162,root-.138)
  front.side(25.832*s,root,H,-3.26,.002,'mosaic',ceramic,s>0,.947,.969)
  const side=sub(s*25.96,-20.588,s*Q),wall=e(side)
  const bays=Array.from({length:6},(_,i)=>[(i-2.5)*6.324,5.433])
  row(wall,-20.624,20.624,.041,5.572,1.566,3.706,bays.map(([u])=>[u,3.332]),wing)
  row(wall,-20.624,20.624,5.572,9.351,6.094,8.211,bays,wing)
  row(wall,-20.624,20.624,9.351,root,10.452,12.786,bays,wing)
  row(wall,-20.624,20.624,root,H,14.842,17.107,Array.from({length:15},(_,i)=>[(i-7)*2.445,.859]),skin)
  for(let h of [.373,root,H-.048])wall.band(-20.677,20.677,h-.098,h+.041,-.241,.049,'alloy',0x847361)
  for(let j of S){
   wall.side(20.624*j,0,H,-.459,0,'mosaic',ceramic,j>0)
   side.cy(j*19.83,9.735,.101,.073,.081,19.491,0x69554b,7)
  }
  side.bl(0,-.235,41.193,.417)
  c.screen(...side.p(0,-.251),41.071,side.a,.123,H-.115)
 }
 function rear(f,w,h,top=0,entry=false){
   const g=e(f)
   const n=round(w/4.753)
   const bays=Array.from({length:n},(_,i)=>[(i-(n-1)*.5)*((w-2.053)/n),2.261])
   for(let j=0;j<h;j++){
    const y=[0,5.412,9.184,13.07][j+top],a=[1.471,6.109,10.41,14.852][j+top],k=[3.996,8.203,12.071,17.029][j+top]
    const Y=j===h-1?(j+top===2?12.379:H):[5.412,9.184,13.07][j+top]
    row(g,-w/2,w/2,y,Y,a,k,bays,wing)
    for(let s of S)g.side(s*w/2,y,Y,-.52,.003,'mosaic',ceramic,s>0)
   }
   if(entry){
    f.b(0,1.769,.167,3.98,3.333,.511,0x504c46)
    f.b(0,3.488,.592,4.672,.218,2.04,ash)
    for(let j of S){
     f.b(.863*j,1.883,.436,1.654,2.547,.067,glass[2])
     f.b(.169*j,1.193,.548,.071,.587,.113,metal)
    }
    f.bl(0,.241,4.021,.476)
   }
   if(!top)f.bl(0,-.19,w,.421)
 }
 rear(sub(-12.858,-41.491,PI),25.663,4,0,true)
 rear(sub(12.733,-41.483,PI),25.587,1,3)
 rear(sub(12.747,-52.783,PI),25.799,3)
 rear(sub(-.486,-46.994,-Q),11.412,3)
 rear(sub(25.988,-46.994,Q),11.412,3)
 // Two visible reading floors behind the recessed curtain wall. Static
 // bookcases, ceilings and strip lights are visible at oblique angles.
 const film=new T.MeshPhongMaterial({color:0x536771,specular:0x91a7b6,shininess:102,opacity:.324,transparent:true,depthWrite:false})
 film.userData.noShadow=true;owned.push(film)
 const sheet=new T.PlaneGeometry(12.011,8.781)
 c.mesh(sheet,film,...L.v(0,8.603,1.291),L.a)
 sheet.dispose()
 const dark=0x272826,iron=0x4c4b45,screen=0x2d2823
 b(0,4.226,-2.674,12.360,.382,8.114,screen)
 b(0,4.031,.681,12.377,.125,1.518,metal)
 for(let i=-3;i<=3;i++)b(1.993*i,8.527,1.327,.097,8.916,.136,metal)
 for(let j=0;j<11;j++)b(0,4.234+j*.87,1.339,12.092,.063,.159,j===0?0x1a2126:dark)
 for(let i=0;i<2;i++){
  let y=i===0?4.562:8.894
  b(0,y+1.977,-6.566,12.173,4.45,.284,0x625146)
  b(0,y-.034,-2.818,12.321,.203,7.938,i?0x5a4735:0x514237)
  b(0,y+4.129,-2.658,12.512,.221,7.936,0x534c42)
  for(let j=-3;j<=3;j++){
   let x=1.645*j
   b(x,y+3.962,-2.663,.108,.099,7.354,lights)
   for(let k of [-1.172,-3.426,-5.685])b(x,y+3.917,k,.137,.05,.17,dark)
  }
  for(let j=-2;j<=2;j++){
   let x=2.167*j
   b(x,y+1.205,-5.227,2.204,2.408,.69,0x453728)
   for(let k=0;k<4;k++){
    let v=y+.362+k*.521
    b(x,v-.209,-4.923,2.135,.053,.614,0x907860)
    for(let l=0;l<7;l++){
     let h=.258+.173*r()
     b(x+(l-3)*.265,v-.189+h/2,-4.763,.236,h,.23,[0x694836,0x7a493c,0x665c4e,0x666b4c,0xb09972,0x3f474b][Math.floor(r()*6)])
    }
   }
  }
  b(0,y+.968,-.399,11.785,.076,.916,0x6c5946)
  for(let j=-3;j<=3;j++){
    b(j*1.573,y+.517,-.51,.103,.909,.623,iron)
    b(j*1.573+.4,y+1.238,-.121,.286,.415,.153,0x976a49)
    b(j*1.573,y+.743,-1.564,.722,.817,.106,0x293335)
  }
  for(let s of S)b(s*6.088,y+1.893,-2.814,.202,4.286,8.144,0x775642)
 }
 for(let s of S){
  b(s*4.37,2.289,-.113,3.293,3.169,.216,glass[1])
  bl(s*4.372,-.136,3.412,.339)
  for(let j of [2.736,3.999,5.274])b(s*j,2.288,.041,.081,3.21,.142,metal)
  b(s*4.393,1.674,.049,3.347,.104,.137,iron)
  for(let i=0;i<3;i++)b((1.319+1.563*i)*s,3.949,.793,.647,.059,.106,lights)
 }
 b(0,3.694,-.131,5.644,.587,.38,0x303332)
 text('京都大学附属図書館',0,3.714,.082,4.148,.347,'#e1d6c1')
 b(0,.359,1.558,12.089,.722,3.254,paving.brick)
 // The central bed splits the approach into two shallow stair flights.
 const run=1.874
 for(let k=0;k<5;k++){
  let d=run*(5-k)/5,y=.043+(k+1)*.136
  b(0,y/2,3.116+d/2,12.062,y,d,cap)
  b(0,y-.017,3.089+d,12.146,.041,.114,0xb49675)
 }
 b(0,.538,4.069,3.282,.993,2.116,tile)
 b(0,1.039,4.075,3.392,.094,2.224,cap)
 b(0,1.083,4.084,3.113,.061,1.977,0x54442a)
 bl(0,4.072,3.363,2.204)
 for(let j=-2;j<=2;j++)c.bush(...L.v(j*.564,1.075,4.12),1.09,.463+.274*r(),1.661,j%2?0x4e692e:0x355332)
 for(let s of S){
  const x=5.957*s
  b(s*6.386,.714,3.356,.823,1.406,3.796,tile)
  b(s*6.376,1.404,3.365,.875,.089,3.846,0xa17051)
  bl(s*6.412,3.341,.861,3.815)
  for(let j=0;j<3;j++)b(x,1.133-j*.317,3.102+j*.817,.049,.939,.049,metal)
  L.beam([x,1.676,2.973],[x,.948,5.047],.041,0x766550)
  b(s*15.743,.148,3.277,17.951,.244,2.793,cap)
  b(s*15.742,.266,3.258,17.793,.049,2.456,c.mat('gravel',0x645438))
  bl(s*15.754,3.291,17.947,2.697)
  for(let [x,h,k] of [[10.347,5.98,'garden'],[15.826,6.926,'garden'],[22.621,11.42,'keyaki']])tree(...L.p(x*s,3.623),h+(s>0?.56:0),k,.277,true)
  for(let j=0;j<11;j++){
   let n=7.847+j*1.549
   c.bush(...L.v(n*s,.259,3.683),2.031,.691+.642*r(),1.492,j%3?0x4e622c:0x637637)
   c.bush(...L.v((n+.349)*s,.253,2.539),1.762,.533+.417*r(),1.221,j%2?0x647d32:0x4a661e)
  }
 }
 // Copper roof with two long skylights set back from the front parapet.
 const E=H+.119,C=c.mat('copper',0x497366),roof=roofKit(c,t)
 for(let i=-15;i<=15;i++)b(i*1.623,E+.044,-20.55,.071,.098,40.98,C)
 b(0,E+.097,-21.176,13.317,.155,12.992,slate)
 b(0,E+.171,-21.176,10.853,.153,10.579,0x675c50)
 for(let s of S){
  b(6.623*s,E+.471,-21.176,.33,.928,13.393,ash)
  b(0,E+.471,-21.176+s*6.367,13.434,.937,.338,ash)
  for(let d of S){
   b(15.172*s+d*.917,E+.516,-20.69,2.054,.165,30.885,french,0,-d*.351)
   for(let j=-10;j<=10;j++)b(15.172*s+d*.917,E+.597,-20.69+j*1.521,2.061,.138,.102,0xb4b5ad,0,-d*.351)
   b(15.172*s+d*1.863,E+.151,-20.691,.229,.279,31.193,ash)
  }
  b(15.173*s,E+.927,-20.691,.16,.127,31.104,ash)
  roof.bank(sub(21.537*s,-32.179,Q),E,6,2)
  roof.duct(sub(19.319*s,-21.172,Q),E,27.813,.879)
  roof.bank(sub(21.568*s,-12.922,Q),E,4,2)
  roof.duct(sub(8.973*s,-19.467,Q),E,26.771,.991)
 }
 roof.scrubber(sub(17.139,-46.286,.0),12.465,8.617,3.679,1.788)
 roof.bank(sub(6.337,-48.52),12.48,6)
}
