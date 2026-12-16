// Fictional shop on the compressed street west of the university. A single
// display case, with genuine depth, rather than an image behind a menu.
import * as T from 'three'
import {space} from './space.js'
import {finishes} from './folio.js'
import {mobile} from './platform.js'
import {life,goods,buy} from './life.js'
import {eventAt,busyRin} from './term.js'
import {snack} from './snacks.js'
import {btn,safe,icon} from './handset.js'
const {PI,sin,cos,abs,min,max}=Math,Q=PI*.5
const names=['breakfast','water','matcha','melon']
const signs=['おにぎり　・　豆乳','天 然 水','京のおやつ','焼きたてパン']
const ivory=0xfff2d5,green=0x216757,honey=0xfbb531,steel=0x516064,paper=0xfff8ea
const badges=[green,0x397da4,0x386347,0x973722]
const center=j=>(j-1.5)*1.138
function rack(c,j,materials){
 const {oak,desk,walnut,enamel,glow}=materials
 const {label,box,cyl}=c
 const bread=j===3,x=center(j),id=names[j],colour=badges[j]
 const en=bread?oak:0xb9cbcb
 // Recess and light strips.
 box(x,1.04,-2.143,1.13,2.08,.09,bread?walnut:0x91a2aa)
 box(x,.182,-1.831,1.138,.358,.69,bread?walnut:steel)
 box(x,.166,-1.465,1.104,.237,.058,bread?oak:enamel)
 for(let i=0;i<6;i++)box(x,.086+.027*i,-1.432,.958,.011,.019,bread?walnut:0x304149)
 for(let side of [-1,1]){
  box(x+.554*side,1.176,-1.837,.033,1.708,.54,en)
  box(x+.554*side,1.19,-1.545,.028,1.737,.035,bread?walnut:enamel)
  box(x+.537*side,1.194,-1.632,.012,1.687,.024,glow)
 }
 for(let i=0;i<5;i++){
  let y=.383+i*.329
  box(x,y,-1.81,1.105,.031,.559,en)
  box(x,y+.006,-1.52,1.103,.061,.029,bread?walnut:ivory)
  box(x,y-.021,-1.523,1.103,.008,.027,colour)
  box(x,y-.031,-1.654,1.017,.014,.035,glow)
  if(bread)box(x,y+.026,-1.804,1.018,.027,.454,desk)
  const price=j===1?'2 本　180 円':goods[id][1]+' 円'
  for(let k of [-1,0,1]){
   const u=x+k*.322
   box(u,y+.005,-1.498,.208,.043,.011,0xfefcf7)
   label(price,u,y+.006,-1.491,.144,.033,0,k===0?0xbd3b2f:0x3b474d,0xfefcf7,'sans')
  }
  const n=[6,9,7,5][j],rows=mobile?2:3
  for(let k=0;k<n;k++){
   const u=x+((k+.5)/n-.5)*1.022
   const flavour=j===0?(k>3?2:k===2?1:0):j===1?(i===2?0:(k+i)%3):j===2?(i===2||k<3?0:i%2?2:1):i%3
   for(let z=0;z<rows;z++){
    if(z===0&&i!==2&&(i*2+j+k)%7===2)continue
    snack(c,u,y+(bread?.042:.016),-1.663-z*.152,id,flavour,z===0&&(i===2||!mobile))
   }
  }
 }
 box(x,1.968,-1.801,1.129,.166,.601,en)
 box(x,1.937,-1.486,1.084,.016,.029,honey)
 box(x,2.132,-1.527,1.129,.294,.085,colour)
 label(signs[j],x,2.127,-1.478,1.046,.185,0,ivory,colour,'sans')
 box(x,1.884,-1.57,1.09,.023,.105,glow)
 if(j===2){
  box(x,2.509,-1.77,.932,.381,.038,ivory)
  label('宇治抹茶　\n濃いめの、ひとくち。',x,2.512,-1.748,.876,.306,0,green,ivory)
  for(let k of [-1,1])cyl(x+k*.316,2.917,-1.77,.005,.005,.53,0x3e4344,6)
 }
}
function counter(c,m){
 const {oak,walnut,desk,glow}=m
 const {box:b,label,ball,cyl}=c
 const wall=c.mat('plaster',0xe6e1d6)
 b(.48,1.591,-2.375,9.281,3.341,.196,wall)
 b(.48,2.818,-2.198,9.28,.145,.198,green)
 b(.48,2.72,-2.188,9.28,.063,.188,honey)
 b(.48,2.65,-2.198,9.28,.09,.198,green)
 b(.48,3.271,1.23,9.28,.13,7.74,m.ceiling)
 for(let i=-4;i<=5;i++)for(let k=-2;k<6;k++)
  b(i,-.032,k, .997,.062,.997,i%2===k%2?0xd2cbbd:0xdad5ca)
 for(let i=-2;i<=2;i++)for(let j=-1;j<=2;j++){
  b(i*1.82,3.154,j*1.675+.187,1.27,.072,.247,m.enamel)
  b(i*1.82,3.115,j*1.675+.187,1.211,.012,.199,glow)
 }
 // Register. Coffee hopper, card terminal, thermal receipt and crate.
 b(3.407,.473,-.725,2.106,.95,.779,oak)
 b(3.407,.967,-.725,2.197,.067,.824,ivory)
 b(3.407,.693,-.328,2.096,.213,.023,green)
 b(3.407,.532,-.328,2.096,.066,.023,honey)
 label('たまごマート　吉田店',3.397,.699,-.31,1.233,.152,0,ivory,green,'sans')
 for(let k=0;k<9;k++)b(2.512+k*.21,.294,-.329,.011,.392,.018,walnut)
 b(3.431,1.057,-.618,.419,.115,.36,steel)
 b(3.431,1.209,-.645,.129,.331,.065,steel)
 b(3.431,1.351,-.641,.494,.264,.061,0x2a3841)
 label('お会計　/　REGI',3.431,1.349,-.608,.459,.225,0,0xedfdf7,0x397866,'sans')
 b(3.186,1.056,-.451,.115,.066,.122,0x243644)
 b(3.186,1.094,-.437,.098,.017,.077,0xaadfef,0,0,.186)
 b(3.948,1.278,-.841,.383,.551,.393,steel)
 b(3.948,1.196,-.619,.263,.253,.082,0x242425)
 b(3.948,1.398,-.618,.318,.113,.081,glow)
 label('珈 琲　100 円',3.948,1.398,-.574,.295,.08,0,0x333437,ivory)
 cyl(3.958,1.151,-.527,.047,.035,.123,paper)
 cyl(3.958,1.213,-.527,.048,.048,.008,0x513933)
 for(let j=0;j<6;j++){
  let v=.814+j*.237
  b(3.512,v,-2.027,2.069,.037,.436,desk)
  for(let i=0;i<9;i++){
   let u=2.637+i*.214
   b(u,v+.115,-1.955,.205,.196,.128,j%2?ivory:0xf6e0be)
   b(u,v+.127,-1.888,.203,.052,.013,badges[(j+i)%4])
  }
 }
 b(3.26,2.299,-2.082,1.587,.345,.12,green)
 label('レジ　①',3.25,2.304,-2.012,1.336,.214,0,paper,green)
 b(2.656,1.031,-.711,.471,.061,.263,0xaa8662)
 for(let j=0;j<3;j++)ball(2.522+j*.123,1.097,-.699,.06,.064,.058,0xfbab3e)
 // A warm display at the opposite end of the aisle.
 b(-3.242,.57,-1.813,1.741,1.133,.747,oak)
 for(let j=0;j<4;j++){
   const y=1.164+j*.223
   b(-3.241,y,-1.841,1.69,.052,.622,walnut)
   for(let k=0;k<8;k++){
    const x=-3.968+k*.204
    cyl(x,y+.093,-1.732,.068,.054,.138,ivory,10)
    cyl(x,y+.143,-1.732,.074,.074,.069,badges[(j+k)%4],10)
   }
 }
 b(-3.248,2.232,-1.753,1.726,.307,.052,0x9c4235)
 label('あ た た か い',-3.248,2.237,-1.715,1.216,.203,0,ivory,0x9c4235)
}
export function tamago({s,screen,host,finish,music,save}){
 const b=life(s),c=space(()=>543),scene=new T.Scene()
 const m=finishes(c),camera=new T.PerspectiveCamera(45,1,.019,42)
 const at=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3(),goal=new T.Vector3()
 for(let j=0;j<4;j++)rack(c,j,m)
 counter(c,m);c.finish();scene.add(c.group)
 const ambient=new T.HemisphereLight(0xecfbff,0xffdac0,1.944)
 const lamp=new T.DirectionalLight(0xffedda,1.835)
 lamp.position.set(1.789,3.144,1.441)
 lamp.castShadow=true;lamp.shadow.mapSize.set(mobile?512:1024,mobile?512:1024)
 Object.assign(lamp.shadow.camera,{left:-3.87,right:3.871,top:3.286,bottom:-2.872,near:.05,far:11})
 lamp.shadow.bias=-.000287;lamp.shadow.normalBias=.004
 const light=new T.PointLight(0xffd8a2,.88,2.41,2)
 light.position.set(3.45,2.38,-.734)
 scene.background=new T.Color(0xb4d1c7)
 scene.add(lamp,ambient,light)
 const staff=host.student(4)
 staff.root.position.set(2.919,.024,-1.432);staff.root.rotation.y=PI-.269
 staff.backpack(false);scene.add(staff.root)
 const goodsKeys=names.map((name,i)=>btn('aisle:'+i,'<i>'+('0'+(i+1))+'</i>'+['早餐','饮料','甜点','面包'][i],'shelf-tab'))
 let selection=-1,message='',finger=null,clock=0,previous=0,snap=true,frame=-1
 const ready=()=>s.met&&b.bag.matcha>0&&!s.finished&&s.d!==b.gave&&!eventAt(s)&&s.d<116&&!busyRin(s)
 function panel(){
  const id=names[selection],item=goods[id]
  const text=message||(!item?b.recall.matcha!=null&&s.d>55&&b.recall.gift==null?'她说过，比起太甜的，更喜欢微苦的。':'在货架间左右滑动，或点下方挑选。':item[2])
  screen.innerHTML='<section class="tamago"><header><span><small>たまごマート　/　吉田</small><b>生协卡　¥ '+b.balance+'</b></span>'+
    btn('quitShop','离店','filmkey')+'</header><section class="till"><div class="goods-label">'+
     '<div><b>'+(item?item[0]+'　¥'+item[1]:'今天想带点什么？')+'</b><p>'+safe(text)+'</p></div>'+
     (id?btn('bag:'+id,'购买','solid'):'')+'</div>'+
     '<aside>'+goodsKeys.map((button,i)=>i===selection?button.replace('shelf-tab','shelf-tab on'):button).join('')+
     btn('aisle:-1',icon('pin')+'全景','shelf-tab')+'</aside>'+
     '<footer><span>保冷袋　冰水 × '+b.bag.water+'　 布丁 × '+b.bag.matcha+'</span>'+
     (ready()?btn('forRin','带一份布丁给凛　→','shelf-tab gift'):'')+'</footer></section></section>'
 }
 function select(j){
  selection=j;message=''
  music.note(68+j*2,.143,.046)
  panel()
 }
 function action(k,a){
  if(k==='quitShop'){finish({});return}
  if(k==='aisle'&&+a>=-1&&+a<4){select(+a);return}
  if(k==='bag'&&a===names[selection]){
   const before=b.balance
   message=buy(s,a)
   if(before!==b.balance){music.note(87,.233,.068);music.note(80,.331,.059,.16)}
   save();panel();return
  }
  if(k==='forRin'&&ready()){finish({gift:true});return}
 }
 function key(e){
  if(e.repeat)return
  if(e.code==='Escape')action('quitShop')
  if(/^Digit[1-4]$/.test(e.code))select(+e.code.at(-1)-1)
  if(e.code==='ArrowLeft'||e.code==='KeyA')select(selection<=0?3:selection-1)
  if(e.code==='ArrowRight'||e.code==='KeyD')select((selection+1)%4)
  if(e.code==='Space'||e.code==='Enter'||e.code==='KeyE'){
   if(selection===-1)select(0)
   else action('bag',names[selection])
  }
 }
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),1.568)
 function down(e){
  if(!e.target.closest('.till,header')){
   finger={x:e.clientX,y:e.clientY,id:e.pointerId}
   screen.setPointerCapture(e.pointerId)
  }
 }
 function up(e){
  if(finger?.id!==e.pointerId)return
  const dx=e.clientX-finger.x,dy=e.clientY-finger.y
  finger=null
  if(abs(dx)>29&&abs(dy)<abs(dx)){
   select(dx<0?(selection+1)%4:selection<=0?3:selection-1)
  }else if(abs(dx)<10&&abs(dy)<10){
   const dest=new T.Vector3()
   ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
   if(ray.ray.intersectPlane(plane,dest)&&dest.y>=.279&&dest.y<=2.597){
    const k=Math.round(dest.x/1.138+1.5)
    if(k>=0&&k<4)select(k)
    else if(selection!==-1)select(-1)
   }
  }
 }
 function blur(){finger=null}
 const listeners={pointerdown:down,pointerup:up,pointercancel:blur}
 for(let [k,f] of Object.entries(listeners))screen.addEventListener(k,f)
 function tick(dt,t){
  clock+=dt
  if(clock-frame<(mobile?.042:.03))return
  frame=clock
  const delta=t-previous;previous=t
  staff.update(delta,{time:t})
  const aspect=camera.aspect=host.renderer.domElement.width/host.renderer.domElement.height
  const tall=aspect<.886,home=selection<0
  const drift=.038*sin(t*.611)
  if(home){
   goal.set(tall?.733:1.546,tall?1.128:1.417,tall?5.507:2.809)
   at.set(tall?.151:.467,tall?.542:.892,-1.53)
  }else{
   const x=center(selection)
   goal.set(x+.093+drift,1.323,tall?-.347:-.617)
   at.set(x,.99-(tall?.118:.067),-1.604)
  }
  const k=snap?1:1-Math.exp(-delta*6.36)
  eye.lerp(goal,k);aim.lerp(at,k)
  camera.position.copy(eye);camera.lookAt(aim)
  camera.fov+=((home?tall?68:49:tall?66:42)-camera.fov)*k
  camera.updateProjectionMatrix();host.renderer.shadowMap.needsUpdate=snap
  host.renderer.render(scene,camera);snap=false
 }
 panel();music.note(74,.57,.091);music.note(81,.594,.066,.219)
 return {tick,key,action,blur,dispose(){
  for(let [k,f] of Object.entries(listeners))screen.removeEventListener(k,f)
  staff.root.removeFromParent();staff.dispose();c.dispose();lamp.shadow.dispose();scene.clear()
 }}
}
