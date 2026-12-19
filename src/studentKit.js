import * as T from 'three'
import rows from './studentKitData.js'
import {blenderMesh} from './blenderMesh.js'

// The original CampusKit renderable contains both the backpack and shoes.
// Bind the Blender detail pass in exactly the same space as its canvas panel.
// The source rig owns its skeleton; remove just our mesh when the mode ends.
const dressed=new WeakMap()
export function dressPlayer(id,a){
 const pack=a?.root?.getObjectByName('CampusKit')
 if(!pack?.isSkinnedMesh||!pack.parent||!rows[id])return ()=>{}
 const bones=pack.skeleton.bones
 const top=bones.findIndex(b=>b.name==='Bip01_Spine2')
 const mid=bones.findIndex(b=>b.name==='Bip01_Spine1')
 if(top<0||mid<0)return ()=>{}
 dressed.get(a)?.()
 const {geometry,material}=blenderMesh(rows[id])
 const n=geometry.attributes.position.count
 const j=new Uint16Array(n*4),w=new Float32Array(n*4)
 for(let i=0;i<n*4;i+=4){
  j[i]=top;j[i+1]=mid
  w[i]=.54;w[i+1]=.46
 }
 geometry.setAttribute('skinIndex',new T.BufferAttribute(j,4))
 geometry.setAttribute('skinWeight',new T.BufferAttribute(w,4))
 const details=new T.SkinnedMesh(geometry,material)
 details.name='YoshidaKit'+id
 details.castShadow=details.receiveShadow=true
 details.bind(pack.skeleton,pack.bindMatrix)
 // Follow the same conservative bounds as the animated student.
 details.boundingSphere=pack.boundingSphere?.clone()??new T.Sphere(new T.Vector3(0,.91,0),1.32)
 pack.parent.add(details)
 let removed=false
 const remove=()=>{
   if(removed)return
   removed=true
   details.removeFromParent()
   geometry.dispose()
   material.dispose()
   dressed.delete(a)
 }
 dressed.set(a,remove)
 return remove
}
