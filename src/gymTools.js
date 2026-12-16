import * as T from 'three'
import {space} from './space.js'
import {bicycle} from './bicycle.js'
import {makeRin} from './rin.js'
import {bodyLook} from './cycling.js'
const {sin,cos,PI,min,max}=Math,V=T.Vector3,Q=PI/2
const metal=0x747f84,black=0x242c34,navy=0x3f5765,ivory=0xe6d4ae,red=0xb74934
// Pop-up equipment at the side of the actual upper court. The bar is
// driven by both wrists after the animated rig is posed for the frame.
function machine(kind){
 const c=space(()=>800),props=c.group
 const {box,cyl,beam}=c
 const mat=kind==='stretch'
 box(0,.015,0,mat?1.01:2.844,.026,mat?2.282:3.179,mat?0x4a928c:0x404e5d)
 if(!mat){
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)box(x*.931,.028,z*1.053,.924,.002,1.048,0x35434e)
  for(let x of [-1,1])box(x*1.344,.03,0,.017,.003,3.081,0xe4bf8a)
 }
 c.contact(0,.014,0,1.692,2.01)
 let bike,rod,motion
 if(kind==='cycle'){
  bike=bicycle(true)
  bike.root.position.y=.026;props.add(bike.root)
 }
 if(kind==='bench'){
  box(0,.372,.223,.372,.102,1.319,black)
  box(0,.306,.237,.181,.079,1.278,metal)
  for(let f of [-1,1]){
   box(0,.187,.213+.524*f,.093,.275,.098,metal)
   box(0,.058,.213+.524*f,.639,.067,.119,black)
   box(f*.619,.689,.705,.072,1.291,.076,navy)
   box(f*.619,.063,.507,.118,.067,.721,metal)
   box(f*.619,1.16,.662,.082,.059,.164,metal)
   for(let y=0;y<6;y++)box(f*.619,.724+.067*y,.662,.026,.021,.024,black)
  }
  motion=space(()=>810)
  motion.cyl(0,0,0,.017,.017,1.966,metal,12,0,Q)
  for(let f of [-1,1]){
   motion.cyl(f*.311,0,0,.022,.022,.184,0x46464b,12,0,Q)
   motion.cyl(f*.776,0,0,.191,.191,.077,0x254c56,28,0,Q)
   motion.cyl(f*.819,0,0,.154,.154,.046,red,28,0,Q)
   motion.cyl(f*.857,0,0,.052,.052,.067,ivory,12,0,Q)
   motion.cyl(f*.743,0,0,.206,.206,.018,metal,28,0,Q)
  }
  motion.finish();rod=motion.group;props.add(rod)
 }
 if(kind==='pull'){
  for(let f of [-1,1]){
   box(f*.791,1.015,0,.089,1.989,.094,navy)
   box(f*.791,.082,0,.153,.102,1.271,metal)
   beam([f*.791,.125,.516],[f*.791,.651,0],.038,metal)
   box(f*.791,1.322,.047,.059,1.353,.053,black)
   box(f*.791,1.823,-.044,.051,.066,.026,red)
  }
  motion=space(()=>810)
  motion.cyl(0,0,0,.024,.024,1.694,metal,12,0,Q)
  for(let f of [-1,1])motion.cyl(.325*f,0,0,.028,.028,.43,black,16,0,Q)
  motion.finish();rod=motion.group;props.add(rod)
 }
 if(kind==='treadmill'){
  box(0,.119,.011,.875,.169,2.126,black)
  box(0,.201,.041,.634,.011,1.816,0x404347)
  for(let f of [-1,1]){
   box(f*.374,.201,.041,.093,.039,1.816,metal)
   beam([f*.382,.199,-.871],[f*.382,1.138,-.624],.034,metal)
   beam([f*.381,1.071,-.62],[f*.381,1.071,-.12],.031,black)
   box(f*.374,.191,-.866,.15,.164,.067,red)
  }
  box(0,1.158,-.606,.903,.303,.132,navy,0,0,-.457)
  box(0,1.191,-.539,.573,.202,.047,black,0,0,-.457)
  for(let j=0;j<5;j++)box((j-2)*.067,1.173,-.491,.051,.019,.023,0x86d3ab)
 }
 if(kind==='stretch'||kind==='squat'){
  for(let f of [0,1]){
   const x=.784+f*.241
   cyl(x,.101,.827,.092,.092,.385,metal,10,0,0,Q)
   for(let j of [-1,1])cyl(x,.112,.819+.141*j,.107,.107,.095,black,8,0,0,Q)
  }
 }
 // Plates stored outside the working area, and a towel and water bottle.
 for(let i=0;i<3;i++){
  cyl(-1.65,.087+.088*i,-.997,.203,.203,.083,i===1?red:navy,22)
  cyl(-1.65,.132+.088*i,-.997,.054,.054,.007,metal)
 }
 box(-1.431,.113,-.531,.423,.141,.271,0xf0ead6,.241)
 for(let j=0;j<3;j++)box(-1.423,.124+j*.029,-.536,.418,.024,.275,j===1?0x91c4da:ivory,.24)
 cyl(-1.303,.198,-.219,.054,.057,.314,0x479bb3)
 cyl(-1.303,.35,-.219,.037,.051,.051,ivory)
 cyl(-1.303,.39,-.219,.034,.034,.035,black)
 c.finish()
 const X=new V(1,0,0),v=new V()
 function move(o,l,r){
  if(bike)bike.turn(o.phase,o.feet/.326)
  if(rod){
   if(kind==='pull')rod.position.set(0,1.955,0)
   else{
    rod.position.copy(l).lerp(r,.5);rod.position.y+=.049
    rod.quaternion.setFromUnitVectors(X,v.copy(r).sub(l).normalize())
   }
  }
 }
 return {props,move,dispose(){props.removeFromParent();rod?.removeFromParent();motion?.dispose();bike?.dispose();c.dispose()}}
}
function unpack(actor,stage){
 const kit=actor.root.getObjectByName('CampusKit')
 const count=kit?.geometry.userData.shoes
 if(!count)return ()=>{}
 // Isolate the index ranges on this clone only. The original walking
 // outfit keeps its full daypack. Place its posed mesh beside the mat.
 actor.root.updateWorldMatrix(true,true)
 const origin=kit.geometry,shoes=origin.clone(),g=origin.clone(),v=new V(),bounds=new T.Box3()
 shoes.setDrawRange(0,count)
 const attr=g.attributes.position
 const idx=new Set(g.index.array.subarray(count))
 for(const i of idx){
  v.fromBufferAttribute(attr,i);kit.applyBoneTransform(i,v)
  actor.root.worldToLocal(v.applyMatrix4(kit.matrixWorld))
  attr.setXYZ(i,v.x,v.y,v.z);bounds.expandByPoint(v)
 }
 g.setIndex(new T.BufferAttribute(g.index.array.slice(count),1))
 g.computeVertexNormals()
 g.computeBoundingSphere()
 const bag=new T.Mesh(g,kit.material)
 bag.position.set(-1.637,.014-bounds.min.y,.337);bag.rotation.y=.71
 bag.castShadow=true;bag.receiveShadow=true
 kit.geometry=shoes;stage.add(bag)
 return ()=>{bag.removeFromParent();g.dispose();kit.geometry=origin;shoes.dispose()}
}
export function gymTools(host,s){
 const hall=host.world().sports,scene=host.scene,actor=host.student()
 const stage=new T.Group(),camera=new T.PerspectiveCamera(41,1,.039,660)
 const aim=new V(),eye=new V(),left=new V(),right=new V()
 const wrists=['L','R'].map(k=>actor.root.getObjectByName('Bip01_'+k+'_Hand'))
 stage.position.set(...hall.world(15.834,hall.level+.006,4.731));stage.rotation.y=hall.angle
 stage.add(actor.root);scene.add(stage)
 const dress=unpack(actor,stage)
 let kind,tool,rin
 const lamp=new T.HemisphereLight(0xfff7e2,0xc1d7ec,.431)
 stage.add(lamp)
 function setup(id){
  if(id===kind)return
  tool?.dispose();kind=id;tool=machine(id);stage.add(tool.props)
 }
 function draw(dt,time,o,talk){
  setup(o.id)
  const k=o.id,chat=!!talk,brag=chat&&talk.reply===3,leaving=brag?T.MathUtils.smoothstep(talk.duration,1.131,1.82):0
  const progress=brag?T.MathUtils.smoothstep(talk.duration,0,.57):0
  const root=actor.root
  tool.props.visible=!chat
  root.position.set(chat?-.583:0,chat?.011:k==='treadmill'?.214:.036,0)
  root.rotation.y=chat?-2.212:0
  actor.update(dt,{time,speed:!chat&&k==='treadmill'?o.speed:0,
   stance:{...bodyLook(s),mode:chat?brag?'flex':'':k,weight:chat?progress:o.power,phase:o.phase,tilt:o.stability}})
  root.updateWorldMatrix(true,true)
  if(!chat&&wrists.every(Boolean)){
   stage.worldToLocal(wrists[0].getWorldPosition(left));stage.worldToLocal(wrists[1].getWorldPosition(right))
   tool.move(o,left,right)
  }
  if(chat){
   if(!rin){rin=makeRin(true);stage.add(rin.root)}
   const away=max(0,(talk.duration||0)-1.624)
   rin.root.position.set(.563+away*.974,0,.103-away*.632)
   rin.root.rotation.y=2.127-leaving*3.227
   rin.update(dt,{time,speed:leaving*1.127,look:brag?-.468:.233,mood:brag?-.314:.774,joy:talk.reply===1?.687:0,talking:host.articulation(!brag&&sin(time*2.655)>-.388)})
  }
  camera.aspect=host.renderer.domElement.width/host.renderer.domElement.height
  const tall=camera.aspect<1
  const h=chat?1.11:k==='bench'?.61:k==='pull'?1.11:k==='squat'?.804:.953
  const side=k==='bench'?.946:k==='pull'?.602:k==='cycle'?1.18:k==='treadmill'?1.6:.716
  const dist=tall?(k==='bench'?6.738:6.104):4.216*(k==='bench'?.893:1)
  if(chat)eye.set(.13,1.532,tall?6.343:3.06)
  else eye.set(dist*sin(side),k==='bench'?2.11:k==='treadmill'?1.545:1.282,-dist*cos(side))
  aim.set(chat?.061:0,h,chat?0:k==='bench'?.181:-.13)
  if(tall)aim.y=chat?.493:h+.548
  if(!chat&&!tall){aim.x+=.53*cos(side);aim.z+=.53*sin(side)}
  camera.position.copy(stage.localToWorld(eye));camera.lookAt(stage.localToWorld(aim));camera.updateProjectionMatrix()
  host.filmFrame(camera,dt,false,()=>host.renderer.render(scene,camera),s)
 }
 return {draw,actor,stage,get grips(){return {left,right}},dispose(){stage.removeFromParent();dress();actor.dispose();tool?.dispose();rin?.dispose()}}
}
