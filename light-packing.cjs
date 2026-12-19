// These fields were authored in integer height units. Convert them once
// with the same Three.js operation used at launch, then losslessly pack
// the actual GPU input instead of shipping discarded low bits.
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const {deflateSync,inflateSync}=require('node:zlib')
const assert=require('node:assert/strict')

async function pack(bakes,verbose=false){
 const [{DataUtils},{unfoldHeights},{delta}]=await Promise.all([
  import('three'),import('./src/heightCodec.js'),import('./src/offline.js')
 ])
 const convert=Uint16Array.from({length:65536},(_,h)=>DataUtils.toHalfFloat(h/192-50))
 return bakes.map(field=>{
  const [width,height]=field.size,n=width*height
  const old=Buffer.from(field.raw,'base64'),block=inflateSync(old)
  assert.equal(block.length,n*8)
  const values=delta(new Uint16Array(block.buffer,block.byteOffset,n*4),4)
  for(let i=0;i<values.length;i++)values[i]=convert[values[i]]
  const bytes=Buffer.alloc(n*2),extra=Buffer.allocUnsafe(n*12)
  let k=0,length=0
  for(let p=0;p<4;p++){
   let prev=0
   for(let i=0,j=p;i<n;i++,j+=4,k++){
    const d=values[j]-(i>=width?values[j-width*4]:0)
    const diff=((d-prev)<<16)>>16
    prev=d
    const q=(diff<<1)^(diff>>15)
    bytes[k>>1]|=Math.min(15,q)<<((k&1)*4)
    if(q>=15)extra[length++]=Math.min(255,q)
    if(q>=255){extra[length++]=q&255;extra[length++]=q>>8}
   }
  }
  const compressed=deflateSync(Buffer.concat([bytes,extra.subarray(0,length)]),{level:7})
  const compact={...field,packed:true,raw:compressed.toString('base64')}
  const result=unfoldHeights(compact)
  // Exercise the browser decoder, not a second copy in the packer.
  assert(Buffer.from(result.buffer).equals(block),'GPU heights changed')
  if(verbose)console.log(width+' × '+height,old.length,'→',compressed.length,'bytes,',result.length,'identical texels')
  return compressed.length<old.length?compact:field
 })
}

module.exports={
 name:'height-fields',
 setup(build){
  // Everyday characters now carry their own Blender mesh. Preserve the one
  // male mesh used to fit the existing guest hands, plus the motion clips.
  build.onLoad({filter:/[\\/]studentData\.js$/},async ({path})=>{
   if(path!==join(__dirname,'src','studentData.js'))return
   const {actors,motion,credits}=await import(pathToFileURL(path).href)
   assert(actors[1][0].startsWith('Male'))
   return {contents:'export const actors='+JSON.stringify([null,actors[1]])+
    ',motion='+JSON.stringify(motion)+',credits='+JSON.stringify(credits),loader:'js'}
  })
  build.onLoad({filter:/[\\/]baked\.js$/},async ({path})=>{
   if(path!==join(__dirname,'src','baked.js'))return
   const baked=await import(pathToFileURL(path).href)
   return {contents:'export default '+JSON.stringify(await pack(baked.default)),loader:'js'}
  })
 }
}

if(require.main===module)import('./src/baked.js').then(baked=>pack(baked.default,true))
 .catch(e=>{console.error(e);process.exitCode=1})
