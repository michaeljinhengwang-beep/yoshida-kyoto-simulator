// West entrance façades from Kyoto University Honbu 0195, 0181 and 0388.
// Azimuth and length come from each survey side; no duplicate street walls.
import {cutSection} from './vault.js'
import {dressed} from './cladding.js'
const {PI,abs,round,min,max,ceil,sin,cos,hypot}=Math,Q=PI/2,both=[-1,1]
const aluminum=0xb0b5b6,shadow=0x413f3c,white=0xd2d1c6,cold=0xafad9e,graphite=0x515453,blue=0x374f5a,maroon=0x74403c
export function institutions(c,t,M,pane,door){
 const {frame,owned,lights}=t
 const patina=c.mat('copper',0x5b7167),glass=c.mat('glass',0x4d6872)
 const stone=(type,hex)=>{
  let m=dressed(type,hex)
  if(m){owned.push(m);return m}
  return c.mat('concrete',hex)
 }
 const chip=stone('cutgrain',0xe1ded4),rib=stone('precast',0xbfbcb3)
 const ink=0x313338,pearl=0xe2dace,coping=0x9a9c96,gray=0x888881
 // Each window has returns all the way back to the frame and a second
 // reveal in front of the glass. No painting over a solid wall.
 function reveal(g,a,b,y,h,back,m,color){
   g.flat(a,b,y,back,.015,m,color,true,.615,.89)
   g.flat(a,b,h,back,.018,m,color,false,.45,.77)
   g.side(a,y,h,back,.013,m,color,true,.989,.619)
   g.side(b,y,h,back,.013,m,color,false,.989,.619)
 }
 function sash(g,a,b,y,h,d,r,div=2,high=false){
   g.panel(a,b,y,h,d-.034,'alloy',0x343332)
   pane(g,a+.036,b-.036,y+.032,h-.034,d,r,high?.069:.727,high?.65:.194)
   for(let i=0;i<=div;i++){
    const x=a+.036+(b-a-.072)*i/div
    g.band(x-.026,x+.026,y,h,d-.03,d+.056,'alloy',high?aluminum:0xadaa9d,.799)
   }
   if(!high){
    let v=y+(h-y)*(.371+r()*.24)
    g.band(a+.04,(a+b)*.5,v,v+.028,d-.02,d+.024,'alloy',aluminum)
   }
   for(let u of [y,h-.054])g.band(a,b,u,u+.054,d-.033,d+.053,'alloy',aluminum)
 }
 // Brushed panel overhangs, pivots and split steel supports of the
 // Administration Bldg. Enough clearance for a covered through-walk.
 function canopy(g,f){
  const d=5.096,w=10.771,h=4.05
  f.b(0,h,d*.493,w,.623,d,0x646462)
  f.b(0,h-.321,d*.501,w-.084,.068,d-.045,0x4c4e4e)
  f.b(0,h+.339,d*.49,w+.148,.081,d+.114,patina)
  for(let s of both){
   f.b(s*w*.5,h,d*.493,.066,.628,d+.042,pearl)
   for(let i=0;i<3;i++){
    f.b(1.798*s,h-.353,(i+.5)*1.697,.031,.027,1.694,0x30302e)
    f.b(3.611*s,h-.353,(i+.5)*1.697,.029,.031,1.694,0x30302e)
   }
   let u=f.sub(3.681*s,3.478)
   u.b(0,.714,0,.921,1.419,.837,rib)
   u.b(0,1.443,0,.963,.061,.861,0x53555b)
   u.cy(0,2.569,0,.152,.18,2.212,0x827f77,14)
   u.bl(0,0,.925,.84)
   u.b(0,.112,0,1.022,.205,.916,chip)
   for(let j of both){
    u.beam([0,1.715,0],[1.496*j,3.812,0],.162,0x9b9d9a,7)
    u.beam([0,1.746,.155],[1.5*j,3.801,.153],.067,0x444641,4)
    u.beam([0,1.745,0],[0,3.778,j*1.195],.129,0x82837e,6)
    u.cy(.176*j,1.87,.03,.137,.137,.44,graphite,12,0,0,Q)
    u.cy(.176*j,1.87,.264,.066,.074,.091,aluminum,6,0,0,Q)
    u.b(.842*j,3.633,.146,.45,.025,.292,lights)
   }
  }
  for(let j=0;j<6;j++)f.b((j-2.5)*w/6,h,5.081,w/6-.024,.609,.106,pearl)
  f.b(0,.048,1.852,11.14,.079,5.885,c.mat('concrete',0x9f998f))
  f.b(0,3.229,.069,6.384,.363,.124,0x797668)
  f.text('京 都 大 学　本 部 棟',0,3.241,.14,3.252,.257,'#eee1ba')
  f.b(3.341,1.737,.097,.402,.59,.141,0x3b4d4b)
  f.text('14',3.346,1.834,.172,.31,.197,'#f1e6cc')
  f.text('本部棟',3.349,1.568,.172,.321,.122,'#f1e6cc')
 }
 function admin(b,s,g,f,H,r){
  const {w,i}=s,l=-w*.5,u=w*.5,stone=0xc9c1b3
  if(w<4.155){
    g.panel(l,u,0,4.557,0,'cutgrain',stone)
    g.panel(l,u,4.553,H,0,'mosaic',maroon)
  }else{
   const n=round((w-2.424)/3.48),bay=(w-2.424)/n
   const bayX=j=>(j+.5-n/2)*bay
   const ground=4.557
   const tile='mosaic'
   for(let j=0;j<4;j++){
    const low=ground+j*(H-ground)/4,high=low+(H-ground)/4
    const y=low+.868,Y=high-.932
    g.panel(l,u,low,y,0,tile,maroon,.876,.943)
    g.panel(l,u,Y,high,0,tile,maroon,.672,1.)
    g.band(l+.01,u-.01,high-.053,high-.033,-.023,.014,'mortar',0x8c6960)
    let prev=l
    for(let k=0;k<n;k++){
     let x=bayX(k),a=x-bay*.318,e=x+bay*.318
     g.panel(prev,a,y,Y,0,tile,maroon,.853,.966)
     reveal(g,a,e,y,Y,-.242,'mosaic',0x69413a)
     sash(g,a,e,y,Y,-.21,r)
     g.band(a-.048,e+.048,Y-.011,Y+.133,-.122,.118,'alloy',0xc6c4bd,.92)
     g.band(a,e,y-.058,y,-.143,.074,'mosaic',maroon,.823)
     if(k)g.band(x-bay/2-.009,x-bay/2+.009,low,high,-.032,.012,'alloy',0x9d7e73)
     prev=e
    }
    g.panel(prev,u,y,Y,0,tile,maroon,.842,.962)
   }
   // Stone plinth, regular open bays and a wider glazed lobby on the east.
   const entry=i===5
   let l0=l
   for(let k=0;k<n;k++){
    let x=bayX(k),a=x-bay*.386,e=x+bay*.386
    let lobby=entry&&abs(x)<4.778
    let bottom=lobby?.084:.682,Y=lobby?3.018:2.856
    g.panel(l0,a,0,ground,0,'cutgrain',stone)
    g.panel(a,e,0,bottom,0,'cutgrain',stone)
    g.panel(a,e,Y,ground,0,'cutgrain',stone,.572,.951)
    reveal(g,a,e,bottom,Y,-.396,'cutgrain',stone)
    sash(g,a,e,bottom,Y,lobby?-.348:-.305,r,lobby?2:3,lobby)
    if(lobby){
      g.band(a,e,2.27,2.338,-.358,-.173,'alloy',0x4d4e49)
      f.b(x,1.117,-.149,.12,.517,.131,0xb1aa90)
      f.b(x,.105,-.026,e-a+.017,.137,.723,0x71695e)
    }else g.band(a-.059,e+.059,bottom-.124,bottom,-.186,.107,'cutgrain',cold)
    l0=e
   }
   g.panel(l0,u,0,ground,0,'cutgrain',stone)
   for(let y of [.466,1.291,2.094,3.221,3.921])g.band(l,u,y,y+.017,-.026,.007,'mortar',0x867e72)
   for(let j=0;j<=2*n;j++){
    let x=l+(j/(2*n))*w
    g.band(x-.008,x+.008,3.009,ground,-.004,.008,'mortar',0x958b81)
   }
   if(entry){
     canopy(g,f)
     let [x,z]=f.p(0,2.469)
     c.landmarks.push({id:b.sid,no:b.no,name:b.label,x,z,yaw:s.a+PI})
   }
  }
  // The actual crown is a continuous louvred silver band below a curved lip.
  g.band(l-.092,u+.092,H-.323,H-.198,-.202,.157,'alloy',0x8d877a)
  g.band(l-.124,u+.124,H-.201,H+.042,-.321,.241,'alloy',white)
  g.band(l,u,H,H+1.791,-.35,-.19,'alloy',0x828588,.833,true,true)
  const step=1.68/16
  for(let j=0;j<16;j++)g.band(l,u,H+.097+j*step,H+.132+j*step,-.244,-.106,'alloy',0xc2c4c0)
  let pieces=max(1,round(w/1.771))
  for(let j=0;j<=pieces;j++){
   const x=l+j*w/pieces
   g.band(x-.033,x+.033,H+.071,H+1.81,-.339,-.067,'alloy',0x757a77)
   if(j)g.band(x-w/pieces,x-.018,H+1.719,H+1.952,-.48,.479,'alloy',white,.946,true,true)
  }
  f.cy(0,H+1.966,.483,.226,.226,w+.412,0xabb0af,12,0,Q)
 }

 // Museum, looking from Higashioji toward the projecting north gable.
 function museum(b,s,g,f,H,r){
  const {w,i}=s,l=-w/2,u=w/2
  if(i!==0){
   if(i===3||i===4||i===1){
    // South return looking toward the campus. Cooler glass and two
    // projecting white string courses over the covered bicycle stalls.
    let n=round(w/1.946),bay=(w-.631)/n
    g.panel(l,u,0,3.677,0,'precast',0xa5a599,.412,.712)
    g.panel(l,u,3.677,H,0,'standing',0xcacbca)
    for(let j=0;j<n;j++){
      let x=l+.315+bay*j
      for(let v=0;v<3;v++){
        let bottom=v*4.127+3.665
        f.b(x+bay/2,bottom+2.025,.119,bay-.058,4.054,.135,glass)
        g.band(x,x+.068,bottom,bottom+4.163,.069,.305,'alloy',0x878e91)
      }
    }
    for(let j=0;j<4;j++)g.band(l,u,3.493+j*4.127,3.731+j*4.127,.027,.478,'alloy',white)
    g.band(l,u,H-.287,H+.763,-.271,.289,'precast',0xcdc9bd)
    return true
   }
   return false
  }
  let start=l+.681,end=start+9.89,center=(start+end)/2
  let x2=end+10.024,x3=x2+6.426
  const tile=0xdad9d1
  // Fair-faced first storey under the tower. Leave a glazed entrance
  // with a second frame behind the threshold line.
  g.panel(l,u,0,H,-.317,'standing',0xc4c8c8,.668,.946)
  g.panel(l,x2,.046,4.127,-.108,'alloy',blue,.675)
  const panes=12,size=(x2-l)/panes
  for(let j=0;j<panes;j++){
   let a=l+j*size
   sash(g,a,a+size,.084,3.976,-.055,r,1,true)
   g.band(a,a+.07,.056,3.892,-.192,.074,'alloy',0x6b7477)
   g.band(a,a+size,2.866,2.946,-.064,.045,'alloy',0x8d9394)
   if(j===8||j===9){
    f.b(a+size*.5,1.361,.017,.033,1.371,.073,aluminum)
    f.b(a+size*.5,1.116,.042,size-.024,.073,.043,aluminum)
    f.b(a+size*.5,.121,.209,size,.114,.657,0x747571)
   }
  }
  // Kiln-tile block with a deep central recess and unequal upper windows.
  const a=center-1.758,e=center+1.758
  g.band(start,end,3.98,5.041,-.42,1.522,'precast',0xb9b6aa)
  g.band(start-.127,end+.089,3.873,4.031,-.25,1.739,'alloy',0x727a7e)
  g.band(start,end,5.024,9.986,-.374,1.581,'mosaic',tile)
  g.band(start,a,9.975,15.919,-.379,1.581,'mosaic',tile)
  g.band(e,end,9.975,15.919,-.379,1.581,'mosaic',tile)
  g.band(start,end,15.873,H+.329,-.413,1.581,'mosaic',tile)
  g.band(a,e,9.953,15.89,-.109,1.259,'cutgrain',cold)
  g.band(a,e,11.864,13.722,-.341,1.581,'mosaic',tile)
  g.band(a+.79,e-.79,9.934,13.741,-.248,1.659,'precast',0xbdbab2)
  for(let fa of [a,e-.77]){
   sash(g,fa,fa+.77,10.038,11.881,1.262,r,1,true)
   g.band(fa,fa+.77,10.011,10.075,1.226,1.581,'mosaic',tile)
  }
  sash(g,a,e,13.735,15.872,1.264,r,3,true)
  // Thin horizontal ribs over white glazed units stop at the reveals.
  function ribbed(l0,u0,y,Y,z,metric=.232){
   for(let j=y+.071;j<Y-.001;j+=metric){
    g.band(l0,u0,j,j+.023,z-.019,z+.026,'alloy',0xa4a39b,.862,false)
   }
  }
  ribbed(start,end,5.14,9.977,1.58)
  ribbed(start,a,10,15.81,1.58)
  ribbed(e,end,10,15.81,1.58)
  ribbed(start,end,15.913,H+.286,1.58)
  g.band(start-.171,end+.168,H+.227,H+.687,-.461,1.939,'precast',0xbbbbb6)
  const span=5.022
  cutSection(c,f,[[center-span,H+.17],[center+span,H+.17],[center,H+2.981]],-1.893,6.996,chip)
  for(let s of both){
    f.b(center+s*2.537,H+1.797,-1.691,6.042,.426,7.288,rib,0,-s*.481)
    f.b(center+s*2.503,H+1.959,-1.689,6.014,.101,7.413,graphite,0,-s*.482)
  }
  // Deep cylindrical supports under an aluminum-panelled and glass gallery.
  for(let x of [l+.173,end-.685,x2-.82]){
    f.cy(x,2.096,.868,.466,.468,4.219,rib,26)
    f.cy(x,.329,.871,.497,.514,.623,gray,24)
    f.bl(x,.848,.861,.918)
    for(let h of [1.112,2.087,3.062,3.937])f.cy(x,h,.868,.48,.48,.032,0x787974,22)
  }
  g.band(end,u,3.972,4.261,-.417,1.458,'alloy',0xafb5b3)
  let size2=(u-end)/25
  for(let j=0;j<25;j++){
    let x=end+j*size2
    for(let k=0;k<2;k++){
     let y=4.18+k*4.221
     f.b(x+size2*.5,y+2.116,1.108,size2-.045,4.18,.18,glass)
    }
    g.band(x-.042,x+.035,4.148,12.744,.791,1.302,'alloy',j<4?cold:aluminum)
    if(j>6){
     g.band(x-.036,x+.036,9.004,12.947,1.21,1.891,'alloy',0x839696,.981,true,true)
     g.band(x-.022,x+.022,12.721,13.043,1.236,1.281,'alloy',aluminum)
    }
    if(j<5)g.band(x+.033,x+size2-.018,4.19,12.659,1.176,1.337,'alloy',0xbdbfb8)
    if(j%4===0)f.b(x,4.041,.703,.512,.057,.247,lights)
  }
  g.band(end,u,8.397,8.481,.721,1.278,'alloy',aluminum)
  g.band(end-.149,u+.085,12.651,12.937,-.39,1.43,'alloy',white)
  for(let i=0;i<17;i++)g.band(end,u,13.166+i*.317,13.213+i*.317,-.313,-.172,'alloy',0xc3c6c7)
  g.panel(end,u,12.918,H+.095,-.239,'alloy',0xcdd0ce,.739,.882)
  g.band(end-.152,u+.084,H-.035,H+.142,-.293,.122,'precast',0xcdcdcb)
  // Museum plaques on the broad concrete panel. A projecting roof floats
  // just in front of the lower gallery, shading the south string of bays.
  g.band(x2,u,.003,9.23,-.632,1.817,'precast',0xb9b8b2)
  g.band(x2-.254,u+.271,9.067,9.512,-.557,2.678,'precast',0xd2d2cb)
  g.band(x2-.246,u+.259,9.544,9.615,-.411,2.736,'alloy',0xa7a8a5)
  for(let j=0;j<=3;j++){
   const x=x2+j*(x3-x2)/3
   g.band(x,x+.025,.106,9.117,1.799,1.832,'mortar',0x7a7972)
  }
  let nt=round((u-x3)/4.652),ww=(u-x3)/nt
  for(let j=0;j<nt;j++){
   const x=x3+j*ww
   g.band(x+.041,x+ww-.036,.12,9.198,1.61,2.091,'mosaic',tile)
   ribbed(x+.061,x+ww-.056,.171,9.133,2.092,.261)
   g.band(x-.027,x+.057,.017,9.116,1.812,2.281,'cutgrain',white)
  }
  const label=(x2+x3)/2
  f.text('京都大学総合博物館',label,2.538,1.886,3.632,.391,'#b6a885')
  f.text('THE KYOTO UNIVERSITY MUSEUM',label,2.19,1.885,3.761,.151,'#766b58','transparent','sans-serif')
  f.b(label-2.487,1.449,1.875,.517,.575,.076,0xf0eee5)
  f.text('22',label-2.485,1.514,1.919,.379,.204,'#474b4e')
  g.band(x2,u,.026,.32,1.725,1.861,'cutgrain',gray)
  f.bl(label,.811,x3-x2,2.034)
  f.bl((x3+u)*.5,.903,u-x3,2.412)
  const [x,z]=f.p(end+5.197,2.446)
  c.landmarks.push({id:b.sid,no:b.no,name:b.label,x,z,yaw:s.a+PI})
  return true
 }

 function economics(b,s,g,f,H,r){
  const {w,i}=s,l=-w/2,u=w/2
  if(i!==5&&i!==6)return false
  const n=i===5?3:4,width=w/n
  g.panel(l,u,.034,H,-.453,'mosaic',0xa4795d,.73,.96)
  for(let j=0;j<4;j++){
   let y=H*.25*j,h=y+H*.25
   g.band(l-.058,u+.058,y+.013,y+.343,-.574,1.111,'precast',0xd1ccb9)
   for(let k=0;k<n;k++){
    let x=l+width*(k+.5)
    if(j===0&&i===5&&k===1){
     const [a,e]=[x-1.639,x+1.639]
     g.panel(a-.174,e+.174,.226,3.816,-.274,'precast',0xaaaba1)
     door(b,g,f,a,e,3.147,white,r,true)
    }else if(k!==n-1||j%2===0||i===6){
     sash(g,x-.937,x+.937,y+.33,y+2.711,-.304,r)
     g.band(x-1.022,x+1.022,y+2.710,y+2.846,-.489,-.192,'precast',0xc7bea6)
    }
    g.band(x-width/2,x-width/2+.218,y+.086,h+.051,-.527,1.076,'precast',0xd0cbbb)
   }
  }
  g.band(u-.182,u,.12,H,-.494,1.057,'precast',0xd1ccbd)
  g.band(l-.263,u+.206,H-.266,H+.308,-.539,1.189,'precast',0xbbb9b0,.949,true,true)
  g.band(l-.287,u+.224,H+.269,H+.369,-.568,1.225,'alloy',graphite)
  return true
 }
 function facade(b,s,H,r){
  if(![621,538,548].includes(b.sid))return false
  const g=M.wall(s.x,s.z,s.a),f=frame(s.x,s.z,s.a)
  let made=true
  if(b.sid===621)admin(b,s,g,f,H,r)
  else if(b.sid===538)made=museum(b,s,g,f,H,r)
  else if(b.sid===548)made=economics(b,s,g,f,H,r)
  if(made)c.screen(...f.p(0,-.862),s.w-1.373,s.a,.169,H-.21)
  return made
 }
 return {facade}
}
