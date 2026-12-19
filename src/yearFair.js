import * as T from 'three'
import {mobile} from './platform.js'
import {group,prop,pad,box,letter,add,batch,canvasInk,label,print,lamp} from './yearProps.js'

const {abs,sin,cos,PI,max,min}=Math
const booths=[
 [6.55,-19.49,1,'焼 き そ ば','鉄板の会　 360 円',0],
 [10.24,-19.49,1,'焙 じ 茶','きつね茶寮　 200 円',1],
 [13.94,-19.49,1,'月 見 団 子','三色一本　 150 円',2],
 [6.55,-29.1,0,'地 図 研 究 会','キャンパスの近道　受付',1],
 [10.24,-29.1,0,'小 さ な 映 画 館','音の展示　入場無料',2],
 [13.94,-29.1,0,'水 餃 子','留学生の台所　 300 円',0],
 [-6.42,-19.49,1,'手 づ く り 市','革小物　特集',2],
 [-10.13,-19.49,1,'京 風 だ し 巻','朝の陸上部　 250 円',0],
 [-6.42,-29.1,0,'古 本 ま つ り','全品一冊　 100 円',0],
 [-10.13,-29.1,0,'珈 琲 と 本','軽音楽部　 200 円',1]
]
const clrs=['#a33325','#124747','#233245']
const types=['Scarlet','Indigo','Marigold']
export const bandPoint=[-10.17,-24.09,-1.553,.025,.064]
export const fairPoints={expo:[.16,-16.82,-.106,.015,.064],market:[4.85,-23.697,2.769,-.053,.064],band:bandPoint}
function banner(live){
 return canvasInk(1024,448,(g,w,h)=>{
  g.fillStyle=live?'#153d43':'#8b3d2c';g.fillRect(0,0,w,h)
  g.fillStyle='#f7cc69'
  g.beginPath();g.arc(854,350,248,0,PI*2);g.fill()
  g.fillStyle='#d3623a';g.beginPath();g.arc(961,331,189,0,PI*2);g.fill()
  for(let j=0;j<2;j++){
   g.strokeStyle=j?'#82a79a':'#f9db95';g.lineWidth=3
   for(let i=0;i<7;i++){
    g.beginPath();g.moveTo(-8,345+13*i+39*j)
    g.bezierCurveTo(318,173+19*i,667,621-13*i,1036,166+18*i)
    g.stroke()
   }
  }
  letter(g,live?'十 一 月 祭':'昼 休 み',367,172,126,'#fff1cc',650,900,true)
  letter(g,live?'Y O S H I D A     /     N O V E M B E R    2 2':'O N E    S O N G    /    M A Y    2 6',358,56,21,'#fdc589',580)
  letter(g,live?'時計台ステージ　　17 : 50 〜':'一曲だけのステージ　 12 : 10',365,276,33,'#fcdfa4',583)
 })
}
function festoon(parent){
 const pts=[],c=[],uvs=[],lines=[],color=new T.Color()
 const pole=[-12.62,-4.19,4.18,15.95]
 for(const z of [-21.088,-27.64]){
  const position=x=>[x,4.083-.574*abs(sin((x+12.622)*.373)),z]
  for(const x of pole){
   const p=position(x);box(parent,x,p[1]*.5,z,.072,p[1]+.181,.072,0x684027)
   box(parent,x,.11,z,.328,.22,.328,0x544642)
  }
  for(let j=0;j<57;j++){
   const x=-12.618+j*.5,a=position(x),b=position(x+.402)
   lines.push(...a,...position(x+.5))
   color.set([0xf1b149,0xffedc2,0xc54523,0x286e70][(j+1)%4])
   pts.push(...a,...b,x+.21,a[1]-.439,z+.133)
   for(const k of [0,0,1]){uvs.push(k,j);c.push(color.r,color.g,color.b)}
  }
 }
 const flags=new T.BufferGeometry()
 flags.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 flags.setAttribute('color',new T.Float32BufferAttribute(c,3))
 flags.setAttribute('wave',new T.Float32BufferAttribute(uvs,2))
 const time={value:0}
 parent.add(new T.Mesh(flags,new T.ShaderMaterial({uniforms:{time},side:T.DoubleSide,vertexColors:true,
  vertexShader:`
   uniform float time; varying vec3 col; attribute vec2 wave;
   void main(){
    vec3 p=position;
    float k=sin(wave.y*.62-time*3.6)+.56*sin(wave.y-.75*time);
    p.z+=wave.x*(.087+.136*k);
    p.y+=wave.x*(.031+.056*k);col=color*(.837+.151*k);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 col;
   void main(){
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })))
 const cords=new T.BufferGeometry()
 cords.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 parent.add(new T.LineSegments(cords,new T.LineBasicMaterial({color:0x37282a})))
 return t=>time.value=t
}
function lanterns(scene,where){
 batch(scene,'Shade',where)
 batch(scene,'Wire',where)
 for(const [x,y,z] of where)lamp(scene,x,y,z,1.61)
}
function mainStage(root,show){
 const stage=group(root,-16,.063,-24.133,PI/2)
 prop(stage,'Stage');prop(stage,'Keys',-.752,.408,.42,PI)
 prop(stage,'Sampler',1.262,.406,.371,PI)
 prop(stage,'Chime',.221,.406,.356,PI)
 pad(stage,0,.021,0,7.04,4.57)
 print(stage,banner(show),0,2.21,-1.317,4.793,2.072)
 const row=[]
 for(const sign of [-1,1])row.push([sign*2.51,3.168,-1.21])
 lanterns(stage,row)
 return stage
}
export function fairground(host){
 const root=group(host.scene),street=group(root),may=group(root)
 root.name='吉田祭 / 屋台'
 const audience=[],servers=[],boxes=[]
 root.visible=false
 mainStage(may,false);mainStage(street,true)
 const glow=[],instances=[[],[],[]]
 const ink=canvasInk(256,256,(g,w,h)=>{
  const r=g.createRadialGradient(128,128,0,128,128,128)
  r.addColorStop(0,'rgba(255,195,101,.398)');r.addColorStop(.385,'rgba(255,141,54,.224)');r.addColorStop(1,'rgba(245,95,31,0)')
  g.fillStyle=r;g.fillRect(0,0,w,h)
 })
 const plane=new T.PlaneGeometry(4.389,3.044)
 const gold=new T.MeshBasicMaterial({map:ink,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 let index=0
 for(const [x,z,rev,name,price,k] of booths){
  const b=group(street,x,.065,z,PI*rev)
  instances[k].push([x,.065,z,PI*rev])
  boxes.push([x,z,1.699,1.165,3.04])
  label(b,name,'',0,1.856,1.012,1.867,.311,'#fff0cb',clrs[k])
  label(b,price,'',0,.526,1.069,1.775,.349,clrs[k],'#ffefca')
  add(b,new T.Mesh(plane,gold),0,.031,1.136).rotation.x=-PI/2
  pad(b,0,.021,0,4.88,2.86)
  for(const sign of [-1,1])glow.push([x+sign*1.233,1.875,z+(rev?-1:1)*1.002])
  if(index===0){
   for(const dx of [-.81,-.423,.412,.801])prop(b,'Noodles',dx,.948,.841,dx*.193)
   box(b,0,.957,.661,.41,.021,.4,0x36373b)
  }
  servers.push([x+.145,z,rev?0:PI,.069,22+index])
  if(index%2||index===6)audience.push([x-.67,z+(rev?-1:1)*1.812,rev?PI:0,.064,32+index])
  index++
 }
 for(let i=0;i<3;i++)batch(street,types[i],instances[i],!mobile)
 lanterns(street,glow)
 const wave=festoon(street)
 for(const x of [-12.62,-4.19,4.18,15.95])for(const z of [-21.088,-27.64])boxes.push([x,z,.098,.098,4.41])
 for(const x of [-2.53,2.54]){
  const board=group(street,x,.066,-20.42,x<0?.345:-.343)
  prop(board,'Placard')
  label(board,x<0?'時計台　←':'屋 台　→',x<0?'STAGE   /   17:50':'STUDENT MARKET',0,1.55,.036,.922,.541)
  boxes.push([x,-20.42,.52,.196,1.948])
 }
 const spots=[[-16,-24.133,1.678,2.756,3.71],[-13.98,-24.133,.536,1.077,.62]]
 function update(mode,p,t){
  const open=mode==='november'
  street.visible=open;may.visible=!open
  if(open)wave(t)
  root.visible=!!mode&&abs(p.x)<(mobile?51:94)&&abs(p.z+24)<(mobile?51:94)
  return !root.visible?[]:open?spots.concat(boxes):spots
 }
 return {root,update,servers,audience}
}
