// Local coordinates in metres. One solver per training session, never
// attach it to the 1000 m walking world or keep it stepping in the menus.
import initJolt from 'jolt-physics/wasm-compat'
let ready
export function unloadCourt(){ready=null}
export async function loadCourt(){
 if(!ready)ready=initJolt().catch(error=>{ready=null;throw error})
 return ready
}
export const ballRadius=.1192,hoopY=3.05,step=1/180
export function courtPhysics(J,hoop=-12.42){
 const settings=new J.JoltSettings()
 settings.mMaxWorkerThreads=0
 settings.mMaxBodies=128
 settings.mMaxBodyPairs=224
 settings.mMaxContactConstraints=128
 const mask=new J.ObjectLayerPairFilterTable(2)
 mask.EnableCollision(0,1)
 const layers=new J.BroadPhaseLayerInterfaceTable(2,2)
 for(let i=0;i<2;i++){
  let layer=new J.BroadPhaseLayer(i)
  layers.MapObjectToBroadPhaseLayer(i,layer)
  J.destroy(layer)
 }
 settings.mObjectLayerPairFilter=mask
 settings.mBroadPhaseLayerInterface=layers
 settings.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(layers,2,mask,2)
 const sim=new J.JoltInterface(settings)
 J.destroy(settings)
 const world=sim.GetPhysicsSystem(),bodies=world.GetBodyInterface()
 const p=new J.RVec3(0,0,0),q=new J.Quat(0,0,0,1)
 const v=new J.Vec3(0,0,0),w=new J.Vec3(0,0,0)
 const parts=[]
 const on=J.EActivation_Activate,off=J.EActivation_DontActivate
 function body(shape,x,y,z,angle,bounce,moving=false){
   p.Set(x,y,z)
   q.Set(0,Math.sin(angle/2),0,Math.cos(angle/2))
   const spec=new J.BodyCreationSettings(shape,p,q,moving?J.EMotionType_Dynamic:J.EMotionType_Static,moving?1:0)
   spec.mRestitution=bounce;spec.mFriction=moving?.55:.48
   if(moving){
    spec.mLinearDamping=.009;spec.mAngularDamping=.057
    spec.mMotionQuality=J.EMotionQuality_LinearCast
   }
   const b=bodies.CreateBody(spec)
   parts.push(b)
   bodies.AddBody(b.GetID(),moving?on:off)
   J.destroy(spec)
   return b
 }
 function wall(x,y,z,a,b,d,angle,restitution){
   v.Set(a,b,d)
   return body(new J.BoxShape(v,Math.min(.006,.7*Math.min(a,b,d))),x,y,z,angle,restitution)
 }
 wall(0,-.183,0,26.741,.183,25,0,.768)
 wall(0,3.458,hoop-.394,.906,.548,.032,0,.711)
 const n=28,r=.228
 for(let i=0;i<n;i++){
   const a=(i+.5)*2*Math.PI/n
   wall(r*Math.sin(a),hoopY,hoop+r*Math.cos(a),Math.PI*r/n+.005,.0117,.0119,a,.641)
 }
 wall(0,hoopY-.026,hoop-.291,.068,.043,.079,0,.64)
 world.OptimizeBroadPhase()
 const shape=new J.SphereShape(ballRadius)
 shape.SetDensity(86.9)
 const ball=body(shape,0,1.91,0,0,.568,true)
 let gone=false
 function release(pos,velocity,spin=[-7.6,0,0]){
   p.Set(...pos);v.Set(...velocity);w.Set(...spin);q.Set(0,0,0,1)
   bodies.SetPositionAndRotation(ball.GetID(),p,q,on)
   bodies.SetLinearAndAngularVelocity(ball.GetID(),v,w)
 }
 const read=(pos,rot,vel)=>{
   const a=ball.GetPosition(),b=ball.GetRotation(),c=ball.GetLinearVelocity()
   pos.set(a.GetX(),a.GetY(),a.GetZ())
   if(rot)rot.set(b.GetX(),b.GetY(),b.GetZ(),b.GetW())
   if(vel)vel.set(c.GetX(),c.GetY(),c.GetZ())
 }
 return {release,read,catchNet(x,y,z){v.Set(x*.161,y*.732,z*.161);bodies.SetLinearVelocity(ball.GetID(),v)},advance(){sim.Step(step,1)},dispose(){
  if(gone)return
  gone=true
  for(let part of parts){
    const id=part.GetID()
    bodies.RemoveBody(id);bodies.DestroyBody(id)
  }
  parts.length=0
  for(let obj of [p,q,v,w,sim])J.destroy(obj)
 }}
}
