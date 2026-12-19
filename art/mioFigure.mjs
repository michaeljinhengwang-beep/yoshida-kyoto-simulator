// Pose the procedural joints exactly as at the entrance. The round-trip back
// to Blender produces an editable figure with the same local pivots.
import fs from 'node:fs'
import {makeMio} from '../src/mio.js'
import * as T from 'three'
const m=makeMio()
m.update(1,{time:.92,wave:true,joy:true,look:-.24,mood:.53})
m.root.rotation.y=Math.PI
m.root.updateMatrixWorld()
const labels=['Head','Face details','Iris L','Lashes L','Brow L','Lid L','Laugh L','Iris R','Lashes R','Brow R','Lid R','Laugh R','Mouth','Lip highlight','Fringe','Ponytail','Headphones','Cardigan','Satchel','Sleeve L','Cuff L','Hand L','Sleeve R','Cuff R','Hand R','Pleats','Belt','Thigh L','Calf L','Shoe L','Thigh R','Calf R','Shoe R']
let index=0
const nodes=[],ids=new Map()
const f=arr=>Array.from(arr,v=>Math.round(v*1e6)/1e6)
m.root.traverse(o=>{
 const id=nodes.length
 ids.set(o,id)
 const item={id,parent:ids.get(o.parent),label:o===m.root?'Mio • 吉田':o===m.head?'Head pivot':'Pivot',matrix:f(o.matrix.elements)}
 nodes.push(item)
 if(!o.isMesh)return
 item.label=labels[index++]
 const g=o.geometry,c=g.attributes.color
 item.xyz=f(g.attributes.position.array)
 item.idx=g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,j)=>j)
 if(c)item.rgb=f(c.array)
 else{
  const uv=g.attributes.uv,colors=[]
  for(let i=0;i<uv.count;i++){
   const x=uv.getX(i),y=uv.getY(i),d=Math.hypot(x,y)
   const color=new T.Color(d>1?0xffeee7:d<.42?0x101020:0x183952)
   if(d<=.93&&d>.41)color.lerp(new T.Color(0x57c4b9),Math.min(1,.29-y*.78))
   if(Math.hypot(x+.37,y-.31)<.225)color.setHex(0xfffffb)
   colors.push(...color.toArray())
  }
  item.rgb=f(colors)
 }
})
fs.writeFileSync('qa/mio-pose.tmp',JSON.stringify(nodes))
console.log('Exported',index,'mesh objects')
