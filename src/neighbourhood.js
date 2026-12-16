// A shortened walkable-scale link between the mapped campus and the river.
// All landmarks west of the two exits are fictional, in the same metre units.
import * as T from 'three'
import {space,rng} from './space.js'
import {links,nodes,position} from './cycling.js'
import {mobile} from './platform.js'
import {makeSky} from './air.js'
import {season,weather} from './campusSeason.js'
const {sin,cos,PI,hypot,atan2,floor,abs}=Math,Q=PI/2
const ivory=0xf4e9cb,ink=0x373841,light=0xfcf0ce,red=0xbc4c32
const names=['茶 寮　柊','日の出食堂','有川書林','珈琲 葉月','うどん処','北風サイクル','京の八百屋','古本と手紙','西村青果','豆富 さか井','喫茶 舟','麺屋 吉田','文具 こもれび','おにぎり　家']
const awnings=[0x4a7162,0x9f422e,0x435570,0x7a5641,0xbf8550,0x517679]
// Layered, irregular silhouettes. The earlier solid ellipsoids hid the
// horizon at the western junction because their front faces were too close.
function skyline(c,r){
 for(let n=0;n<3;n++){
  const pos=[],colour=[],indices=[],span=664,steps=7
  const tint=new T.Color([0x456957,0x547678,0x6d8590][n])
  for(let k=0;k<=span;k++){
   const a=k*Math.PI*2/span,i=pos.length/3
   const wave=4.44*sin(7*a+n*.46)+2.95*cos(13*a-.862*n)+1.11*sin(34*a)+1.07*cos(71*a+1.4*n)
   const h=18+18*n+wave+7.424*cos(3*a+2.26*n)+4*r()
   for(let j=0;j<=steps;j++){
    const t=j/steps,R=269+67*n+t*41+4*r()
    pos.push(-351+R*sin(a),-8+h*t+2*r(),-84+R*cos(a))
    const v=.55+t*.17+.18*cos(a*13+n*1.61)+r()*.124
    colour.push(tint.r*v,tint.g*v,tint.b*v)
    if(k&&j){
     const m=i+j
     indices.push(m-steps-2,m-1,m,m,m-steps-1,m-steps-2)
    }
   }
  }
  const g=new T.BufferGeometry(),m=c.keep(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.setIndex(indices)
  m.userData.noShadow=true;c.mesh(g,m);g.dispose()
 }
}
function neighbourhood(c,lamps,lamp){
 const r=rng(1495),both=[-1,1]
 const pane=c.mat('glass','#415968'),roof=c.mat('tile','#484d55'),flat=c.mat('plaster','#ccc0aa')
 const metal=0x55585e,timber=c.mat('wood','#815941'),stucco=c.mat('plaster','#e6dac3')
 const leaf=c.mat('grass','#759052')
 const materials=[flat,stucco,c.mat('plaster','#aa8c74'),stucco,timber]
 function local(x,y,z,a){
  const p=(u,v,w)=>[x+u*cos(a)+w*sin(a),y+v,z-u*sin(a)+w*cos(a)]
  const box=(u,v,w,l,h,d,m,pitch=0)=>c.box(...p(u,v,w),l,h,d,m,a,0,pitch)
  const label=(s,u,v,w,l,h,fg,bg,font)=>c.label(s,...p(u,v,w),l,h,a,fg,bg,font)
  return {box,p,label}
 }
 function house(x,y,z,a,w,n,shop='',big=false){
  const {box,p,label}=local(x,y,z,a),tip=n%3===0,extra=n%9===2
  c.block(...[x-3.672*sin(a),z-3.672*cos(a)],w+.25,7.94,a)
  const modern=shop&&[2,4,9].includes(n%11),low=shop&&(n%7===3||n%8===7)
  const h=modern?9.092+2.636*(n%2):low?3.57:extra?8.681:5.648+.215*(n%5),front=shop?3.03:2.675
  const wood=n%3===2?metal:0x504039,m=materials[n%5],cloth=awnings[n%6]
  box(0,-1.84,-2.971,w+.054,3.71,7.61,'concrete')
  box(0,h*.5,-3.672,w,h,7.34,modern?(n%2?c.mat('brick','#ab7760'):flat):m)
  box(0,.202,.043,w,.393,.11,'stone')
  box(0,front+.053,.069,w,.143,.169,wood)
  for(let v=front+1.331;v<h-1;v+=2.702){
   for(let j of both){
    const u=j*w*.241,k=w*.372
    box(u,v,0,k,1.537,.081,wood)
    box(u,v,.041,k-.122,1.395,.036,n%11===0?lamp:pane)
    box(u,v,.065,.061,1.407,.039,wood)
    box(u,v-.261,.071,k,.044,.056,wood)
    box(u,v-.794,.117,k+.135,.057,.286,metal)
    if(tip||!shop){
     box(u,v-.211,.361,k+.069,.066,.086,wood)
     box(u,v-.866,.236,k+.155,.144,.589,metal)
     for(let t=-.47;t<.5;t+=.115)box(u+k*t,v-.55,.361,.037,.61,.036,metal)
    }
   }
   box(0,v+.862,.291,w+.293,.113,.869,roof,.158)
  }
  for(let j of both){
   box(j*(w*.5-.116),front*.5,.093,.172,front,.207,wood)
   if(!modern)box(0,h+.604,-3.638+j*1.992,w+.566,.182,4.636,roof,j*.336)
   box(0,h-.119,-3.638+j*4.146,w+.681,.169,.136,wood)
  }
  if(modern){
   box(0,h,-3.642,w+.478,.344,7.958,metal)
   box(-1.204,h+.611,-4.308,w*.262,1.276,2.171,flat)
   for(let j of both)box(w*.437*j,h*.477,.189,.323,h*.98,.367,stucco)
  }else box(0,h+1.369,-3.64,w+.508,.237,.25,roof)
  box(w*.5-.237,h*.47,.194,.085,h*.942,.084,metal)
  if(shop&&n%3===1){
   const x=w*.406
   box(x,3.67,.797,.327,1.886,1.358,cloth)
   for(let j of both){
    const s=names[n%names.length].replace(/[ 　]/g,'').slice(-4).split('').join('\n')
    c.label(s,...p(x+j*.171,3.667,.77),.61,1.737,a+j*Q,ivory,cloth)
   }
   box(x,2.04,.871,.11,3.896,.112,metal)
  }
  if(shop){
   const jade=big?0x247267:cloth
   box(0,1.501,.109,w-.467,2.715,.094,0x42362f)
   for(let q=-1;q<2;q++){
    const pole=q*w*.291
    box(pole,1.284,.182,w*.276,2.193,.046,pane)
    box(pole,2.566,.186,w*.276,.36,.053,lamp)
    box(pole,1.811,.221,w*.271,.047,.074,wood)
    if(q){
     box(pole,.505,.422,w*.234,.718,.566,timber)
     for(let j=-2;j<=2;j++)c.ball(...p(pole+.241*j,.912,.473),.136,.133,.137,[0xf4c175,0xcd7049,0xe7d1a0][(n+j+8)%3])
    }
   }
   box(0,.078,.608,w-.616,.137,1.093,'paving')
   if(big){
    box(0,2.886,.466,w+.201,.867,.819,ivory)
    box(0,3.209,.886,w+.195,.171,.035,jade)
    box(0,2.568,.886,w+.195,.106,.035,0xd28d49)
    label(shop,0,2.878,.902,w*.71,.509,0x185f56,ivory,'sans')
   }else{
    box(0,2.788,.769,w-.11,.106,1.673,jade,.252)
    box(0,2.478,1.558,w-.112,.321,.071,jade)
    for(let j=0;j<8;j++)box((j-3.5)*w/8,2.85,.775,.056,.014,1.662,ivory,.252)
    label(shop,0,2.472,1.604,w*.728,.307,light,jade)
    for(let j=0;j<4;j++)box((j-1.5)*.41,2.077,.586,.394,.526,.031,jade,.041)
    label('営 業 中',0,2.07,.628,1.393,.338,ivory,'transparent')
   }
   if(n%3===0||big){
    const v=-w*.369
    box(v,.921,.651,.99,1.843,.734,big?ivory:red)
    box(v,1.211,1.025,.881,.783,.044,lamp)
    for(let j=0;j<3;j++){
     for(let k=0;k<6;k++)box(v+(k-2.5)*.129,1.47-j*.251,1.066,.081,.172,.048,[red,ink,0x246878,0xe1bd4b][(j+k)%4])
     box(v,1.346-j*.251,1.083,.807,.048,.053,metal)
    }
    box(v,.282,1.035,.776,.209,.041,ink)
   }else{
    const v=w*.354
    c.cyl(...p(v,2.204,1.305),.19,.19,.465,red,12)
    c.cyl(...p(v,2.484,1.305),.089,.089,.162,ink,12)
    box(v,.628,1.25,.848,1.126,.09,wood)
    label(n%2?'本 日\n定 食\n680 円':'珈 琲\n自家焙煎',v,.635,1.306,.682,.881,ivory,0x293c3c)
   }
  }else{
   const front=-w*.258
   box(front,1.109,.104,1.317,2.235,.186,timber)
   for(let j=-2;j<=2;j++)box(front+.226*j,1.143,.205,.154,2.013,.022,wood)
   box(front,2.421,.553,2.424,.131,1.391,roof,.196)
   box(front,.081,.559,1.78,.164,1.037,'stone')
   box(w*.169,1.568,.079,w*.425,1.338,.127,pane)
   for(let j=-5;j<=5;j++)box(w*(.17+.04*j),1.567,.16,.04,1.382,.038,wood)
   box(w*.186,.375,.52,w*.47,.733,.247,'stone')
   c.bush(...p(w*.214,.688,.532),w*.41,.701,.615,0x7a924c)
   box(front+.875,1.461,.153,.351,.207,.202,red)
   if(n%2)c.tree(...p(w*.387,0,1.211),2+r()*1.9,'broad',n)
  }
 }
 function streetlamp(x,y,z,h=4.815){
  lamps.push([x,y,z,h])
  c.cyl(x,y+h*.5,z,.052,.089,h,metal)
  c.cyl(x,y+.325,z,.109,.158,.641,metal)
  c.cyl(x,y+h,z,.185,.118,.388,lamp)
  c.cyl(x,y+h+.28,z,.039,.249,.158,metal)
 }
 function road(e){
  const [p,q]=e.path,t=atan2(q.x-p.x,q.z-p.z),pitch=-Math.atan(e.slope)
  const w=e.kind==='shops'?7.161:e.secret?4.792:e.kind==='river'?6.66:5.339
  const L=hypot(e.length,q.y-p.y)
  function box(o,h,m,b=w,d=L+.02,u=.5,v=0){
   c.box((q.x-p.x)*u+p.x+o*cos(t),p.y+(q.y-p.y)*u+h,(q.z-p.z)*u+p.z-o*sin(t),b,abs(h-v)*2,d,m,t,0,pitch)
  }
  const top=e.kind==='shops'?.009:e.kind==='river'?.006:e.secret?-.006:.003
  box(0,-.45,'asphalt',w,L+.02,.5,top)
  box(0,-3.84,e.kind==='river'?'grass':'concrete',w+5.44,L,.5,-.145)
  for(let s of both){
   box((w*.5+1.18)*s,-.086,e.kind==='river'?'grass':'paving',2.36,L-7.75,.5,.084)
   box((w*.5+.011)*s,-.06,'stone',.168,L-7.759,.5,.117)
   box((w*.5-.279)*s,.019,ivory,.063,L-7.751,.5,.027)
  }
  if(e.kind==='shops'||e.kind==='river'){
   for(let j=6;j<e.length-4;j+=6)box(0,.019,ivory,.084,2.34,j/e.length,.026)
   for(let i=-3;i<=3;i++)box(i*.741,.019,ivory,.438,2.7,5/e.length,.031)
  }
  for(let i=7;i<e.length-5;i+=19){
   const {x,y,z}=position(e,i,w*.5+.847)
   streetlamp(x,y,z)
  }
 }
 for(let e of links)if(e.city)road(e)
 for(let [x,z,h=0] of Object.values(nodes)){
  if(x>-210)continue
  c.box(x,h-1.233,z,10,2.453,10,'asphalt')
 }
 // A covered north-side row leaves sight lines to the junctions open.
 for(let i=0;i<27;i++){
  const x=-216-i*8.584,big=i===16
  house(x,0,8.897,0,8.488,i+3,big?'たまごマート　24':names[(i+5)%names.length],big)
  if(i%4===1||big)continue
  c.cyl(x,3.344,10.921,.059,.065,6.688,metal)
  if(i>=1)c.beam([x,6.281,10.921],[x+8.584,6.281,10.921],.029,0x3d4044)
 }
 for(let i=0;i<9;i++)house(-367-i*8.697,0,21.098,PI,8.427,i+2,i%3?names[(i+1)%names.length]:'')
 for(let i=0;i<8;i++){
  house(-242-i*9.67,0,21.098,PI,9.461,i+7,i%4?names[(2*i+3)%names.length]:'')
 }
 for(let i=0;i<6;i++){
  const x=-454-i*5.51
  house(x,0,8.996,0,5.409,i+4,i%2?'':names[(i+1)%names.length])
 }
 for(let i=0;i<9;i++){
  const z=30+i*8.308
  for(let f of both){
   if(f===-1||z<84)house(-358+f*5.872,-7.8*(z-15)/90,z,-f*Q,8.107,i+(f>0?6:1))
   house(-447+f*5.849,-4.35*(z-15)/90,z,-f*Q,8.146,i+(f>0?2:6))
  }
 }
 for(let i=0;i<22;i++){
  const x=-439+i*9.291,e=links[x<-358?15:17],y=position(e,abs(x+358)).y
  house(x,y,110.617,PI,9.104,i+1,i===0?'パンと灯':i===10?'吉田荘':'')
  if(abs(x+358)>20&&i%3){
   c.tree(x,y,100.802,4.56+r()*3.1,'broad',i);c.box(x,y-2.65,99.089,9.477,5.28,4.33,'grass')
  }
 }
 for(let i=0;i<11;i++){
  const e=links[18],pt=position(e,7+7.82*i,5.927)
  house(pt.x,pt.y,pt.z,atan2(-90,-25),7.727,i+1)
 }
 for(let i=0;i<13;i++){
  const {x,y,z}=position(links.at(-1),9+i*11.975,-6.43)
  c.tree(x,y,z,4.55+r()*3.67,'broad',i)
  c.box(x,y-3.22,z,5.12,6.411,13.1,'grass',-1.023)
 }
 for(let [ix,width,t] of [[19,7.567,20],[18,-6.89,10]]){
  const e=links[ix],a=atan2(e.path[1].x-e.path[0].x,e.path[1].z-e.path[0].z)
  for(let i=0;i<t;i++){
   const u=e.length*(i+.5)/t,d=e.length/t
   const {x,y,z}=position(e,u,width)
   c.box(x,y-3.027,z,4.856,6.04,d+.056,leaf,a,0,-Math.atan(e.slope))
   if(i<1||i>t-3)continue
   if(i%2||ix===18)c.tree(x,y,z,4.34+r()*3.86,'broad',i)
   const v=position(e,u,width*.788)
   c.bush(v.x,v.y,v.z,1.327,1.154,2.523,i%2?0x759349:0x708f4a)
   c.cyl(v.x,v.y+.216,v.z,.074,.076,.433,0x655443)
  }
 }
 for(let j=0;j<12;j++){
  const x=-348+j*10.83
  house(x,-8.032,127.431,PI,10.732,j)
 }
 for(let i=0;i<17;i++){
  const x=-326-i*9.346
  house(x,0,-214.484,0,9.031,i+1)
  if(i%3===0)house(x,0,-203.528,PI,9.129,i+1)
  else c.tree(x,0,-202.812,6+r()*4.037,'broad',i)
 }
 // The river faces west. The water, stone embankment and a pedestrian
 // bridge remain visible on a ride parallel to the Kamo.
 c.box(-483,-5.511,-120,27,10.977,486,'grass')
 c.box(-501,-.731,-117,7.955,.265,439,'stone',0,.175)
 c.box(-499.72,-.266,-117,2.101,.233,439,'gravel')
 c.box(-570,-.498,-117,24,.728,432,'stone')
 c.box(-414,-4.938,-94,154,9.719,215,'grass')
 c.box(-333,-13.17,74,277,9.727,188,'earth')
 c.box(-198,-4.613,-120,31,9.166,257,'grass')
 c.box(-301,-6.431,-187,47,12.718,54,'grass')
 const water=c.keep(new T.ShaderMaterial({
  uniforms:{t:{value:0},night:{value:0}},
  vertexShader:`varying vec3 p;
  void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p;uniform float t;uniform float night;
  void main(){
    vec3 V=normalize(cameraPosition-p);
    vec2 d=p.xz*vec2(.8,1.2)+vec2(.17*t,-t*.72);
    float a=sin(d.y+sin(d.x*.43+t*.46))*cos(d.x*1.34-sin(d.y*.9));
    float b=sin(d.y*3.7-d.x*.21+2.*a);
    float f=pow(clamp(1.-V.y-.05*a-.017*b,0.,1.),4.);
    vec3 col=mix(vec3(.036,.174,.166),vec3(.52,.681,.786),f);
    col+=vec3(1.,.819,.531)*smoothstep(.83,1.2,a+b*.36);
    gl_FragColor=vec4(col*(1.-night*.774),1.);
    #include <colorspace_fragment>
  }`
 }))
 const sheet=new T.PlaneGeometry(58,493)
 c.mesh(sheet,water,-531,-1.173,-116,0,0,-Q);sheet.dispose()
 c.tick(t=>{water.uniforms.t.value=t;water.uniforms.night.value=lamp.emissiveIntensity*.56})
 for(let j=0;j<41;j++){
  const z=63-j*9.314
  c.tree(-563-r()*3.2,0,z,7+r()*6,'broad',j)
  if(j%2&&abs(z-15)>5&&abs(z+209)>6)c.tree(-486.927,.025,z,7.5+r()*3,'camphor',j)
  if(j%2&&abs(z-15)>11&&abs(z+209)>9)house(-479,.016,z,-Q,12.49,j)
  c.ball(-503.413-r()*1.64,-1.081,z,1.051,.382,.916,'stone')
  c.cyl(-497.381,.531,z,.051,.051,1.071,metal)
  if(j)for(let v of [.503,1.028])c.box(-497.381,v,z+4.657,.082,.067,9.349,metal)
 }
 for(let j=0;j<3;j++){
  const z=-63-j*132
  c.box(-531,2.672,z,63,.628,7.958,'stone')
  for(let f of both){
   c.box(-531,3.854,z+f*3.87,63,.148,.222,0x525353)
   for(let i=0;i<22;i++)c.box(-562+2.956*i,3.439,z+f*3.87,.112,.899,.107,0x494446)
  }
  for(let x of [-553,-535,-517])c.box(x,.677,z,1.665,4.258,8.093,'concrete')
 }
 // Trees and a distant band of low ridges behind roof lines.
 skyline(c,r)
 for(let j=0;j<28;j++){
  const z=85-j*14.2
  house(-577,1.32,z,Q,11.52+(j%4)*.801,j+4)
  c.box(-578,.319,z,27,1.924,14.216,leaf)
  if(j%2===0)c.tree(-569,.622,z,10+r()*5,'broad',j)
  c.bush(-559,.25,z,2,1.3,7.781,j%2?0x637f43:0x819449)
 }
 for(let j=0;j<117;j++){
  const z=48-r()*350
  c.ball(-505.22+r()*2,-1.139,z,.264+r()*.66,.147+r()*.229,.51+r()*.34,'stone',7)
  if(abs(z-15)>8)c.plant(-498.7+r()*.711,-.179,z,.921,'grass',j)
 }
 for(let i=0;i<5;i++){
  const z=-25-33*i
  for(let j=0;j<5;j++){
   const x=-233-j*46
   c.tree(x,-.05,z,7+r()*6.8,'broad',j)
   c.box(x,-.11,z-14,19+r()*9,12+r()*8,11+r()*12,stucco)
  }
 }
 c.label('← 鴨川　　吉田キャンパス →',-349,4.17,10.834,4.847,.638,0,0xffffff,0x30517b,'sans')
 c.cyl(-349,2.082,10.871,.068,.076,4.296,metal)
}
export function town(s){
 const scene=new T.Scene(),c=space(()=>810),sky=makeSky(),sun=new T.DirectionalLight(0xffefcb,2.5)
 const ambient=new T.HemisphereLight(0xecf9ff,0xe0c7ae,1.552)
 const lamp=c.keep(new T.MeshStandardMaterial({color:0xf5ecd3,emissive:0xffc679}))
 const posts=[]
 scene.fog=new T.FogExp2(0xd2e1e6,.0056)
 sun.castShadow=!mobile
 sun.shadow.mapSize.setScalar(1024)
 Object.assign(sun.shadow.camera,{near:1,far:110,left:-30,right:30,top:30,bottom:-30})
 sun.shadow.bias=-.000161;sun.shadow.normalBias=.051
 neighbourhood(c,posts,lamp);c.finish()
 const bases=new Map(posts.map(([x,y])=>[x,y]))
 weather(c,posts.map(([x,y,z,h])=>[x,z,h+y]),lamp,x=>bases.get(x)||0)
 scene.add(c.group,sky,ambient,sun,sun.target)
 function draw(renderer,camera,t,wet){
  season(scene,sun,ambient,s.d,s.p,s.p===3,wet)
  scene.fog.density=.00569+(wet?.005:0)
  sky.position.copy(camera.position)
  sun.target.position.copy(camera.position)
  sun.position.set(24,33,21).add(camera.position)
  for(const fn of c.anim)fn(t,0,camera)
  renderer.shadowMap.needsUpdate=sun.castShadow
  renderer.render(scene,camera)
 }
 return {scene,draw,solid:c.solid,dispose(){c.dispose();sun.shadow.dispose();sky.geometry.dispose();sky.material.dispose();scene.clear()}}
}
