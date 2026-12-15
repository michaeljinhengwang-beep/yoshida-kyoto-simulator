import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {rigPoses} from './heroPose.js'
import {Wardrobe} from './heroMesh.js'
import {uniform} from './heroUniform.js'
import {visage} from './heroFace.js'
import {styleHair} from './heroHair.js'
import {shadeMegumi} from './shadeMegumi.js'
import {stageLook} from './sixEyes.js'

// Three-dimensional interpretations of the player's seven supplied model
// sheets and close-ups. They use the same MR bones and motion as the students.
export function buildHero(source,h,run){
  const rig=clone(source),remove=[]
  rig.name=['Gojo','Fushiguro','Itadori'][h]
  let body
  rig.traverse(o=>{
    if(!o.isMesh)return
    remove.push(o)
    if(o.material.name.endsWith('body'))body=o
  })
  rig.updateMatrixWorld(true)
  const m=new Wardrobe(rig)
  uniform(m,h,body)
  const {face,blink,open}=visage(m,h)
  styleHair(m,h)
  const width=[.918,.87,.883][h]
  rig.traverse(o=>{
    if(!o.isMesh||remove.includes(o)||o.name.endsWith('-line'))return
    // Preserve the head breadth while giving the uniform a narrower cut.
    if(o.name!=='Uniform'&&o.name!=='Hands'&&o.name!=='OtherHand')o.geometry.scale(1/width,1,1)
  })
  for(const o of remove)o.removeFromParent()
  return {rig,blink,open,width,poses:rigPoses(rig,h,run)}
}
export function motionLayer(h,model,template){
  const face=model.getObjectByName('Face-'+h)
  face.material=face.material.clone()
  const look=h===0?stageLook(model):h===1?shadeMegumi(model):null
  const fingers=h<2?['Hands','Hands-line'].map(k=>model.getObjectByName(k)):[]
  const band=model.getObjectByName('Blindfold'),fringe=model.getObjectByName('Fringe')
  const tuft=h===0?['Hair-0','Hair-0-line'].map(k=>model.getObjectByName(k)):[]
  const animated=[]
  for(const key of new Set(Object.values(template.poses).flatMap(Object.keys))){
    const node=model.getObjectByName('Bip01_'+key)
    animated.push({node,key,q:node.quaternion.clone()})
  }
  let hovering=0
  return {
    before(){
      for(const {node,q} of animated)node.quaternion.copy(q)
    },
    dispose(){look?.dispose()},
    after(dt,cast,fly,blink,time,skill,idle,sequence,domain){
      const cut=sequence>=0
      const acting=!h&&cut&&skill==='G'
      const palms=cut&&(h===1&&skill==='G'&&sequence<7.35||h===0&&['K','L'].includes(skill))
      for(const m of fingers)m.visible=!palms
      const ramp=(a,b)=>T.MathUtils.smoothstep(sequence,a,b)
      let rise=ramp(.88,2.71),open=ramp(2.66,3.678),cross=ramp(4.094,4.709),relax=ramp(10.67,11.98)
      hovering=T.MathUtils.damp(hovering,+fly,12,dt)
      const signs=template.poses
      const weight=T.MathUtils.smoothstep(cast,.02,.95)
      const attack=signs[skill]??signs.G
      const prepare=h===2?T.MathUtils.smoothstep(cast,0,.365):0
      for(const {node,key,q} of animated){
        q.copy(node.quaternion)
        if(signs.rest?.[key]&&idle>.0001)node.quaternion.slerp(signs.rest[key],idle*(1-hovering)*(1-weight))
        if(hovering>.001&&signs.fly[key])node.quaternion.slerp(signs.fly[key],hovering)
        if(prepare&&signs.ready[key])node.quaternion.slerp(signs.ready[key],prepare)
        if(acting){
          if(signs.G[key]){
            node.quaternion.copy(signs.grip[key]??q)
             .slerp(signs.lift[key]??q,rise)
             .slerp(signs.split[key]??q,open)
             .slerp(signs.G[key],cross).slerp(signs.rest?.[key]??q,relax)
          }
        }else if(cut&&h===1&&skill!=='G'){
          node.quaternion.slerp(attack[key]??q,.68+.32*ramp(.02,.34))
        }else if(cut&&h===1){
          node.quaternion.copy(signs.clasp[key]??q)
            .slerp(signs.bind[key]??q,ramp(0,1.161))
            .slerp(signs.plunge[key]??q,ramp(2.587,3.19))
            .slerp(signs.glare[key]??q,ramp(4.39,5.44))
            .slerp(q,ramp(7.27,8.69))
        }else if(cut&&!h){
          if(skill==='J'){
            node.quaternion.copy(signs.blue[key]??q)
              .slerp(signs.raise[key]??q,ramp(.631,1.728))
              .slerp(signs.sweep[key]??q,ramp(2.29,3.043))
              .slerp(signs.castJ[key]??q,ramp(3.15,3.716))
          }else {
            node.quaternion.copy((skill==='K'&&sequence>=1.221?signs.redNear:signs['cast'+skill])[key]??q)
              .slerp(signs.flick[key]??q,skill==='K'?ramp(2.573,2.706):ramp(4.214,4.512))
          }
        }else if(weight&&attack[key])node.quaternion.slerp(attack[key],weight)
      }
      const eyes=!cut&&blink>.34?template.blink:template.open
      if(face.material.map!==eyes)face.material.map=eyes
      look?.update(domain,sequence,time,blink,cast,skill)
      if(!h){
        band.visible=cast<.42&&!fly&&!domain
        fringe.visible=!band.visible
        for(const part of tuft)part.visible=band.visible
      }
    }
  }
}

