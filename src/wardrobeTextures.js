// One decision per shared Rocketbox wardrobe, even when the same student
// appears repeatedly in the crowd. The closest wearer sets the quality.
// Decode/resample at load. No canvas resizes in the render loop.
export async function wardrobeTextures(people){
 const pool=[],available=typeof createImageBitmap==='function'
 function scan(s,id){
  const entries=[],seen=new Set()
  s.traverse(o=>{
   if(!o.isMesh||o.material.name?.indexOf('_')<0)return
   for(let prop of ['map','normalMap','roughnessMap']){
    const map=o.material[prop]
    if(!map||seen.has(map)||!map.image||map.image.width<512)continue
    seen.add(map)
    const original=map.image,n=original.width
    // The roughness field is mostly broad cotton, seams and hair.
    const lowpass=prop==='roughnessMap'
    const max=lowpass?Math.min(512,n):n
    const limits=lowpass?[max,256,128]:[n,Math.min(512,n),256]
    if(id===0||id===1){
     if(lowpass)limits[1]=384
     else limits[1]=Math.min(n,1024)
    }
    const levels=new Map([[n,original]])
    entries.push({map,original,n,limits,levels})
   }
  })
  return {id,entries,d:Infinity,current:-1}
 }
 for(let i=0;i<people.length;i++)pool.push(scan(people[i],i))
 const all=pool.flatMap(p=>p.entries)
 let issued=0
 async function prepare(){
  while(issued<all.length){
   const {original,n,levels,limits}=all[issued++]
   for(let width of limits){
    if(levels.has(width))continue
    let height=Math.round(original.height*width/n)
    try{
     const img=await createImageBitmap(original,{resizeWidth:width,resizeHeight:height,resizeQuality:'high',premultiplyAlpha:'none',colorSpaceConversion:'none'})
     levels.set(width,img)
    }catch(e){
     levels.set(width,original)
    }
   }
  }
 }
 if(available)await Promise.all([prepare(),prepare(),prepare()])
 function select(slot,level){
  if(level===slot.current)return
  for(let {map,levels,limits,original} of slot.entries){
   let img=levels.get(limits[level])||original
   if(map.image===img)continue
   map.dispose()
   map.image=img;map.needsUpdate=true
  }
  slot.current=level
 }
 let prev=-1,frame=0
 function adjust(cast,player,cost,camera){
  const immediate=cost!==prev
  if(!immediate&&frame++%10)return
  for(let p of pool)p.d=Infinity
  for(let p of cast){
   if(p.wardrobe<0||(!p.root.visible&&p!==player))continue
   const slot=pool[p.wardrobe]
   if(slot)slot.d=Math.min(slot.d,p===player?-1:p.root.position.distanceToSquared(camera.position))
  }
  for(let q of pool){
   const near=[11,6,0][cost]+(q.current===0?4:0)
   const mid=[44,28,13][cost]+(q.current===1?6:0)
   let dest=q.d<0?(cost===2?1:0):q.d<near*near?0:q.d<mid*mid?1:2
   if(q.id===0&&dest===2&&cost===0)dest=1
   if(q.current!==dest)select(q,dest)
  }
  prev=cost
 }
 return {adjust,refresh(){prev=-1},get detail(){return pool.map(p=>[p.id,p.current,p.entries.length,p.entries.map(e=>e.map.image.width)])}}
}
