import * as T from 'three'
import {rng} from './space.js'
import {kawara} from './kawara.js'
const {PI,sin,cos,abs,hypot}=Math,Q=PI*.5,both=[-1,1]
// Yoshida Izumidono is a group of connected wood buildings between
// the outdoor pool and the west auditorium. Only the garden is accessible.
export function izumidono(c,tools){
 const {frame,owned,tree,ash,marble,granite,cream,pine,glass,lights,occlude}=tools
 const A=-.246,F=frame(-328.429,-200.585,A)
 const sumi=c.mat('darkwood',0x32271e),wood=c.mat('wood',0x573522),slats=c.mat('wood',0x63402c)
 const ink=c.mat('plaster',0x302b27),dark=0x312b26,plaster=c.mat('plaster',0xeee9dc)
 const shale=c.mat('stone',0x645f55),rock=c.mat('stone',0x736f64),warm=0xc79c65
 const linen=c.mat('plaster',0xbcb7a1),bronze=c.mat('copper',0x4e5046)
 const r=rng(769291)
 function house(f,w,d,h,upper=0){
  f.b(0,.297,0,w+.047,.583,d+.06,shale)
  f.b(0,.276+h*.5,0,w,h-.536,d,plaster)
  f.b(0,.714,0,w+.09,.606,d+.068,sumi)
  f.bl(0,0,w+.023,d+.029)
  f.rect(0,0,w,d,'#805843')
  for(let s of both){
   f.b(0,h-.187,0,w+.226,.211,d+.231,sumi)
   for(let side of [f.sub(0,s*d*.5,s>0?0:PI),f.sub(s*w*.5,0,s*Q)]){
     let len=side.a===f.a+(s>0?0:PI)?w:d
     side.b(0,1.074,.062,len,.121,.175,wood)
     side.b(0,2.973,.062,len,.167,.154,sumi)
     side.b(0,.447,.034,len,.167,.117,wood)
     for(let i=0,n=Math.round(len/1.882);i<=n;i++)side.b(len*(i/n-.5),h*.511,.048,.139,h-.361,.163,sumi)
     if(upper)side.b(0,upper,.049,len+.26,.317,.224,wood)
   }
  }
 }
 function lattice(f,w,bottom,top,n,tone){
  const y=(bottom+top)/2,h=top-bottom
  f.b(0,y,.086,w,h,.141,sumi)
  for(let i=0;i<n;i++){
   const dx=w/n,x=(i+.5)*dx-w/2
   f.b(x,y,.189,dx-.087,h-.152,.049,tone==='glass'?glass[i%3]:tone==='dark'?ink:linen)
   f.b(x-dx/2,y,.232,.065,h,.13,wood)
   if(tone!=='glass'){
    let t=tone==='dark'?7:4
    for(let j=1;j<t;j++)f.b(x+dx*(j/t-.5),y,.256,.032,h-.121,.047,slats)
    for(let j=1;j<5;j++)f.b(x,bottom+j*h/5,.265,dx,.026,.049,wood)
   }else{
    f.b(x,bottom+.414,.23,dx,.081,.044,wood)
    f.b(x,y+.475,.24,dx,.037,.051,sumi)
   }
  }
  for(let y of [bottom,top])f.b(0,y,.235,w+.146,.115,.137,wood)
 }
 function eave(f,w,y,run,steep=.238){
  const d=run/cos(steep)
  f.b(0,y,.5*run,w,.151,d,c.mat('tile','#4b5051'),0,0,steep)
  f.b(0,y-.53*run*steep,run,w+.029,.129,.118,sumi)
  f.b(0,y-.53*run*steep+.076,run+.056,w+.062,.071,.116,bronze)
  for(let i=0,n=Math.round(w/.323);i<=n;i++){
    const u=(i/n-.5)*(w-.137)
    f.b(u,y-.127,.426*run,.063,.108,d*.941,wood,0,0,steep)
    f.beam([u,y+.074+.5*run*steep,0],[u,y+.074-.5*run*steep,run],.05,0x43494e,5)
  }
 }
 const wing=F.sub(-6.618,0)
 house(wing,9.486,10.39,3.568)
 const south=wing.sub(0,5.194)
 const front=wing.sub(-4.736,0,-Q)
 const tall=wing.sub(-.844,1.721)
 tall.b(0,4.958,0,9.233,3.557,7.561,plaster)
 tall.b(0,3.853,0,9.356,.672,7.653,sumi)
 tall.b(0,6.591,0,9.44,.223,7.713,wood)
 kawara(c,tall,10.94,9.576,6.782,1.674,{hip:1.43,curve:.073})
 kawara(c,wing.sub(0,-3.576),11.176,4.442,3.517,.831,{hip:1.171})
 for(let s of both){
  const side=tall.sub(0,s*3.796,s>0?0:PI)
  lattice(side,8.697,4.075,6.119,8,'glass')
  for(let i=-2;i<=2;i++)side.b(2.194*i,5.087,.293,.182,3.181,.179,sumi)
  side.b(0,4.023,.411,9.691,.188,.864,wood)
  if(s===1){
   side.b(0,4.794,.656,9.442,.123,.133,sumi)
   for(let i=-22;i<=22;i++)side.b(i*.207,4.417,.647,.061,.711,.065,wood)
  }
 }
 for(let s of both){
  let e=tall.sub(s*4.616,0,s*Q)
  lattice(e.sub(1.483*s,0),3.239,4.268,5.949,4,'paper')
  for(let j=-2;j<=2;j++)e.b(j*1.824,5.085,.264,.126,3.131,.168,sumi)
 }

 lattice(south,9.11,.677,2.84,8,'glass')
 eave(south,10.358,3.369,1.541)
 const walk=south.sub(0,.694)
 walk.b(0,.431,0,9.527,.174,1.477,sumi)
 for(let i=0;i<59;i++)walk.b((i-29)*.16,.544,.111,.156,.061,1.38,slats)
 for(let i=-2;i<=2;i++){
  walk.cy(i*2.251,.244,.508,.21,.237,.358,shale,9)
  walk.b(i*2.251,1.707,.518,.136,2.744,.133,sumi)
  walk.b(i*2.251,.583,.58,.187,.064,.171,bronze)
 }
 walk.b(0,2.945,.527,9.518,.188,.223,wood)
 walk.bl(0,.085,9.58,1.435)
 for(let s of both){
  let u=walk.sub(s*3.42,.636)
  for(let j=0;j<4;j++){
   u.b((j-1.5)*.68,.813,0,.083,.59,.098,sumi)
   u.b((j-1.5)*.68,.855,.077,.04,.28,.016,bronze)
  }
  u.b(0,1.102,0,2.308,.085,.119,wood)
 }
 lattice(wing.sub(-.571,-5.212,PI),7.644,1.089,2.676,9,'dark')
 eave(front,10.96,3.054,1.009)
 // Circular windows cut visually through the pale plaster. Timber muntins
 // shorten near the top and bottom to follow the arched edge of each reveal.
 for(let i=-1;i<=1;i++){
  const h=front.sub(i*3.457,0)
  h.b(0,1.992,.125,2.891,1.818,.154,plaster)
  h.cy(0,1.948,.206,.721,.721,.064,sumi,48,0,0,Q)
  h.cy(0,1.948,.248,.638,.638,.047,linen,48,0,0,Q)
  c.mesh(new T.TorusGeometry(.668,.037,7,45),wood,...h.v(0,1.948,.302),h.a)
  for(let j=-3;j<=3;j++){
   const v=j*.179,len=2*Math.sqrt(.645**2-v*v)
   h.b(0,1.948+v,.296,len,.032,.047,slats)
   if(j%2===0)h.b(v,1.948,.307,.035,len,.051,wood)
  }
  h.b(1.644,1.995,.16,.16,1.989,.227,sumi)
  for(let k=-9;k<=9;k++)h.b(k*.172,.726,.108,.137,.557,.07,wood)
 }
 const annex=F.sub(4.926,1.143)
 house(annex,13.78,9.472,3.484)
 kawara(c,annex,15.754,11.397,3.494,2.156,{hip:2.664,curve:.096,tile:0x53545a})
 for(let i=-1;i<=1;i++){
  let guest=annex.sub(i*4.372,4.749)
  lattice(guest,4.088,.85,2.875,4,i===-1?'paper':i?'glass':'paper')
  for(let j of both)guest.b(j*2.113,1.66,.238,.174,2.72,.216,sumi)
  guest.b(0,.73,.267,4.363,.2,.468,sumi)
  guest.b(0,.818,.35,4.421,.067,.393,wood)
 }
 for(let j=-1;j<=1;j++)lattice(annex.sub(6.891,j*2.944,Q),2.406,1.174,2.734,4,'dark')
 eave(annex.sub(6.88,0,Q),10.132,3.046,.966)
 lattice(annex.sub(3.619,-4.742,PI),5.609,1.209,2.881,7,'dark')
 const vestib=F.sub(1.136,-4.201,PI)
 house(vestib,5.621,4.276,3.098)
 kawara(c,vestib.sub(0,-.119,Q),6.834,7.141,3.207,1.457,{hip:0})
 const ent=vestib.sub(0,2.148)
 lattice(ent,3.123,.258,2.856,4,'dark')
 ent.b(0,.172,.409,4.854,.276,1.018,granite)
 ent.b(0,.091,1.042,5.604,.147,.423,ash)
 for(let j of both){
  ent.b(j*1.991,1.498,.669,.219,2.891,.233,wood)
  ent.cy(j*1.991,.295,.669,.214,.22,.484,shale,9)
  ent.b(j*1.699,2.177,.303,.209,.345,.251,lights)
 }
 eave(ent,4.843,2.994,1.369)
 // Cloister, stepping stones and dry landscape. The path from the north
 // pool lane joins the way through the detached gate to the west.
 const route=c.mat('gravel',0xb3aa96),sand=c.mat('gravel',0xd0c8b4),soil=c.mat('earth',0x605039)
 F.b(0,.012,3.097,34.787,.044,29.582,route)
 function wall(f,w,height=1.88){
  f.b(0,.338,0,w,.651,.344,shale)
  f.b(0,height*.525,0,w,height-.146,.194,sumi)
  const n=Math.ceil(w/.198)
  for(let j=0;j<n;j++)f.b(w*((j+.5)/n-.5),height*.52+.216,0,w/n-.006,height-.567,.216,j%7?sumi:wood)
  for(let j=0;j<=Math.floor(w/1.813);j++)f.b(w*(j/Math.floor(w/1.813)-.5),height*.5,0,.167,height+.085,.303,wood)
  for(let j of both){
   f.b(0,height-.169,j*.101,w+.121,.085,.141,wood)
   f.b(0,height+.066,j*.122,w+.214,.073,.285,bronze,0,0,j*.337)
  }
  f.bl(0,0,w,.296)
 }
 const gate=F.sub(-17.38,-3.33,-Q)
 wall(gate.sub(-5.201,0),6.627);wall(gate.sub(11.715,0),19.447)
 wall(F.sub(-1.159,17.805),32.394)
 wall(F.sub(-9.873,-11.658),15.15,1.594)
 wall(F.sub(14.977,8.776,Q),17.988,1.67)
 for(let j of both){
  gate.b(j*1.672,1.337,0,.231,2.684,.24,sumi)
  gate.b(j*1.672,.258,0,.338,.528,.336,granite)
  gate.b(j*1.883,1.323,0,.293,2.626,.167,wood)
  gate.bl(j*1.813,0,.503,.257)
  gate.b(j*1.64,2.582,0,.239,.188,1.483,wood)
  gate.b(j*1.64,2.711,0,.184,.136,1.782,sumi)
  for(let k of both)gate.beam([j*1.674,2.042,0],[j*1.674,2.59,k*.591],.092,wood)
  const leaf=gate.sub(j*1.574,0,-j*1.417)
  leaf.b(-j*.691,1.121,0,1.396,2.147,.128,wood)
  for(let y of [.396,1.122,1.892])leaf.b(-j*.696,y,0,1.384,.101,.173,sumi)
  for(let l=0;l<10;l++)leaf.b(-j*(l+.5)*.137,1.129,0,.023,2.114,.142,sumi)
  leaf.bl(-j*.691,0,1.393,.142)
 }
 gate.b(0,2.441,0,4.551,.337,.305,sumi)
 for(let j of both)gate.b(0,2.719,j*.614,4.879,.119,.132,wood)
 kawara(c,gate,5.447,2.151,2.715,.583,{hip:0,curve:.082})
 let name=gate.sub(-2.473,.173)
 name.b(0,1.428,0,.357,1.111,.097,wood)
 for(let i=0;i<4;i++)name.text('吉田泉殿'[i],0,1.82-i*.255,.054,.249,.233,'#d4b683')
 for(let j=0;j<23;j++){
   let x=-16.78+j*.809,z=j<6?-3.24-1.131*j:-9.436+.204*sin(j)
   if(j===5)z=-8.98
   F.b(x,.062,z,.778,.046,1.568,granite,j<6?1.02:0)
 }

 // A shallow rake pattern following an island rather than a tiled image.
 const rake=sand.clone()
 rake.userData.scale=sand.userData.scale
 rake.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 garden;\n'+s.vertexShader.replace('#include <project_vertex>','garden=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
   s.fragmentShader='varying vec3 garden;\n'+s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    vec2 p=garden.xz+vec2(328.429,200.585);
    p=mat2(.96989,-.24353,.24353,.96989)*p-vec2(1.074,11.566);
    vec2 n=p*vec2(.401,1.);
    float d=length(n);
    float t=(d+.011*cos(p.x*2.64)+.12*sin(d*.44+p.y*.62))*50.;
    float amp=1.-smoothstep(.69,3.14,fwidth(t));
    diffuseColor.rgb*=.942+amp*(sin(t)*.068+.036*cos(t*2.0)-.047);
   `)
 }
 owned.push(rake)
 F.b(.417,.022,11.835,21.913,.048,7.989,rake)
 const palette=[0x667143,0x626833,0x748947,0x4c5935,0x75834f]
 function boulder(u,y,v,W,H,D,m=rock,seed=2){
   const geo=new T.DodecahedronGeometry(1,seed),a=geo.attributes.position
   for(let j=0;j<a.count;j++){
    const x=a.getX(j),z=a.getZ(j),yy=a.getY(j)
    const r=1+.098*sin(x*2.304+u)*cos(z*3.778+v*1.87)+.046*cos(yy*6.754+u+z*4.713)
    a.setXYZ(j,(x*r+.14*yy)*W,(yy*r*.87+.029*x)*H,z*D*r)
   }
   geo.computeVertexNormals()
   c.mesh(geo,m,...F.v(u,y,v),F.a+r()*.436)
 }
 for(let [x,z,w,h,d] of [[1.08,11.614,2.669,.31,1.319],[-6.4,13.91,1.83,.267,1.038],[7.183,9.18,1.724,.239,.891],[11.133,15.122,1.936,.288,1.184]]){
  boulder(x,.034,z,w,h,d,'moss',3)
  let k=.6+r()*.536
  boulder(x+.103,h*.771,z,w*.31,k*1.08,d*.474,shale)
  boulder(x-w*.296,h*.829,z+.327,w*.255,k*.598,d*.356)
  boulder(x+w*.435,h*.586,z+.133,w*.325,k*.55,d*.227)
  F.bl(x,z,w*1.34,d*1.103)
  for(let j=0;j<10;j++){
   let a=r()*2*PI
   const [u,v]=F.p(x+w*.701*cos(a),z+d*.823*sin(a))
   c.bush(u,.031,v,.366,.199+.185*r(),.365,palette[j%5])
  }
 }
 for(let i=0;i<36;i++){
  let x=i<19?i*1.417-12.691:i<28?12.712:-16.518,z=i<19?16.232+.641*r():i<28?16.631-(i-19)*1.59:16.557-(i-28)*2.088
  const [u,v]=F.p(x,z)
  c.bush(u,.043,v,1.528+r()*.647,.92+r()*.84,1.458+r()*.827,palette[i%5])
  boulder(x,.065,z,.831+r()*.664,.337,.991,'moss',1)
  if(i%4===2)tree(u,v,5.864+r()*4.733,i%3?'pine':'maple')
 }
 for(let [x,z,w] of [[-11.78,9.985,6.84],[9.443,13.931,5.795],[-15.475,-6.858,6.682]])tree(...F.p(x,z),w,'maple')
 for(let i=0;i<26;i++){
  let a=i/25
  let x=a<.433?-14.04+sin(a*12)*.376:-14.287+(a-.433)*24.82
  let z=a<.433?-.714+29.435*a:12.22+3.305*sin((a-.433)*3.107)
  boulder(x,.054,z,.547,.063,.69,granite,1)
 }
 function lantern(x,z){
  const h=F.sub(x,z)
  for(let [y,t,b,d] of [[.17,.417,.497,.251],[.348,.291,.358,.128],[.431,.222,.286,.092],[.82,.158,.194,.733],[1.203,.257,.161,.116],[1.312,.367,.248,.126],[1.425,.381,.364,.12],[1.87,.384,.325,.077],[1.943,.555,.601,.106],[2.117,.138,.547,.244],[2.312,.091,.17,.133]])h.cy(0,y,0,t,b,d,granite,6,.482)
  h.orb(0,2.45,0,.116,.132,.116,shale)
  h.cy(0,1.675,0,.227,.227,.36,ink,6)
  for(let j=0;j<6;j++){
   const a=j*PI/3+.446
   h.b(.261*cos(a),1.662,.261*sin(a),.089,.41,.092,granite,-a)
  }
  h.bl(0,0,.816,.816)
 }
 lantern(-8.817,10.482);lantern(11.765,7.44)
 F.spot('izumi','吉田泉殿庭园',-12.143,1.514,7.549,'树影照在圆窗上，廊外的白砂绕着石组画出水纹。站在庭园的边缘，听一会儿风吹过屋檐。','静听',3.038)
 const view=['吉田泉殿 · 庭园',...F.p(-5.921,12.187),.867,.085]
 return {view}
}
