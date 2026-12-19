import * as T from 'three'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import leads from '../src/campusFigureData.js'
import neighbors from '../src/campusNeighbors.js'
import daily from '../src/campusDailyData.js'
import kits from '../src/campusMatchData.js'
import {sessionPCM,concertLength} from '../src/yearAudio.js'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({})
globalThis.ProgressEvent=class{}
const {makeStudent}=await import('../src/student.js')
const spawn=await makeStudent()
const joint=(p,k)=>p.root.getObjectByName('Bip01_'+k).getWorldPosition(new T.Vector3()).applyMatrix4(p.root.matrixWorld.clone().invert())
const figs=Object.keys({...leads,...daily,...neighbors})
assert.equal(figs.length,41)
const heads=new Set()
for(const id of figs){
 const p=spawn(id),obj=k=>p.root.getObjectByName(k)
 assert.equal(p.figure,id)
 assert(obj('Portrait')&&obj('Wardrobe').isSkinnedMesh)
 const head=obj('Portrait').geometry
 // Require distinct sculpt data, not just a new palette or shoulder bag.
 const {array:data}=head.getAttribute('position')
 const probe=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
 heads.add(createHash('sha256').update(probe).digest('hex'))
 assert.ok(obj('Eyelids').morphTargetInfluences.length>=2)
 assert.ok(obj('Mouth').morphTargetInfluences.length>=3)
 p.root.rotation.y=Math.PI
 p.distance(1000,2,false)
 assert(obj('Walkway').visible&&!obj('Portrait').visible)
 p.distance(0)
 assert(!obj('Walkway').visible&&obj('Portrait').visible)
 p.backpack(false);assert(!obj('CampusKit')?.visible)
 for(let i=0;i<9;i++){
  p.update(.58,{time:i,framed:true})
  const q=p.head.getWorldQuaternion(new T.Quaternion())
  assert.ok(Math.abs(new T.Euler().setFromQuaternion(q,'YXZ').y)<.18,id+' looks away during a portrait')
 }
 p.update(.4,{time:9,joy:true})
 assert.equal(obj('Eyelids').morphTargetInfluences[1],1)
 for(const opts of [{speed:1.2},{speed:4.8},{air:true,vy:3},{seated:true},{stance:{mode:'photo',sign:'victory'}},{apron:true},{talking:true}]){
  p.update(.4,{time:10,...opts});p.root.updateMatrixWorld(true)
  p.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),id+' '+o.name))
 }
 p.dispose()
}
assert.equal(heads.size,41)
assert.equal(Object.keys(kits).length,9)
for(const id of Object.keys(kits)){
 const actor=spawn('kit/'+id)
 const jersey=actor.root.getObjectByName('Varsity '+id+' '+kits[id].number)
 assert(jersey.isSkinnedMesh)
 assert(!actor.root.getObjectByName('Wardrobe'))
 for(const sink of [0,.4,.72,1]){
  actor.update(.35,{stance:{mode:'hoop',sink,guard:true,short:!kits[id].male}})
  const foot=joint(actor,'R_Toe0')
  if(sink>=.4)assert(Math.abs(foot.y)<.069,id+' planted foot '+foot.y)
 }
 actor.dispose()
}
for(const id of [0,1,'riku']){
 const p=spawn(id)
 for(const mode of (id==='riku'?['spot']:['cycle','bench'])){
  for(let t=0;t<32;t++){
   const phase=-t*Math.PI/8,rest=+(t%8===4),h=.25*(t%5)
   p.root.rotation.set(0,0,mode==='cycle'?.162*Math.sin(t*2.671):0)
   p.update(.16,{time:t,stance:{mode,weight:h,phase,rest}})
   p.root.updateMatrixWorld(true)
   for(const [i,s] of ['L_','R_'].entries()){
    const f=i*2-1
    if(mode==='spot'){
     const v=joint(p,s+'Hand')
     assert(v.x*f>.32&&v.x*f<.46&&v.y>.96&&v.y<1.207&&v.z<-.32,'spotter reach')
     continue
    }
    const front=mode==='bench'?new T.Vector3(f*.254,.757+.233*h+(.29-.233*h)*rest,.415+.157*rest):new T.Vector3(f*.245,1.062,-.576)
    const ankle=new T.Vector3(f*.137,.389+.162*f*Math.cos(phase)+.093,-.121+.162*f*Math.sin(phase)+.097)
    if(mode==='bench')assert(Math.abs(joint(p,s+'Toe0').y)<.022,'toe height')
    else assert(joint(p,s+'Foot').distanceTo(ankle)<.010,'pedal tracking')
    assert(front.distanceTo(joint(p,s+'Finger2'))<.046,'grip '+p.figure+' '+mode)
   }
  }
 }
 p.update(.5,{time:42})
 assert(joint(p,'Head').y>1.3,'posture reset')
 p.dispose()
}
for(const encore of [false,true]){
 const [a,b]=sessionPCM(encore)
 assert(a.length>22050*concertLength&&a.length===b.length)
 let rms=0,peak=0,stereo=0
 for(let i=0;i<a.length;i++){
  peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]))
  rms+=a[i]*a[i]+b[i]*b[i]
  stereo+=(a[i]-b[i])**2
 }
 rms=Math.sqrt(rms/(a.length*2))
 assert(rms>.024&&rms<.33&&peak<.99&&stereo/a.length>1e-5)
}
console.log('41 distinct character meshes, LOD, portrait poses, movement, hand and foot alignment, stereo concert OK')
