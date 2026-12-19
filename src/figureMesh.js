import * as T from 'three'

const linear=Array.from({length:256},(_,i)=>T.ColorManagement.colorSpaceToWorking(new T.Color().setScalar(i/255),T.SRGBColorSpace).r)
export async function unpackFigure(data){
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data.bytes):Uint8Array.from(atob(data.bytes),c=>c.charCodeAt(0))
 const src=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 let k=0
 const delta=()=>{
  let v=0,b=0,n=0
  do{b=src[k++];v|=(b&127)<<n;n+=7}while(b&128)
  return v>>>1^-(v&1)
 }
 const parts=[]
 for(const [name,kind,count,n,keys] of data.parts){
  const g=new T.BufferGeometry(),pos=new Float32Array(count*3),color=new Float32Array(count*3)
  const bound=[0,1,5,6].includes(kind)
  const idx=bound?new Uint8Array(count*4):null,w=bound?new Float32Array(count*4):null
  const uv=kind===2?new Float32Array(count*2):null
  const shapes=keys.map(()=>new Float32Array(count*3))
  let x=0,y=0,z=0
  for(let i=0;i<count;i++){
   const j=i*3
   pos[j]=(x+=delta())/32000;pos[j+1]=(y+=delta())/32000;pos[j+2]=(z+=delta())/32000
   color[j]=linear[src[k++]];color[j+1]=linear[src[k++]];color[j+2]=linear[src[k++]]
   if(idx){
    const a=src[k++],b=i*4
    idx[b]=a&127
    if(a&128){
     idx[b+1]=src[k++];w[b+1]=src[k++]/255;w[b]=1-w[b+1]
    }else w[b]=1
   }
   if(uv){uv[i*2]=delta()/1024;uv[i*2+1]=delta()/1024}
   for(const v of shapes){v[j]=delta()/64000;v[j+1]=delta()/64000;v[j+2]=delta()/64000}
  }
  const ind=count<65536?new Uint16Array(n):new Uint32Array(n)
  for(let i=0,last=0;i<n;i++)ind[i]=last+=delta()
  g.setIndex(new T.BufferAttribute(ind,1))
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('color',new T.BufferAttribute(color,3))
  if(idx){
   g.setAttribute('skinIndex',new T.BufferAttribute(idx,4))
   g.setAttribute('skinWeight',new T.BufferAttribute(w,4))
  }
  if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2))
  if(shapes.length){
   g.morphTargetsRelative=true
   g.morphAttributes.position=shapes.map((vs,j)=>{
    const a=new T.BufferAttribute(vs,3);a.name=keys[j];return a
   })
  }
  g.computeVertexNormals()
  parts.push({g,kind,name})
 }
 if(k!==src.length)throw new Error('Unexpected figure data')
 return {joints:data.joints,axis:data.axis.map(n=>n/1000),iris:data.iris,male:data.male,parts}
}
