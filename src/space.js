import * as T from 'three'
import {baseSurfaces,secondaryCount} from './texbank.js'
import {models,wild} from './wild.js'
const assets=wild
const piy=Math.PI,rad=piy*2
const boxGeo=new T.BoxGeometry(),geoCache=new Map()
function geo(k,f){if(!geoCache.has(k))geoCache.set(k,f());return geoCache.get(k)}
export function rng(seed=1){let a=seed|0;return ()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
const recipes={
 forest:['temp_forestfloor_pine',4,0x6d583a,[155,138,87]],litter:['temp_forestfloor_aut',3.25,0x926034,[169,112,53]],
 brick:['brick',1.7,0xb07556,[106,83,75]],stone:['stone',2.75,0xa39d91,[114,95,73]],sand:['sand',3.5,0xbab09d,[124,120,111]],
 paving:['paving',3.1,0xc1b7a7,[100,87,75]],gravel:['gravel',3.2,0xbeb59f,[174,163,150]],asphalt:['asphalt',4.8,0x66686b,[69,70,70]],
 plaster:['plaster',2.4,0xe7ddc6,[142,136,123]],concrete:['concrete',3.5,0xb6b4aa,[106,99,88]],
 grass:['grass',4.1,0x82924a,[110,96,62]],bark:['bark',2.8,0x685641,[163,135,111]],earth:['earth',3.5,0x695740,[88,68,46]],moss:['grass',1.8,0x596434,[110,96,62]],
 wood:['wood',2.5,0x946040,[95,75,57]],darkwood:['wood',2.1,0x523429,[95,75,57]],planks:['planks',3.3,0xac805b,[110,52,14]],
 tile:['tile',3.1,0x4a5358,[145,134,118]],red:['wood',1.7,0xce4222,[95,75,57]],copper:['concrete',4,0x59877c,[106,99,88]],
 iron:['concrete',2,0x3b4446,[106,99,88]],glass:[null,1,0x416375,[125,125,125]]
}
const textures={},matCache=new Map(),basic=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide})
const plain=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.85})
function canvasTex(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace; t.anisotropy=4;return t}
export async function texturesReady(update,renderer,preset){
 const manager=new T.LoadingManager(),load=new T.TextureLoader(manager)
 let done=0
 const count=Object.keys(assets).length+secondaryCount
 const accept=(key,tx)=>{textures[key]=tx;update(++done/count)}
 await Promise.all([baseSurfaces(renderer,preset,accept),...Object.entries(assets).map(async ([key,url])=>{
   const tx=await load.loadAsync(url);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=key.endsWith('Diffuse')?4:2
   if(wild[key]||key.endsWith('Diffuse'))tx.colorSpace=T.SRGBColorSpace
   accept(key,tx)
 })])
}
const cache=new Map()
function color(c){if(!cache.has(c))cache.set(c,new T.Color(c));return cache.get(c)}
export function mat(key,tint){
 if(key?.isMaterial)return key
 const recipe=recipes[key], tag=key+'_'+tint
 if(matCache.has(tag))return matCache.get(tag)
 if(!recipe){let m=plain.clone();m.color.set(tint??key);matCache.set(tag,m);return m}
 const [base,span,defaultTint,avg]=recipe
 let m=plain.clone()
 if(!base){
  m.color.set(tint??defaultTint);m.metalness=.32;m.roughness=.26;m.emissive.set(0x14222d)
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float glint = dot(normalize(vViewPosition),normal);
   vec3 sky = inverseTransformDirection( reflect(-normalize(vViewPosition),normal), viewMatrix );
   outgoingLight=mix(outgoingLight * 0.57, mix(vec3(0.073,0.104,0.115),vec3(0.52,0.69,0.81),smoothstep(-.05,.45,sky.y)),.32+.38*pow(1.-abs(glint),2.));
   #include <opaque_fragment>`)}
 }else{
  m.color.set(tint??defaultTint);let a=new T.Color().setRGB(...avg.map(n=>n/255),T.SRGBColorSpace)
  for(let i of ['r','g','b'])m.color[i]=Math.min(7.9,m.color[i]/a[i])
  m.map=textures[base+'-Diffuse']||textures[base];m.normalMap=textures[(wild[base]?'earth':base)+'-nor_gl'];m.roughnessMap=textures[(wild[base]?'earth':base)+'-Rough']
  m.normalScale.setScalar(key==='red'?.13:key.includes('wood')?.44:.7)
  m.roughness=key==='red'?.76:1; m.userData.scale=span
  if(['copper','iron'].includes(key))m.metalness=.25
 }
 matCache.set(tag,m);return m
}
function chan(x){return typeof x==='string'&&x.slice(0,1)!=='#'&&!!recipes[x]}
const builderM=new T.Matrix4(),pos=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),eu=new T.Euler(),up=new T.Vector3(0,1,0)
const normalM=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3()
class Batch {
 constructor(material){this.m=material;this.p=[];this.n=[];this.uv=[];this.rim=material.userData.showEdge?[]:null;this.col=[];this.i=[];this.trim=[];this.pin=[]}
 put(g,m,paint,uv,face,level=0){
  const {position:P,normal:N,uv:U}=g.attributes,idx=g.index?.array,at=this.p.length/3
  normalM.getNormalMatrix(m)
  for(let i=0;i<P.count;i++){
   v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z)
   if(N)n.fromBufferAttribute(N,i).applyMatrix3(normalM).normalize();else n.set(0,1,0)
   this.n.push(n.x,n.y,n.z)
   if(paint)this.col.push(paint.r,paint.g,paint.b)
   else if(this.m.vertexColors){let C=g.attributes.color;if(C)this.col.push(C.getX(i),C.getY(i),C.getZ(i));else this.col.push(1,1,1)}
   if(this.rim){
    if(g===boxGeo&&U&&uv){
     const side=Math.floor(i/8),width=Math.abs(uv[side===0?2:0])*this.m.userData.scale,height=Math.abs(uv[side===1?2:1])*this.m.userData.scale
     const r=Math.min(65535,Math.round(width*512)),t=Math.min(65535,Math.round(height*512))
     this.rim.push(U.getX(i)*r,U.getY(i)*t,(1-U.getX(i))*r,(1-U.getY(i))*t)
    }else if(g.attributes.cutEnds){
     const a=g.attributes.cutEnds.array,j=i*4
     this.rim.push(a[j],a[j+1],a[j+2],a[j+3])
    }else this.rim.push(65535,65535,65535,65535)
   }
   if(U){
    let u=U.getX(i),t=U.getY(i)
    if(face){u=face[0]+u*face[2];t=face[1]+t*face[3]}
    else if(uv){
      const side=g===boxGeo?Math.floor(i/8):3
      u*=side===0?uv[2]:uv[0];t*=side===1?uv[2]:uv[1]
      u+=uv[3];t+=uv[4]
    }
    this.uv.push(u,t)
   }else this.uv.push(0,0)
  }
  const into=level===2?this.pin:level===1?this.trim:this.i
  if(idx){for(let i=0;i<idx.length;i++)into.push(at+idx[i])}else for(let i=0;i<P.count;i++)into.push(at+i)
 }
 flush(group){
  const g=new T.BufferGeometry(), add=(k,a,l)=>g.setAttribute(k,new T.Float32BufferAttribute(a,l))
  add('position',this.p,3);add('uv',this.uv,2)
  if(this.rim){g.setAttribute('cutEnds',new T.BufferAttribute(new Uint16Array(this.rim),4));this.rim.length=0}
  // Pack static normals and vertex tints. Preserve HDR leaf tips as floats.
  const n=new Int8Array(this.n.length)
  for(let j=0;j<n.length;j++)n[j]=Math.round(this.n[j]*127)
  g.setAttribute('normal',new T.BufferAttribute(n,3,true))
  if(this.col.length){
   if(this.col.some(v=>v>1||v<0))add('color',this.col,3)
   else{
    const t=new Uint16Array(this.col.length)
    for(let j=0;j<t.length;j++)t[j]=Math.round(this.col[j]*65535)
    g.setAttribute('color',new T.BufferAttribute(t,3,true))
   }
  }
  if(this.trim.length||this.pin.length)g.userData.span=[this.i.length,this.i.length+this.trim.length]
  g.setIndex(this.i.concat(this.trim,this.pin));g.computeBoundingSphere()
  let o=new T.Mesh(g,this.m);o.userData.fine=!!this.fine;o.receiveShadow=true;o.castShadow=!this.m.userData.noShadow&&!this.m.transparent;group.add(o)
  this.p.length=this.n.length=this.uv.length=this.i.length=this.col.length=this.pin.length=this.trim.length=0
 }
}
export function space(clock){
 const group=new T.Group(),batch=new Map(),blocks=[],spots=[],roads=[],shapes=[],persons=[],anim=[],cells=new Map(),own=[],signs=new Map()
 let page
 function push(g,ink,x,y,z,ry=0,rz=0,rx=0,a=1,b=1,d=1,direction=null,face=null,uvMode=false){
  if(![x,y,z,a,b,d].every(Number.isFinite)||!a||!b||!d)return
  let paint=null,m=ink?.isMaterial?ink:chan(ink)?mat(ink):(paint=color(ink??0xffffff),basic)
  let fine=false
  if(c.fine&&!m.isMeshBasicMaterial){
    if(uvMode)fine=Math.max(a,b,d)<.83||Math.max(a,b,d)<1.89&&Math.min(a*b,d*b,a*d)<.016
    else{if(!g.boundingSphere)g.computeBoundingSphere();fine=g.boundingSphere.radius<.84}
  }
  const size=fine?29:65,cell=(Math.floor((x+30)/size)*1000+Math.floor((z+30)/size)),key=(fine?'f':'')+cell+':'+m.id
  let run=batch.get(key)
  if(!run){run=new Batch(m);run.fine=fine;batch.set(key,run)}
  if(direction)q.setFromUnitVectors(up,direction);else q.setFromEuler(eu.set(rx,ry,rz,'YXZ'))
  builderM.compose(pos.set(x,y,z),q,sc.set(a,b,d))
  const span=m.userData.scale,uv=span&&uvMode?[a/span*(uvMode===2?Math.PI:1),b/span,d/span,(x*.037+z*.029)%1,y*.071%1]:null
  // Sub-pixel fasteners and furniture stay in the same material batch,
  // after the structural indices. One prefix draw, no extra WebGL calls.
  let level=0
  if(uvMode&&!m.transparent){
   let w=Math.max(a,b,d),v=a*b*d/w
   if(w<.38||w<1.52&&v<.00216||w<2.4&&v<.00081)level=2
   else if(w<.837||w<1.956&&v<.0175||w<3.9&&v<.0043)level=1
  }
  run.put(g,builderM,paint,uv,face,level)
  if(run.p.length>=170000)run.flush(group)
 }
 // Collect solid, vertical partitions while their real dimensions are known.
 // Visibility is independent of the gameplay collision layer. A handrail
 // stops a person but must never hide what is on the other side.
 const barriers=[]
 function screen(x,z,w,a,low,high){
  if(w<1.47||high-low<1.58)return
  const dx=Math.cos(a)*(w*.5-.008),dz=-Math.sin(a)*(w*.5-.008)
  barriers.push({x:x-dx,z:z-dz,u:x+dx,v:z+dz,low:low+.012,high:high-.012})
 }
 function box(x,y,z,w,h,d,m,ry=0,rz=0,rx=0){
  if(h>1.762&&y-h*.5<8.9&&(w>2.227||d>2.227)&&!rz&&!rx&&!(m?.transparent||m?.alphaTest>0||m?.isShaderMaterial||m?.depthWrite===false)){
   // Only use planes strictly inside the actual box.
   if(w>2.227)screen(x,z,w,ry,y-.5*h,y+.5*h)
   if(d>2.227)screen(x,z,d,ry+Math.PI*.5,y-.5*h,y+.5*h)
  }
  push(boxGeo,m,x,y,z,ry,rz,rx,w,h,d,null,null,true)
 }
 const tube=(rt,rb,s)=>geo('c'+s+'-'+Math.round(rt*50)+'-'+Math.round(rb*50),()=>new T.CylinderGeometry(rt,rb,1,s))
 function cyl(x,y,z,rt,rb,h,m,s=12,ry,rz,rx){
  let r=Math.max(rt,rb); if(r<=0)return
  push(tube(.5*rt/r,.5*rb/r,s),m,x,y,z,ry,rz,rx,2*r,h,2*r,null,null,2)
 }
 const vec=new T.Vector3()
 function beam(a,b,r,m,s=8){vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const h=vec.length();if(h<.00001)return;vec.normalize()
  push(tube(.5,.5,s),m,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,0,0,0,2*r,h,2*r,vec,null,2)}
 const ball=(x,y,z,rx,ry,rz,m,s=10)=>push(geo('s'+s,()=>new T.SphereGeometry(1,s,Math.max(4,s>>1))),m,x,y,z,0,0,0,rx,ry,rz,null,null,2)
 function mesh(g,m,x=0,y=0,z=0,a=0,b=0,d=0){if(!g.attributes.normal)g.computeVertexNormals();push(g,m,x,y,z,a,b,d)}
 function label(text,x,y,z,width,height,ry=0,fg='#fffcdf',bg='#302820',font='serif'){
   const S=2048,key=[text,(width/height).toFixed(2),fg,bg,font].join('|')
   let mark=signs.get(key)
   if(!mark){
    const lines=String(text).split('\n'),len=Math.max(...lines.map(l=>Array.from(l).length),1)
    let w=Math.min(1024,Math.ceil(Math.max(54,len*50,44*lines.length*width/height))),h=Math.round(w*height/width)
    if(h>1024){w=Math.max(24,Math.round(w*1024/h));h=1024}
    h=Math.max(18,h)
    if(page&&page.x+w+6>=S){page.x=3;page.y+=page.h+6;page.h=0}
    if(!page||page.y+h+6>=S){
     let el=document.createElement('canvas');el.width=el.height=S
     const tx=canvasTex(el),m=new T.MeshBasicMaterial({map:tx,alphaTest:.051,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
     tx.generateMipmaps=true;m.userData.noShadow=true;own.push(tx,m)
     page={x:3,y:3,h:0,m,ctx:el.getContext('2d')}
    }
    const {x:u,y:v,ctx:t,m}=page
    function str(c){return typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c}
    if(bg&&bg!=='transparent'){t.fillStyle=str(bg);t.fillRect(u-1,v-1,w+2,h+2)}
    t.fillStyle=str(fg);t.textAlign='center';t.textBaseline='middle'
    const s=Math.min(h/lines.length*.89,w/len*.97)
    t.font='bold '+s+'px '+(font==='serif'?'"Yu Mincho","SimSun",serif':'"Yu Gothic","Microsoft YaHei",sans-serif')
    lines.forEach((l,i)=>t.fillText(l,u+w/2,v+h*(i+.54)/lines.length,w*.97))
    mark={m,uv:[u/S,1-(v+h)/S,w/S,h/S]};signs.set(key,mark);page.x+=w+6;page.h=Math.max(page.h,h)
   }
   push(geo('p',()=>new T.PlaneGeometry()),mark.m,x,y,z,ry,0,0,width,height,1,null,mark.uv)
 }
 function block(x,z,w,d,ry=0){
  const b={x,z,w:w/2,d:d/2,c:Math.cos(ry),s:Math.sin(ry)},l=Math.hypot(w,d)*.5+.5
  blocks.push(b)
  for(let i=Math.floor((x-l)/6);i<=Math.floor((x+l)/6);i++)for(let j=Math.floor((z-l)/6);j<=Math.floor((z+l)/6);j++){let k=i*10000+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(b)}
 }
 // Footprints can have courtyards and different ground and upper floors.
 // Keep a per-cell list instead of testing every wall or tessellating into boxes.
 const footprints=[],polyCells=new Map()
 function footprint(rings,mapColor='#bbab99',label=null){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity,edges=[]
  for(const p of rings)for(let i=0;i<p.length;i++){
   let [x,z]=p[i],[u,v]=p[(i+1)%p.length],dx=u-x,dz=v-z,l=dx*dx+dz*dz
   x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)
   if(l>.00001)edges.push(x,z,dx,dz,1/l)
  }
  let b={x0,z0,x1,z1,edges:new Float64Array(edges)}
  for(let i=Math.floor((x0-1)/6);i<=Math.floor((x1+1)/6);i++)for(let j=Math.floor((z0-1)/6);j<=Math.floor((z1+1)/6);j++){
   let k=i*10000+j;if(!polyCells.has(k))polyCells.set(k,[]);polyCells.get(k).push(b)
  }
  footprints.push(b);shapes.push({p:rings[0],holes:rings.slice(1),color:mapColor,label})
 }
 function contains(b,x,z,r){
  if(x<b.x0-r||x>b.x1+r||z<b.z0-r||z>b.z1+r)return false
  let inside=false,e=b.edges
  for(let i=0;i<e.length;i+=5){
   const u=x-e[i],v=z-e[i+1],dx=e[i+2],dz=e[i+3]
   if((v<0)!==(v<dz)&&u<v*dx/dz)inside=!inside
   const t=Math.max(0,Math.min(1,(u*dx+v*dz)*e[i+4])),a=u-dx*t,d=v-dz*t
   if(a*a+d*d<r*r)return true
  }
  return inside
 }
 const solid=(x,z,r=.245)=>{
  const poly=polyCells.get(Math.floor(x/6)*10000+Math.floor(z/6))
  if(poly)for(const b of poly)if(contains(b,x,z,r))return true
  const list=cells.get(Math.floor(x/6)*10000+Math.floor(z/6));if(!list)return false
  for(let b of list){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx*b.c-dz*b.s)<b.w+r&&Math.abs(dx*b.s+dz*b.c)<b.d+r)return true}
  return false
 }
 const c={keep:m=>{own.push(m);return m},barriers,screen,footprint,footprints,landmarks:[],portals:[],proxies:[],group,box,beam,ball,cyl,mesh,mat,label,block,solid,clock,spots,roads,shapes,persons,anim,blocks,
  path:(p,w=2,color='#f5ecd5')=>roads.push({p,w,color}),outline:(p,color='#b39475')=>shapes.push({p,color}),
  spot:(id,title,x,y,z,desc,action='观察',radius=3)=>spots.push({id,title,x,y,z,desc,action,radius}),
  vendor:(id,title,x,y,z,desc,items,radius=3.5)=>spots.push({id,title,x,y,z,desc,items,action:'选购',radius}),
  npc:(x,y,z,yaw=0,variant=1,seated=false)=>persons.push({x,y,z,yaw,variant,seated}),
  tick:f=>anim.push(f),
  finish(){for(let b of batch.values())if(b.p.length)b.flush(group);batch.clear();page=null;signs.clear();return c},
  dispose(){group.traverse(o=>{if(o.isMesh)o.geometry.dispose()});own.forEach(m=>m.dispose());group.clear()}}
 foliage(c,push);wildlife(c,push)
 return c
}


let leaves,shrub
function foliage(c,push){
 if(!leaves){
  function make(canopy){
   const el=document.createElement('canvas'),s=el.width=el.height=512,ctx=el.getContext('2d'),rn=rng(26)
   for(let k=0;k<(canopy?88:148);k++){
    let ang=rn()*rad,a=Math.sqrt(rn()),px=256+Math.cos(ang)*a*179,py=263+Math.sin(ang)*a*172
    ctx.fillStyle='rgba(83,93,66,.75)';ctx.beginPath();ctx.ellipse(px,py,30,24,0,0,rad);ctx.fill()
    for(let j=0;j<46;j++){
     let v=rn()*rad,r=Math.sqrt(rn())*49,x=px+Math.cos(v)*r,y=py+Math.sin(v)*r*.75,lum=Math.min(249,Math.floor(99+rn()*78+(280-y)*.17-(y-py)*.88))
     ctx.fillStyle='rgb('+lum+','+Math.floor(lum*.995)+','+Math.floor(lum*.90)+')'
     ctx.beginPath();ctx.ellipse(x,y,(canopy?7:5)+rn()*8,3+rn()*4,v+.7,0,rad);ctx.fill()
    }
   }
   const m=new T.MeshLambertMaterial({map:canvasTex(el),vertexColors:true,alphaTest:.48,side:T.DoubleSide,emissive:0x101505})
   m.shadowSide=T.DoubleSide
   return m
  }
  leaves=make(true);shrub=make(false)
 }
 const pg=geo('p',()=>new T.PlaneGeometry())
 function tuft(x,y,z,w,h,d,hex,r,mat=leaves,no=3){
  let angle=r()*rad
  for(let i=0;i<no;i++){
   const a=angle+i*Math.PI/no,ww=Math.hypot(Math.cos(a)*w,Math.sin(a)*d),f=.89+.19*r()
   const v=new T.Color(hex).multiplyScalar(.92+.31*r())
   const R=new T.Matrix4().compose(pos.set(0,0,0),q.setFromEuler(eu.set((r()-.5)*1.45,a,(r()-.5)*.35,'YXZ')),sc.set(ww*f,h,1))
   const b=pg.clone().applyMatrix4(R),cc=[]
   for(let j=0;j<4;j++){const n=j<2?1.25:.68;cc.push(v.r*n,v.g*n,v.b*n)}
   b.setAttribute('color',new T.Float32BufferAttribute(cc,3))
   push(b,mat,x,y,z)
  }
 }
 c.bush=(x,y,z,w,h,d,color=0x8d9f54)=>{
   let r=rng(Math.round(197*x+337*z)),n=Math.max(1,Math.round(Math.max(w,d)/Math.min(w,d,2)))
   for(let i=0;i<n;i++){
    let p=(i+.5)/n-.5
    tuft(x+(w>d?w*p:0),y+h*.47,z+(d>=w?d*p:0),w>d?w/n*1.74:w*1.5,h*1.40,d>=w?d/n*1.74:d*1.5,color,r,shrub,5)
   }
 }
 c.tree=(x,y,z,h=8,kind='broad',s=0)=>{
  const r=rng((x*783.7+z*97.61+s*7919)|0),con=kind==='cedar',gi=kind==='ginkgo',map=kind==='maple',pine=kind==='pine',big=kind==='camphor',
  palette=con?[0x3e683e,0x416a50,0x5f7446]:gi?[0xf8c641,0xf5d152,0xc6bd52]:map?[0xc7471d,0xe8571b,0xd87f22,0xb93119]:pine?[0x528261,0x769252]:[0x89a24f,0x6e9143,0x7e9c5c,0xa2ac55,0x819548],
  hue=palette[Math.floor(palette.length*r())],rw=h*(big?.048:con?.012:.020),core=h*(con?.92:gi?.75:.52)
  c.cyl(x,y+core*.48,z,rw*.45,rw,core*1.04,'bark',9)
  if(big||h>8&&!con) for(let j=0;j<6;j++){let a=j*rad/6;c.beam([x,y+rw*1.4,z],[x+Math.sin(a)*rw*2.5,y,z+Math.cos(a)*rw*2.5],rw*.41,'bark',6)}
  const branches=con?7:big?21:gi?10:9
  for(let i=0;i<branches;i++){
    const k=i/branches,a=(i*2.4+r()*.6),l=(con?.068:gi?.157:big?.42:.278)*h*(.7+r()*.36)*Math.pow(1-k,.44)
    const X=x+l*Math.sin(a),Z=z+l*Math.cos(a),Y=y+h*((con?.25:gi?.45:.49)+k*(con?.68:gi?.48:.41)+r()*.085)
    const start=[x,y+h*(con?.21+.64*k:.25+r()*.21),z],mid=[x+(X-x)*.55,Y-h*(con?.04:.118),z+(Z-z)*.56]
    if(!con){c.beam(start,mid,rw*(big?.31:.38),'bark',6);c.beam(mid,[X,Y,Z],rw*.172,'bark',5)}
    const f=con?(1-k)*.27+.074:gi?.26:big?.453:.382
    tuft(X,Y,Z,h*f,h*(con?.28:gi?.36:pine?.21:f*.83),h*f,hue,r,leaves,con?3:4)
    if(big||!con&&k<.42)tuft(X+(X-x)*.16,Y-h*.064,Z,h*f*.84,h*f*.51,h*f*.85,hue,r,leaves,2)
  }
 }
}


export function shadowMaterial(){
 if(matCache.has('contact'))return matCache.get('contact')
 const el=document.createElement('canvas');el.width=el.height=128
 const ctx=el.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 ;[.79,.58,.28,.12,.045,0].forEach((a,i)=>g.addColorStop(i/5,'rgba(19,19,30,'+a+')'))
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 let m=new T.MeshBasicMaterial({map:canvasTex(el),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 matCache.set('contact',m);return m
}
function wildlife(c,push){
 const old=c.tree
 function add(model,skin,x,y,z,w,h,angle){
  const g=geo(model,()=>{
   const [p,n,u,i]=models[model]
   const obj=new T.BufferGeometry()
   obj.setAttribute('position',new T.Float32BufferAttribute(p,3))
   obj.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   obj.setAttribute('uv',new T.Float32BufferAttribute(u,2))
   obj.setIndex(i)
   return obj
  })
  if(!matCache.has(skin)){
   const m=new T.MeshLambertMaterial({map:textures[skin]??null,side:T.DoubleSide,alphaTest:.365,emissive:0x090d04,color:0xffffff})
   m.shadowSide=T.DoubleSide;matCache.set(skin,m)
  }
  push(g,matCache.get(skin),x,y,z,angle,0,0,w,h,w)
 }
 c.contact=(x,y,z,r,d=r)=>push(geo('p',()=>new T.PlaneGeometry()),shadowMaterial(),x,y+.023,z,0,0,-piy*.5,r,d,1)
 c.plant=(x,y,z,h,kind='fern',s=0)=>{
  const r=rng((x*913+z*247+s*1331)|0),grass=kind==='grass'
  add(grass?'grass_leafy_a':'eyecandy_fern_lush_a',grass?'grass_leafy':'fern_lush_a',x,y-h*.084,z,h*(.57+r()*.33),h,r()*rad)
 }
 c.tree=(x,y,z,h=8,kind='broad',s=0)=>{
  const r=rng((x*783.7+z*97.61+s*7919)|0)
  let a=r()*rad
  if(h>3)c.contact(x,y,z,h*.34)
  if(kind==='camphor')return old(x,y,z,h,kind,s)
  if(kind==='cedar'||kind==='pine'){
   const young=kind==='cedar'&&r()<.48
   add('cedar_atlas_'+(young?'young_1':r()<.5?'1':'2'),r()<.5?'cedar_atlas_1':'cedar_atlas_2',x,y-h*.078,z,h*(kind==='pine'?1.07:young?.88:.53+r()*.23),h*1.08,a)
  }else if(kind==='maple'||kind==='ginkgo'||r()<.23){
   add('maple_'+(r()<.5?'a':'b'),kind==='ginkgo'?'maple_tree_autumn_b':kind==='maple'?(r()<.47?'maple_tree_autumn_a':'maple_tree_autumn_b'):'maple_tree_a',x,y-h*.01,z,h*(kind==='ginkgo'?.73:.98),h*1.01,a)
  }else{
   const t=1+Math.floor(r()*3)
   add('oak_holly_'+t,r()<.5?'oak_holly_1':'oak_holly_2',x,y-h*.067,z,h*(.86+.27*r()),h*1.07,a)
  }
 }
}

