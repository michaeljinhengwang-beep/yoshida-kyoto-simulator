// Department of Industrial Chemistry. Recessed 2-storey façade and
// a freestanding three-way porch as in Kyoto Univ. photo honbu-0068.
// Centreline from the two surviving PLATEAU passage endpoints.
import {Color} from 'three'
import {fieldStone} from './understory.js'
import {dressed} from './cladding.js'
import {archHead,archStones} from './vault.js'
import {rng} from './space.js'
const {PI,sin,cos}=Math,Q=PI/2,both=[-1,1]
export function ninth(c,t){
 const {owned,frame,glass,paving,bronze,ash,marble,granite,lights}=t
 const f=frame(157.715,-184.725,.0607)
 const m=dressed('clinker',0xa44b36)
 if(m)owned.push(m)
 const brick=m||c.mat('brick',0x9c4936),mullion=0x37312e,lead=0x514943
 const stone=c.mat('concrete',0xd5c4a8),coping=0x645c52
 const cuts=[0x904033,0x94412c,0xa44c3b,0x9f4a32,0x934630,0x87382a]
 const dark=c.mat('brick',0x534138)
 const r=rng(27301)
 const z=4.435,w=4.057,W=6.336,D=1.096
 const x=(W+w)/4
 // Two matching long runs of white balconies. The inset central strip
 // exposes the glass infill rather than a railing across the historic wall.
 for(let s of both){
  const stop=s>0?25.659:12.211,length=stop-7.57,center=s*(7.57+length/2)
  for(let j=0;j<4;j++){
   let h=4.12*(j+1)
   f.b(center,h+.045,.711,length,.198,1.49,ash)
   f.b(center,h+.611,1.328,length,.974,.216,marble)
   f.b(center,h+1.107,1.32,length,.058,.253,coping)
   f.b(center,h+1.576,1.341,length,.383,.18,marble)
   f.b(center,h+2.237,1.342,length,.377,.178,marble)
   for(let i=0,N=Math.ceil(length/5.73);i<=N;i++){
    let xx=center+(i/N-.5)*(length-.205)
    f.b(xx,h+2.016,1.316,.174,4.079,.214,ash)
    if(i<N)f.b(xx+length/N*.5,h+.662,.052,length/N-.176,1.288,.17,dark)
   }
  }
  for(let t of [7.556,stop-.052])f.b(s*t,11.977,1.29,.343,17.612,.526,marble)
  f.b(s*7.064,10.29,.147,1.017,20.6,.183,glass[5])
  f.b(s*7.13,10.29,.252,.053,20.6,.123,lead)
  for(let j=0;j<18;j++)f.b(s*7.065,j*1.143+.082,.279,1.053,.042,.071,mullion)
 }
 f.b(0,14.612,.144,13.072,12.742,.182,glass[1])
 for(let j=-4;j<=4;j++){
  f.b(1.536*j,15.381,.313,.099,10.439,.159,0xb9b8b7)
  let cx=j*1.536
  f.b(cx,16.797,.285,1.427,1.862,.046,j%3===0?glass[3]:glass[2])
 }
 for(let j=0;j<8;j++)f.b(0,12.225+j*1.128,.323,13.122,.052,.075,j%2?lead:0xadaaa3)
 f.b(0,20.656,1.053,15.777,.358,2.638,marble)
 for(let j=-2;j<=2;j++)f.cy(2.917*j,20.462,1.751,.128,.13,.052,mullion,12)
 // One tall light on each storey. Deep inset window in a solid brick reveal.
 for(let s of both){
  const g=f.sub(s*4.827,0),edge=1.63
  g.bl(0,.376,3.245,.861)
  for(let sign of both){
   g.b(sign*1.113,5.42,.397,1.047,10.838,.878,brick)
  }
  for(let i=0;i<2;i++){
   const lower=i?6.685:2.491,upper=i?9.654:5.123
   const arch=i?0:.192,bottom=i?5.879:0
   g.b(0,(lower+bottom)*.5,.397,1.186,lower-bottom,.878,brick)
   t.fabric.wall(...g.p(0,0),g.a).pane(-.617,.617,lower-.017,upper+arch+.011,.395,t.fabric.room,new Color().setRGB(.129,.26,.614))
   for(let j=0;j<=2;j++){
    let v=upper-lower+(j===1?arch:0)
    g.b((j-1)*.575,lower+v/2,.443,j===1?.033:.064,v,.112,mullion)
   }
   for(let j=0;j<6;j++){
    g.b(0,lower+j*(upper-lower)*.199,.445,1.164,j===3||j===0?.086:.033,.134,mullion)
    if(j>0)g.b(0,lower+j*(upper-lower)*.199+.017,.511,1.16,.017,.035,0x988875)
   }
   g.b(0,lower-.066,.66,1.491,.139,.641,stone)
   if(i)g.b(0,10.247,.397,1.221,1.198,.878,brick)
   else {
    let head=archHead(c,g,0,upper,.397,1.203,.192,5.879,.878,brick,12)
    archStones(c,g,head,.854,.237,.102,cuts,17,[0,.321,.243,stone],true)
   }
  }
  for(let [level,height,mat] of [[.151,.289,granite],[1.09,.211,stone],[6.17,.274,stone],[6.705,.127,stone],[10.123,.219,stone],[10.789,.167,marble],[10.918,.089,coping]]){
   g.b(0,level,.458,edge*2+.066,height,.897,mat)
  }
  g.b(0,.789,.854,.122,.406,.197,brick)
  for(let x of [-.978,.978])g.b(x,.608,.852,.089,.658,.222,brick)
  // Back pier, wall arcade and cut stone transverse bands.
  f.b(s*2.698,5.982,.401,1.343,11.967,1.428,brick)
  f.bl(s*2.698,.411,1.343,1.43)
  for(let y of [.166,1.073,7.158,8.592,10.219,10.734,11.874])
   f.b(s*2.698,y,.424,1.383,y<1?.364:.208,1.484,y<1?granite:stone)
  const pier=f.sub(s*x,z)
  pier.b(0,4.727,0,(W-w)*.5,9.477,D,brick)
  pier.bl(0,0,(W-w)*.5+.036,D+.057)
  pier.b(s*.197,4.799,.413,.782,9.472,.524,brick)
  pier.b(s*.503,4.734,.043,.342,9.455,1.129,brick)
  for(let [h,height,extra,material] of [[.172,.346,.117,granite],[.36,.062,.079,ash],[1.12,.232,.077,stone],[7.39,.196,.068,stone],[8.441,.219,.138,stone],[9.51,.204,.167,marble],[9.657,.087,.194,coping]]){
   pier.b(0,h,0,(W-w)*.5+extra,height,D+extra,material)
   pier.b(s*.195,h,.532,.821+extra,height,.338+extra*.5,material)
   pier.b(s*.605,h,.09,.197+extra*.5,height,D+extra*.5,material)
  }
  pier.b(.041*s,.085,.039,1.351,.167,1.39,granite)
 }
 // The clear openings are modelled independently on three sides, with
 // load-bearing arches and uninterrupted soffits, including the rear face.
 function arch(g,spring,width,depth,side){
  const top=9.521,h=width/2,head=archHead(c,g,0,spring,0,width,h,top,depth,brick,40)
  for(let sign of both){
   archStones(c,g,head,sign*(depth*.5+.012),side?.256:.339,.051,cuts,side?43:61,[side?1:2,side?.821:1.276,side?.611:.977,stone])
   for(let [y,d] of [[8.439,.221],[9.51,.205],[9.657,.087]]){
    g.b(0,y,sign*(depth*.5+.017),width+.059,d,.138,y<9.6?stone:coping)
   }
   const n=side?7:11
   for(let i=0;i<n;i++){
    let x=(i+.5-n*.5)*width/n
    g.b(x,8.982,sign*(depth*.5+.012),width/n-.034,.774,.052,0x743527)
    for(let j=0;j<9;j++)for(let k of both){
      g.b(x+.077*k,8.634+j*.087,sign*(depth*.5+.049),.176,.069,.069,cuts[(j+i)%6],0,-k*.452)
    }
   }
  }
  g.b(0,9.536,0,width+.056,.251,depth,stone)
  g.b(0,9.655,0,width+.091,.095,depth+.092,coping)
 }
 arch(f.sub(0,z),4.337,w,D,false)
 const B=1.091,E=z-D/2+.02,cz=(B+E)*.5
 for(let s of both)arch(f.sub(s*x,cz,s*Q),4.824,E-B,1.151,true)
 // At the back the brick arch opens onto the concrete gallery under the
 // laboratories. A shallow central medallion crowns the stepped brickwork.
 let back=archHead(c,f,0,4.337,.398,w,w/2,11.937,1.394,brick,36)
 for(let side of both)archStones(c,f,back,.398+.704*side,.326,.071,cuts,53,[2,1.081,.865,marble])
 f.b(0,11.883,.467,W+.258,.239,1.538,marble)
 f.b(0,12.128,.467,3.459,.829,1.373,brick)
 f.b(0,12.401,.624,3.689,.159,1.239,stone)
 for(let k of both)for(let j=0;j<=3;j++){
   f.b(k*1.441,11.991-.276*j,1.161,.213,.195,.165,stone)
   f.b(k*1.898,11.911-.468*j,1.11,.613,.197,.151,stone)
 }
 f.cy(0,12.368,.711,1.163,1.163,1.174,stone,40,0,0,Q)
 f.cy(0,12.368,1.305,.949,.949,.085,brick,40,0,0,Q)
 f.cy(0,12.368,1.343,.69,.79,.042,0x7f422f,32,0,0,Q)
 for(let k of both)f.b(1.071*k,12.488,1.247,.34,.259,.418,granite)
 f.b(0,13.484,.971,.381,.284,.848,stone)
 f.b(0,8.151,cz,5.991,.34,E-B+.017,dark)
 f.b(0,9.215,cz,5.381,.186,E-B+.021,coping)
 f.cy(0,7.967,cz,.247,.281,.113,bronze,18)
 f.cy(0,7.89,cz,.218,.161,.096,lights,18)
 f.b(0,.039,1.426,4.123,.075,7.664,paving.flags)
 for(let j=0;j<6;j++){
  f.b(0,8.164,-j*2.662-1.491,4.628,.176,.309,ash)
  f.b(0,8.011,-j*2.662-1.491,1.091,.104,.201,bronze)
  f.b(0,7.94,-j*2.662-1.491,1.083,.048,.173,lights)
 }
 for(let s of both){
  f.b(s*2.052,.039,-7.909,.166,.095,15.304,granite)
  for(let j=0;j<4;j++){
    const mid=-1.976-j*3.943
    f.b(2.051*s,2.014,mid,.311,4.028,.328,ash)
    f.b(2.051*s,.323,mid,.349,.648,.35,granite)
    f.bl(2.051*s,mid,.363,.378)
  }
 }
 // Two metal plaques, the raised departmental seal and a ceramic pot with
 // arching leaves. Signs sized from relative courses in the campus photo.
 const emblem=(x,y,z)=>{
  for(let [i,e,m] of [[.19,0,bronze],[.167,.054,0x978562],[.147,.062,0x384643],[.037,.118,0x91764f]])f.cy(x,y,z+e,i,i,.085,m,24,0,0,Q)
  for(let j=0;j<12;j++){
   f.b(x+.091*sin(j*PI/6),y+.091*cos(j*PI/6),z+.113,.031,.082,.027,0xa49977,0,-j*PI/6)
  }
 }
 emblem(-x-.206,2.342,z+.737)
 let sign=f.sub(x+.131,z+.739)
 sign.b(0,2.297,0,.734,.526,.049,0xd6caad)
 sign.b(0,2.297,.03,.692,.487,.022,0x182735)
 sign.text('工業化学科',0,2.39,.048,.62,.159,'#e5dfd1')
 sign.text('Department of',0,2.263,.049,.412,.071,'#e5dfd1')
 sign.text('Industrial Chemistry',0,2.173,.05,.622,.075,'#e5dfd1')
 sign.b(0,1.689,0,.601,.674,.034,0xe2e2dc)
 sign.text('63',-.133,1.862,.026,.248,.182,'#ffffff','#749342','sans-serif')
 sign.text('総合研究',.122,1.903,.03,.226,.068,'#26325a')
 sign.text('９号館',.122,1.798,.03,.21,.102,'#2a3c62')
 sign.text('本 部 構 内',0,1.543,.024,.477,.094,'#434947')
 for(let i=0;i<3;i++)sign.b(0,1.382+i*.021,.024,.467,.007,.012,0x8a8985)
 const pot=f.sub(1.857,z+.559)
 pot.cy(0,.243,0,.196,.147,.389,c.mat('concrete',0x914934),18)
 pot.cy(0,.43,0,.211,.211,.058,0x78452e,18)
 pot.cy(0,.46,0,.184,.184,.027,0x382920)
 for(let j=0;j<18;j++){
  let u=PI*2*r(),h=.291+r()*.582,l=.122+.271*r()
  let last=[0,.396,0],leaf=[0x385d21,0x67892a,0x52752a][j%3]
  for(let k=1;k<=5;k++){
   let g=k*.2,p=[l*sin(u)*g,.396+h*(2.733*g-2.539*g*g),l*cos(u)*g]
   pot.beam(last,p,k===5?.014:.026,leaf,3)
   last=p
  }
 }
 pot.bl(0,0,.374,.379)
 for(let i=0;i<9;i++){
   const x=(r()-.535)*4.051
   for(let j=0;j<7;j++){
    let x0=x+r()*.184-.094,h=.065+r()*.219
    f.beam([x,8.545,z+.671],[x0,8.545-h,z+.785],.012+r()*.023,j%3===1?0x51512b:0x677535,4)
   }
 }
 garden(c,t,f)
}

function garden(c,t,f){
 const {kit,tree,granite,yard}=t
 const r=rng(9358)
 const chain=(g,len)=>{
   let n=Math.ceil(len/2.062)
   for(let i=0;i<=n;i++){
    let u=(i/n-.5)*len
    g.cy(u,.54,0,.02,.025,1.017,kit.nickel,7)
    g.cy(u,1.042,0,.032,.032,.088,0xd6c6a2,7)
    g.cy(u,.056,0,.079,.088,.086,0x534939,8)
    if(i===n)continue
    let last=[u,.992,0]
    for(let j=1;j<=9;j++){
     let x=j/9,p=[u+x*len/n,.992-.929*x*(1-x),0]
     g.beam(last,p,.013,0xa0875b,5)
     last=p
    }
   }
   g.bl(0,0,len,.039)
 }
 for(let [x,v,h,rad] of [[-5.663,5.635,13.621,.887],[8.155,5.288,12.785,1.068],[-11.43,4.463,9.801,.926]]){
  let g=f.sub(x,v)
  let [X,Z]=g.p(0,0)
  tree(X,Z,h,'ginkgo',.061,true)
  t.litter?.push([X,Z,h,'ginkgo',{dense:1,radius:rad}])
  g.cy(0,.041,0,rad,rad,.068,c.mat('gravel',0x8b7562),21)
  for(let j=0;j<23;j++){
   let a=2*PI*j/23
   fieldStone(c,g,sin(a)*rad,.048,cos(a)*rad,.127+r()*.061,.064+r()*.055,.117+r()*.067,j%3?granite:kit.dark,Math.floor(x*77+j*371))
  }
 }
 chain(f.sub(5.302,3.586,.027),3.586)
 chain(f.sub(-4.806,3.581,.027),2.784)
 for(let [x,v] of [[-8.702,4.085],[11.374,3.913]]){
  let g=f.sub(x,v)
  g.b(0,.276,0,4.044,.553,3.735,granite)
  g.b(0,.574,0,3.743,.072,3.493,c.mat('gravel',0x765c47))
  g.bl(0,0,4.026,3.715)
  for(let j=0;j<5;j++){
   let u=(r()-.5)*2.908,z=(r()-.5)*2.841
   c.bush(...g.v(u,.493,z),1.42,.578+r()*.582,1.372,j%2?0x5f732f:0x677437)
  }
 }
 for(let p of [[-2.385,4.351],[2.385,4.35]])f.b(p[0],.074,p[1],.266,.055,1.292,granite)
 t.bikes.line(f.sub(20.874,2.465),9,.859,.701)
 yard.grove(f.sub(-18.786,4.362),8.372,3.116,2,9.16,'keyaki')
 yard.grove(f.sub(-33.691,3.533),8.41,4.57,2,8.521,'avenue')
}
