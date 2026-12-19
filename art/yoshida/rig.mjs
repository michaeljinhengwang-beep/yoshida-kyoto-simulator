// Source only joint positions from the licensed motion rig. No mesh/texture data.
import {actors} from '../../src/studentData.js'
import * as T from 'three'
import fs from 'node:fs'
const poses=[],skeletons=[]
for(let i=0;i<2;i++){
 const b=Buffer.from(actors[i][1],'base64')
 const source=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 const pose={}
 function bone(k){
  const v=source.nodes[k]
  if(v.mesh!=null)return null
  const children=(v.children||[]).map(bone).filter(Boolean)
  return [v.name.replaceAll(' ','_'),v.translation,v.rotation,v.scale,children]
 }
 skeletons.push(bone(source.scenes[0].nodes[0]))
 function walk(k,m,p){
  const n=source.nodes[k]
  const w=m.clone().multiply(n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(
    new T.Vector3(...n.translation||[0,0,0]),new T.Quaternion(...n.rotation||[0,0,0,1]),new T.Vector3(...n.scale||[1,1,1])))
  const id=(n.name||'').replaceAll(' ','_').replace('Bip01_','')
  if(!n.mesh&&n.mesh!==0&&id){
   pose[id]=[...new T.Vector3().setFromMatrixPosition(w).multiplyScalar(1000).toArray().map(x=>+x.toFixed(3)),p]
   p=id
  }
  n.children?.forEach(j=>walk(j,w,p))
 }
 source.scenes[0].nodes.forEach(j=>walk(j,new T.Matrix4(),null))
 poses.push(pose)
 console.log(actors[i][0],Object.entries(pose).filter(([k])=>!k.startsWith('R_')&&!k.includes('Bone')).map(([k,v])=>k+':'+v.slice(0,3).map(Math.round).join(',')).join(' '))
}
fs.writeFileSync(new URL('../../src/figureSkeleton.js',import.meta.url),'// Rest transforms from Microsoft Rocketbox (MIT). See licenses and rig.mjs.\nexport default '+JSON.stringify(skeletons)+'\n')
fs.writeFileSync(new URL('bind.json',import.meta.url),JSON.stringify(poses))
