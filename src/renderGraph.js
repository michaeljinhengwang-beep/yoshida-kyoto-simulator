// Each node names its inputs and produces exactly one named resource.
// Build on a view/quality change. Execution has no graph traversal,
// transient render target allocation, readback or GPU synchronization.
export class RenderGraph {
 constructor(resources,meter=null){
  this.resources=resources
  this.meter=meter
  this.nodes=new Map()
  this.attachments=[]
  this.tasks=[]
 }
 pass(id,{title=id,reads=[],output=null,run}){
  if(typeof run!=='function')throw TypeError('Missing render function '+id)
  if(!id||this.nodes.has(id))throw Error('Duplicate render output '+id)
  this.nodes.set(id,{id,title,reads:[...reads],output,run})
  return this
 }
 compile(result='screen'){
  const {nodes,resources}=this,order=[],found=new Set(),visiting=new Set()
  function reach(id){
   if(found.has(id))return
   const p=nodes.get(id)
   if(!p)throw Error('Unknown render input '+id)
   if(visiting.has(id))throw Error('Cycle in render graph at '+id)
   visiting.add(id)
   p.reads.forEach(reach)
   visiting.delete(id);found.add(id);order.push(p)
  }
  reach(result)
  const last=new Map(),attachments=[],tables=new Map(),tasks=[]
  order.forEach((p,k)=>{
   if(p.id!==result&&!p.output)throw Error('Screen is not a sampleable texture: '+p.id)
   last.set(p.id,k)
   for(let id of p.reads)last.set(id,k)
  })
  try{
   for(let i=0;i<order.length;i++){
    const p=order[i]
    let out=null
    if(p.output){
     const desc=p.output,key=resources.key(desc)
     let pool=attachments.find(v=>v.key===key&&v.until<i)
     if(!pool){
      pool={key,name:p.id,target:resources.create(desc,p.id)}
      attachments.push(pool)
     }
     pool.until=last.get(p.id)
     out=pool.target
    }
    tables.set(p.id,out)
    const inputs=Object.create(null)
    for(let k of p.reads)inputs[k]=tables.get(k)
    tasks.push({id:p.id,title:p.title,inputs,output:out,run:p.run})
   }
  }catch(e){
   for(let a of attachments)resources.destroy(a.target)
   throw e
  }
  this.release()
  this.tasks=tasks
  this.attachments=attachments
  this.meter?.configure(tasks)
  return this
 }
 render(frame){
  const m=this.meter
  m?.begin()
  try{
   for(const task of this.tasks){
    m?.start(task.id)
    try{task.run(frame,task.inputs,task.output)}
    finally{m?.endPass(task.id)}
   }
  }finally{m?.end()}
 }
 describe(){
  return this.tasks.map(t=>({
   id:t.id,name:t.title,reads:Object.keys(t.inputs),allocation:this.attachments.findIndex(a=>a.target===t.output),
   size:t.output?[t.output.width,t.output.height]:null
  }))
 }
 release(){
  for(let a of this.attachments)this.resources.destroy(a.target)
  this.attachments.length=0;this.tasks.length=0
 }
 dispose(){this.release();this.nodes.clear()}
}
