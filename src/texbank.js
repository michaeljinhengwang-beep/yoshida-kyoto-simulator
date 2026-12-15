// Secondary surfaces never turn into full-size RGBA textures on a PC
// that accepts BC/ASTC. A fallback for each slot is embedded, not fetched.
import * as T from 'three'
import {blocks,recovery} from './materialBank.js'
import {createDecoder,releaseDecoder,bytes,limitMips} from './scanLoader.js'
import {mobile} from './platform.js'
const source=[]
export const secondaryStats={count:0,compressed:0,bytes:0,elapsed:0}
export function setMaterialBudget(lean=false){
 let bytes=0
 for(let {m,all} of source){
  const level=lean&&!mobile?1:0
  if(m.mipmaps[0]!==all[level]){
   m.dispose()
   m.mipmaps=all.slice(level)
   m.image.width=all[level].width
   m.image.height=all[level].height
   m.needsUpdate=true
  }
  bytes+=m.mipmaps.reduce((n,t)=>n+t.data.byteLength,0)
 }
 secondaryStats.bytes=bytes
}
export async function baseSurfaces(renderer,preset,ready){
 const load=new T.TextureLoader(),start=performance.now()
 const decoder=preset.availability.mips?createDecoder(renderer,preset.tier===2?1:2):null
 const keys=Object.keys(blocks)
 let issued=0
 async function job(){
  while(issued<keys.length){
   const key=keys[issued++],color=key.endsWith('Diffuse')
   let tx
   if(decoder)try{
    const view=bytes(blocks[key])
    tx=await new Promise((f,r)=>decoder.parse(view.buffer,f,r))
    if(mobile)limitMips(tx,key.endsWith('-Rough')?256:512)
    source.push({m:tx,all:tx.mipmaps})
    secondaryStats.compressed++
   }catch(e){
    if(!secondaryStats.degraded)console.warn('改用内置低带宽纹理',e)
    secondaryStats.degraded=true
   }
   if(!tx)tx=await load.loadAsync(recovery[key])
   tx.name='Surface / '+key
   tx.wrapS=tx.wrapT=T.RepeatWrapping
   tx.minFilter=T.LinearMipmapLinearFilter
   tx.magFilter=T.LinearFilter
   tx.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace
   tx.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),mobile?2:color?8:4)
   tx.needsUpdate=true
   secondaryStats.count++
   ready(key,tx)
  }
 }
 try{
  if(mobile)await job()
  else await Promise.all([job(),job(),job()])
  setMaterialBudget(preset.active.mips)
 }finally{releaseDecoder(decoder)}
 secondaryStats.elapsed=Math.round(performance.now()-start)
}
export const secondaryCount=Object.keys(blocks).length
