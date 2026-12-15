import * as T from 'three'
import {Wardrobe} from './heroMesh.js'

const {sin,cos,atan2,acos,hypot,min,max,PI}=Math
const smooth=T.MathUtils.smoothstep
const ink=0x0c0d18,coal=0x202331,slate=0x373b50,steel=0x505870
const white=0xe4e8ef,ice=0xbecbe1,grey=0x77859c,ivory=0xffefd6

// Bind pose in mm, nose pointing along +Z. All anatomy including the
// articulated jaw, eyes, ears and guard hairs shares one draw call.
export function divineDog(parent){
 const kit=new Wardrobe(null),bones=[]
 function joint(base,name,x,y,z){
  const node=new T.Bone()
  node.name=name
  node.position.set(x-(base?.x||0),y-(base?.y||0),z-(base?.z||0)).multiplyScalar(.001)
  if(base)base.node.add(node)
  const index=bones.push(node)-1
  return {node,index,x,y,z}
 }
 const body=joint(null,'Ribcage',0,834,0)
 const neck=joint(body,'Withers',0,932,407)
 const head=joint(neck,'Occiput',0,1146,805)
 const jaw=joint(head,'Mandible',0,1095,916)
 const tail=joint(body,'Tail',0,870,-604)
 const tip=joint(tail,'Brush',0,796,-1048)
 const legs=[],ears=[]
 const rigid=j=>{const b=[j.index,j.index,0];kit.binding=()=>b}
 function blend(a,b,axis,lo,hi){
  kit.binding=p=>[a.index,b.index,smooth(p[axis],lo,hi)]
 }
 const X=[1,0,0],Y=[0,1,0]
 function sweep(rows,color,n=rows.length*2,sides=10,axis=X,shade=null){
  kit.cord(rows,color,n,sides,axis,shade)
 }
 function tuft(a,b,c,w,tint,axis=X){
  sweep([[...a,w*.64,w*.36],[...b,w,w*.43],[...c,.25,.18]],tint,4,6,axis,
   (_,attr,angle,f)=>{attr.shade=.64+.43*f+.115*cos(angle)})
 }
 function oval(x,y,z,w,h,d,color){
  sweep([[x,y,z-d,.1,.1],[x,y,z-d*.66,.77*w,.77*h],[x,y,z,w,h],
   [x,y,z+d*.66,.77*w,.77*h],[x,y,z+d,.1,.1]],color,9,14)
 }
 let seed=74123
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 rigid(body)
 // Tucked waist, deeper sternum and high shoulder ridge.
 sweep([[0,832,-782,18,28],[0,838,-671,174,197],[0,828,-507,227,248],
  [0,831,-292,196,207],[0,827,-121,183,203],[0,809,117,229,279],
  [0,833,332,259,313],[0,879,493,215,268],[0,905,616,94,125]],coal,23,20,X,
  (p,a,u)=>{a.shade=.53+.51*smooth(p.y,530,1120)+.09*cos(5*u)})
 blend(body,neck,'z',365,681)
 sweep([[0,854,222,192,210],[0,906,408,255,255],[0,977,526,262,252],
  [0,1051,642,231,218],[0,1128,787,197,174],[0,1153,899,151,142]],slate,16,19)
 // Three overlapping collars. Broad masses carry the silhouette, short
 // broken tips catch the moving rim when the head whips forward.
 for(let row=0;row<3;row++){
  const count=24-row*3
  for(let j=0;j<count;j++){
   const angle=(j+.39*row)*2*PI/count,dx=cos(angle),dy=sin(angle),r=rnd()
   const width=55+24*r,reach=291+49*rnd()-6*row
   const z=457+row*145+29*r,y=954+80*row
   const tint=dy<-.4&&row>0?[ice,white,grey][j%3]:[coal,slate,slate,steel][(j+row)%4]
   tuft([dx*169,y+dy*153,z+65],[dx*249,y+dy*224,z],
    [dx*reach,y+dy*reach-63*(1-dy),z-120-110*r],width,tint,[-dy,dx,0])
  }
 }
 for(let i=-4;i<=4;i++){
  const k=i/4
  tuft([k*143,1018,688],[k*198,871,697-38*k*k],
   [k*223,534+163*Math.abs(k)+rnd()*55,597-46*k*k],55,i%2?ice:white)
 }
 for(let s of [-1,1]){
  for(let i=0;i<9;i++){
   const z=255-i*91,y=950+33*sin(i*1.5),w=201+21*cos(i*.84)
   tuft([s*(w-48),y,z+138],[s*w,y-56,z],[s*(w+55),y-165-rnd()*71,z-149],65,i%3?coal:slate,Y)
  }
 }
 const tailPath=[[0,873,-550,83],[22,876,-736,98],[63,836,-923,119],
  [91,796,-1048,126],[123,793,-1208,114],[145,852,-1320,76],[137,949,-1387,9]]
 // The brush is swept backwards, so its skin weights run in reverse Z.
 blend(tip,tail,'z',-1120,-865)
 sweep(tailPath,coal,19,13,X,(p,a)=>{if(p.z< -1237)a.tint=ice})
 for(let j=0;j<16;j++){
  const i=1+Math.floor(j/4),[x,y,z,r]=tailPath[i],dx=cos(j*1.7),dy=sin(j*1.7)
  tuft([x+dx*r*.54,y+dy*r*.54,z+52],[x+dx*r,y+dy*r,z],
   [x+dx*r*1.29,y+dy*r*1.2+(i===4?90:-41),z-155],46,i===4?ice:j%2?slate:coal,[-dy,dx,0])
 }

 rigid(head)
 const skullStart=kit.indices.length
 sweep([[0,1162,687,114,105],[0,1179,783,193,174],[0,1174,867,216,178],
  [0,1168,956,194,147],[0,1157,1019,146,102],[0,1144,1079,101,68],
  [0,1138,1171,111,65],[0,1148,1219,70,42]],white,23,22,X,
  (p,a)=>{a.shade=.59+.48*smooth(p.y,1037,1230)})
 const skullEnd=kit.indices.length
 // Lower lip, palate and tongue are separated so the mouth has depth
 // throughout the transition from a snarl to a fully open howl.
 sweep([[0,1093,910,112,33],[0,1089,1022,113,24],[0,1085,1150,87,19],[0,1092,1203,47,13]],0x3b1724,11,14)
 blend(jaw,head,'y',1058,1091)
 kit.loft([[1044,76,38,1015],[1059,90,41,1019],[1073,96,47,1022],
   [1089,98,45,1018],[1101,91,43,1021]],0x270d1b,16,null,true)
 rigid(jaw)
 sweep([[0,1092,880,104,61],[0,1050,970,106,47],[0,1031,1071,83,36],
  [0,1033,1150,76,30],[0,1045,1187,46,19]],ice,14,14)
 sweep([[0,1084,928,89,47],[0,1066,1022,93,27],[0,1054,1122,75,23],[0,1061,1187,47,11]],0x270e1c,11,14)
 sweep([[0,1090,970,51,15],[0,1080,1034,60,18],[0,1074,1083,55,17],
  [0,1079,1139,30,12]],0x98314a,10,12,X,(p,a)=>{a.shade=.38+.67*smooth(p.z,1019,1127)})
 sweep([[0,1092,1041,1],[0,1093,1081,2],[0,1092,1121,1]],0x5a1527,8,6)
 for(let s of [-1,1]){
  rigid(head)
  const ear=joint(head,'Pinna '+s,144*s,1265,811)
  ears.push({s,ear})
  blend(head,ear,'y',1262,1318)
  sweep([[s*117,1240,814,98,64],[s*152,1330,794,94,55],[s*194,1425,771,59,38],
   [s*234,1504,751,28,19],[s*253,1541,735,3,3]],ice,10,13)
  sweep([[s*155,1315,846,62,17],[s*187,1384,824,53,14],
   [s*215,1442,805,31,9],[s*243,1514,764,1,1]],slate,8,10)
  for(let i=0;i<4;i++)tuft([s*(116+i*22),1302,840],[s*(135+i*23),1326,854],
   [s*(163+i*23),1362+16*rnd(),847],18,white)
  rigid(head)
  // Fanned cheek fur sweeps back to the black ruff.
  for(let i=0;i<9;i++){
   const y=1294-i*32,z=873+55*sin(i*.47),end=313-7*i+64*rnd()
   tuft([s*130,y,z+49],[s*211,y-13,z],
    [s*end,y+51-i*19+39*rnd(),z-115-86*rnd()],48,i%4===0?ice:white,Y)
  }
  for(let i=0;i<3;i++){
   const y=1178-i*34
   tuft([s*117,y,1001],[s*166,y-9,971],[s*234,y+31,902],21,i===1?slate:grey,Y)
  }
  // Deep, upswept eye sockets with a gold outer wedge, luminous red
  // iris, black pupil and a displaced specular pinpoint.
  const eye=(profile,tint)=>sweep(profile.map(([x,...v])=>[s*x,...v]),tint,10,11,Y)
  eye([[33,1185,1069,1,1],[70,1202,1056,25,19],[117,1227,1021,36,19],
    [152,1252,981,19,11],[188,1289,928,1,1]],ink)
  eye([[51,1196,1075,1,1],[83,1210,1063,17,13],[113,1227,1040,22,12],
    [139,1244,1011,12,10],[161,1267,979,1,1]],0xffae24)
  eye([[77,1211,1073,2,1],[91,1216,1068,18,14],[108,1225,1055,21,17],
    [126,1235,1037,1,1]],0xff3419)
  eye([[94,1218,1081,1,1],[100,1222,1079,15,5],[106,1225,1074,1,1]],ink)
  oval(s*94,1229,1085,4,4,3,0xffffd3)
  eye([[20,1198,1070,2,2],[54,1225,1054,18,13],[114,1263,1011,22,19],
    [171,1302,935,26,19],[229,1320,864,2,2]],ice)
  eye([[48,1184,1064,2,3],[98,1187,1047,5,5],[155,1211,991,1,1]],grey)
  eye([[106,1164,1044,1,1],[160,1145,1002,11,9],[212,1168,968,2,2]],slate)
  eye([[124,1141,1029,2,2],[155,1114,1001,8,6],[182,1110,971,1,1]],grey)
  // Curled upper lip and two rows of tapering canines.
  sweep([[s*109,1097,947,13],[s*98,1095,1035,28],[s*79,1112,1148,39],
   [s*41,1117,1216,34],[s*3,1123,1223,18]],white,12,11)
  for(let i=0;i<7;i++){
   const x=s*(97-27*i/6),z=986+30*i,r=i===5?17:10,h=i===5?74:23+i
   sweep([[x,1093,z,r],[x,1078,z,r*.88],[x*.97,1090-h,z-h*.23,.35]],ivory,5,7)
  }
  rigid(jaw)
  for(let i=0;i<6;i++){
   const x=s*(87-24*i/5),z=996+i*31,r=i===5?12:9,h=i===5?49:22
   sweep([[x,1060,z,r],[x,1072,z,r*.82],[x*.92,1064+h,z-9,.25]],ivory,4,7)
  }
 }
 rigid(head)
 for(let i=-3;i<=3;i++){
  const x=i*16,z=1198-1.65*i*i
  sweep([[x,1091,z,10],[x,1076,z,7],[x,1063+Math.abs(i)*2,z-3,1]],ivory,4,7)
 }
 // Nasal plane and the short folds running up the bridge of the muzzle.
 sweep([[0,1121,1224,18,19],[0,1141,1228,51,31],[0,1170,1225,65,37],
  [0,1198,1215,47,24],[0,1206,1202,14,11]],ink,10,16)
 for(let s of [-1,1]){
  oval(31*s,1157,1257,15,10,5,0x030308)
  for(let i=0;i<3;i++){
   const z=1197-i*48
   sweep([[s*5,1198+i*6,z+9,1],[s*31,1202+i*6,z,5],[s*67,1188+i*6,z-16,1]],grey,6,6,Y)
  }
 }
 // Project the triangle and its three lacquer-red seals onto the actual
 // brow. They must stay flush even in the side view of the howl.
 function brow(x,y){
  const p=kit.points,ind=kit.indices
  x*=.001;y*=.001
  let front=0
  for(let i=skullStart;i<skullEnd;i+=3){
   const a=3*ind[i],b=3*ind[i+1],c=3*ind[i+2]
   const u=p[b]-p[a],v=p[b+1]-p[a+1],U=p[c]-p[a],V=p[c+1]-p[a+1],det=u*V-v*U
   if(Math.abs(det)<1e-12)continue
   const e=((x-p[a])*V-(y-p[a+1])*U)/det,f=((y-p[a+1])*u-(x-p[a])*v)/det
   if(e>=-1e-6&&f>=-1e-6&&e+f<1.000001)front=max(front,p[a+2]+e*(p[b+2]-p[a+2])+f*(p[c+2]-p[a+2]))
  }
  return front*1000
 }
 const seals=[[0,1321],[-46,1273],[46,1273]]
 for(let i=0;i<3;i++){
  const [x,y]=seals[i],[X1,Y1]=seals[(i+1)%3]
  const line=[]
  for(let j=0;j<=10;j++){
   const px=x+(X1-x)*j/10,py=y+(Y1-y)*j/10
   line.push([px,py,brow(px,py)+1.2,2.4])
  }
  sweep(line,ink,14,6,Y)
  kit.rows(5,18,(row,t)=>{
   const r=[.01,7,11.4,12.1,16][row],px=x+cos(t)*r,py=y+sin(t)*r
   kit.vertex(new T.Vector3(px,py,brow(px,py)+4.5-.11*r),[0xff3419,0xef2936,0xc01027,ink,ink][row])
  },true)
 }

 // Shoulders, elbows, wrists and individual splayed toes. The knee of
 // each hind leg folds in the opposite direction from the elbow.
 for(const fore of [true,false])for(const side of [-1,1]){
  const x=side*(fore?195:165),id=(fore?'Fore ':'Hind ')+side
  const a=joint(body,id+'upper',x,fore?855:817,fore?388:-496)
  const b=joint(a,id+'lower',x,fore?515:496,fore?250:-278)
  const c=joint(b,id+'foot',x,146,fore?444:-533)
  const A=hypot(a.y-b.y,a.z-b.z),B=hypot(b.y-c.y,b.z-c.z)
  legs.push({a,b,c,A,B,fore,side,alpha:atan2(b.z-a.z,a.y-b.y),beta:atan2(c.z-b.z,b.y-c.y)})
  rigid(a)
  const r=fore?130:159
  sweep([[x,a.y+145,a.z,49,77],[x,a.y+17,a.z,r,r*1.23],
   [x,(a.y+b.y)*.5,(a.z+b.z)*.5,r*.84,r*.98],[x,b.y,b.z,82,91],
   [x,b.y-37,b.z,45,56]],coal,13,13)
  for(let i=0;i<4;i++){
   const u=i/4,z=a.z+(b.z-a.z)*u
   tuft([x,a.y+86-258*u,z-71],[x+side*62,a.y+16-258*u,z-132],
    [x+side*113,a.y-127-258*u,z-164],49,i%2?slate:coal)
  }
  rigid(b)
  sweep([[x,b.y+61,b.z,51],[x,b.y,b.z,81],[x,b.y-115,b.z+(c.z-b.z)*.33,67],
   [x,233,c.z-(c.z-b.z)*.19,47],[x,146,c.z,55]],coal,10,11)
  rigid(c)
  kit.loft([[6,55,75,c.z+54,x],[18,78,103,c.z+54,x],[45,88,112,c.z+48,x],
   [74,83,103,c.z+37,x],[101,73,85,c.z+24,x],[133,59,68,c.z+8,x],
   [169,49,52,c.z,x]],fore?ice:slate,14,null,true)
  for(let i=0;i<4;i++){
   const o=i-1.5,x0=x+o*44,z=c.z+125-o*o*12
   oval(x0,49,z,28,43,62,fore?white:slate)
   sweep([[x0,58,z+34,14],[x0+o*3,51,z+61,14],[x0+o*6,19,z+86,1]],ink,5,7)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(kit.points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(kit.colors,3))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(kit.weights,4))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(kit.skin,4))
 geo.setIndex(kit.indices)
 geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float rim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
   float eye=step(.97,vColor.r)*(1.-step(.53,vColor.g));
   outgoingLight+=diffuseColor.rgb*(.17+eye*mix(2.7,.85,smoothstep(.1,.4,vColor.g)))+rim*vec3(.046,.064,.102);
   #include <opaque_fragment>`)
 }
 const animal=new T.SkinnedMesh(geo,mat)
 animal.name='玉犬・渾'
 animal.add(body.node)
 animal.bind(new T.Skeleton(bones))
 animal.boundingSphere=new T.Sphere(new T.Vector3(0,.86,0),2.2)
 geo.addEventListener('dispose',()=>animal.skeleton.dispose())
 parent.add(animal)
 const cut=clawMarks(parent)
 return function animate(t,cheap){
  t=max(0,min(1,t))
  const pulse=(a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d))
  const snarl=pulse(.036,.155,.341,.444),howl=pulse(.155,.293,.312,.417)
  const load=pulse(.328,.439,.449,.536),spring=pulse(.436,.538,.551,.666)
  const air=pulse(.46,.608,.766,.949),land=pulse(.833,.932,.953,1.074)
  const run=pulse(.448,.532,.872,.984),stride=(t-.46)*PI*7.9
  const bob=sin(stride)*run
  const pitch=.056+.125*load-.15*spring+.069*land-.055*howl+.048*bob
  const y=807-47*snarl-144*load+112*spring+119*air-121*land+41*bob
  const z=-116*load+87*spring+35*bob
  body.node.position.set(0,y*.001,z*.001)
  body.node.rotation.x=pitch
  neck.node.rotation.x=.078+.093*snarl-.37*howl+.107*load+.049*bob
  head.node.rotation.set(-.084-.179*snarl-.21*howl+.091*load-.143*run+.031*sin(55*t)*snarl,
    .115*cos(t*15)+.096*bob,-.053*sin(t*20)-.085*bob)
  jaw.node.rotation.x=.062+.427*snarl+.195*howl+.024*snarl*sin(92*t)+run*(.249+.143*cos(stride))
  for(const {s,ear} of ears){
   ear.node.rotation.x=-.145-.225*snarl-.53*run+.114*sin(33*t+s)
   ear.node.rotation.z=-s*(.097+.19*snarl+.128*run)
  }
  tail.node.rotation.set(.107+.237*snarl-.302*air+.143*sin(16*t),.255*sin(13*t),0)
  tip.node.rotation.set(.16*sin(16*t-1.1),.23*sin(13*t-.78),0)
  for(const {a,b,c,A,B,fore,side,alpha,beta} of legs){
   const baseY=y+(a.y-834)*cos(pitch)-a.z*sin(pitch)
   const baseZ=z+(a.y-834)*sin(pitch)+a.z*cos(pitch)
   const gait=stride+(side<0?1.46:0)+(fore?0:PI),reach=cos(gait)
   const wind=fore?pulse(.474,.55,.57,.723):0
   const slash=fore?pulse(.542,.614,.671,.845):0
   const turn=fore?pulse(.63,.719,.772,.906):0
   const stroke=side>0?slash:turn
   const lift=side>0?wind:slash
   const targetY=146+run*(181+max(0,sin(gait))*218)+air*112+lift*412+stroke*133
   const targetZ=c.z+side*(fore?51:34)+run*reach*284+
    (fore?air*251+stroke*457+lift*127:-spring*305-air*166)
   const dy=baseY-targetY,dz=targetZ-baseZ
   const d=min(A+B-.1,max(Math.abs(A-B)+.1,hypot(dy,dz)))
   const aim=atan2(dz,dy),sign=fore?-1:1
   const upper=aim+sign*acos((A*A+d*d-B*B)/(2*A*d))
   const lower=aim-sign*acos((B*B+d*d-A*A)/(2*B*d))
   a.node.rotation.set(alpha-upper-pitch,side*(lift*.27-stroke*.33),side*.023)
   b.node.rotation.x=beta-lower-pitch-a.node.rotation.x
   c.node.rotation.x=run*(fore?-.62+.22*reach:.49+.17*reach)-.47*lift-pitch-a.node.rotation.x-b.node.rotation.x
  }
  cut(t,cheap)
 }
}

// Two opposing sweeps. Each ribbon has a sharp leading tip, a bright
// narrow core and a feathered trailing edge. One shared transparent pass.
function clawMarks(parent){
 const points=[],uvw=[],indices=[],n=22
 for(let pass=0;pass<2;pass++)for(let k=-1;k<=1;k++){
  const side=pass?-1:1
  for(let i=0;i<=n;i++){
   const u=i/n
   const x=side*(.83-u*1.55+.116*sin(u*PI)+.094*k)
   const y=1.51-u*1.24+.054*sin(u*PI)-.096*k
   const z=1.067+.402*sin(u*PI)+.05*pass-.016*k
   const w=.052*sin(u*PI)
   const a=points.length/3
   for(const v of [-1,1]){
    points.push(x+side*v*w,y-v*w,z)
    uvw.push(u,v,.56+pass*.117+.006*k)
   }
   if(i)indices.push(a-2,a-1,a,a,a-1,a+1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('trace',new T.Float32BufferAttribute(uvw,3))
 g.setIndex(indices)
 const time={value:0}
 const m=new T.ShaderMaterial({
  uniforms:{time},side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,
  depthWrite:false,forceSinglePass:true,
  vertexShader:`attribute vec3 trace; varying vec3 v;
    void main(){v=trace;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time; varying vec3 v;
    void main(){
      float age=(time-v.z)-v.x*.095;
      float fade=smoothstep(-.012,.002,age)*(1.-smoothstep(.013,.128,age));
      float line=1.-abs(v.y);
      gl_FragColor=vec4(mix(vec3(.18,.45,.98),vec3(1.85,1.9,2.1),smoothstep(.53,.83,line)),line*fade);
    }`
 })
 const mesh=new T.Mesh(g,m)
 mesh.name='爪痕'
 mesh.visible=false
 mesh.renderOrder=6
 parent.add(mesh)
 return (t,cheap)=>{
  time.value=t
  mesh.visible=t>.541&&t<(cheap?.861:.91)
 }
}
