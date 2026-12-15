import * as T from 'three'
import {facing} from './facings.js'
const {cos,sin,abs,min,max,PI,sqrt,ceil,floor,hypot,atan2}=Math,Q=PI/2,both=[-1,1]
const alloy=0x869399,aluminium=0xb0bfc1,light=0xd5dad4,iron=0x4b5050,concrete=0xb2ada1,cap=0x60686b

// Full-height end lights and a curved standing-seam upper storey. A
// continuous parametric shell replaces the stepped tangent-box section.
export function roofKit(c,t){
 const {frame,owned}=t
 const metal=facing('standing',0x9da9ac)
 metal.side=T.DoubleSide
 const glazing=c.mat('glass',0x354556),darkGlass=c.mat('glass',0x273641)
 const warm=c.mat('concrete',0xb3ada1),dirty=c.mat('concrete',0x76786f)
 const middle=c.mat('concrete',0x7f746b)
 const patina=c.mat('copper',0x6f8785)
 const parapet=c.mat('concrete',0xa19e92)
 owned.push(metal)
 function barrel(f,len,d,H,rise=4.03,outer=true){
  const W=len*.5,L=W+.51,D=d*.5+.431,n=44
  const points=[],nn=[],uv=[],I=[]
  const dark=c.mat('glass',outer?0x203444:0x384751)
  function arc(x,i,r=0){let a=i*PI/n;return [x,H+.292+(rise+r)*sin(a),(D+r)*cos(a)]}
  let run=0
  for(let i=0;i<=n;i++){
   let a=i*PI/n,v=D*sin(a),u=rise*cos(a),l=hypot(v,u)
   if(i)run+=hypot(v,u)*PI/n
   for(let s of both){
    points.push(...arc(L*s,i))
    nn.push(0,v/l,u/l);uv.push(s*L/4.8,run/4.8)
   }
   if(i){let j=i*2;I.push(j-2,j-1,j,j,j-1,j+1)}
  }
  const g=new T.BufferGeometry()
  for(let [k,q,m] of [['position',points,3],['normal',nn,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(q,m))
  g.setIndex(I)
  c.mesh(g,metal,...f.v(0,0,0),f.a)
  // Folded edge cap and an exposed arch rib across each end.
  for(let s of both){
   const p=[],idx=[]
   const end=s*(W+.068)
   for(let i=0;i<=n;i++){
    const a=arc(end,i)
    p.push(...a,end,H-.077,a[2])
    if(i){
     let j=i*2;idx.push(j-2,j,j-1,j-1,j,j+1)
     let b=arc(s*(L-.029),i-1),a=arc(s*(L-.029),i)
     f.beam(b,a,.151,aluminium,7)
     // The underside overhang catches light without an open seam.
     let del=a[2]-b[2],h=a[1]-b[1]
     f.b(s*(W+.221),(b[1]+a[1])*.5-.091,(b[2]+a[2])*.5,.568,.162,hypot(del,h)+.018,cap,0,0,atan2(h,-del))
    }
   }
   let endPlane=new T.BufferGeometry()
   endPlane.setAttribute('position',new T.Float32BufferAttribute(p,3))
   endPlane.setIndex(idx);endPlane.computeVertexNormals()
   c.mesh(endPlane,dark,...f.v(0,0,0),f.a)
   let g=f.sub(s*W,0,s*Q)
   for(let k=-9;k<=9;k++){
    const x=k*D/10,h=rise*sqrt(1-(x/D)**2)
    g.b(x,H+.184+h*.5,.178,.088,.227+h,.189,alloy)
   }
   g.b(0,H+.013,.109,d+.831,.312,.741,cap)
   g.b(0,H+.251,.294,d+.703,.131,.483,aluminium)
   const center=1.077*s
   const wide=3.548
   // The glass stair hall projects slightly on the physics pair.
   const glassZ=.267
   if(!outer){
   g.b(center,H*.5,glassZ,wide,H-.255,.209,glazing)
   for(let j of [-1,0,1])g.b(center+j*(wide*.5-.066),H*.5,glassZ+.143,.13,H,.156,alloy)
   for(let j=1;j<7;j++)g.b(center,H*j/7,glassZ+.153,wide,.132,.159,cap)
   for(let k of both){
    const gap=wide*.5+.373
    g.b(center+k*gap,H*.5,.141,.624,H+.015,1.018,middle)
    g.b(center+k*(gap-.346),H*.5,.353,.123,H,.558,dirty)
    g.b(center+k*(gap+.037),.861,.441,.813,1.595,.427,warm)
   }
   }
   // Thin metal roof coping on the two long sides, with service ladders.
   f.b(0,H+.043,s*(D-.25),len+.659,.275,.572,alloy)
   f.b(0,H+.14,s*(D+.017),len+.808,.348,.114,aluminium)
   f.b(0,H-.168,s*(D+.023),len+.757,.177,.101,iron)
   f.b(0,H*.162,s*(D-.392),len+.011,.193,.169,concrete)
   for(let i=0;i<5;i++){
    let x=s*(W-1.287-i*.497)
    f.b(x,H+.852,-D+.283,.691,1.268,.706,iron)
    f.b(x,H+1.539,-D+.283,.709,.097,.767,light)
   }
  }
  for(let i=-9;i<=9;i++){
   let x=(W-.938)*i/9
   for(let j=0;j<12;j++)f.beam(arc(x,j*n/12,.035),arc(x,(j+1)*n/12,.035),.032,cap,5)
  }
  // A longitudinal clerestory with slender cross braces.
  const l=.53*len
  f.b(0,H+rise+.377,0,l,.243,1.645,iron)
  for(let j=-7;j<=7;j++){
   f.b(j*(l/15),H+rise+.557,0,l/15-.063,.096,1.42,glazing)
   f.b((j+.5)*(l/15),H+rise+.602,0,.071,.082,1.607,aluminium)
  }
 }
 function bank(f,H,n,pairs=1){
  const width=n*1.441+.238
  f.b(0,H+.08,0,width,.153,pairs*1.411+.061,dirty)
  for(let j=0;j<pairs;j++){
   let z=(j+.5-pairs*.5)*1.412
   f.b(0,H+.331,z,width+.114,.096,.891,cap)
   for(let k=0;k<n;k++){
    let x=(k+.5-n*.5)*1.441
    f.b(x,H+.959,z,1.315,1.239,1.086,0xbec3be)
    f.b(x,H+1.59,z,1.386,.065,1.143,light)
    f.b(x,H+.958,z+.549,1.128,.994,.04,0x818988)
    f.b(x,H+.992,z+.611,.094,1.152,.044,0xd5d9d8)
    for(let dx of [-.33,.33]){
     f.cy(x+dx,H+1.634,z,.278,.286,.044,cap,9)
     f.b(x+dx,H+1.66,z,.516,.037,.041,aluminium,.765)
    }
    if(k===0||k===n-1)for(let i=0;i<3;i++)f.b(x,H+.612+i*.262,z-.537,1.196,.092,.08,0x737a76)
   }
  }
  for(let side of both)f.b(0,H+.329,side*pairs*.681,width+.83,.331,.296,aluminium)
 }
 function duct(f,H,w,d=.876,h=.688){
  f.b(0,H+h,0,w,.523,d,0xa5abac)
  f.b(0,H+h+.273,0,w+.079,.067,d+.071,0xbfc7c5)
  for(let i=0,n=max(1,ceil(w/2.42));i<=n;i++){
   let u=(i/n-.5)*w
   f.b(u,H+h,0,.046,.634,d+.098,0x848b89)
   if(!(i%2))f.b(u,H+h*.477,0,.124,h,d-.133,iron)
  }
 }
 function scrubber(f,H,w,d,h){
  f.b(0,H+h*.51,0,w,h,d,0xadb2ad)
  f.b(0,H+h+.053,0,w+.262,.134,d+.3,0xc8ccc3)
  for(let j of both){
   f.b(0,H+h*.522,d*.501*j,w*.88,h*.702,.089,0x585e5d)
   for(let i=0;i<6;i++)f.b(0,H+h*(.223+i*.124),j*(d*.5+.114),w*.926,.068,.222,0xacb3ac)
   f.b(0,H+.162,j*(d*.5+.167),w+.477,.26,.22,cap)
   let capN=max(1,floor(w/(d*1.241)))
   for(let k=0;k<capN;k++){
    let x=(k+.5-capN*.5)*w/capN
    let R=min(1.126,d*.409)
    if(j===1){
     f.cy(x,H+h+.197,0,R,R+.149,.23,cap,13)
     f.cy(x,H+h+.33,0,R*.79,R*.855,.172,0x545a59,14)
    }
    f.b(x,H+h+.45,0,2*R,.069,.091,aluminium,j*.797)
   }
  }
 }
 function panels(f,H,X,Z){
  for(let i=0;i<Z;i++){
   let z=(i+.5-Z*.5)*2.224
   let n=X*1.011
   f.b(0,H+.559,z,n+.07,.088,1.833,aluminium,0,0,.316)
   f.b(0,H+.644,z,n,.049,1.74,darkGlass,0,0,.316)
   for(let j=0;j<=X;j++)f.b((j-X*.5)*1.011,H+.666,z,.039,.087,1.792,aluminium,0,0,.316)
   f.b(0,H+.692,z,n,.036,.029,alloy)
   f.b(0,H+.366,z-.622,n,.718,.081,cap)
  }
 }
 function equipment(b){
  let h=b.roof
  function at(data){
   for(let [x,z,a,n,j] of data)bank(frame(x,z,a),h,n,j)
  }
  switch(b.sid){
   case 337:barrel(frame(100.943,-31.622,.0603),57.757,18.323,28.406,4.307);break
   case 262:barrel(frame(183.95,-126.614,.063),59.436,16.928,30.787,3.488,false);break
   case 271:barrel(frame(186.72,-78.834,.059),59.618,16.591,30.776,3.46,false);break
   case 308:
    at([[-48.139,-329.721,.066,9,2],[-23.645,-331.03,.066,6],[-62.431,-309.564,Q+.072,8],[-59.47,-274.05,Q+.072,8,2],[17.04,-316.432,Q+.073,6,2],[-10.36,-269.241,.071,7,2]])
    for(let x of [-46.663,-22.25,4.767])duct(frame(x,-334.533-.071*x,.071),h,24.583)
    scrubber(frame(-36.801,-267.598,.072),h,11,3.927,3.156)
    panels(frame(-19.247,-272.819,.072),h,11,2)
    break
   case 295:case 351:case 304:
    if(b.sid===295){
     panels(frame(249.281,-248.429,.072),h,16,3)
     duct(frame(257.21,-244.467,.074),h,23.67)
     at([[265.287,-249.92,.072,7,2],[250.25,-242.363,.071,6]])
    }else if(b.sid===351){
     panels(frame(260.092,-227.16,Q+.063),h,11,3)
     at([[257.677,-216.561,.066,5,2]])
    }else{
     at([[246.83,-202.542,.071,3,2]])
    }
    break
   case 343:
    panels(frame(279.849,-323.076,.077),h,11,6)
    scrubber(frame(282.561,-306.326,Q+.074),h,8.418,4.266,2.576)
    at([[276.95,-304.728,Q+.07,8,2]])
    break
   case 272:
    at([[204.561,-239.728,.069,7],[218.332,-244.982,.068,6,2]])
    panels(frame(204.878,-245.331,.066),h,12,3)
    duct(frame(218.681,-241.436,.068),h,19.97);break
   case 298:
    at([[67.833,-316.614,.056,10,2],[116.33,-317.421,.055,5,2],[138.631,-317.683,.055,7],[157.512,-291.481,Q+.058,12]])
    scrubber(frame(93.46,-317.61,.057),h,13.3,4.916,2.61)
    for(let j=0;j<4;j++)duct(frame(74.21+j*20.368,-312.086-j*1.137,.056),h,20.429,.676)
    panels(frame(121.383,-323.021,.058),h,24,2);break
   case 392:{
    // Do not span the open terrace: the roof itself is a ring.
    const base=frame(116.754,-73.794,.06181)
    panels(base.sub(20.714,.058),h,15,14)
    panels(base.sub(1.628,17.447),h,21,3)
    panels(base.sub(-18.166,16.486),h,14,2)
    for(let i=0;i<4;i++)bank(base.sub(-21.586,-16.9+i*4.76),h,9,2)
    bank(base.sub(19.257,-19.266),h,12,1)
    scrubber(base.sub(-13.452,-2.173,Q),h,17.147,3.964,2.674)
    scrubber(base.sub(-2.677,-16.896),h,14.814,5.013,3.066)
    duct(base.sub(-10.207,-8.412,Q),h,23.268,1.154)
    duct(base.sub(-20.069,8.328),h,19.408)
    duct(base.sub(-27.051,.922,Q),h,14.374)
    for(let j=0;j<2;j++)panels(base.sub(5.118,-11.116-1.551*j),h,9,1)
    break
   }
   case 538:case 689:
    if(b.sid===538){
     panels(frame(-151.476,-211.349,.064),h,19,8)
     at([[-159.843,-187.27,Q-.181,8,2],[-167.113,-183.173,Q-.181,6]])
    }else {
     panels(frame(-136.223,-246.168,.058),h,24,7)
     at([[-118.173,-249.109,.054,4,2],[-153.447,-244.787,Q+.058,8,2]])
    }
    break
   case 555:
    at([[-267.578,-210.494,-.218,9,2],[-247.843,-206.696,-.218,7,2]])
    duct(frame(-255.664,-212.396,-.223),h,38.141,1.117)
    break
   case 327:case 326:case 300:
    if(b.sid===327)at([[144.75,-238.384,.061,8,2],[179.08,-242.66,.061,9,2]])
    if(b.sid===326)at([[126.97,-211.489,Q+.058,13,2]])
    if(b.sid===300)at([[174.89,-213.693,Q+.063,12],[170.64,-194.553,.059,10,2]])
    break
   default:return false
  }
  return true
 }
 return {bank,duct,scrubber,panels,equipment}
}
