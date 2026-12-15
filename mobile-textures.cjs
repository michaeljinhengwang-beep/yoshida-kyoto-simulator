// Mobile web build only. Keep the author-supplied mip levels and their
// colour space, normal vectors and alpha exactly as encoded. Never resample
// these images or modify the modules used by the desktop/offline build.
const {basename,dirname,join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

function trim(encoded,limit,key,{read,write}){
 const src=read(new Uint8Array(Buffer.from(encoded,'base64')))
 if(src.pixelWidth<=limit&&src.pixelHeight<=limit)return encoded
 assert(src.pixelDepth===0&&src.layerCount===0&&src.faceCount===1,key+' must be a 2D texture')
 assert(src.levelCount===src.levels.length&&src.levelCount>1,key+' needs mipmaps')
 const next={...src}
 let skip=0
 while(next.pixelWidth>limit||next.pixelHeight>limit){
  next.pixelWidth=Math.max(1,next.pixelWidth>>1)
  next.pixelHeight=Math.max(1,next.pixelHeight>>1)
  skip++
 }
 next.levels=src.levels.slice(skip)
 next.levelCount=next.levels.length
 assert(next.levelCount>0,key+' has no usable mobile mip')
 // ETC1S has one image descriptor per mip in the shared codebook.
 if(src.globalData){
  assert.equal(src.globalData.imageDescs.length,src.levelCount,key)
  next.globalData={...src.globalData,imageDescs:src.globalData.imageDescs.slice(skip)}
 }
 const bytes=write(next,{keepWriter:true})
 const result=read(bytes)
 // Reparse offsets after repacking. Compare all retained compressed
 // payloads and descriptors, including the sRGB/linear transfer function.
 for(const field of ['pixelWidth','pixelHeight','levelCount','supercompressionScheme','dataFormatDescriptor','globalData','levels'])
  assert.deepEqual(result[field],next[field],key+' '+field)
 return Buffer.from(bytes).toString('base64')
}

module.exports={
 name:'mobile-textures',
 setup(build){
  build.onLoad({filter:/[\\/](?:materialBank|surfaces)\.js$/},async ({path})=>{
   if(dirname(path)!==join(__dirname,'src'))return
   const ktx=await import('three/addons/libs/ktx-parse.module.js')
   const data=await import(pathToFileURL(path).href)
   const secondary=basename(path)==='materialBank.js'
   const maps={...(secondary?data.blocks:data.default)}
   for(const [key,value] of Object.entries(maps)){
    if(value.startsWith('data:'))continue // Basis JS and WASM
    const limit=secondary?(key.endsWith('-Rough')?256:512):1024
    maps[key]=trim(value,limit,key,ktx)
   }
   const contents=secondary?
    'export const blocks='+JSON.stringify(maps)+';export const recovery='+JSON.stringify(data.recovery)+';':
    'export default '+JSON.stringify(maps)+';'
   return {contents,loader:'js'}
  })
 }
}
