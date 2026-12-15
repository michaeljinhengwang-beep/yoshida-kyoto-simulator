import * as T from 'three'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import table from './surfaces.js'
import {mountMaps,scanInfo} from './cladding.js'
import {mobile} from './platform.js'

const originals=new Map()
let maxWidth=2048
// Online mobile builds have already dropped large mips. Apply absolute
// limits so the offline bundle on a phone lands on the very same levels.
export function limitMips(map,limit){
 const levels=map.mipmaps
 let skip=0
 while(skip<levels.length-1&&Math.max(levels[skip].width,levels[skip].height)>limit)skip++
 if(!skip)return
 map.mipmaps=levels.slice(skip)
 map.image.width=levels[skip].width
 map.image.height=levels[skip].height
}
export function setSurfaceSize(lean){
 if(!originals.size)return
 let limit=Math.min(maxWidth,lean?1024:2048)
 scanInfo.layers.length=0
 for(let [key,{map,mips}] of originals){
   let skip=0
   while(mips[skip].width>limit&&skip<mips.length-1)skip++
   if(map.image.width!==mips[skip].width){
    map.dispose()
    map.mipmaps=mips.slice(skip)
    map.image.width=mips[skip].width;map.image.height=mips[skip].height
    map.needsUpdate=true
   }
   scanInfo.layers.push([key,map.format,map.image.width,map.mipmaps.reduce((a,b)=>a+b.data.byteLength,0)])
 }
 scanInfo.bytes=scanInfo.layers.reduce((n,e)=>n+e[3],0)
}
export function bytes(txt){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(txt)
 const str=atob(txt),dest=new Uint8Array(str.length)
 for(let j=0;j<str.length;j++)dest[j]=str.charCodeAt(j)
 return dest
}
// Manager resolves both components of Basis from this one file. There is
// no CDN or localhost server, including for the transcoder worker.
let sharedDecoder=null,users=0
export function releaseDecoder(loader){
 if(loader&&loader===sharedDecoder&&--users===0){loader.dispose();sharedDecoder=null}
}
export function createDecoder(renderer,count=2){
 users++
 if(sharedDecoder)return sharedDecoder
 const manager=new T.LoadingManager()
 manager.setURLModifier(url=>{
  let mapped=table[url.split('/').pop()]
  if(!mapped||!mapped.startsWith('data:'))throw Error('Missing bundled transcoder')
  return mapped
 })
 const loader=new KTX2Loader(manager)
 loader.detectSupport(renderer).setWorkerLimit(mobile?1:count)
 return (sharedDecoder=loader)
}
export async function scanLoader(renderer,profile){
 const start=performance.now()
 const loader=createDecoder(renderer,profile===2?1:3)
 const gl=renderer.getContext()
 const hwCompression=!!(gl.getExtension('EXT_texture_compression_bptc')||gl.getExtension('WEBGL_compressed_texture_astc')||gl.getExtension('WEBGL_compressed_texture_s3tc'))
 maxWidth=Math.min(renderer.capabilities.maxTextureSize,hwCompression&&!mobile?2048:1024)
 const limit=Math.min(maxWidth,profile===2?1024:2048)
 const bank={},files=['glaze','relief','stonegrain','stonegrainR','rib','ribR','sabi','sabiR']
 try{
  await loader.init()
  for(const key of files){
   const bytesOf=bytes(table[key])
   const map=await new Promise((resolve,reject)=>loader.parse(bytesOf.buffer,resolve,reject))
   const mips=map.mipmaps
   limitMips(map,limit)
   originals.set(key,{map,mips:mobile?map.mipmaps:mips})
   map.name='京都 / '+key
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),mobile?2:profile===2?4:8)
   map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
   map.colorSpace=key==='glaze'||key==='stonegrain'||key==='rib'?T.SRGBColorSpace:T.NoColorSpace
   map.needsUpdate=true
   bank[key]=map
   scanInfo.layers.push([key,map.format,map.image.width,map.mipmaps.reduce((a,b)=>a+b.data.byteLength,0)])
  }
  mountMaps(bank)
  scanInfo.codec='KTX2 / Basis Universal'
  scanInfo.bytes=scanInfo.layers.reduce((n,e)=>n+e[3],0)
  scanInfo.elapsed=Math.round(performance.now()-start)
 }catch(e){
  originals.clear()
  Object.values(bank).forEach(m=>m.dispose())
  console.warn('本地材质压缩格式不可用，将使用分层立面',e)
  scanInfo.error=e.message
 }finally{releaseDecoder(loader)}
}
