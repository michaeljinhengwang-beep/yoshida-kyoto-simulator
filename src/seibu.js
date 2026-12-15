// The long, east-facing elevation looks out on the gravel performance yard.
// Local +X follows the ridge to the north, +Z points to the student courtyard.
import * as T from 'three'
import {kawara} from './kawara.js'
import {rng} from './space.js'
import {blackPines} from './kuromatsu.js'
const {cos,sin,PI,abs,hypot,atan2,pow,round,floor}=Math,Q=PI/2,both=[-1,1]

function paintStars(c,f,base,rise,bend,depth){
 // Paint on the tiles, rather than a world-facing card. Project an alternating
 // 10-point loop onto the steep upper area of the tiled roof.
 const vertices=[],indices=[],step=PI/5
 function vertex(x,z){
  let y=base+rise*pow(1-z/depth,bend)+.074
  vertices.push(x,y,z)
  return vertices.length/3-1
 }
 for(let n of [-1,0,1]){
  const x0=n*2.658-2.549, z0=4.463
  let center=vertex(x0,z0)
  for(let j=0;j<10;j++){
   let len=j%2?.469:1.174
   vertex(x0+sin(j*step)*len,z0-cos(j*step)*len*.978)
   indices.push(center,center+1+(j+1)%10,center+1+j)
  }
 }
 const star=new T.BufferGeometry()
 star.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 star.setIndex(indices);star.computeVertexNormals()
 c.mesh(star,0xe4bd48,...f.v(0,0,0),f.a)
}

export function seibu(c,t){
 const {frame,kit,owned,parking,occlude,ash,marble,paving,oak,tree,glass}=t
 const angle=Q-.2127,f=frame(-293.564,-160.053,angle),r=rng(1542)
 const ivory=c.mat('plaster',0xd2c6ad),ebony=c.mat('darkwood',0x41352b)
 const board=c.mat('planks',0x634c39),claret=c.mat('wood',0x773c2b)
 const dusty=c.mat('concrete',0x9f907d),brown=c.mat('darkwood',0x674d35)
 const teal=c.mat('wood',0x38515c),yellow=c.mat('wood',0xa0761a)
 const boardwalk=c.mat('planks',0x786e62)
 const slate=0x464849,iron=0x635748,dark=0x262624
 const paint=[0x4d6370,0x425560,0x33434e,0x3e545e,0x556367,0x6b6b60,0x485354]
 const siding=[0x89765d,0x625341,0x645445,0x746356,0x4b433d]
 // Eighty-year-old timber rails and cladding boards have different
 // lengths and wear along their lower ends.
 function slats(g,w,y,h,col,d=.036,step=.155){
  let n=round(w/step),a=w/n
  for(let i=0;i<n;i++){
   let x=(i+.5)*a-w*.5,m=col[floor(r()*col.length)]
   g.b(x,y+r()*.011,0,a-.006,h-r()*.021,d*(1+r()*.361),m)
   if(r()<.176)g.b(x-.021,y-.331*h,.027,.026,.223*h,.009,0x746958)
  }
 }
 function mass(x,z,w,d,h,m){
  f.b(x,h/2,z,w,h,d,m)
  f.bl(x,z,w,d);f.rect(x,z,w,d,'#99755d')
  occlude(f,x,.072,z,w+3.296,d+3.581)
 }
 // Main hall, smaller rear projection, ticket booth and storage wings.
 mass(.229,.372,38.49,18.33,5.284,ivory)
 mass(.462,-10.385,25.027,3.491,4.187,ebony)
 mass(.671,-13.133,10.782,2.323,3.63,board)
 mass(-13.492,11.652,11.558,5.387,3.534,board)
 mass(-.052,11.039,14.963,3.766,4.217,ivory)
 // Round rolls, multiple steps of underside trim, grey hooked ridge caps.
 const base=5.491,rise=9.432,bend=1.136,R=f.sub(.19,.215)
 kawara(c,R,41.817,21.887,base,rise,{hip:10.477,bend,curve:.193,edge:.293,tile:0x636671,cap:0x515252,wood:ebony,pitch:.291,segments:8})
 paintStars(c,R,base,rise,bend,10.9435)
 function lean(g,w,from,to,y,Y,m,pitch=.283){
  let h=Y-y,l=hypot(to-from,h),a=atan2(-h,to-from),z=(from+to)/2
  g.b(0,(Y+y)/2,z,w,.174,l,m,0,0,a)
  const n=round(w/pitch)
  for(let j=0;j<=n;j++){
   let x=(j/n-.5)*w
   g.beam([x,y+.083,from],[x,Y+.083,to],.059,slate,6)
   if(j%2===0)g.b(x,(Y+y)/2-.157,z,.089,.186,l-.031,ebony,0,0,a)
  }
  g.b(0,Y-.171,to,w+.105,.264,.224,brown)
  g.b(0,Y-.059,to+.15,w+.189,.095,.119,iron)
  for(let s of both)g.b(s*(w/2+.011),(Y+y)/2-.079,z,.12,.36,l+.054,ebony,0,0,a)
 }
 lean(f.sub(0,0,PI),26.574,8.889,13.438,6.235,3.936,dusty)
 lean(f.sub(.626,0,PI),12.046,12.383,15.052,4.533,3.336,dusty)
 lean(f.sub(-13.739,0),13.581,9.221,15.421,6.078,3.34,slate)
 lean(f.sub(-.143,0),15.985,9.265,14.096,6.191,4.143,slate)
 const under=0x382e27
 for(let a of [0,PI,-Q,Q]){
  let w=abs(a)===Q?18.33:38.49,depth=abs(a)===Q?19.245:9.165
  let g=f.sub(.229,.372,a).sub(0,depth)
  g.b(0,.305,.023,w+.04,.55,.152,dusty)
  g.b(0,4.861,.062,w+.08,.113,.129,ebony)
  g.b(0,5.152,.532,w+.127,.229,1.163,under)
  for(let y of [1.462,3.481,4.337])g.b(0,y,.039,w+.02,.117,.118,a?ebony:teal)
  let bays=round(w/2.8)
  for(let i=0;i<=bays;i++){
   let x=i*w/bays-w/2
   g.b(x,2.846,.063,.145,4.628,.15,a?ebony:teal)
   if(i===bays)continue
   let v=g.sub(x+w/(2*bays),.101),span=w/bays-.16
   if(!a&&x<6.667)continue
   if(!a||i%3!==2){
    v.b(0,2.498,0,span,1.879,.042,under)
    let open=r()<.44
    for(let j of both){
     let splint=r()
     v.b(j*.25*span,2.492,.043,.488*span,1.897,.043,open?glass[i%3]:splint<.24?claret:splint<.68?board:brown)
     v.b(j*.25*span,3.88,.022,.483*span,.629,.053,glass[(i+1)%3])
    }
    v.b(0,2.895,.092,.068,2.721,.088,ebony)
    v.b(0,1.478,.051,span+.145,.098,.236,dusty)
   }
   if(!a){
    slats(v,span,1.017,.787,paint)
    for(let j=0;j<12;j++)v.b((j-5.5)*.081*span,.478,.058,.063,.281,.076,0x54504a)
    v.b(0,.623,.023,span,.075,.111,teal)
   }else v.b(0,1.011,.013,span,.797,.077,board)
  }
  for(let j=0;j<round(w/.408);j++){
   let x=j*.408-w/2+.121
   g.b(x,5.177,.793,.091,.131,1.826,ebony,0,0,.396)
  }
 }
 // Timber arcade with a recessed ochre sliding door, ticket windows,
 // eave struts and a low planked stoop.
 const entry=f.sub(-.147,12.93)
 entry.b(0,1.809,.017,6.036,3.572,.136,0x201e1c)
 entry.b(0,.163,.296,6.43,.194,.775,dusty)
 entry.b(0,.123,.846,6.92,.123,.395,ash)
 for(let s of both){
  let g=entry.sub(s*4.921,.003)
  g.b(-3.484*s,1.45,.109,2.781,2.478,.046,yellow)
  for(let k=0;k<5;k++)g.b(s*(-4.51+.505*k),1.425,.14,.023,2.379,.031,0x8e6519)
  g.b(-4.63*s,1.391,.214,.041,.31,.066,0x382c17)
  g.b(-3.459*s,2.771,.112,2.94,.314,.059,under)
  for(let x of [-1.997,2.103]){
   g.b(x,1.96,.084,.217,3.734,.218,ebony)
   g.b(x,3.573,.311,.294,.263,.865,brown)
  }
  g.b(0,1.047,.023,3.882,.811,.083,ebony)
  slats(g.sub(0,.067),3.805,1.031,.77,s===1?paint:siding)
  g.b(0,2.413,.058,3.796,1.806,.098,s===1?under:ivory)
  g.b(0,1.447,.122,3.994,.105,.348,ebony)
  g.b(0,3.403,.099,4.131,.183,.147,ebony)
  if(s===1){
   g.b(.03,2.34,.141,2.131,1.384,.056,0xa47a2d)
   for(let j of [-1,1])g.b(1.478*j,2.389,.145,.714,1.667,.088,board)
   g.b(.773,1.734,.237,.593,.434,.077,0x302819)
   g.b(.793,1.744,.298,.508,.364,.056,yellow)
  }else{
   g.b(.153,2.447,.127,2.65,1.328,.042,0xcfbea0)
   g.text('西 部 講 堂',.117,2.681,.159,2.373,.486,'#352f2a')
   g.text('SEIBU    •    KŌDŌ',.163,2.185,.16,1.797,.199,'#824330')
  }
 }
 entry.b(0,3.752,.23,14.984,.317,.316,ebony)
 for(let j of [-1,0,1])entry.b(j*.524,3.092,.201,.45,.235,.085,0x423628)
 for(let s of both){
  let g=entry.sub(7.473*s,-1.504,s*Q)
  g.b(0,2.992,.051,3.334,.152,.133,ebony)
  g.b(0,3.685,.046,3.334,.178,.144,ebony)
  g.b(0,1.091,.081,3.427,1.694,.196,ebony)
  g.b(0,2.101,.122,2.043,1.431,.114,0x9d741f)
  g.b(0,1.321,.19,3.449,.146,.255,ebony)
  slats(g.sub(0,.184),3.098,.812,.985,paint)
  g.b(0,4.196,.083,2.848,.614,.114,ivory)
  g.b(0,4.349,.112,3.12,.179,.132,brown,0,.39*s)
 }
 // Boarded store room, a loading platform, drainpipes and crates.
 let store=f.sub(-13.473,14.357)
 store.b(0,2.097,.013,11.667,2.246,.075,under)
 for(let j=-3;j<=3;j++){
  let g=store.sub(j*1.623,.052)
  g.b(-.802,1.853,.086,.135,3.025,.16,ebony)
  g.b(0,1.934,.071,1.545,2.333,.08,j<0?teal:board)
  g.b(0,3.031,.073,1.533,.239,.077,under)
 }
 let porch=f.sub(14.121,10.482)
 porch.b(0,.864,.002,5.491,.193,1.871,boardwalk)
 porch.bl(0,0,5.539,1.931)
 for(let j=0;j<3;j++)porch.b(-2.883-.265*j,.697-.214*j,0,.273,.116,1.663,boardwalk)
 porch.bl(-3.147,0,.865,1.723)
 for(let j=-2;j<=2;j++)for(let h of both){
  porch.b(j*1.296,.415,.857*h,.142,.832,.141,ebony)
  if(h>0){
   porch.b(j*1.296,1.4,.919,.109,1.026,.127,brown)
   if(j<2)for(let i=1;i<7;i++)porch.b(j*1.296+.185*i,1.4,.919,.047,.837,.069,brown)
  }
 }
 for(let j of [1.046,1.944])porch.b(0,j,.919,5.481,.092,.093,brown)
 for(let x of [10.34,18.681]){
  f.cy(x,2.423,9.911,.065,.067,4.667,iron,8)
  f.beam([x,4.746,9.911],[x,5.161,11.07],.063,iron)
  for(let h of [1.069,3.937])f.b(x,h,9.759,.074,.081,.413,iron)
 }
 f.b(13.451,5.163,11.017,13.763,.147,.159,iron)
 for(let j=0;j<11;j++){
  let g=j<5?f.sub(8.163+(j%3)*.59,10.846+floor(j/3)*.547,r()*.264):f.sub(-7.594-j*.494,15.329+r()*.8,r()*.522)
  for(let k=0;k<(j%4)+1;k++){
   let y=.219+.32*k
   g.b(0,y,0,.451,.286,.419,j%3?0x937152:0x495862)
   for(let dy of [-.105,.105])g.b(0,y+dy,0,.49,.032,.476,j%3?0x71482c:0x34393b)
   g.b(0,y+.03,.217,.201,.049,.026,dark)
  }
  g.bl(0,0,.469,.434)
 }
 // Gravel, edge weeds, equipment rails and mobile barriers.
 const lot=[[-19.7,12.178],[7.493,12.333],[7.553,8.92],[20.526,9.376],[20.62,27.314],[17.447,45.13],[14.531,58.083],[8.743,62.564],[-13.821,62.865],[-20.473,58.743],[-22.456,25.52]]
 t.polygon(lot.map(p=>f.p(...p)),.051,c.mat('gravel',0x9d9b90))
 const pine=blackPines(c,owned)
 pine(...f.v(-9.16,.031,17.447),11.588,421,1.456,.29)
 for(let [x,z,h] of [[-19.211,17.563,10.45],[-17.728,20.635,7.334],[-18.598,34.522,10.488],[-18.833,52.061,12.578],[-16.564,58.694,8.061],[-22.743,1.465,10.783],[-21.554,-11.467,9.882],[11.314,58.724,9.043]])tree(...f.p(x,z),h,x<0?'keyaki':'ginkgo')
 for(let i=0;i<41;i++){
  const x=i<12?8.207+r()*10.719:-10.018-r()*9
  c.bush(...f.v(x,.119,x<0?15.095+r()*1.377:9.943+r()*.374),.16+r()*.376,.204+r()*.223,.311,0x646b43)
 }
 for(let j=0;j<92;j++){
  const x=-18.928+r()*31.12,z=15.473+r()*36.133
  let a=r()*.071
  f.b(x,.061,z,a*2.326,.016+r()*.026,a,r()<.479?0x726a63:0x928374,r()*PI)
 }
 const rail=0xd4d2c6
 function movable(g,w,long=false){
  for(let s of both){
   let X=w*.5*s
   g.b(X,.148,0,.363,.194,.58,dusty)
   g.cy(X,.592,0,.026,.026,.947,rail,7)
   g.beam([X,1.037,0],[X-s*.092,1.137,0],.028,rail)
  }
  for(let h of [.43,1.136])g.b(0,h,0,w-(h<.9?0:.16),.056,.052,rail)
  const n=long?2:8
  for(let j=1;j<n;j++)g.cy(w*(j/n-.5),.785,0,.014,.014,.69,rail,5)
  g.bl(0,0,w+.185,.239)
  occlude(g,0,.076,0,w+.757,.796)
 }
 for(let [x,z,a] of [[4.351,18.219,.058],[5.28,20.641,-Q-.062],[5.28,24.733,-Q+.039],[5.37,27.307,-Q-.025],[5.42,31.512,-Q+.064],[5.396,33.773,-Q-.061],[5.416,39.33,-Q],[-8.5,25.878,-Q],[-8.272,34.327,-Q-.015],[-8.422,39.21,-Q+.081],[-8.268,46.62,-Q]])movable(f.sub(x,z,a),x<0?3.351:1.93,x<0)
 for(let j=0;j<5;j++){
  let g=f.sub([-6.266,-4.688,3.727,6.767,4.716][j],[17.29,17.083,15.659,15.259,38.48][j],r())
  g.b(0,.094,0,.413,.063,.414,dark);g.cy(0,.412,0,.027,.166,.657,0xb93425,9)
  g.cy(0,.437,0,.081,.106,.104,0xe4e1ce,9)
  g.bl(0,0,.307,.298)
 }
 // Keep the main sightline from the south-east path clear.
 for(let [x,z,a,k,m] of [[12.943,18.537,-Q+.04,1,0],[12.796,21.322,-Q-.068,0,1],[12.747,28.57,-Q+.018,2,3],[12.401,31.54,-Q+.174,0,10],[-14.483,23.31,.174,2,2],[-14.261,27.842,Q+.193,1,4]])parking.car(f.sub(x,z,a),k,m)
 kit.light(f.sub(-10.452,36.883,1.6),1.373,6.94)
 for(let j of [-1,1])kit.upright(f.sub(j*2.264,15.126),.721,0)
 f.spot('seibu','西部讲堂 · 三颗星',-.097,1.535,14.517,'木梁下方是旧讲堂的演出入口。从碎石广场回望，瓦面上能看到并排的三颗星。沿北侧的通道绕过社团楼就能到泳池。','参观',3.049)
 return ['西部讲堂',...f.p(-4.378,46.712),-angle+.121,.146]
}
