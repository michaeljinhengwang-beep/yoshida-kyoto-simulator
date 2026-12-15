// The southern approach on Higashi-Ichijo. Rebuilt from the University's
// Clocktower gallery (0178, 0316) and photographs from the east side.
// Geometry is measured relative to the clear opening, not a photo plane.
import * as T from 'three'
import {flamed} from './flamed.js'
import {stones} from './ashlar.js'
import {casting,castingType} from './nameplate.js'
import {reception} from './reception.js'
const {PI,sin,cos,min,max,abs,ceil,hypot}=Math
const Q=PI/2,both=[-1,1]
export function seimon(c,t){
 const {frame,occlude,paving,ash,slate,granite,lights}=t
 const G=frame(0,0,.007),{b,bl,cy,text}=G
 const {block,prism}=stones(c)
 const H=.3046,Y=.064,A=2.58
 const caps=flamed(c,0xaea99f,{grain:.53,height:3.71,water:.69})
 const white=flamed(c,0xe0dfda,{grain:1.056,size:.517,roughness:.771,water:.33})
 const cut=flamed(c,0xbcbebd,{grain:.34,height:2.794,water:.92})
 const washed=flamed(c,0xcccac0,{grain:.57,size:.619,height:2.816,water:.771})
 const faced=flamed(c,0x96948d,{grain:.89,size:.702,roughness:.73,water:.88})
 const mint=casting(c,0x899e89,.297,.595,false)
 const seam=casting(c,0x586b62,.397,.54,false)
 const chain=casting(c,0x706e63,.811,.42)
 const words=casting(c,0x514339,.71,.498)
 const alloy=casting(c,0xa6aba6,.657,.371,false)
 const bright=casting(c,0xd1d2c5,.473,.578,false)
 const dark=c.mat('iron','#353730')
 const keystone=flamed(c,0xc9c8bf,{grain:.893,size:.533,height:3.814,water:.69})
 const S=(x,y,z,w,h,d,m,e)=>block(G,x,y,z,w,h,d,m,e)
 // Pitched coping with cast fork sockets. Each alternating rusticated
 // course has a chiselled centre panel and a narrow dressed return.
 function post(s){
  let x=A*s
  occlude(G,x,.072,.274,2.286,2.43)
  occlude(G,x-s*.36,.073,-1.24,.569,3.086,true)
  for(let j=0;j<12;j++){
    let y=Y+(j+.5)*H
    let relief=j===3||j===5||j===7||j===9
    let span=relief?.812:j>=11?.789:j<3?.778:.725
    S(x,y,0,span,H-.005,span,relief?keystone:j===0?white:j%4===0||j===10?faced:caps,.0057)
    if(relief)for(let k=0;k<4;k++){
     const f=G.sub(x,0,k*Q)
     block(f,0,y,span*.5+.005,.737,.237,.018,white,.0036)
    }
  }
  let y=Y+12*H
  S(x,y+.021,0,.838,.048,.838,faced)
  S(x,y+.062,0,.889,.055,.889,caps)
  S(x,y+.115,0,.954,.081,.954,keystone)
  cy(x,y+.198,0,.207,.668,.091,keystone,4,PI/4)
  S(x,y+.274,0,.313,.076,.313,white)
  cy(x,y+.347,0,.189,.105,.079,caps,8,PI/8)
  cy(x,y+.582,0,.096,.182,.404,white,8,PI/8)
  S(x+s*.248,y+.172,0,.123,.037,.159,alloy)
  cy(x+s*.251,y+.277,0,.013,.017,.186,bright,8)
  for(let q of both)G.beam([x+s*.25,y+.354,0],[x+s*.25,y+.443,.062*q],.011,bright,7)
  G.beam([x+s*.251,y+.339,0],[x+s*.344,y+.177,0],.009,bright,7)
  // Stepped side buttress and the cut-stone hinge stop, seen in profile.
  const f=G.sub(x,0,-Q)
  for(let j=0;j<4;j++){
    let lo=Y+j*H+.0025,hi=lo+H-.005
    let a=j<2?.812:.645
    prism(f,[[.273,lo],[a,lo],[a,j%2?hi-.141:hi],[j===1?.648:j===3?.503:a-.006,hi],[.273,hi]],j===2?keystone:white,-.131,.131)
  }
  prism(G,[[x-.339*s,Y],[x-.65*s,Y],[x-.65*s,Y+.092],[x-.399*s,Y+.302],[x-.339*s,Y+.302]],white,-.391,.386)
  bl(x,0,.826,.804)
  bl(x,.618,.273,.386)
  bl(x-s*.514,.003,.222,.767)
  c.screen(...G.p(x,0),.817,G.a,Y,y)
 }
 function gateLeaf(D,w,high,sign){
   const B=.141,H=high-B,k=w*.5
   // Recessed enamel lower panel with a returned lip and kick rail.
   D.b(0,B+.437,0,w,.874,.061,mint)
   for(let s of both){
     let f=D.sub(0,0,s===1?0:PI)
     block(f,0,.572,.033,w-.14,.737,.021,seam)
     block(f,0,.573,.047,w-.19,.682,.023,mint)
     for(let y of [.213,.934,1.018,high-.282,high-.023]){
      let h=y===1.018?.087:.041
      block(f,0,y,.034,w-.062,h,.069,mint)
      f.b(0,y-h*.51,.066,w-.09,.009,.012,seam)
     }
   }
   let n=Math.round(w/.116),space=(w-.137)/n
   for(let j=1;j<n;j++){
    let x=-k+.068+j*space
    D.b(x,(1.024+high)/2,0,.027,high-1.024,.054,mint)
    for(let y of [1.04,high-.272])D.b(x,y,0,.043,.092,.114,mint)
   }
   for(let i of both){
     let x=i*(k-.041)
     block(D,x,B+H*.491,0,.084,H*.985,.139,mint)
     if(w>2.035){
      block(D,x,high+.103,0,.084,.317,.155,mint)
      D.cy(x,high+.268,0,.042,.042,.154,mint,10,0,0,Q)
      for(let a of both){
       D.beam([x,high+.231,a*.069],[x-i*.157,high+.017,a*.069],.016,mint)
       D.cy(x,high+.202,a*.08,.033,.033,.021,seam,8,0,0,Q)
      }
     }
     if(i===sign)for(let y of [.914,high-.191]){
       D.cy(i*(k+.032),y,0,.041,.046,.121,chain,9)
       block(D,x-i*.051,y,0,.293,.08,.153,seam)
       for(let a of both)for(let p=0;p<2;p++)D.cy(x-i*p*.107,y,a*.083,.0117,.0117,.019,alloy,6,0,0,Q)
     }
   }
   D.bl(0,0,w,.126)
 }
 for(let s of both){
   post(s)
   const f=G.sub(s*2.068,-1.245,Q*s)
   gateLeaf(f,2.172,2.456,-s)
 }
 // Backing is set into the wall, leaving proper recessed mortar strips.
 const joint=c.mat('stone',0x605b53)
 function face(f,l,r,rows,depth=.596,z=-.038,sec=false){
  let w=r-l
  f.b((l+r)/2,Y+H*rows*.5,z,w-.021,H*rows-.028,depth-.038,joint)
  f.bl((l+r)/2,z,w,depth)
  f.rect((l+r)/2,z,w,depth,'#99988a')
  let L=w<1.01?w:1.096
  for(let j=0;j<rows;j++){
    let a=l,m=0
    while(a<r-.005){
     let b=min(r,a+((j%2&&m===0&&w>1.019)?.57:1)*L)
     if(r-b<.217)b=r
     let center=(a+b)*.5,y=Y+H*(j+.5)
     let shell=j===0?faced:j%2===0&&m%3===1?cut:washed
     block(f,center,y,z,b-a-.004,H-.0032,depth+.0027*sin(m*36.7+j*19.37),shell,.00334)
     m++;a=b
    }
  }
 }
 face(G,2.952,5.738,9)
 face(G,5.738,8.517,7)
 S(4.344,Y+9*H+.082,-.038,2.781,.157,.697,faced,.0081)
 // The last two courses die underneath a concave quarter-circle coping.
 let r=.6092,u=5.738+r,v=Y+9*H
 const curve=(a,rr=r)=>[u-rr*cos(a),v-rr*sin(a)]
 for(let row of [0,1]){
  let i=row===0?0:PI/6,j=row===0?PI/6:Q
  let points=[[5.743,v-(row+1)*H+.0035],[5.743,v-row*H-.0035]]
  for(let n=0;n<=12;n++)points.push(curve(i+.013+(j-i-.027)*n/12))
  prism(G,points.reverse(),washed,-.336,.261,.001)
 }
 let curveBand=[]
 for(let i=0;i<=21;i++)curveBand.push(curve(Q*i/21))
 for(let i=21;i>=0;i--)curveBand.push(curve(Q*i/21,r-.153))
 prism(G,curveBand,faced,-.386,.309)
 S((u+8.517)*.5,Y+H*7+.078,-.038,8.517-u-.006,.151,.694,caps)
 S(5.812,v+.078,-.038,.148,.152,.697,faced,.004)
 face(G.sub(8.834,-.329,-Q),0,3.664,7,.633,0)
 S(8.834,Y+H*7+.078,1.477,.704,.154,3.697,faced)
 occlude(G,5.916,.07,.282,7.463,1.887,true)
 // The lettering casts onto the wall. Small bronze standoffs keep the
 // spacing visible in profile.
 castingType(c,G,'kyoto',4.218,1.825,.312,1.536,.364,.032,words)
 castingType(c,G,'english',4.213,1.435,.294,1.519,.121,.021,words)
 for(let j=0;j<4;j++)for(let k of both)cy(3.62+j*.39+.06*k,1.826,.291,.012,.012,.073,words,6,0,0,Q)
 for(let i=0;i<15;i++)cy(3.491+.103*i,1.435,.277,.007,.007,.051,words,6,0,0,Q)
 // Pedestrian entrance, built out from the western pier.
 face(G,-5.071,-4.696,9,.64,0)
 face(G,-3.227,-2.947,9,.64,0)
 S(-3.96,2.758,0,2.102,.218,.701,washed)
 S(-3.956,2.53,0,1.522,.247,.592,caps)
 S(-3.958,2.449,.317,1.526,.048,.054,white)
 for(let s of both)S(-3.958+s*.724,2.563,.317,.064,.232,.058,white)
 S(-3.959,2.913,0,2.185,.149,.722,keystone)
 gateLeaf(G.sub(-4.558,-.826,Q),1.306,2.287,-1)
 for(let s of both)for(let j=0;j<3;j++){
    let x=-3.788+s*.696,z=1.007+j*1.016
    cy(x,.501,z,.105,.105,.865,alloy,16);bl(x,z,.192,.192)
    cy(x,.905,z,.114,.106,.054,bright,16)
    for(let y of [.813,.861,.94])cy(x,y,z,.11,.11,.017,seam,16)
    cy(x,.962,z,.094,.111,.038,alloy,16)
    occlude(G,x,.075,z,.531,.507)
 }
 // Two contrasting paving sizes at the transition to the quadrangle.
 const field=flamed(c,0xaaa6a3,{pavers:1,grain:.689,roughness:.533,water:.19})
 G.b(0,.0397,2.088,4.84,.049,6.398,field)
 G.b(0,.063,-.694,1.126,.014,.702,white)
 G.b(0,.072,-.694,.946,.009,.611,dark)
 for(let i=0;i<2;i++)for(let j=-3;j<4;j++)G.b(-.344+i*.683,.08,-.694+j*.067,.057,.012,.032,chain)
 G.b(0,.078,1.394,.273,.024,.174,words)
 G.b(0,.101,1.394,.197,.028,.107,alloy)
 // The two low moveable street grilles leave access to either side
 // and on the walking line. No obstacle placed at spawn.
 function rail(f){
   for(let d of both){
    f.b(0,.088,d*.316,2.307,.076,.041,seam)
    f.b(0,.751,d*.073,2.297,.048,.053,mint)
   }
   for(let i=-10;i<=10;i++){
    let x=i*.111
    for(let side of both){
     f.b(x,.393,side*.251,.075,.654,.039,mint,0,0,-side*.257)
     f.b(x,.741,side*.108,.075,.217,.039,mint,0,0,-side*.928)
     for(let y of [.134,.611])f.cy(x,y,side*(.338-(y-.133)*.265),.008,.008,.024,seam,6,0,0,Q)
    }
    f.b(x,.799,0,.075,.041,.082,mint)
   }
   f.bl(0,0,2.312,.699)
   occlude(f,0,.069,0,2.611,1.069,true)
 }
 rail(G.sub(-4.972,4.712,.008))
 rail(G.sub(4.761,4.694,-.007))
 for(let j=0;j<2;j++){
   let x=(j?1:-1)*1.82
   G.b(x,.069,4.899,.04,.006,.212,0x406085)
   G.b(x,.07,4.979,.293,.009,.039,0x41648e)
 }
 G.spot('gate','京都大学 · 正门',.029,1.66,.758,'欢迎来到吉田校区本部。1893 年建成的正门北侧是楠树广场，绕过楠树正对面就是钟楼纪念馆。','报到',5.7)
 reception(c,t,{G,block,white,washed,faced,cut,chain,alloy,mint,gateLeaf,slate,face,bright,occlude})
 return {face,block,G,Y,H,faced,caps,white}
}
