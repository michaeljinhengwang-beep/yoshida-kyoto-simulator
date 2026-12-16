import * as T from 'three'
import {poses} from './bodyLanguage.js'
import {wardrobeTextures,compactWardrobe} from './wardrobeTextures.js'
import {mobile} from './platform.js'
import crowd from './crowdIndices.js'
import {buildHero,motionLayer} from './hero.js'
import { campusKit } from './studentGear.js'
import { extra } from './studentMotion.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { actors, motion, credits } from './studentData.js'

// The skin and animation clips come from Microsoft Rocketbox. Preserve the
// license text on the template and every in-game copy even in minified builds.
function decode(data){
  if(mobile&&Uint8Array.fromBase64)return Uint8Array.fromBase64(data).buffer
  const str=atob(data), result=new Uint8Array(str.length)
  for(let i=0;i<str.length;i++)result[i]=str.charCodeAt(i)
  return result.buffer
}
function bindClips(rig,index){
  rig.animations.push(...extra[index].map(c=>T.AnimationClip.parse(c)))
  const clips={}
  for(const clip of rig.animations){
    clips[clip.name]=clip
    const hips=clip.tracks.find(t=>t.name.endsWith('.position'))
    if(!hips)continue
    const p=hips.values, n=p.length
    const length=p[n-1]-p[2]
    for(let i=0;i<n;i+=3)p[i+2]-=length*(hips.times[i/3]/clip.duration)
  }
  return clips
}

const levels=new WeakMap()
function ranges(name,o){
 const g=o.geometry
 if(!o.isSkinnedMesh||!g?.index)return
 const data=crowd[name]?.[o.name+'::'+g.index.count]
 if(!data)return
 const result=data.map(item=>{
  if(!item)return g
  let [count,encoded]=item
  const b=new Uint16Array(count)
  if(g.attributes.position.count>=65535)return g
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(b.buffer),count,2,new Uint8Array(decode(encoded)))
  const reduced=new T.BufferGeometry()
  reduced.attributes=g.attributes;reduced.morphTargetsRelative=g.morphTargetsRelative
  reduced.morphAttributes=g.morphAttributes
  reduced.setIndex(new T.BufferAttribute(b,1))
  reduced.boundingSphere=g.boundingSphere
  return reduced
 })
 levels.set(g,[g,...result])
}
export async function makeStudent(){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const load=data=>loader.parseAsync(decode(data),'')
  async function loadActor([name,source],id){
      const {scene}=await load(source)
      scene.userData.attribution=credits
      scene.name=name
      if(name==='Female_Adult_08'||name==='Male_Adult_10')campusKit(scene,name.startsWith('Female'))
      scene.traverse(obj=>{
        if(!obj.isMesh)return
        obj.castShadow=obj.receiveShadow=true
        ranges(name,obj)
        obj.boundingSphere=new T.Sphere(new T.Vector3(0,.91,0),1.32)
        let mat=obj.material
        if(mat.map)mat.map.anisotropy=mobile?2:4
      })
      if(mobile)await compactWardrobe(scene,id)
      return scene
  }
  async function loadCast(){
    if(!mobile)return Promise.all(actors.map(loadActor))
    const list=[]
    for(let i=0;i<actors.length;i++)list.push(await loadActor(actors[i],i))
    return list
  }
  const [rigs,people]=await Promise.all([
    Promise.all(motion.map(load)).then(list=>list.map(bindClips)),
    loadCast()
  ])
  const heroes=[],costumes=await wardrobeTextures(people)
  spawn.costumes=costumes
  spawn.actorRoots=()=>heroes.map(t=>t.rig)
  return spawn
  function spawn(variant=0){
    const hero=variant>=10&&variant<=12?variant-10:-1
    const template=hero>=0?(heroes[hero]??=buildHero(people[1],hero,rigs[0].run)):null
    const id=template?0:variant?1+(variant-1)%(people.length-1):0
    const root=new T.Group(),model=clone(template?.rig??people[id]),f=model.name.startsWith('Female')
    const overlay=template&&motionLayer(hero,model,template)
    const scale=template?[1.009,.944,.949][hero]:[.982,.964,.957,.944,.985,.962,.949,.947,.97][id]
    model.scale.setScalar(scale)
    if(template)model.scale.x*=template.width
    model.rotation.y=Math.PI
    root.add(model)
    const mixer=new T.AnimationMixer(model)
    const clips=rigs[+f]
    const idle=mixer.clipAction(clips[['idle','idle_look_around','idle_breathe'][id%3]]).play()
    const seatedPose=mixer.clipAction(clips.sit_chair_idle).play()
    const gaits=['walk','jog','run'].map((key,i)=>{
      const action=mixer.clipAction(clips[key]).play()
      action.paused=true
      return {action,phase:(f?[.19,.215,.163]:[.658,.246,.718])[i],duration:clips[key].duration,
              cycle:clips[key].duration*(f?[1.214,3.157,5.379]:[1.012,3.075,5.839])[i]*scale}
    })
    const facial=[],detail=[]
    let quality=0
    model.traverse(o=>{
      if(o.morphTargetInfluences)facial.push(o.morphTargetInfluences)
      if(hero<0&&o.isMesh&&levels.has(o.geometry))detail.push([o,levels.get(o.geometry)])
    })
    idle.time=(.65+id*2.798)%idle.getClip().duration
    let gait=.25+(id*.317)%1, jumpFoot=0
    let body
    let smoothSpeed=0,stride=0,seat=0,leap=0,landing=0,airborne=false
    function update(dt,{speed=0,air=false,vy=0,seated=false,time=0,cast=0,fly=false,skill='',sequence=-1,domain=false,stance=null}={}){
      body?.reset()
      const damp=T.MathUtils.damp,step=T.MathUtils.smoothstep
      smoothSpeed=damp(smoothSpeed,Math.abs(speed),16,dt)
      const sit=+seated
      air=air&&!fly
      const takeoff=air&&!airborne
      if(takeoff)jumpFoot=gait%1<.5?0:.5
      if(!air&&airborne)landing=1
      airborne=air
      landing=damp(landing,0,17,dt)
      stride=damp(stride,step(Math.abs(speed),.04,.65),18,dt)
      seat=damp(seat,sit,20,dt)
      leap=damp(leap,+air,air?20:15,dt)
      const moving=1-(1-stride)*(1-leap)
      const jog=step(smoothSpeed,1.55,2.65)
      const sprint=step(smoothSpeed,3.35,5.34)
      const walking=(1-jog)*(1-leap)
      const running=(1-leap)*sprint+leap*.64
      const jogging=1-walking-running
      const cycle=walking*gaits[0].cycle+jogging*gaits[1].cycle+running*gaits[2].cycle
      if(air){
        gait=jumpFoot-.147+.18*step(-vy,-5,5)
      }else{
        gait=(gait+dt*T.MathUtils.clamp(Math.abs(speed)/(cycle*(1+(stance?.build||0)*.026+(stance?.posture||0)*.03)),.38,2.04)+1)%1
      }
      for(let i=0;i<gaits.length;i++){
        const {action,phase,duration}=gaits[i]
        action.weight=(i===0?walking:i===1?jogging:running)*moving*(1-seat)
        action.time=(gait+phase+1)%1*duration
      }
      idle.weight=(1-moving)*(1-seat)
      seatedPose.weight=seat
      overlay?.before()
      mixer.update(dt)
      // A quick eye closure and a small asymmetric expression soften the rest pose.
      const t=(time+id*1.239)%7.67
      const blink=1-step(Math.min(Math.abs(t-2.11),Math.abs(t-6.69)),0,.104)
      const smile=.17+.035*Math.sin(time*1.47+id)
      for(const f of facial){
        f[0]=f[1]=blink
        f[2]=smile
        f[3]=smile*.8
      }
      model.position.y=-.026*landing
      overlay?.after(dt,cast,fly,blink,time,skill,idle.weight,sequence,domain)
      if(stance&&hero<0)(body??=poses(root,model)).apply(stance)
    }
    update(0)
    function distance(squared,cost=0,shadow=true){
      const d1=[16,11.8,8.2][cost]+(quality===0?1.66:0),d2=[38,27,19][cost]+(quality<2?3:0)
      const next=squared<d1*d1?0:squared<d2*d2?1:2
      for(const [o,levels] of detail){
        o.castShadow=shadow
        if(quality!==next)o.geometry=levels[next]
      }
      quality=next
    }
    const pack=model.getObjectByName('CampusKit'),dressed=pack?.geometry
    let shoes
    function backpack(on=true){
      if(!dressed?.userData.shoes||hero>=0)return
      if(!on&&!shoes){shoes=dressed.clone();shoes.setDrawRange(0,dressed.userData.shoes)}
      pack.geometry=on?dressed:shoes
    }
    function dispose(){
      if(shoes){pack.geometry=dressed;shoes.dispose()}
      overlay?.dispose();mixer.stopAllAction();mixer.uncacheRoot(model)
      const rigs=new Set()
      model.traverse(o=>{if(o.skeleton)rigs.add(o.skeleton);if(hero>=0&&o.name==='Face-'+hero)o.material.dispose()})
      rigs.forEach(r=>r.dispose())
    }
    return {wardrobe:template?-1:id,backpack,root,update,dispose,distance,get quality(){return quality}}
  }
}
