import * as T from 'three'
import {makeRin} from './rin.js'
import {space,shadowMaterial} from './space.js'
import {kamo} from './kamo.js'
import {bodyLook} from './cycling.js'
import {mobile} from './platform.js'
const V=T.Vector3,{sin,cos,PI,min,max,abs,atan2}=Math,Q=PI/2
const comeBack=['approach','reunion','bottles','confess']
const benchZ=10.419
const ease=T.MathUtils.smoothstep
function bottle(){
 const c=space(()=>870)
 const glass=c.keep(new T.MeshPhongMaterial({color:0xb1e9ee,specular:0xd8f7ff,shininess:66,transparent:true,opacity:.7}))
 c.cyl(0,-.062,0,.042,.042,.173,glass,16)
 c.cyl(0,-.141,0,.039,.039,.015,0x8fcdd9,16)
 c.cyl(0,-.049,0,.038,.038,.138,0x6eb5c0,16)
 c.cyl(0,-.031,0,.043,.043,.076,0xfaf9ef,16)
 c.cyl(0,-.063,0,.044,.044,.02,0x3493bc,16)
 c.cyl(0,-.017,0,.044,.044,.005,0x72c2cc,16)
 c.cyl(0,.032,0,.017,.042,.031,glass,16)
 c.cyl(0,.057,0,.02,.02,.023,0x368fce,16)
 c.cyl(0,.047,0,.021,.021,.005,0xe9efec)
 for(let j=0;j<3;j++)c.cyl(0,-.132+j*.019,0,.043,.043,.004,glass,16)
 c.finish()
 return c
}
function embankment(scene,host,origin){
 const c=space(()=>866),y=.825,x=5.198
 const wall=c.mat('stone',0xaaa995),cap=c.mat('concrete',0xbab7a3)
 for(let j=-11;j<=11;j++){
   const z=origin+1.77*j
   c.box(x+.41,.515,z,1.153,.521,1.765,wall)
   c.box(x+.414,y-.029,z,1.223,.081,1.756,cap)
   c.box(x+.936,.553,z,.815,.361,1.766,wall)
   if(j%3===0)c.plant(x+1.472,.416,z,.54,'grass',j)
 }
 c.finish();scene.add(c.group)
 const guests=[]
 for(let j=0;j<8;j++){
  const g=host.student([2,4,5,3,6,7,8,2][j])
  g.backpack(false);g.distance(343,1,!mobile)
  g.update(1.51,{time:4+j,seated:true})
  scene.add(g.root);guests.push(g)
 }
 function update(dt,time,state,close){
  const center=state.mine
  for(let i=0;i<8;i++){
   const q=guests[i],pair=i>>1,f=i%2?1:-1,z=origin+state.actual[pair]+f*.323
   q.root.visible=!close||abs(z-origin-center)<5.929
   if(!q.root.visible)continue
   const d=state.seats[pair]-state.actual[pair]
   const lift=min(1,abs(d)*1.86)
   q.root.position.set(x+.054*sin(i*2.46),.386+lift*.036,z)
   q.root.rotation.y=Q+f*(.173+.059*cos(time*.391+i))
   q.update(dt,{time:time+i*1.91,seated:true})
  }
 }
 return {update,dispose(){c.dispose();c.group.removeFromParent();guests.forEach(g=>{g.root.removeFromParent();g.dispose()})}}
}
export function bankView(host,s){
 const bank=kamo(),{scene}=bank,me=host.student()
 const shade=new T.PlaneGeometry(1.213,1.021),shadow=new T.Mesh(shade,shadowMaterial())
 const camera=new T.PerspectiveCamera(44,1,.04,763)
 const eye=new V(),aim=new V(),v=new V(),bottles=[],cast=[]
 let rin,ledge,oldMode='',walking=0
 scene.add(me.root,shadow)
 shadow.rotation.x=-Q
 function heroine(sport){
  if(rin?.sport===sport)return
  if(rin)rin.root.visible=false
  rin=cast[+sport]??=makeRin(sport)
  if(!rin.root.parent)scene.add(rin.root)
 }
 function setBottles(water,progress){
  for(let i=0;i<2;i++){
   if(!water){if(bottles[i])bottles[i].group.visible=false;continue}
   if(!bottles[i]){bottles[i]=bottle();scene.add(bottles[i].group)}
   const obj=bottles[i].group
   obj.visible=true
   const hand=rin.hands[i];hand.getWorldPosition(v)
   obj.position.copy(v);obj.position.x-=.047;obj.position.y-=.026
   obj.rotation.z=(i===0?.144:.06)+.033*cos(progress*4.395+i)
  }
 }
 function draw(dt,t,o,order){
  const {mode,elapsed:age,paired}=o
  const tall=(camera.aspect=host.renderer.domElement.width/host.renderer.domElement.height)<1
  const sitting=mode==='seat',bench=mode==='wait'||mode==='ping'||mode==='replied'||mode==='thinking'
  const back=comeBack.includes(mode),free=mode==='walk'||mode==='idle'
  const visible=sitting||back||free&&paired
  const first=mode!==oldMode
  oldMode=mode
  heroine(!!(s.d<9&&o.first||back||o.sport))
  if(first)me.backpack(free&&!paired)
  if(visible)rin.root.visible=true
  else rin.root.visible=false
  let x=7.228,z=benchZ+.351,y=.473,yaw=Q,speed=0,seat=bench||back
  let femaleX=7.22,femaleY=.456,femaleZ=benchZ-.338,angle=Q
  let joy=false,mood=.391,look=0,wave=false,water=false,offer=0,shy=false,talking=false,show=visible,shadowOn=false
  let focal=tall?58:46
  me.root.visible=true
  const gold=s.d>=116?min(1,.642+.358*(o.golden||0)):s.p>=2?.791:s.d<25?.215:.41
  rin.light.value.set(1.03,.991-.103*gold,.984-.131*gold)
  if(sitting){
   const {state:st}=order
   ledge??=embankment(scene,host,st.origin)
   const intimate=o.intimate&&st.chosen
   ledge.update(dt,t,st,intimate)
   x=5.213;y=.388;femaleX=x;femaleY=.33
   z=st.origin+st.mine+.356;femaleZ=z-.727
   seat=true;show=st.chosen;me.root.visible=show
   angle=Q+.179;yaw=Q-.12;look=sin(t*.556)*.46-.716
   joy=st.touches>0&&st.waiting>0
   talking=st.comment.startsWith('凛')&&st.waiting>.1
   if(intimate){angle=Q+.381;look=1.32+.64*sin(t*.56);mood=.668+.082*sin(t*1.241);yaw=Q-.31}
   if(intimate){
    aim.set(5.154,tall?1.263:1.206,z-.396)
    eye.set(tall?2.793:2.833,1.331,z+.617)
    focal=tall?57:34
   }else{
    // Focus on the neighbours as they move, with a gap in the centre.
    const center=st.origin+(st.chosen?.61*st.mine:.5*st.target)
    const half=max(5.16,abs(center-st.origin-st.actual[1]),abs(center-st.origin-st.actual[2]))
    const extent=max(tall?14.2:8.4,(half+.812)/max(.42,camera.aspect*.514))
    aim.set(5.041,.687,center)
    eye.set(5.021-extent,4.69+extent*.403,center+.251)
    focal=tall?68:53
   }
  }else if(back){
   me.root.visible=false
   const e=mode==='approach'?age:5.12,k=ease(e,.315,2.683)
   const step=1-ease(e,1.84,3.617)
   femaleX=9.192+max(0,3.22-e)*.413;femaleZ=benchZ-.433-step*.926;femaleY=.503
   angle=1.884;speed=step*.592;mood=.717;look=-.36
   joy=mode==='reunion'&&age>.447||age>3.627
   talking=mode==='confess'&&age<2.412||mode==='approach'&&age>.26&&age<2.023||mode==='bottles'&&age<1.95
   water=mode!=='confess'
   offer=mode==='bottles'?ease(age,.222,1.52):0
   shy=mode==='confess';if(shy){look=.642*sin(t*1.246);mood=.53}
   const pitch=PI-k*PI-.277*k
   const d=1.273
   eye.set(7.096,1.486+.13*k,benchZ+.17)
   aim.set(eye.x+d*cos(pitch),1.436+.282*k,eye.z+d*sin(pitch))
   focal=(tall?65:57)-k*(tall?14:21)
   if(mode==='bottles'||mode==='confess'){
    eye.set(7.878,1.726,10.443);aim.set(femaleX,1.775,femaleZ)
    focal=tall?56:41
   }
  }else if(mode==='empty'){
   me.root.visible=false
   const e=ease(age,0,6.41)
   eye.set(10.925-e*.291,tall?2.217:1.809,benchZ+3.078-e*.964)
   aim.set(6.821,1.064,benchZ+.008)
   focal=tall?59:40
  }else if(bench){
   const k=ease(age,0,8.54)
   eye.set(10.714-.317*k,2.159+.116*k,benchZ+1.251-.144*k)
   aim.set(4.491,1.41,benchZ-.223)
   focal=tall?59:41
  }else{
   walking=T.MathUtils.damp(walking,abs(o.speed),12,dt)
   const a=o.dir||0
   x=paired?10.146:9.616;y=.512;z=o.z
   yaw=a;speed=walking;shadowOn=true
   femaleX=x-.919;femaleY=.506;femaleZ=z-.099;angle=a
   mood=o.sport?.741:.518;talking=!!o.line
   look=.51+.79*sin(t*.607)
   const side=o.orbit+(paired?.742:.428)
   const r=tall?4.256:3.813
   eye.set(x-(paired?.465:0)+r*sin(side),2.003+.08*sin(t*.345),z+r*cos(side))
   aim.set(x-(paired?.469:0),tall?1.272:1.441,z-.077)
   focal=tall?59:43
  }
  me.root.position.set(x,y,z);me.root.rotation.y=yaw
  me.update(first?.471:dt,{time:t,seated:seat,speed:seat?0:speed,stance:bodyLook(s)})
  shadow.visible=shadowOn;shadow.position.set(x,.512,z)
  rin.root.visible=show
  if(show){
   rin.root.position.set(femaleX,femaleY,femaleZ);rin.root.rotation.y=angle
   rin.update(first?.6:dt,{time:t,speed,pose:seat&&!back?'bench':'bank',seated:seat&&!back,bench:seat&&!back,
    joy,shy,look,wave,mood,talking:host.articulation(talking),wind:.236,carry:water?1:0,offer})
  }
  setBottles(water,t)
  camera.position.copy(eye);camera.lookAt(aim)
  camera.fov=focal;camera.updateProjectionMatrix()
  bank.draw(host.renderer,camera,t,gold,x,z,s.d<25,show&&free)
  host.renderer.render(scene,camera)
 }
 function dispose(){
  me.dispose();cast.forEach(g=>g.dispose())
  for(let b of bottles){b.group.removeFromParent();b.dispose()}
  shade.dispose();ledge?.dispose();bank.dispose()
 }
 return {draw,dispose}
}
