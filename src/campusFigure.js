import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import leads from './campusFigureData.js'
import daily from './campusDailyData.js'
import match from './campusMatchData.js'
import visitors from './campusNeighbors.js'
const bodies={...leads,...daily,...visitors}
import transforms from './figureSkeleton.js'
import {unpackFigure} from './figureMesh.js'
import {figurePaint} from './figurePaint.js'

const {sin,cos,abs,min,max}=Math
const sizes={new0:.976,new1:.964,riku:.982,aoi:.934,kiryu:.99,zhou:.945,arai:.969,saki:.957,chiharu:.978}
const street=Object.keys(daily),passing=Object.keys(visitors)
for(const id of [...street,...passing])sizes[id]=bodies[id].height
const list=Object.keys(sizes)
function character(bone){
 const [name,t,r,s,children]=bone,b=new T.Bone()
 b.name=name
 if(t)b.position.fromArray(t)
 if(r)b.quaternion.fromArray(r)
 if(s)b.scale.fromArray(s)
 for(const child of children)b.add(character(child))
 return b
}
function makeBatches(figure){
 const parts=[]
 for(const kind of [0,1,2,3,4,5,6,7]){
  const group=figure.parts.filter(p=>p.kind===kind)
  if(!group.length)continue
  const g=group.length>1?mergeGeometries(group.map(p=>p.g)):group[0].g
  g.name=['Wardrobe','CampusKit','Eyelids','Mouth','Portrait','Walkway','CafeApron','Tresses'][kind]
  parts.push({kind,g})
 }
 return {...figure,parts}
}
export async function campusFigures(credits){
 const figures={},kits={},ink=figurePaint()
 await Promise.all([
  ...list.map(async id=>{figures[id]=makeBatches(await unpackFigure(bodies[id]))}),
  ...Object.keys(match).map(async id=>{
   kits[id]=await unpackFigure(match[id])
   for(const part of kits[id].parts)part.g.name=part.name
  })
 ])
 return variant=>{
  const hasKit=typeof variant==='string'&&variant.startsWith('kit/')
  if(hasKit)variant=variant.substring(4)
  const extra=typeof variant==='number'&&variant>=2
  const id=extra&&variant>=20?passing[(variant-20)%passing.length]:extra?street[(variant-2)%street.length]:typeof variant==='number'?'new'+variant:variant
  const base=figures[id]
  const q=hasKit?{...base,joints:kits[id].joints,parts:[...kits[id].parts,...base.parts.filter(k=>[2,3,4,7].includes(k.kind))]}:base
  const model=new T.Group()
  model.name='Yoshida • '+id;model.userData.attribution=credits
  model.userData.figure=id
  model.add(character(transforms[+q.male]))
  model.updateMatrixWorld(true)
  const joints=q.joints.map(key=>{
   const b=model.getObjectByName('Bip01_'+key)
   if(!b)throw new Error('Missing bone '+key)
   return b
  })
  const skeleton=new T.Skeleton(joints)
  const width=q.male?(id==='riku'?.928:.881):.949
  const bone=model.getObjectByName('Bip01_Head')
  const socket=new T.Group(),portrait=new T.Group(),head=new T.Group()
  // A fixed transform from author space to the motion clip head bind pose.
  socket.matrix.copy(bone.matrixWorld).invert().multiply(new T.Matrix4().makeTranslation(...q.axis))
  socket.matrixAutoUpdate=false;bone.add(socket);socket.add(head);head.add(portrait)
  portrait.position.fromArray(q.axis).negate()
  head.scale.x=1/width
  const near=[],eyes=figurePaint(q.iris)
  let low,tail,lids,mouth,pack,bib,working=false
  for(const {kind,g} of q.parts){
   const skin=g.hasAttribute('skinIndex')
   const o=skin?new T.SkinnedMesh(g,ink):new T.Mesh(g,kind===2?eyes:ink)
   o.name=g.name
   o.castShadow=[0,1,4,7].includes(kind)
   if(kind===5){low=o;low.visible=false}
   else near.push(o)
   if(skin){
    model.add(o)
    o.bind(skeleton)
    o.boundingSphere=new T.Sphere(new T.Vector3(0,.91,0),1.36)
   }else if(kind===7){
    tail=new T.Group()
    portrait.add(tail);tail.add(o)
    tail.position.fromArray(q.axis).add(id==='saki'?new T.Vector3(-.082,-.122,-.072):new T.Vector3(0,.093,-.128))
    o.position.copy(tail.position).negate()
   }else portrait.add(o)
   if(kind===2)lids=o.morphTargetInfluences
   if(kind===3)mouth=o.morphTargetInfluences
   if(kind===1)pack=o
   if(kind===6){bib=o;o.visible=false}
  }
  const scale=sizes[id]*(extra?.964+.014*(variant%5):1)
  let detail=0,load=true,shadow=true
  const phase=list.indexOf(id)*1.275+(extra?variant*.52:0)
  function distance(next,cast=true){
   if(detail===next&&cast===shadow)return
   detail=next;shadow=cast
   for(const p of near){
    p.visible=!next&&(p!==pack||load&&!working)&&(p!==bib||working)
    if(!p.morphTargetInfluences)p.castShadow=cast
   }
   if(low){low.visible=!!next;low.castShadow=cast}
  }
  function update(dt,t,speed,air,blink,{talking=false,look=0,joy=0,mood,wind=0,apron=false}){
   if(bib&&working!==apron){
    working=apron;bib.visible=working&&!detail
    if(pack)pack.visible=load&&!working&&!detail
   }
   if(detail)return
   const time=t+phase,move=min(1,abs(speed)/3.6)
   if(tail){
    const amp=id==='saki'?.49:1
    tail.rotation.x=amp*(.027*sin(time*3.45)+.056*wind+.079*move*(1+cos(time*14.93))+.108*air)
    tail.rotation.z=amp*(.047*sin(time*2.69)+.143*move*sin(time*7.52)+.076*wind)
   }
   const relax=mood??(id==='riku'?.61:id==='kiryu'?.084:id==='arai'?.22:.433)
   const smile=joy?1:relax+.065*sin(1.78*time)
   const shut=joy?1:blink
   lids[0]=joy?0:shut;lids[1]=joy?1:0
   mouth[0]=max(0,smile);mouth[2]=max(0,-smile)
   mouth[1]=talking?.715*abs(sin(13.73*t+.54*sin(4.83*t)))*(.72+.28*cos(4.68*t)):joy?.385:0
   eyes.uniforms.look.value.set(.07*sin(time*1.438)+look*.274,.044*cos(time*1.44)-.011)
   head.rotation.set(.018+.012*sin(time*2.39)+(talking?.018*cos(t*6.27):0),look*.131,.018*cos(time*1.95)-.031*smile)
  }
  return {model,head,id,phase,width,scale,female:!q.male,index:list.indexOf(id),distance,update,
   backpack(on){load=on;if(pack)pack.visible=load&&!working&&!detail},
   dispose(){eyes.dispose()}
  }
 }
}
