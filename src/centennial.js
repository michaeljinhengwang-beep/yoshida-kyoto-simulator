// North extension of the Centennial Hall. All courtyard coordinates below
// follow the older building axes. The glazing, stairs, roof and legal walking
// heights are attached to the same local frames.
import * as T from 'three'
const {PI,abs,min,max,hypot,atan2}=Math,Q=PI/2,sides=[-1,1]
export function doubleSkin(owned,span=3.67){
 const m=new T.MeshStandardMaterial({color:0x3d565a,roughness:.183,metalness:.173})
 m.name='Double skin / '+span
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    // Ray to the inner slab, mullions and the sun screen behind the
    // outer glass. These are in the facade's metric frame, not screen UV.
    vec3 gP=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec3 gN=inverseTransformDirection(normal,viewMatrix);
    vec3 gT=normalize(vec3(gN.z,0.,-gN.x)+vec3(.00001,0.,0.));
    vec3 gRay=normalize(cameraPosition-gP);
    vec2 gDx=vec2(dot(gT,gRay),gRay.y)/max(.13,dot(gRay,gN));
    vec2 gFace=vec2(dot(gP,gT),gP.y);
    vec2 gShade=gFace-.637*gDx;
    vec2 gRoom=gFace-2.09*gDx;
    const float gSpan = ${span.toFixed(3)};
    vec2 gCell=floor(gShade/vec2(3.08,gSpan));
    float gR=fract(52.982*fract(dot(gCell,vec2(.0671189,.0058372))));
    // Integral filtering for slats. Suppress the periodic term when
    // the line spacing drops below two pixels.
    float gBands=gShade.y*8.717;
    float gTilt=.68+.22*sin(gBands*6.283185)*(1.-smoothstep(.18,.52,fwidth(gBands)));
    float gBlind=smoothstep(.296,.333,gR)*smoothstep(.121,.235,fract(gShade.y/gSpan)-gR*.487);
    vec2 gGrid=abs(fract(gRoom/vec2(2.57,gSpan))-.5);
    float gFrame=1.-smoothstep(.438,.499,max(gGrid.x,gGrid.y));
    float gLamp=step(.13,gR)*smoothstep(.361,.391,gGrid.y)*gFrame*(1.-smoothstep(.1,.248,gGrid.x));
    vec3 gShadeCol=mix(vec3(.031,.066,.079)*(.45+.67*gFrame)+vec3(.439,.414,.298)*gLamp,vec3(.175,.214,.206)*gTilt,gBlind);
    outgoingLight=outgoingLight*.552+gShadeCol*(1.-.85*pow(1.-max(0.,dot(gRay,gN)),3.));
    #include <opaque_fragment>
  `)
 }
 m.customProgramCacheKey=()=>'north/conservatory/3/'+span
 owned.push(m)
 return m
}
export function centennial(c,t){
 const {H,ash,russet,marble,granite,owned,french,cream,lights,roofWork,occlude,arch}=t
 const {pipe,nickel,iron,dark,concrete,mint,serviceBox,extinguisher,stroke}=t.kit
 const glass=doubleSkin(owned),glaze=c.mat('glass',0x465c62),strut=0xc5c9c6,felt=0x726f65
 const louvers=0x858f90,shadow=0x485052,trim=0xdbd9cc,white=0xecebe4
 const top=15.276
 const hLand=.732,hWalk=.064
 const ramps=[]
 const centre=H.sub(0,-55.35)
 function curtain(f,n,w,gate=false,reverse=false){
  const L=w*.5,q=w/n
  f.b(0,7.681,.008,w,14.549,.079,glass)
  f.b(0,.225,.049,w,.456,.161,granite)
  for(let j=0;j<=n;j++){
    const x=(j-n*.5)*q,end=j===0||j===n
    f.b(x,7.72,.079,end?.142:.057,14.91,.141,dark)
    f.b(x,7.722,.16,end?.089:.033,14.915,.07,mint)
  }
  for(let i=0;i<4;i++){
   const y=.405+i*3.647,h=y+3.643
   f.b(0,h-.457,.087,w,.864,.082,glaze)
   for(let t of [y+.027,h-.895,h-.639])f.b(0,t,.133,w+.042,.051,.097,dark)
   f.b(0,h-.586,.164,w,.493,.036,0x829393)
   f.b(0,y-.052,.251,w+.188,.102,.677,nickel)
   f.b(0,y-.016,.553,w+.166,.083,.051,white)
   for(let j=0;j<n;j+=2){
    const x=(j-n*.5)*q
    if(!i&&gate&&abs(x)<3)continue
    f.b(x, y+1.716,.285,.089,3.518,.505,strut,j%4?-.27:-.332)
    f.b(x+.06,y+1.711,.524,.033,3.507,.066,nickel)
    f.b(x-.057,y+2.63,.279,.047,.059,.474,shadow)
   }
  }
  for(let side of sides)f.b(side*(L-.066),7.662,.114,.201,15.184,.349,strut)
  f.b(0,15.003,.135,w+.253,.367,.379,trim)
  f.b(0,15.309,.126,w+.415,.32,.497,white)
  f.b(0,15.5,.115,w+.491,.078,.648,nickel)
  if(!gate)return
  // Side vestibule, recessed sliding doors, stainless rails and two
  // reachable routes from the service court.
  if(reverse){
   // The west and east access ramps both descend toward the garden,
   // away from the projecting stairwell of the original hall.
   const src=f
   const mirrored=([x,y,z])=>[-x,y,z]
   f={...src,
    b:(x,y,z,w,h,d,m,ry=0,rz=0,rx=0)=>src.b(-x,y,z,w,h,d,m,-ry,-rz,rx),
    bl:(x,z,w,d,r=0)=>src.bl(-x,z,w,d,-r),
    cy:(x,...rest)=>src.cy(-x,...rest),sub:(x,z,a=0)=>src.sub(-x,z,-a),
    v:(x,y,z)=>src.v(-x,y,z),beam:(a,b,...t)=>src.beam(mirrored(a),mirrored(b),...t),
    inv:(x,z)=>{const [u,v]=src.inv(x,z);return [-u,v]}
   }
  }
  const E=f.sub(0,.201)
  E.b(0,2.256,.08,4.981,3.133,.475,shadow)
  E.b(0,2.169,.332,4.371,2.771,.103,glaze)
  E.b(0,3.596,.877,6.213,.164,2.452,dark)
  E.b(0,3.693,.853,6.296,.085,2.514,white)
  E.b(0,3.443,2.112,6.182,.359,.098,mint)
  E.b(0,3.365,2.174,4.218,.244,.053,0x40484e)
  E.text('百 周 年 時 計 台 記 念 館',0,3.368,2.207,2.874,.181,'#f1f0e4')
  for(let j=-2;j<=2;j++)E.b(j*1.075,2.062,.412,.061,2.721,.102,nickel)
  for(let y of [.778,1.527,3.077])E.b(0,y,.428,4.318,.078,.091,nickel)
  for(let side of sides){
   E.b(side*2.252,2.074,.403,.185,2.734,.331,strut)
   E.b(side*.099,1.713,.543,.044,.628,.049,nickel)
   E.b(side*2.79,2.116,1.378,.133,2.792,.133,iron)
   E.b(side*1.44,3.474,1.082,1.344,.091,.138,lights)
   E.bl(side*2.79,1.378,.152,.152)
  }
  f.b(.236,hLand*.5,1.008,5.415,hLand-.016,2.009,granite)
  f.b(.236,hLand-.041,1.034,5.463,.082,2.099,ash)
  for(let i=0;i<4;i++){
   const z=2.074+(i+.5)*.343,y=hLand-(i+1)*(hLand-hWalk)/4
   f.b(0,.5*y,z,4.781,y,.343,granite)
   f.b(0,y-.022,z+.013,4.797,.046,.367,marble)
  }
  function rail(a,b){
   let u=hypot(a[0]-b[0],a[2]-b[2]),n=Math.ceil(u/1.59)
   for(let i=0;i<=n;i++){
    const p=a.map((v,k)=>v+(b[k]-v)*i/n)
    f.cy(p[0],p[1]+.431,p[2],.022,.026,.942,nickel,7)
    f.cy(p[0],p[1]+.049,p[2],.049,.057,.104,iron,7)
   }
   for(let h of [.626,.918])f.beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.029,nickel,8)
  }
  for(let side of sides){
   rail([side*2.35,hLand,2.014],[side*2.35,hWalk,3.512])
   f.bl(side*2.373,2.749,.106,1.527)
  }
  // 1:12 external ramp. Render the actual pitch and derive contact height
  // from the same end points. No invisible barrier at either landing.
  const start=-10.45,end=-2.44,run=end-start,cy=.5*(hLand+hWalk)
  const slope=atan2(hLand-hWalk,run)
  const tilt=hypot(run,hLand-hWalk)
  f.b(.5*(start+end),cy-.077,1.213,tilt,.153,1.683,ash,0,slope)
  for(let z of [.446,2.]){
   rail([start,hWalk,z],[end,hLand,z])
   f.b(.5*(start+end),cy+.035,z,tilt,.086,.116,granite,0,slope)
   f.bl(.5*(start+end),z,run,.114)
  }
  rail([2.883,hLand,.532],[2.883,hLand,2.016])
  f.bl(2.886,1.255,.127,1.676)
  ramps.push({f,start,end,run})
  occlude(f,0,.065,2.24,7.192,4.23)
  f.b(4.616,.492,.434,2.641,.942,.885,granite)
  f.b(4.621,.968,.473,2.684,.117,.976,marble)
  f.bl(4.616,.434,2.682,.92)
  c.bush(...f.v(4.634,1.006,.507),2.831,.493,.872,0x577043)
  extinguisher(f.sub(6.979,.698))
 }
 curtain(centre.sub(0,-10.811,PI),18,28.936)
 for(let side of sides)curtain(centre.sub(14.451*side,0,side*Q),14,21.628,true,side===1)
 // A pale, waterproofed roof, return gutter and screened mechanical deck.
 function membrane(f,x,z,w,d,h,r=.27){
  f.b(x,h-.023,z,w,.121,d,0xcfcfc6)
  for(let s of sides){
   f.b(x,h+.5*r,z+s*(d*.5-.11),w,r,.193,white)
   f.b(x+s*(w*.5-.113),h+.5*r,z,.191,r,d,white)
   f.b(x+s*(w*.5-.31),h+.047,z,.214,.041,d-.364,0x8d8e8a)
   f.b(x,h+.049,z+s*(d*.5-.298),w-.716,.041,.187,0x8d8e8a)
  }
  for(let i=2;i<d-.5;i+=2.125)f.b(x,h+.041,z+i-d*.5,w-.794,.018,.026,0xb7b8b3)
 }
 membrane(centre,0,0,28.963,21.892,top)
 membrane(H,0,-40.262,33.927,8.618,13.307)
 membrane(H,0,-20.72,40.441,30.663,13.731,.264)
 for(let s of sides)membrane(H,14*s,-28,9.662,10.976,16.017)
 const plant=centre.sub(.018,1.941)
 for(let side of sides){
  for(let [F,w] of [[plant.sub(8.719*side,0,side*Q),14.772],[plant.sub(0,7.397*side,side===1?0:PI),17.504]]){
   F.b(0,top+1.423,0,w,2.491,.082,shadow)
   for(let i=0;i<14;i++)F.b(0,top+.281+i*.181,.048,w,.119,.142,louvers,0,0,.32)
   const n=Math.ceil(w/1.624)
   for(let i=0;i<=n;i++)F.b((i/n-.5)*w,top+1.354,.074,.062,2.628,.169,nickel)
   F.b(0,top+2.712,.021,w+.168,.094,.241,strut)
  }
 }
 roofWork.bank(plant.sub(1.669,-5.353),top,8,2)
 roofWork.duct(plant.sub(-4.671,-.417,Q),top,11.217)
 roofWork.scrubber(plant.sub(.051,-.82),top,5.144,2.997,1.493)
 roofWork.scrubber(plant.sub(5.061,-.891),top,3.733,2.743,1.72)
 roofWork.duct(plant.sub(.643,1.014),top,12.977,.683,.433)
 roofWork.bank(plant.sub(-2.528,4.288),top,7,2)
 plant.b(5.195,top+.946,4.854,5.537,1.937,3.385,concrete)
 plant.b(5.182,top+1.961,4.831,5.776,.121,3.692,white)
 // Rear faces of the two original masonry wings and step down to the
 // delivery courts. Gang windows run full height across both floors.
 for(let s of sides){
  const wing=H.sub(33.05*s,-35.88,PI)
  membrane(wing,0,-7.887,25.867,15.883,10.824,.265)
  wing.b(0,.632,.045,25.755,1.274,.171,granite)
  for(let h of [1.302,5.358,10.278]){
   wing.b(0,h,.089,25.824,.189,.413,marble)
   wing.b(0,h-.169,.083,25.761,.096,.247,ash)
  }
  for(let j=-2;j<=2;j++){
   const F=wing.sub(j*4.871,0)
   for(let side of sides)for(let y of [1.559,5.733]){
    const x=.934*side,h=y<2?3.52:3.89
    F.b(x,y+h*.5,.047,1.758,h+.196,.151,dark)
    F.b(x,y+h*.5,.137,1.647,h,.034,french)
    F.b(x,y-.059,.173,1.855,.166,.436,marble)
    for(let a of [-1,0,1])F.b(x+a*.821,y+h*.5,.175,.054,h+.043,.073,cream)
    for(let v of [.357,.721,1])F.b(x,y+h*v,.179,1.697,.044,.081,cream)
   }
   F.b(0,5.851,.153,.151,8.853,.272,marble)
   for(let v of [1.456,9.963])F.b(0,v,.168,.318,.287,.399,marble)
  }
  for(let j=-3;j<=3;j++){
   const u=j*4.871+.5*4.871
   if(abs(u)>12.76)continue
   wing.b(u,5.885,.047,.932,8.772,.236,russet)
   for(let k of [-1,0,1])wing.b(u+k*.18,8.198,.189,.089,4.051,.104,marble)
   if(j===0||j===-3||j===2){
    wing.cy(u,5.309,.334,.078,.078,10.267,pipe,8)
    for(let h of [.35,2.91,5.554,8.863,10.298])wing.cy(u,h,.334,.094,.094,.087,nickel,8)
    wing.cy(u,.59,.334,.111,.127,1.199,dark,8)
   }
  }
  // Stair windows and downpipes in the inset connection to the hall.
  let flank=H.sub(s*16.91,-40.201,s*Q)
  flank.b(0,6.744,.099,8.693,13.062,.216,ash)
  flank.b(0,.588,.16,8.782,1.177,.373,granite)
  for(let i=-1;i<=1;i++){
   for(let y of [1.477,5.747,10.012]){
    let tall=y>9?2.521:3.793
    const u=i*2.571
    flank.b(u,y+tall*.5,.152,2.101,tall+.198,.219,iron)
    flank.b(u,y+tall*.5,.282,1.916,tall,.061,french)
    flank.b(u,y-.053,.303,2.162,.119,.344,marble)
    for(let dx of [-1,0,1])flank.b(u+dx*.629,y+tall*.5,.339,.043,tall,.067,nickel)
    flank.b(u,y+tall*.687,.339,1.955,.051,.058,strut)
   }
  }
  flank.b(0,13.131,.018,8.852,.289,.722,trim)
  flank.b(-3.452*s,6.595,.331,.109,13.057,.149,pipe)
  let end=H.sub(s*18.507,-35.903,PI)
  for(let y of [1.856,7.411])arch(end,0,y,0,1.634,3.621,y>4,false)
  end.b(0,.637,0,3.578,1.341,.226,granite)
  end.b(0,1.346,.121,3.73,.143,.3,marble)
  end.cy(s*1.419,6.659,.184,.081,.081,13.294,pipe,8)
 }
 // Service yards. Keep markings inside the actual paving and reserve the
 // central manoeuvring aisle for pedestrians coming from either side.
 for(let s of sides){
  const apron=H.sub(s*25.681,-46.671)
  apron.b(0,.027,0,22.089,.039,21.608,t.kit.asphalt)
  apron.b(s*13.336,.026,3.937,8.449,.041,13.688,t.kit.asphalt)
  const F=H.sub(s*26.651,-39.937,PI)
  t.parking.lot(...F.p(0,0),F.a,6,s===1?[0,2,4]:[1,4,5],2.501)
  let V=H.sub(32.9*s,-50.647,-s*Q)
  t.parking.lot(...V.p(0,0),V.a,4,s<0?[0,2]:[1,3],2.482)
  const A=H.sub(s*23.521,-54.749,s*Q)
  t.kit.parking(A,1,3.793,5.442,1,.059)
  // White wheelchair pictogram, painted directly on the concrete.
  A.b(0,.062,0,1.936,.008,2.13,0x416c93)
  let line=(x,z,x1,z1)=>stroke(A.p(x,z),A.p(x1,z1),.114,0xe7e5d8,.071)
  for(let i=0;i<13;i++){
   const p=j=>[-.175+.573*Math.cos(j*.383),.214+.573*Math.sin(j*.383)]
   line(...p(i-.13),...p(i+.88))
  }
  A.cy(-.329,.069,-.706,.224,.224,.013,white,10)
  line(-.313,-.529,-.171,.127);line(-.217,.091,.363,.091);line(.342,.047,.678,.742);line(-.219,-.265,.352,-.265)
  for(let j=-8;j<=8;j++){
   const v=j*.275
   line(2.089,v-.224,2.788,v+.171)
  }
  t.kit.upright(H.sub(s*19.286,-45.284),.994,1)
  serviceBox(H.sub(s*40.381,-36.656,PI),2.337,1.479)
 }
 return {level(x,z){
  if(z> -99||z< -126||x>14||x< -30)return
  for(let {f,start,end,run} of ramps){
   const [u,v]=f.inv(x,z)
   if(v<-.15||v>3.482)continue
   if(v<2.089&&u>=end&&u<=2.926)return hLand
   if(u>=start&&u<end&&v>=.347&&v<=2.095)return hWalk+(hLand-hWalk)*(u-start)/run
   if(abs(u)<=2.401&&v>=2.022)return hWalk+(hLand-hWalk)*max(0,min(1,(3.411-v)/1.36))
  }
 }}
}
