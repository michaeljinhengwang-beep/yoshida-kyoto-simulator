import parts from './electiveCostumeData.js'
import {blenderMesh} from './blenderMesh.js'

// Female 14 has the knit cardigan. Male 10 wears a track jacket and
// Male 07 a collared shirt under a blazer. Keep these bind poses in sync
// with the millimetre measurements in art/electiveCostume.py.
export const models={aoi:5,riku:1,kiryu:8}

export function dressCast(id,a){
 if(!Object.hasOwn(models,id))return a
 const model=a.root.children[0]
 const added=[]
 for(const [key,rows] of Object.entries(parts)){
   const [role,name]=key.split('.')
   if(role!==id)continue
   const bone=model.getObjectByName('Bip01_'+name)
   if(!bone||bone.getObjectByName(key))continue
   // Meshes already contain the rest transform of their target socket.
   const mesh=blenderMesh(rows)
   mesh.name=key
   bone.add(mesh)
   added.push(mesh)
 }
 if(added.length){
   const dispose=a.dispose
   a.dispose=()=>{
     for(const m of added){m.removeFromParent();m.geometry.dispose();m.material.dispose()}
     added.length=0
     dispose?.call(a)
   }
 }
 return a
}
