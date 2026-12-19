import * as T from 'three'
import {poses} from './bodyLanguage.js'
import {campusFigures} from './campusFigure.js'
import {mobile} from './platform.js'
import {buildHero,motionLayer} from './hero.js'
import { extra } from './studentMotion.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { actors, motion, credits } from './studentData.js'

// Motion data and the rig for the original guest appearances use Rocketbox.
// The campus cast has its own original Blender geometry.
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

export async function makeStudent(){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const load=data=>loader.parseAsync(decode(data),'')
  const [rigs,source,figure]=await Promise.all([
    Promise.all(motion.map(load)).then(list=>list.map(bindClips)),
    load(actors[1][1]).then(({scene})=>{scene.userData.attribution=credits;return scene}),
    campusFigures(credits)
  ])
  const heroes=[]
  spawn.actorRoots=()=>heroes.map(t=>t.rig)
  return spawn
  function spawn(variant=0){
    const hero=variant>=10&&variant<=12?variant-10:-1
    const template=hero>=0?(heroes[hero]??=buildHero(source,hero,rigs[0].run)):null
    const custom=template?null:figure(variant)
    const id=custom?.index||0
    const root=new T.Group(),model=custom?.model??clone(template.rig),f=custom?.female??false
    const overlay=template&&motionLayer(hero,model,template)
    const scale=template?[1.009,.944,.949][hero]:custom.scale
    model.scale.setScalar(scale)
    model.scale.x*=template?template.width:custom.width
    model.rotation.y=Math.PI
    root.add(model)
    const mixer=new T.AnimationMixer(model)
    const clips=rigs[+f]
    const idle=mixer.clipAction(clips[['idle','idle_look_around','idle_breathe'][id%3]]).play()
    const attentive=mixer.clipAction(clips.idle_breathe).play()
    const seatedPose=mixer.clipAction(clips.sit_chair_idle).play()
    const gaits=['walk','jog','run'].map((key,i)=>{
      const action=mixer.clipAction(clips[key]).play()
      action.paused=true
      return {action,phase:(f?[.19,.215,.163]:[.658,.246,.718])[i],duration:clips[key].duration,
              cycle:clips[key].duration*(f?[1.214,3.157,5.379]:[1.012,3.075,5.839])[i]*scale}
    })
    let quality=0
    idle.time=(.65+id*2.798)%idle.getClip().duration
    let gait=.25+(id*.317)%1, jumpFoot=0
    let body
    let smoothSpeed=0,stride=0,seat=0,leap=0,landing=0,airborne=false
    function update(dt,options={}){
      let {speed=0,air=false,vy=0,seated=false,time=0,cast=0,fly=false,skill='',sequence=-1,domain=false,stance=null}=options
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
      const fixed=['cycle','bench','spot','piano'].includes(stance?.mode)
      idle.paused=fixed
      if(fixed)idle.time=.34
      const steady=options.framed||stance?.mode==='photo'||stance?.mode==='speak'||!fixed&&(variant===0||variant===1)
      const stand=(1-moving)*(1-seat)
      idle.weight=steady?0:stand
      if(steady||attentive!==idle)attentive.weight=steady?stand:0
      seatedPose.weight=seat
      overlay?.before()
      mixer.update(dt)
      // A quick eye closure and a small asymmetric expression soften the rest pose.
      const t=(time+id*1.239)%7.67
      const blink=1-step(Math.min(Math.abs(t-2.11),Math.abs(t-6.69)),0,.104)
      custom?.update(dt,time,speed,air,blink,options)
      model.position.y=-.026*landing
      overlay?.after(dt,cast,fly,blink,time,skill,idle.weight,sequence,domain)
      if(stance&&hero<0)(body??=poses(root,model)).apply(stance)
    }
    update(0)
    function distance(squared,cost=0,shadow=true){
      const near=[13.25,9.65,7.3][cost]+(quality===0?1.5:0)
      quality=squared<near*near?0:1
      custom?.distance(quality,shadow)
    }
    function backpack(on=true){custom?.backpack(on)}
    function dispose(){
      custom?.dispose()
      overlay?.dispose();mixer.stopAllAction();mixer.uncacheRoot(model)
      const rigs=new Set()
      model.traverse(o=>{if(o.skeleton)rigs.add(o.skeleton);if(hero>=0&&o.name==='Face-'+hero)o.material.dispose()})
      rigs.forEach(r=>r.dispose())
    }
    return {head:custom?.head,figure:custom?.id,backpack,root,update,dispose,distance,get quality(){return quality}}
  }
}
