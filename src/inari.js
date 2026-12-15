// 伏見稲荷大社 and the walk around Inariyama. All distances in local metres.
// OSM contributors (ODbL) and modified GSI DEM5A. See CREDITS.txt for sources.
import * as T from 'three'
import {mobile} from './platform.js'
import field from './inari-gis.json'
import treeline from './inari-trees.json'
import {surface,shopFloor,network,streetViews,street,lotHeight} from './inariStreet.js'

// Eight distant silhouettes rendered from the same trees as the foreground.
// Credit: Wildfire Games. CC BY-SA 3.0. See CREDITS.txt.
const atlas=typeof Image==='undefined'?null:new Image()
if(atlas)atlas.src=treeline.map

const {sin,cos,PI,abs,sqrt,floor,round,atan2,min,max,hypot}=Math
const clamp=(n,a=0,b=1)=>min(max(n,a),b)
const lerp=(a,b,t)=>a+(b-a)*t
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
const key=(x,z)=>floor(x/10)*2048+floor(z/10)
const raw=atob(field.dem), levels=new Int16Array(Uint8Array.from(raw,a=>a.charCodeAt(0)).buffer)
function dem(x,z){
 const u=clamp((x-field.x)/4,0,field.W-1.001),v=clamp((z-field.z)/4,0,field.H-1.001)
 const i=floor(u),j=floor(v),k=i+j*field.W,b=k+field.W
 return lerp(lerp(levels[k],levels[k+1],u-i),lerp(levels[b],levels[b+1],u-i),v-j)*.1
}

// The DEM has 4 m samples. Re-establish the narrow flat courtyards lost to interpolation.
const pads=[
 [241.8,-15,5,17,39.94,6],[259,-16,12.5,22,40,4],[298,-18,20.5,10,42.05,6],
 [341,-32,5,6,47.8,2],[365,-27,7,16,51.52,5],[431,.4,8.6,7.39,53.98,7],[492.6,53,5.4,2.85,60.2,4],
 [505,52,12,9,60.2,5],[780,-146,5,5,68.03,5],[801,-350,6,6,97.61,5],
 [1047,-229,10,9,162.5,6],[1125,-93,7,7,191,5],[1186,-17,6,6,191,5],
 [1285,-17,8,7,215.73,5],[1416,0,6,6,233,6],[1444,-187,6,7,179,4],
 [1227,-250,6,7,148.7,4]
]
function level(x,z) {
 let y=dem(x,z)
 if(x>106&&x<158&&z>1&&z<34)y=lerp(y,lotHeight(x,z)-.21,smooth(min((x-106)/4.5,(158-x)/4.5,(z-1)/5,(34-z)/5)))
 if(x<101&&z>-134&&z<48){
  const blend=smooth(min((101-x)/9,(z+134)/11,(48-z)/8))
  y=lerp(y,surface(x,z)-.04,blend)
 }
 for(let n=0;n<pads.length;n++){
   const r=pads[n],dx=abs(x-r[0])-r[2]
   if(dx>=r[5])continue
   const d=max(dx,abs(z-r[1])-r[3])
   if(d<r[5])y=lerp(r[4],y,smooth(d/r[5]))
 }
 return y
}
class Shape{
 constructor(){this.v=[];this.u=[];this.c=[]}
 vtx(p,col,u,v){this.v.push(...p);this.u.push(u,v);this.c.push(...col)}
 tri(a,b,c,col,us=1,vs=1){
  this.vtx(a,col,0,0);this.vtx(b,col,0,vs);this.vtx(c,col,us,vs)
 }
 quad(a,b,c,d,col=[1,1,1],us=1,vs=1,uo=0,vo=0){
  this.vtx(a,col,uo,vo);this.vtx(b,col,uo,vo+vs);this.vtx(c,col,uo+us,vo+vs)
  this.vtx(a,col,uo,vo);this.vtx(c,col,uo+us,vo+vs);this.vtx(d,col,uo+us,vo)
 }
 geo(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.v,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2))
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
  g.computeVertexNormals()
  return g
 }
}
function addModel(group,geo,mat,shadow=true){
 mat.userData.inari=true
 const obj=new T.Mesh(geo,mat)
 obj.receiveShadow=true;obj.castShadow=shadow
 group.add(obj)
 return obj
}
function rgb(c,k=1){return new T.Color(c).multiplyScalar(k).toArray()}
function seeded(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function batch(group,geometry,material,items,range,shadows=true){
 material.userData.inari=true
 const regions=new Map()
 for(const row of items){
   const k=floor(row[0]/range)*128+floor(row[2]/range)
   if(!regions.has(k))regions.set(k,[])
   regions.get(k).push(row)
 }
 const o=new T.Object3D(),col=new T.Color()
 for(const subset of regions.values()){
  const b=new T.InstancedMesh(geometry,material,subset.length)
  b.receiveShadow=true;b.castShadow=shadows
  subset.forEach(([x,y,z,r,w,h,d,light=1],i)=>{
   o.position.set(x,y,z);o.rotation.set(0,r,0);o.scale.set(w,h,d);o.updateMatrix()
   b.setMatrixAt(i,o.matrix)
   if(typeof light==='number')col.setRGB(light,light,light)
   else col.setRGB(...light)
   b.setColorAt(i,col)
  })
  b.computeBoundingSphere();group.add(b)
 }
}
function shrineRoads(c) {
 const all=new Map(),roads={},segments=[]
 function add(id,pairs,width,kind) {
   const curve=new T.CatmullRomCurve3(pairs.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal')
   const n=max(4,Math.ceil(curve.getLength()/(kind==='lane'?.6:1.18)))
   const points=curve.getSpacedPoints(n)
   const row=points.map(({x,z},i)=>{
    const before=points[max(0,i-1)],after=points[min(n,i+1)]
    const yaw=atan2(after.x-before.x,after.z-before.z)
    let y=level(x,z)
    if(kind==='lane'){
     // A 4 m DEM can straddle both corridors and the bank beside them.
     // Blend over those steps, retaining mid-slope variation from each trace.
     const t=smooth((i/n-.07)/.83),q=lerp(53.98,60.2,t)
     y=q+sin(PI*t)*clamp(y-q,-1,1)*.33
    }
    if(kind==='foot'&&i>0&&i<n){
     y=0
     for(let j=-3;j<=3;j++)y+=level(points[clamp(i+j,0,n)].x,points[clamp(i+j,0,n)].z)/7
    }
    return {x,z,y:y+.04,yaw,s:0}
   })
   // Even the two adjacent Senbon paths have separate tree lines and grades.
   for(let i=1;i<=n;i++){
    const a=row[i-1],b=row[i],dx=b.x-a.x,dz=b.z-a.z,L2=dx*dx+dz*dz
    b.s=a.s+sqrt(L2)
    const seg={a,b,dx,dz,L2,r:width/2,id,kind}
    const delta=width/2+6
    for(let u=floor((a.x-delta)/10);u<=floor((a.x+delta)/10);u++)
     for(let v=floor((a.z-delta)/10);v<=floor((a.z+delta)/10);v++){
       const k=u*2048+v
       if(!all.has(k))all.set(k,[])
       all.get(k).push(seg)
     }
    segments.push(seg)
   }
   const L=row[n].s
   function at(s){
    const i=clamp(floor(s*n/L),0,n-1),a=row[i],b=row[i+1],f=clamp((s-a.s)/(b.s-a.s))
    return {x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),y:lerp(a.y,b.y,f),yaw:a.yaw+atan2(sin(b.yaw-a.yaw),cos(b.yaw-a.yaw))*f}
   }
   const map=row.filter((_,i)=>i%3===0||i===n).map(({x,z})=>[x,z])
   roads[id]={row,L,width,kind,at}
   c.path(map,width,kind==='lane'?'#cf5b35':kind==='foot'?'#e5bc77':'#fbebce')
 }
 const q=field.trails
 network(add)
 add('approach',[[90.94,-4.978],[94.41,-4.855],[105,-4.9],[170,-8.6],[208,-12],[229,-13.8],[236,-14.3],[248,-15],[253,-15.4]],9.7,'broad')
 add('southCourt',[[251,-15.3],[253,-5.5],[268,-6.8],[272,-8],[273,-16.4]],4.4,'broad')
 add('northCourt',[[251,-15.3],[252,-25],[267,-26],[272,-26.5],[273,-16.4]],4.4,'broad')
 add('worship',[[273,-16.4],[274,-16.6],[278,-16.9],[282,-17.2]],8.5,'broad')
 add('arc',[[222,-13.3],[223,-36],[238,-36.6],[253,-41.5],[267,-45.3],[291,-48.3],[303,-49],[319,-49.7],[329,-49.5],[336,-49.4],[341.14,-49.26]],5.5,'wide')
 add('northExit',[[252,-25],[252,-33],[264,-41],[267,-45.3]],4,'wide')
 add('stair',[[341.14,-49.26],[341.1,-39.5],[341.6,-33],[346,-33.2],[358,-33.8],[361,-33.9],[361.5,-25],[362.5,-18.9],q.large[0]],4.24,'wide')
 add('large',q.large,3.35,'wide')
 // At either end of the lane pair the map centre lines meet, while the actual
 // posts sit on separate foundations. Give them their own landing away from the fork.
 const twin=(s,u)=>[433.82+s*.742+u*.67,2.31+s*.67-u*.742]
 add('south',[q.south[0],twin(3.19,-1.37),twin(5,-1.377),twin(8,-1.47),twin(12,-2.35),[445.95,20.88],...q.south.slice(2,-1),[487.85,54.83],[493.4,54.81],[496.7,54.4]],1.18,'lane')
 add('north',[q.north[0],twin(3.19,1.37),twin(5,1.377),twin(8,1.43),twin(12,1.77),...q.north.slice(2,6),[486.6,51.16],[494,51.71],[496.7,54.4]],1.18,'lane')
 add('landing',[[496.7,54.4],[499.7,53.95]],3.2,'wide')
 add('oku',q.oku,2.65,'foot')
 add('mid',q.mid,2.66,'foot')
 add('low',q.low,2.1,'foot')
 add('shinike',q.shinike,2.48,'foot')
 add('mitsu',q.mitsu,2.56,'foot')
 add('yotsu',q.yotsu,2.95,'foot')
 add('peak',q.peak,2.23,'foot')
 add('loop',q.loop,2.13,'foot')
 add('back',q.back,2.18,'foot')

 function nearby(x,z){
  const list=all.get(key(x,z));if(!list)return null
  let best=null,bd=999
  for(const s of list){
   const vx=x-s.a.x,vz=z-s.a.z
   const u=clamp((s.dx*vx+s.dz*vz)/s.L2)
   const d=(vx-s.dx*u)**2+(vz-s.dz*u)**2
   if(d<bd){best=s;bd=d}
  }
  if(!best)return null
  const u=clamp((best.dx*(x-best.a.x)+best.dz*(z-best.a.z))/best.L2)
  const y=lerp(best.a.y,best.b.y,u)
  return {y,d:sqrt(bd),r:best.r,id:best.id}
 }
 function terrain(x,z){
  const n=nearby(x,z),l=level(x,z)
  if(shopFloor(x,z)!==null)return 30.482
  let rise=0
  if(x>391&&x<485&&z>-38&&z<58){
   // The inside of the bend is cut into the wooded bank. DEM5A smooths out
   // the narrow channel, so restore the near drop visible above the left edge.
   const u=(x-433.82)*.67-(z-2.31)*.742
   rise=smooth((u-2.5)/5.3)*smooth((x-391)/20)*smooth((485-x)/19)*(1.74+sin(x*.354)*.67)*smooth((z+38)/20)
  }
  if(!n)return l-.095+rise
  return lerp(n.y-.2,l-.095+rise,smooth((n.d-n.r-.92)/3.15))
 }
 function height(x,z) {
  const n=nearby(x,z)
  if(x<92&&z>-118&&z<38){
   const floor=shopFloor(x,z)
   if(floor!==null)return floor
   if(x>81.62&&x<91.004)return surface(x,z)+(abs(x-86.37)>3.061?.038:0)
  }
  if(x>492.91&&x<501.2&&z>49.92&&z<56.34)return 60.294
  if(x>428&&x<440&&z>-2&&z<10&&abs((x-433.82)*.742+(z-2.31)*.67-.533)<3.075&&abs((x-433.82)*.67-(z-2.31)*.742)<3)return 54.078
  if(n&&n.d<n.r+(n.id==='shinko'?1.28:.15))return n.y
  return terrain(x,z)
 }
 return {roads,segments,nearby,terrain,height}
}


function stoneCanvas(rnd,mode='stone'){
 const cv=document.createElement('canvas');cv.width=cv.height=384
 const p=cv.getContext('2d')
 p.fillStyle=mode==='stone'?'#cbc8be':'#937c57';p.fillRect(0,0,384,384)
 for(let j=0;j<6200;j++){
  const s=mode==='stone'?rnd()**4*8+.6:rnd()**4*18+1
  const x=rnd()*384,z=rnd()*384
  p.fillStyle=rnd()<.52?'#291e16':'#ffffdf'
  p.globalAlpha=(mode==='stone'?.12:.18)*rnd()
  p.fillRect(x,z,s,s*(.1+rnd()*.6))
 }
 if(mode==='floor')for(let j=0;j<900;j++){
  p.globalAlpha=rnd()*.33
  p.save();p.translate(rnd()*384,rnd()*384);p.rotate(rnd()*PI)
  p.fillStyle=['#da9a33','#47311c','#efe09c','#6d753b'][j%4]
  p.beginPath();p.ellipse(0,0,2.5+rnd()*4,1+rnd()*2,0,0,2*PI);p.fill();p.restore()
 }
 if(mode==='stone'){
  for(let j=0;j<7;j++){
   p.strokeStyle='#fff8dd';p.globalAlpha=.14;p.beginPath()
   let y=rnd()*384;p.moveTo(0,y)
   for(let i=0;i<384;i+=11)p.lineTo(i,y+=rnd()*10-4)
   p.stroke()
  }
  p.globalAlpha=.59;p.strokeStyle='#403e3e';p.lineWidth=4;p.strokeRect(0,0,384,384)
  p.globalAlpha=.65;p.strokeStyle='#f9f5ee';p.lineWidth=2;p.strokeRect(3,3,378,378)
 }
 const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;return t
}

function land(c,env){
 const {terrain,roads,segments,nearby}=env,rnd=seeded(15011)
 const floorMat=c.mat('earth',0x98845e).clone()
 const needle=c.mat('forest',0x675a4a),humus=c.mat('litter',0x846644)
 floorMat.onBeforeCompile=shader=>{
  shader.uniforms.inariNeedle={value:needle.map};shader.uniforms.inariHumus={value:humus.map}
  shader.uniforms.needleTint={value:needle.color};shader.uniforms.humusTint={value:humus.color}
  shader.vertexShader='attribute float woods;varying float woodland;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n woodland=woods;')
  shader.fragmentShader='varying float woodland;uniform sampler2D inariNeedle;uniform sampler2D inariHumus;uniform vec3 needleTint;uniform vec3 humusTint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 pine=texture2D(inariNeedle,vMapUv*.74).rgb*needleTint;
   vec3 leaves=texture2D(inariHumus,vMapUv*.92).rgb*humusTint;
   float soil=clamp(.26+.21*sin(vMapUv.x*1.73)+.2*cos(vMapUv.y*1.3)+pine.g-.07,.0,.84);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(pine,leaves,soil),woodland);`)
 }
 floorMat.vertexColors=true;floorMat.normalScale.setScalar(.42)
 // Mixed 8/4/1 m mesh. Grade close to terraces, tie edges of adjoining patches
 // with an equal number of samples, avoiding seams between adjacent resolutions.
 const W=225,H=125,x0=-56,z0=-623
 const detail=new Uint8Array(W*H).fill(1)
 function refine(x,z,rad){
  const u=floor((x-x0)/8),v=floor((z-z0)/8)
  for(let a=-rad;a<=rad;a++)for(let b=-rad;b<=rad;b++){
   const k=(v+a)*W+u+b
   detail[k]=max(detail[k],max(abs(a),abs(b))===rad?2:4)
  }
 }
 for(const {a,r} of segments)refine(a.x,a.z,Math.ceil(r/8)+1)
 const vtx=[],uv=[],indices=[],tints=[],woods=[],hash=new Map(),chunks=new Map()
 function pt(x,z){
  const key=x+z*4096
  if(hash.has(key))return hash.get(key)
  const index=vtx.length/3,y=terrain(x,z),dirt=.23*sin(x*.124)*cos(z*.145)+sin((x+z)*.5)*.055+.64
  hash.set(key,index)
  vtx.push(x,y,z);uv.push(x/3,z/3)
  const gravel=x<318&&z>-48&&z<2||x<363&&x>=307&&z>-56&&z<-28||x>487&&x<521&&z>38&&z<65
  const amount=clamp((terrain(x+.5,z)-y)*.78,-.2,.3)
  woods.push(gravel?0:smooth((x-248)*.006)*clamp(.86-.13*sin(z*.038)+.09*cos(x*.073)))
  if(gravel)tints.push(1.54,1.62,1.89)
  else tints.push(.58*dirt+amount*.44,.99*dirt+amount*.38,.55*dirt+amount*.18)
  return index
 }
 for(let iz=0;iz<H;iz++)for(let ix=0;ix<W;ix++){
  const idx=iz*W+ix,k=detail[idx],a=x0+ix*8,b=z0+iz*8,l=8/k
  const start=indices.length,cell=floor(ix/20)*32+floor(iz/20)
  for(let u=0;u<k;u++)for(let v=0;v<k;v++){
   const x=a+u*l,z=b+v*l,p=pt(x,z),q=pt(x,z+l),r=pt(x+l,z+l),s=pt(x+l,z)
   const left=u===0&&detail[idx-1]>k,bot=v===k-1&&detail[idx+W]>k
   const right=u===k-1&&detail[idx+1]>k,top=v===0&&detail[idx-W]>k
   if(left||bot||right||top){
    const h=pt(x+l/2,z+l/2)
    const loop=[p,left?pt(x,z+l/2):-1,q,bot?pt(x+l/2,z+l):-1,r,right?pt(x+l,z+l/2):-1,s,top?pt(x+l/2,z):-1,p]
    let last=p;for(let j=1;j<loop.length;j++)if(loop[j]>=0){indices.push(h,last,loop[j]);last=loop[j]}
   }else indices.push(p,q,r,p,r,s)
  }
  if(!chunks.has(cell))chunks.set(cell,[])
  chunks.get(cell).push(...indices.slice(start))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vtx,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 g.setAttribute('woods',new T.Float32BufferAttribute(woods,1))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
 // Partition by cell without duplicating vertex attributes or changing the
 // shared normals along the tile seams. Bounding spheres use referenced vertices.
 for(const chunk of chunks.values()){
   const cell=new T.BufferGeometry(),bounds=new T.Box3(),pt=new T.Vector3()
   for(const [k,v] of Object.entries(g.attributes))cell.setAttribute(k,v)
   for(const v of chunk)bounds.expandByPoint(pt.fromBufferAttribute(g.attributes.position,v))
   cell.setIndex(chunk);cell.boundingBox=bounds;cell.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
   addModel(c.group,cell,floorMat,false)
 }
 const mat=c.mat('concrete',0xb7aea5).clone()
 mat.vertexColors=true;mat.normalScale.setScalar(.3)
 // Keep texture coordinates anchored in world space across many hundreds of
 // short stair treads. A second set of UVs gives each stone its outline.
 mat.userData.joints=stoneCanvas(rnd)
 mat.onBeforeCompile=shader=>{
   shader.uniforms.joints={value:mat.userData.joints}
   shader.vertexShader='varying vec2 vJoints;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vJoints=uv;
    vec2 stoneUV=vec2(position.x,position.z+position.y*.48)*.393;
    vMapUv=stoneUV;vNormalMapUv=stoneUV;vRoughnessMapUv=stoneUV;`)
   shader.fragmentShader='uniform sampler2D joints;varying vec2 vJoints;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    diffuseColor.rgb=(diffuseColor.rgb*.92+.064)*texture2D(joints,vJoints).rgb*1.46;`)
 }
 const side=(p,d,y)=>[p.x+d*cos(p.yaw),y,p.z-d*sin(p.yaw)]
 for(const [roadName,{row,kind,width,L,at}] of Object.entries(roads)){
  if(kind==='asphalt')continue
  const shape=new Shape(),lanes=max(1,round(width/1.05)),half=width*.5,lane=kind==='lane'
  
  for(let i=1;i<row.length;i++) {
   const a=row[i-1],b=row[i],dh=b.y-a.y,step=(abs(dh)>.11&&kind!=='lane')
   if(roadName==='arc'&&a.s<4.6||roadName==='shinko'&&a.s<4.48)continue
   const m=step?max(1,round(abs(dh)/.16)):1
   for(let j=0;j<m;j++){
    const u=j===0?a:at(lerp(a.s,b.s,j/m)),v=j===m-1?b:at(lerp(a.s,b.s,(j+1)/m))
    const lo=step?(u.y+v.y)*.5:u.y,hi=step?lo:v.y
    const cols=step&&width<3.2?1:lanes
    if(step) {
      
      for(const p of [u,v])shape.quad(side(p,-half,p.y),side(p,-half,lo),side(p,half,lo),side(p,half,p.y),[.48,.48,.46],1,.14)
    }
    for(let z=0;z<cols;z++){
     let a=width*z/cols-half,b=a+width/cols,r=.69+.2*rnd()
     if(!step&&kind!=='lane')r+=.12
     if(lane)r*=.536
     const col=[r,r*.992,r*.973]
     shape.quad(side(u,a,lo),side(v,a,hi),side(v,b,hi),side(u,b,lo),col)
    }
    for(const sign of [-1,1]){
     const r=half*sign,e=(half+.15)*sign,k=(half+.42)*sign
     if(kind==='market'){
      const block=(half+1.677)*sign
      shape.quad(side(u,r,lo),side(v,r,hi),side(v,e,hi),side(u,e,lo),[.353,.344,.296])
      shape.quad(side(u,e,lo),side(v,e,hi),side(v,block,hi),side(u,block,lo),[.694,.686,.632],3,3)
      shape.quad(side(u,block,lo),side(v,block,hi),side(v,block*1.08,hi-.491),side(u,block*1.08,lo-.491),[.413,.391,.332])
      continue
     }
     if(lane){
      const dark=[.255,.225,.203],fade=[.49,.46,.44]
      shape.quad(side(u,r,lo),side(v,r,hi),side(v,e,hi),side(u,e,lo),fade)
      shape.quad(side(u,e,lo),side(v,e,hi),side(v,e,hi-.046),side(u,e,lo-.046),dark)
      shape.quad(side(u,e,lo-.046),side(v,e,hi-.046),side(v,k*1.24,hi-.077),side(u,k*1.24,lo-.077),dark)
      shape.quad(side(u,k*1.24,lo-.077),side(v,k*1.24,hi-.077),side(v,k*1.33,hi-.5),side(u,k*1.33,lo-.5),dark)
      continue
     }
     shape.quad(side(u,r,lo+.032),side(v,r,hi+.032),side(v,e,hi+.032),side(u,e,lo+.032),[.57,.56,.5])
     shape.quad(side(u,e,lo+.032),side(v,e,hi+.032),side(v,k,hi-.54),side(u,k,lo-.54),[.38,.39,.32])
     if(step)shape.quad(side(u,e,lo+.028),side(v,e,hi+.028),side(v,r,hi-.04),side(u,r,lo-.04),[.45,.45,.41])
    }
   }
  }
  addModel(c.group,shape.geo(),mat,false)
 }
 // Outline measured from Shin-ike pond. Recessed water plane behind the Kumata shrine.
 const water=new T.Shape(field.trails.pond.map(([x,z])=>new T.Vector2(x,-z)))
 const pond=new T.ShapeGeometry(water);pond.rotateX(-PI*.5);pond.translate(0,66.89,0)
 const waterMat=c.mat('concrete',0x2d6759).clone()
 waterMat.normalScale.setScalar(.3);waterMat.roughness=.16;waterMat.metalness=.22
 pond.setAttribute('uv',new T.Float32BufferAttribute(Array.from(pond.attributes.uv.array,n=>n*.107),2))
 addModel(c.group,pond,waterMat,false)
 c.outline(field.trails.pond,'#5e9293')
}


// Cylindrical UVs wrap every shaft, including the reverse donor inscription.
// Entries are fictional short dedication formulas, not copies of individual signs.
function pillarMap(rnd){
 const scale=mobile?.5:1
 const cv=document.createElement('canvas');cv.width=3072*scale;cv.height=896*scale
 const p=cv.getContext('2d')
 p.scale(scale,scale)
 for(let row=0;row<4;row++){
 p.save();p.translate(row*768,0);p.scale(.5,.875)
 for(let j=0;j<3;j++){
  const a=j*512
  p.fillStyle='#fff8f2';p.fillRect(a,0,512,1024)
  for(let i=0;i<1300;i++){
   p.globalAlpha=rnd()**1.2*.1;p.fillStyle=['#150500','#7c2100','#973221'][i%3]
   p.fillRect(a+rnd()*508,rnd()*1000,1+rnd()*2,8+rnd()**2*260)
  }
  p.globalAlpha=1
  let gr=p.createLinearGradient(0,0,0,1024)
  gr.addColorStop(0,'rgba(23,12,8,.62)');gr.addColorStop(.15,'rgba(61,25,4,.132)');gr.addColorStop(.33,'rgba(35,16,4,.016)')
  gr.addColorStop(.75,'rgba(38,13,4,.025)');gr.addColorStop(1,'rgba(46,28,16,.29)')
  p.fillStyle=gr;p.fillRect(a,0,512,1024)
  // Rain streaks, chips and weathered edges near the lower sleeve.
  const wear=seeded(row*241+j*171)
  for(let i=0;i<1600;i++){
   const v=1024-wear()**2*1003
   p.fillStyle=i%6===1?'#faefe5':i%3===0?'#462f25':'#974a27'
   p.globalAlpha=wear()**2*.255*(.39+v/1126)
   p.fillRect(a+wear()*507,v,1+wear()*4,1+wear()**2.5*47)
  }
  p.globalAlpha=1
 }
 p.fillStyle='#130e0c';p.textAlign='center';p.textBaseline='middle'
 const dates=['令和六年卯月吉日','平成廿七年五月吉日','平成廿九年二月吉日','令和元年十月吉日']
 const prayers=['家内安全心願成就','稲荷講一同','商売繁昌','五穀豊穣']
 for(const [a,txt] of [[0,dates[row]],[512,prayers[row]]]){
  p.font='bold 57px "Yu Mincho","MS Mincho","SimSun",serif'
  for(let i=0;i<txt.length;i++){
   p.save();p.translate(a+256,256+i*73);p.scale(1,.79);p.fillText(txt[i],0,0);p.restore()
  }
  p.font='bold 101px "Yu Mincho","MS Mincho","SimSun",serif'
  p.save();p.beginPath();p.rect(a,0,512,1024);p.clip()
  p.fillText(a?'納':'奉',a,295,76)
  p.fillText(a?'納':'奉',a+512,295,76)
  p.restore()
 }
 p.restore()
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function gateGeo(coarse=false){
 const m=new Shape(),lime=rgb(0x969489),dark=rgb(0x28272a),lip=rgb(0x171619),red=rgb(0xff5a16),light=rgb(0xff6b25)
 function drum(cx,b,y,lo,hi,col,n,taper=0,paint=-1) {
  if(coarse)n=paint===-1?6:10
  const p=(i,Y,rad)=>[cx+sin(i)*rad-(Y-b)*taper,Y,cos(i)*rad]
  for(let i=0;i<n;i++){
   const a=PI-2*PI*i/n,d=PI-2*PI*(i+1)/n
   const k=paint===-1?2:paint
   const u=(k+1-i/n)/3
   const tint=paint===-1?col:col.map(v=>v*(.88+.12*abs(sin(a))+.12*cos(a-.64)))
   m.quad(p(a,b,lo),p(a,y,hi),p(d,y,hi),p(d,b,lo),tint,-1/(3*n),1,u)
   if(y<.03||b>.7&&y<.9)m.tri([cx-(y-b)*taper,y,0],p(d,y,hi),p(a,y,hi),col,.15,.15)
  }
 }
 function slab(a,b,y,Y,top,T0,thick,col0,ends=false){
  const L=[a,y,-thick],R=[b,Y,-thick],U=[a,top,-thick],V=[b,T0,-thick]
  const l=[a,y,thick],r=[b,Y,thick],u=[a,top,thick],v=[b,T0,thick]
  const quad=(a,b,c,d)=>m.quad(a,b,c,d,col0,.3,1,.688)
  quad(l,r,v,u);quad(R,L,U,V);quad(U,u,v,V);quad(L,R,r,l)
  if(ends){quad(L,l,u,U);quad(r,R,V,v)}
 }
 for(const i of [-1,1]){
  drum(i*1.103,-.51,.018,.224,.206,lime,8)
  if(!coarse)drum(i*1.103,.012,.11,.181,.18,lip,10)
  drum(i*1.1,coarse?.018:.11,.81,.166,.161,dark,12,.044*i)
  if(!coarse)drum(i*1.069,.79,.847,.168,.163,lip,12,.044*i)
  drum(i*1.068,coarse?.806:.84,3.23,.155,.139,red,16,.044*i,i===1?0:1)
  if(!coarse)drum(i*.966,3.15,3.24,.18,.192,dark,12)
  slab(i*1.254-.115,i*1.254+.115,2.84,2.84,2.91,2.91,.067,red,true)
 }
 slab(-1.544,1.544,2.671,2.671,2.881,2.881,.074,red,true)
 slab(-.127,.127,2.847,2.847,3.235,3.235,.05,red,true)
 const xs=coarse?[-1.862,-1.04,1.04,1.862]:[-1.862,-1.508,-.972,0,.972,1.508,1.862]
 for(let i=0;i<xs.length-1;i++){
  let a=xs[i],b=xs[i+1],l=(a/1.862)**4*.157,r=(b/1.862)**4*.157
  slab(a*.932,b*.932,3.208+l,3.208+r,3.327+l,3.327+r,.113,light,i===0||i===xs.length-2)
  slab(a*.95,b*.95,3.327+l,3.327+r,3.358+l,3.358+r,.151,red,i===0||i===xs.length-2)
  slab(a,b,3.358+l,3.358+r,3.469+l*1.11,3.469+r*1.11,.182,dark,i===0||i===xs.length-2)
 }
 return m.geo()
}
function torii(c,env,rnd){
 const {roads}=env,items=[]
 const gate=(p,w,h,d,offset,light,plaque=false,solid=true)=>{
  const {x,y,z}=p,r=p.yaw+offset
  items.push([x,y,z,r,w,h,d,light]);c.portals?.push([x,y,z,r,w,h,d])
  if(solid)for(const i of [-1,1])c.block(x+cos(r)*1.095*w*i,z-sin(r)*1.095*w*i,.3*w,.29*d,r)
  if(plaque){
   const sx=sin(r),sz=cos(r)
   c.box(x-sx*.17*d,y+h*2.999,z-sz*.17*d,w*.43,h*.61,d*.047,0xcea356,r)
   c.label('稲\n荷\n大\n神',x-sx*.205*d,y+h*2.999,z-sz*.205*d,w*.356,h*.54,r+PI,'#efc878','#192020')
  }
 }
 const variations=[[1,1,.99],[.73,.48,.36],[.97,.66,.48],[1.16,1.31,.8],[.62,.33,.3],[1,.61,.38],[.83,1.09,.68]]
 function row(name,pitch,w,h,margin,back,exclude) {
  const {L,at}=roads[name]
  const dense=name==='south'||name==='north',tower=name==='large'
  let n=0,spacing=pitch
  for(let s=margin;s<L-margin;s+=spacing){
   spacing=pitch*(.84+.37*rnd())
   // Leave occasional brief openings, larger gaps on the open sections of the hill.
   if(!dense&&!tower&&rnd()<.094)spacing+=.55+rnd()*6
   if(exclude&&exclude(s,L))continue
   const p=at(s)
   if(dense&&s===margin&&name==='north')s+=.344
   const phase=Math.sin(s*.34)+.5*Math.sin(s*.89)
   const size=(dense?.989:.972)+(dense?.023:.12)*rnd()+phase*(dense?.011:.039)
   const tint=variations[floor(rnd()*variations.length)]
   const headroom=tower?1.46:dense?.857+sin(s*.24)*.017:h
   const wide=tower?1.67:dense?.86:w
   gate(p,wide*size,headroom*size,(dense?.805:1.16)*size,back?PI:0,tint,tower&&n++===0,true)
  }
 }
 gate(roads.approach.at(14),4.92,3.52,4.67,0,1,true)
 gate(roads.approach.at(121),4.45,3.15,4.25,0,1,true)
 gate(roads.arc.at(122),2.8,1.9,2.9,0,1,true)
 gate(roads.stair.at(9),2.3,1.89,2.35,0,1,true)
 row('large',1.19,1.7,1.5,5,false,(s,L)=>s>L-9.2)
 row('south',.487,1,1.03,5.46,false,(s,L)=>s>L-5.09)
 row('north',.47,1,1.05,5.42,false,(s,L)=>s>L-6.46)
 row('oku',2.3,1.45,1.37,12,false,(s,L)=>s<21||s>60)
 row('mid',3.75,1.49,1.23,6,false,(s,L)=>s>70&&s<94)
 row('shinike',4.04,1.45,1.33,6,false,(s,L)=>s>82&&s<98||s>L-31)
 row('mitsu',2.9,1.45,1.27,13,false,(s)=>s>46&&s<94)
 row('yotsu',3.18,1.52,1.33,10,false,(s,L)=>s<36||s>L-29||s>127&&s<175)
 row('peak',2.58,1.32,1.22,17,false,(s)=>s>129&&s<186||s>249&&s<277||s>368&&s<397)
 row('loop',4.3,1.37,1.29,10,true,(s)=>s<102||s>182&&s<285||s>353&&s<380||s>651&&s<680)
 row('back',6.5,1.23,1.18,24,true,(s,L)=>s>L-125||s>64&&s<173||s>294&&s<380)
 const mat=new T.MeshStandardMaterial({map:pillarMap(rnd),vertexColors:true,side:T.DoubleSide,roughness:.51})
 mat.normalMap=c.mat('red').normalMap;mat.normalScale.setScalar(.156)
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    float entry=mod(abs(floor(instanceMatrix[3].x*57.+instanceMatrix[3].z*37.)),4.);
    vNormalMapUv=vec2(position.x+position.z*.56,position.y*.542);
    vMapUv.x=(entry+vMapUv.x)*.25;`)
 }
 // Retain the high-detail fittings on the entrance, both lanes and Okusha.
 batch(c.group,gateGeo(),mat,items.filter(a=>a[0]<507),76)
 batch(c.group,gateGeo(true),mat,items.filter(a=>a[0]>=507),82)
 c.group.userData.inariGates=items.length
}


// Local shapes use +Z as the front, allowing the angled main axis of the shrine.
function local(c,x,y,z,r){
 const a=cos(r),b=sin(r)
 const pt=(u,h,v)=>[x+u*a+v*b,y+h,z-u*b+v*a]
 return {
  pt,box:(u,h,v,w,H,d,m,ry=0,rz=0,rx=0)=>c.box(...pt(u,h,v),w,H,d,m,ry+r,rz,rx),
  cylinder:(u,h,v,w,W,H,m,n=12)=>c.cyl(...pt(u,h,v),w,W,H,m,n,r),
  ball:(u,h,v,rx,ry,rz,m,n=10)=>c.ball(...pt(u,h,v),rx,ry,rz,m,n),
  rod:(a,b,k,m,n=8)=>c.beam(pt(...a),pt(...b),k,m,n),
  label:(txt,u,h,v,w,H,fg,bg,font)=>c.label(txt,...pt(u,h,v),w,H,r,fg,bg,font),
  block:(u,v,w,d)=>{const p=pt(u,0,v);c.block(p[0],p[2],w,d,r)}
 }
}
const verm=0xd1401b,rot=-1.51,gold=0xeaba5a,bronze=0x36352c,ivory=0xf4eed5
function roof(c,l,Y,width,depth,rise,quality=1,style=0){
 const g=new Shape(),w=width*.5,d=depth*.5
 const eaves=rgb(style?0x432c22:0x282521),top=rgb(style===1?0x695347:style===2?0x49665a:0x454342)
 const end=quality===2?.62:.24, thick=quality===2?.26:.16
 function pt(u,v,t,h=0){
   return l.pt(w*u*(1-.33*t),Y+h+rise*t**1.31+end*(abs(u)**3+(1-t)**2*abs(v)**3)*.65,v*d*(1-t))
 }
 const m=quality===2?9:4,n=quality===2?6:3
 function face(u,v,U,V){
  for(let i=0;i<m;i++){
   const a=lerp(u,U,i/m),b=lerp(v,V,i/m),A=lerp(u,U,(i+1)/m),B=lerp(v,V,(i+1)/m)
   g.quad(pt(a,b,0,-thick),pt(a,b,0),pt(A,B,0),pt(A,B,0,-thick),eaves)
   g.quad(pt(a,b,0,-thick),pt(A,B,0,-thick),l.pt(0,Y-.25,0),l.pt(0,Y-.25,0),rgb(0x583425))
   for(let k=0;k<n;k++){
    const t=k/n,T=(k+1)/n
    g.quad(pt(a,b,t),pt(a,b,T),pt(A,B,T),pt(A,B,t),top.map(x=>x*(.79+.045*k)))
    if(quality===2&&i%2===0&&abs(a)>.8)c.beam(pt(a,b,t,.035),pt(a,b,T,.035),.045,0x4e4538,7)
   }
   if(quality>0)c.beam(pt(a,b,0,-thick*.76),pt(A,B,0,-thick*.76),thick*.23,style===2?0x587c6f:0x9b653c,6)
  }
 }
 // Wind outward; the curved hipped eaves support an upper gable at the tower.
 face(-1,1,1,1);face(1,1,1,-1);face(1,-1,-1,-1);face(-1,-1,-1,1)
 addModel(c.group,g.geo(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9}),quality>0)
 l.box(0,Y+rise+.14,0,w*1.55,.34,.42,style===2?'copper':'tile')
 for(const s of [-1,1]){
  l.box(w*.72*s,Y+rise+.26,0,.36,.54,.48,style===2?'copper':'tile')
  if(quality===2){
   l.box(w*.72*s,Y+rise+.52,0,.3,.08,.41,gold)
   // Projecting triangular end bargeboards.
   const xx=w*.78*s,ya=Y+rise*.45
   for(let i=0;i<15;i++){
    const t=(i/14-.5)*2
    l.box(xx,ya+(1-abs(t))*rise*.268,t*d*.45,.19,.26+(1-abs(t))*rise*.536,d*.066,'plaster')
   }
   for(const k of [-1,1])l.box(xx+s*.14,ya+rise*.21,d*.24*k,.22,.28,hypot(d*.5,rise*.66),'darkwood',0,0,k*atan2(rise*.66,d*.5))
   l.box(xx+s*.18,ya+.06,0,.21,.19,d*.92,verm)
   l.box(xx+s*.2,ya+rise*.27,0,.24,rise*.53,.2,verm)
  }
 }
}
function lantern(l,x,y,z,k=1){
 l.cylinder(x,y+.26*k,z,.07*k,.17*k,.16*k,bronze,6)
 l.cylinder(x,y+.15*k,z,.18*k,.31*k,.13*k,bronze,6)
 l.cylinder(x,y-.068*k,z,.217*k,.21*k,.345*k,0xf6d89f,6)
 for(let i=0;i<6;i++){
  const a=i/3*PI
  l.cylinder(x+.216*k*sin(a),y-.068*k,z+.216*k*cos(a),.015*k,.015*k,.35*k,bronze,4)
 }
 l.cylinder(x,y-.26*k,z,.25*k,.25*k,.07*k,bronze,6)
 l.cylinder(x,y-.345*k,z,.13*k,.04*k,.11*k,gold,6)
}
function shrine(c,x,y,z,r,w,d,h,mode=0,style=0){
 const l=local(c,x,y,z,r)
 const tower=mode===3,open=mode===2,major=mode>=1,k=major?.38:.195,clr=style===2?'darkwood':verm
 const bottom=tower?0:major?.97:.62
 c.outline([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const p=l.pt(u*w/2,0,v*d/2);return [p[0],p[2]]}),tower?'#bd5431':'#bc8a64')
 if(!tower){
  l.box(0,bottom*.5-.84,0,w+.26,bottom+1.54,d+.44,'stone')
  l.box(0,bottom-.19,0,w+.55,.35,d+.66,'darkwood')
  l.box(0,bottom,0,w+.8,.16,d+.98,'wood')
  l.block(0,0,w+.3,d+.4)
  if(!open){
   l.box(0,h*.5+bottom*.5,0,w-.47,h-bottom,d-.58,'plaster')
   const n=major?5:3
   for(let i=0;i<n;i++){
    const m=(w-.42)/n,u=(i-(n-1)*.5)*m
    l.box(u,h*.43+bottom*.56,d*.5-.16,m*.88,(h-bottom)*.76,.21,'darkwood')
    const bars=major?10:4
    for(let j=1;j<=bars;j++)l.box(u+(j/(bars+1)-.5)*m*.88,h*.43+bottom*.56,d*.5-.04,.053,(h-bottom)*.73,.051,clr)
    for(const k of [-1,1])l.box(u,h*.43+bottom*.56+k*.132*(h-bottom),d*.5-.02,m*.86,.065,.042,clr)
   }
   for(let i=0;i<4;i++)l.box(0,bottom*(i+.35)/4,d*.5+1.26-.255*i,w*.56,bottom*.25,.28,'stone')
  }
 }
 const xs=tower?[-w*.5,-w*.204,w*.204,w*.5]:major?[-.5,-.3,-.1,.1,.3,.5].map(n=>w*n):[-w*.48,w*.48]
 for(const u of xs)for(const sign of [-1,1]){
  const v=sign*(d*.5-.075)
  l.cylinder(u,(h+bottom)*.5,v,k*.86,k,h-bottom,clr,major?16:8)
  l.cylinder(u,bottom+.09,v,k*1.25,k*1.31,.29,'stone',10)
  l.cylinder(u,bottom+.27,v,k*1.1,k*1.1,.11,bronze,10)
  if(major)for(let j=0;j<3;j++){
   l.box(u,h-.53+j*.21,v+sign*j*.24,k*(1.6+j*.61),.18,1.23,clr)
   l.box(u,h-.54+j*.21,v+sign*(j*.24+.624),k*(1.24+j*.53),.133,.037,ivory)
   l.box(u,h-.54+j*.21,v+sign*(j*.24+.646),k*.42,.086,.038,gold)
  }
 }
 for(const sign of [-1,1]){
  l.box(0,h-.09,d*.5*sign,w+2*k,.35,d*.1,clr)
  l.box(0,h-.74,d*.5*sign,w+2*k,.15,.18,clr)
  if(tower){
   l.box(0,h-.432,(d*.5-.24)*sign,w,.63,.178,'plaster')
   for(let i=-6;i<=6;i++)l.box(i*1.045,h-.433,(d*.5-.139)*sign,.098,.612,.153,verm)
  }
  l.box(w*.5*sign,h-.09,0,.32,.36,d+.85,clr)
  if(major)for(let i=0;i<round(w/.32);i++){
   const u=i*.32-w/2
   l.box(u,h+.13,d*.5*sign,.135,.145,2.98,clr,0,0,-sign*.08)
   l.box(u,h+.25,(d*.5+1.515)*sign,.134,.145,.061,ivory)
  }
 }
 if(tower){
  for(const sign of [-1,1]){
   l.block(sign*w*.354,0,w*.305,d+.25)
   const cx=sign*w*.355,front=d*.5,blue=0x246f70
   l.box(cx,h*.54,0,w*.28,h*.9,d*.39,'plaster')
   l.box(cx,h*.5,d*.24,w*.252,h*.72,.175,'darkwood')
   l.box(cx,1.01,front-.1,w*.27,.17,.373,verm)
   l.box(cx,1.63,front-.1,w*.27,.124,.328,verm)
   l.box(cx,.25,front-.1,w*.27,.47,.431,verm)
   for(let i=-9;i<=9;i++)l.box(cx+i*.168,.977,front+.02,.103,1.53,.101,blue)
   l.box(cx,3.76,front-.15,w*.28,.714,.05,0xb79049)
   for(let i=-2;i<=2;i++)l.box(cx+i*.606,3.76,front-.116,.047,.716,.052,0x2b4a75)
   l.box(cx,4.08,front-.15,w*.28,.115,.13,'red')
   // Seated, robed guardians behind the low balustrades.
   const statue=local(c,...l.pt(cx,0,front-1.25),r-sign*.29)
   statue.box(0,.687,0,2.48,1.37,1.61,'darkwood')
   statue.cylinder(0,1.996,-.049,.42,.833,1.082,sign>0?0x252422:0x70403a)
   statue.ball(0,2.658,.021,.269,.345,.242,0xa67a5c,10)
   statue.cylinder(0,3.02,0,.162,.31,.326,0x19151b,9)
   for(const s of [-1,1]){
    statue.rod([s*.344,2.262,.017],[s*.59,1.924,.429],.189,sign>0?0x342722:0x774532,8)
    statue.rod([s*.59,1.924,.429],[s*.373,1.913,.704],.131,0x3e2823,8)
    statue.ball(s*.373,1.922,.729,.098,.081,.126,0xa88263,8)
    statue.box(s*.104,2.683,.247,.073,.031,.07,0x3a281e)
   }
   statue.box(0,2.02,.56,.782,.093,.064,gold)
   const tx=sign*w*.204
   l.cylinder(tx,.487,front-.075,.403,.414,.924,0x26272b,16)
   for(const hh of [1.18,3.186])l.box(tx,hh,front+.291,.108,.174,.029,gold)
   l.box(tx,3.212,front+.79,.509,.904,.42,0xffefc1)
   for(let i=-2;i<=2;i++)l.box(tx,3.212+i*.19,front+1.006,.55,.033,.034,bronze)
   for(const i of [-1,1]){
    l.box(tx+.247*i,3.212,front+1.006,.032,.927,.032,'red')
    l.box(tx+i*.17,3.767,front+.777,.457,.064,.648,0x352520,0,-i*.409)
   }
   // Shorter lateral walls on each side of the central tower.
   const tail=local(c,...l.pt(sign*(w*.5+3.3),0,0),r)
   tail.box(0,1.62,0,6.6,3.37,1.9,'plaster');tail.block(0,0,6.6,1.96)
   for(let j=-3;j<=3;j+=1.5)tail.box(j,1.55,1,.18,3.19,.25,verm)
   tail.box(0,.44,1,6.66,.78,.19,verm)
   for(let j=-3;j<=3;j+=1.5)for(let i=1;i<7&&j<3;i++)tail.box(j+i*.212,1.597,1.034,.089,1.774,.166,0x2f7670)
   tail.box(0,2.539,1.037,6.56,.141,.227,verm)
   tail.box(0,3.024,1.037,6.56,.103,.224,verm)
   roof(c,tail,3.4,7.25,3.42,1.2,1,1)
  }
  l.box(0,h+.44,0,w+2.86,.44,d+3.14,'red')
  for(const sign of [-1,1]){
   l.box(0,h+.83,(d/2+1.28)*sign,w+2.7,.12,.19,verm)
   l.box(0,h+1.53,(d/2+1.28)*sign,w+2.7,.14,.19,verm)
   l.box(0,h+1.34,(d/2+1.28)*sign,w+2.7,.05,.087,verm)
   for(let i=-24;i<=24;i++){
    l.box(i*(w+2.41)/48,h+1.04,(d/2+1.28)*sign,.082,.88,.082,verm)
   }
   l.box(sign*(w*.5+1.13),h+1.53,0,.18,.16,d+2.88,verm)
   l.box(sign*(w*.5+1.13),h+.83,0,.18,.15,d+2.88,verm)
   for(let i=-13;i<=13;i++)l.box(sign*(w*.5+1.13),h+1.07,i*.37,.09,.89,.09,verm)
  }
  l.box(0,h+2.28,0,w,3.31,d,'plaster')
  for(const s of [-1,1]){
   for(const u of xs){
    l.box(u,h+2.18,s*d*.5,.31,3.1,.32,verm)
    l.box(u,h+3.74,s*d*.5,1.16,.31,1.23,verm)
   }
   for(const j of [1,1.99,2.366,3.2,3.74])l.box(0,h+j,s*(d*.5+.05),w+1,.171,.34,verm)
   for(let j=-3;j<=3;j++){
    const tx=j*2.06
    l.box(tx,h+2.138,s*(d*.5+.16),.138,1.43,.13,'red')
    for(let i=0;i<3;i++){
     l.box(tx,h+2.355+i*.31,s*(d*.5+.24+i*.422),.678+i*.261,.265,.938,verm)
     l.box(tx,h+2.382+i*.31,s*(d*.5+.73+i*.422),.176,.209,.067,gold)
     l.box(tx,h+2.69+i*.31,s*(d*.5+.44+i*.422),.19,.758,.23,verm)
    }
   }
   for(let j=-34;j<=34;j++){
    const u=j*.278,t=(abs(j)/34)**3
    l.box(u,h+3.932+t*.326,(d*.5+1.08)*s,.122,.198,3.59,verm,0,0,-s*.107)
    l.box(u,h+4.124+t*.326,(d*.5+2.866)*s,.117,.165,.051,gold)
   }
   for(let j=-9;j<=9;j++)l.box(j*1.041,h+4.372+(abs(j)/9)**3*.374,s*(d*.5+2.9),1.066,.084,.117,'copper',0,.116*(j/9)**3)
  }
  l.box(0,h+2.54,d*.5+1.72,1.36,2.09,.179,gold)
  l.label('稲\n荷\n大\n社',0,h+2.54,d*.5+1.822,1.132,1.982,gold,'#173d62')
  for(const u of [-.61,.61])for(let i=-4;i<=4;i++)l.box(u,h+2.54+i*.225,d*.5+1.818,.063,.137,.05,0x2c7778)
  for(let i=-2;i<=2;i++){
   l.box(i*1.025,3.378,d*.5-.23,1.011,1.109,.04,0xf3eee5)
   if(!(i%2)){
    const p=l.pt(i*1.025,3.36,d*.5-.182)
    c.cyl(...p,.212,.212,.021,0x49355a,18,r,0,PI*.5)
    for(let j=0;j<6;j++)l.ball(i*1.025+sin(j*PI/3)*.098,3.36+cos(j*PI/3)*.098,d*.5-.162,.049,.049,.023,0x735287,6)
   }
  }
  roof(c,l,h+4.18,w+6.34,d+5.996,3.53,2,1)
 }else{
  if(open){
   for(const s of [-1,1]){
    l.box(0,1.63,s*d*.5,w,.096,.13,verm)
    for(let j=0;j<6;j++){
     const X=w*(j-2.5)/6
     l.cylinder(X,h-.99,(d*.5+.53)*s,.019,.019,.85,bronze)
     lantern(l,X,h-1.54,(d*.5+.53)*s,1.42)
    }
   }
  }else if(style!==2){
   l.box(0,h-.8,d*.5+.35,w*.72,.55,.052,0x493663)
   for(let i=-2;i<=2;i++){
    l.box(i*w*.135,h-.82,d*.5+.392,.022,.55,.041,ivory)
    l.rod([i*w*.135-.07,h-1.17,d*.5+.41],[i*w*.135+.05,h-1.42,d*.5+.41],.046,ivory,5)
   }
   l.box(0,bottom+.6,d*.5+.58,w*.39,1,.71,'wood')
   for(let i=-2;i<=2;i++)l.box(i*w*.066,bottom+1.11,d*.5+.58,.06,.066,.71,'darkwood')
  }
  roof(c,l,h+.57,w+(major?5.21:2.1),d+(major?4.58:2.2),major?3.31:1.35,major?2:1,style)
 }
}


function kit(c,x,y,z,r,scale=1){
 const foot=local(c,x,y-.612,z,r)
 for(let i=0;i<7;i++){
  foot.box(0,.208+i*.416,0,2.819-i*.148,.405,2.61-i*.117,'concrete')
 }
 foot.label('奉　納',0,2.739,.967,1.14,.21,'#46443e','transparent')
 foot.block(0,0,2.61,2.51)
 const stone=c.mat('concrete',0x36414a),k=scale
 const l=local(c,x,y+1.237,z,r)
 l.box(0,1.062,0,1.756,.178,1.981,stone)
 l.box(0,1.196,0,1.392,.214,1.762,stone)
 l.ball(0,1.52,-.23,.42*k,.49*k,.42*k,stone)
 l.rod([0,1.42,-.19],[0,2.18,.22],.343*k,stone,12)
 l.rod([0,1.93,.11],[0,2.42,.23],.232*k,stone,12)
 l.ball(0,2.49,.23,.28*k,.28*k,.29*k,stone)
 l.rod([0,2.45,.38],[0,2.56,.72],.126*k,stone)
 l.ball(0,2.576,.746,.081,.07,.061,bronze)
 for(const sign of [-1,1]){
   l.rod([.12*sign,2.59,.22],[.21*sign,2.94,.075],.087,stone)
   l.cylinder(.185*sign,2.818,.106,.012,.142,.456,stone,6)
   l.ball(.117*sign,2.56,.49,.028,.025,.027,bronze)
   l.rod([.205*sign,1.984,.24],[.186*sign,1.16,.384],.112,stone)
   l.ball(.186*sign,1.157,.4,.114,.086,.195,stone)
 }
 l.rod([0,1.33,-.44],[0,2.094,-.72],.185,stone,10)
 l.cylinder(0,2.33,-.72,.033,.187,.58,stone,8)
 l.cylinder(0,2.249,.171,.262,.31,.144,verm,12)
 l.box(0,2.12,.478,.463,.389,.076,'red',0,0,-.23)
 l.box(0,1.921,.52,.422,.033,.083,gold)
}
function stoneLamp(c,x,y,z,r,k=1){
 const l=local(c,x,y,z,r)
 l.box(0,.073*k,0,.77*k,.32*k,.77*k,'stone')
 l.cylinder(0,.31*k,0,.22*k,.426*k,.19*k,'stone',8)
 l.cylinder(0,.846*k,0,.164*k,.189*k,.92*k,'stone',8)
 l.cylinder(0,1.416*k,0,.426*k,.254*k,.23*k,'stone',8)
 l.cylinder(0,1.552*k,0,.43*k,.419*k,.066*k,'concrete',8)
 l.box(0,1.816*k,0,.47*k,.502*k,.47*k,'stone')
 for(const j of [-1,1])l.box(0,1.81*k,.241*k*j,.25*k,.316*k,.02*k,0x503b20)
 l.cylinder(0,2.1*k,0,.536*k,.494*k,.1*k,'stone',6)
 l.cylinder(0,2.25*k,0,.156*k,.536*k,.219*k,'stone',6)
 l.ball(0,2.48*k,0,.124*k,.166*k,.124*k,'stone',7)
 l.block(0,0,.54*k,.54*k)
}
function fence(c,a,b,env,wood=true){
 const N=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/2.266)
 for(let i=0,prev;i<=N;i++){
  const x=lerp(a[0],b[0],i/N),z=lerp(a[1],b[1],i/N),y=env.terrain(x,z)
  c.box(x,y+.516,z,.181,1.49,.181,wood?'darkwood':verm)
  c.box(x,y+1.263,z,.208,.073,.209,bronze)
  if(i>0)c.block((x+prev[0])*.5,(z+prev[2])*.5,.21,hypot(x-prev[0],z-prev[2])+.107,atan2(x-prev[0],z-prev[2]))
  if(i>0)for(const h of [.486,.975])c.beam([prev[0],prev[1]+h,prev[2]],[x,y+h,z],.077,wood?'wood':verm,6)
  prev=[x,y,z]
 }
}
function signpost(c,env,x,z,r,txt){
 const y=env.terrain(x,z),l=local(c,x,y,z,r)
 l.box(0,.891,0,.129,2.06,.13,'darkwood')
 l.box(0,1.63,.08,1.55,.61,.11,'wood')
 l.box(0,1.97,.02,1.67,.095,.32,'darkwood')
 l.label(txt,0,1.626,.141,1.465,.518,'#fff7d8','#524027','sans')
 l.block(0,0,.16,.16)
}
function okusha(c,x,y,z,r){
 const l=local(c,x,y,z,r),g=new Shape(),rnd=seeded(1993)
 const paint=c.mat('red',0xcc411f),w=4.23,d=3.19
 const edge=u=>3.205+1.633*(1-abs(u)/w)**1.28
 l.box(0,-.422,0,7.15,1.21,6.67,'concrete')
 l.box(0,.215,0,7.15,.152,6.67,'darkwood')
 l.block(0,0,7.16,6.89)
 l.box(0,1.696,-2.816,6.802,2.981,.29,'darkwood')
 l.box(0,3.119,0,6.91,.17,6.18,'wood')
 l.box(0,1.096,-1.31,4.26,1.86,2.46,'red')
 l.box(0,2.346,-1.474,4.43,1.337,2.13,'darkwood')
 l.box(0,2.959,-1.337,4.969,.117,2.768,'tile')
 for(let i=-5;i<=5;i++)l.box(.356*i,2.437,-.361,.067,.794,.121,verm)
 for(const side of [-1,1]){
  l.box(side*3.33,1.526,-.751,.151,2.756,4.29,'wood')
  l.box(side*3.36,2.86,0,.28,.14,6.45,paint)
  for(const u of [-3.29,-1.49,1.49,3.29]){
   l.box(u,1.715,side*(d-.17),.18,3.22,.184,paint)
   l.box(u,3.055,side*(d-.14),.284,.1,.585,paint)
   l.box(u,3.165,side*(d-.14),.38,.119,.766,paint)
   l.box(u,.276,side*(d-.17),.28,.339,.31,'stone')
  }
  l.box(0,.464,side*d,6.92,.182,.186,paint)
  l.box(0,1.318,side*d,6.92,.143,.183,paint)
  l.box(0,2.787,side*d,6.92,.15,.201,paint)
  l.box(0,3.172,side*d,6.92,.15,.201,paint)
  for(let j=-17;j<=17;j++)l.box(j*.182,.861,side*d,.074,.871,.071,paint)
  for(let i=0;i<26;i++){
   const a=2*w*(i/26-.5),b=a+w/13
   const H=edge(a),Y=edge(b),u=(a+b)*.5,h=(H+Y)*.5,angle=atan2(Y-H,b-a)
   const front=side*(d+.54)
   g.quad(l.pt(a,3.139,side*d),l.pt(a,H-.188,side*d),l.pt(b,Y-.188,side*d),l.pt(b,3.139,side*d),rgb(0xf5f0e5))
   l.box(u,h-.14,front,hypot(b-a,Y-H)+.043,.149,.13,ivory,0,angle)
   l.box(u,h-.243,front-.048*side,hypot(b-a,Y-H)+.041,.107,.168,verm,0,angle)
   l.box(u,h-.324,front-.21*side,.072,.124,.85,verm,0,angle)
   l.box(u,h-.324,front+.211*side,.069,.122,.025,gold,0,angle)
   l.box(u,h+.043,front,hypot(b-a,Y-H)+.036,.156,.138,'tile',0,angle)
   if(side>0){
    const col=rgb(0x42474a,.92+rnd()*.13)
    g.quad(l.pt(a,H,-d-.54),l.pt(a,H,d+.54),l.pt(b,Y,d+.54),l.pt(b,Y,-d-.54),col)
    l.box(u,h-.098,0,hypot(b-a,Y-H)+.06,.124,d*2+1.14,'tile',0,angle)
   }
  }
 }
 addModel(c.group,g.geo(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}))
 l.box(0,4.887,0,.333,.36,7.567,'tile')
 l.box(0,4.039,3.334,.209,.869,.126,paint)
 l.box(0,4.369,3.735,.236,.404,.085,verm)
 l.ball(0,4.397,3.805,.068,.075,.032,gold,12)
 for(const s of [-1,1]){
  l.box(.794*s,3.608,3.316,1.811,.126,.18,paint,0,-s*.443)
  l.box(s*2.407,1.187,3.651,1.547,.064,.52,paint)
  l.box(s*2.335,1.423,3.651,.384,.406,.421,verm)
  l.box(s*2.335,1.653,3.651,.463,.091,.502,'darkwood')
  l.box(s*2.335,1.469,3.881,.216,.13,.057,bronze)
  for(const i of [-1,1])l.box(s*2.407+i*.566,.631,3.651,.077,1.152,.195,paint)
 }
 // Twisted shimenawa rope, shide paper streamers and straw tassels.
 const straw=0xa98856
 const rope=(u,v)=>[u,3.14-.082*cos(u*.92)+.034*sin(u*27.42+v),3.469+.034*cos(u*27.42+v)]
 for(const f of [0,PI])for(let j=0;j<34;j++)l.rod(rope(-1.63+j*.095,f),rope(-1.63+(j+1)*.095,f),.051,straw,6)
 for(let j=-2;j<=2;j++){
  const x=.532*j
  l.cylinder(x,2.821,3.48,.016,.084,.448,straw,8)
  if(j<2)for(let k=0;k<4;k++){
   const i=k%2===0?1:-1
   l.box(x+.269,3.025-k*.111,3.52,.081,.16,.035,ivory,0,i*.702)
  }
 }
 // Fox votive tablets resting on their rack. Thin ears, cords and hand-painted marks.
 l.box(0,1.246,3.628,2.63,.076,.491,verm)
 for(const i of [-1,1])l.box(i*1.214,.932,3.771,.089,1.871,.089,'darkwood',0,0,-.253)
 for(let j=0;j<3;j++){
   const h=1.147+.294*j,v=3.684-j*.054
   l.box(0,h+.117,v,2.571,.056,.063,'red')
   for(let i=-7;i<=7;i++){
    if(rnd()<.13)continue
    const X=i*.16+(rnd()-.5)*.05,V=v+.071+rnd()*.018
    l.box(X,h,V,.133,.127,.017,0xf2e1bf,0,.104*rnd())
    l.box(X,h-.063,V,.092,.095,.016,ivory,0,.785)
    l.box(X,h+.138,V-.023,.012,.168,.019,0x9c3923)
    for(const s of [-1,1]){
     l.box(X+.049*s,h+.064,V,.039,.056,.017,ivory,0,-s*.32)
     l.box(X+.029*s,h,V+.011,.029,.018,.007,bronze,0,s*.314)
    }
   }
 }
 l.box(-2.939,2.217,3.363,.534,.881,.076,'wood')
 l.label('奥社奉拝所',-2.939,2.22,3.408,.472,.771,'#412820','#efdec5')
 {
  const pts=[[-3.57,-3.32],[3.57,-3.32],[3.57,3.32],[-3.57,3.32]]
  c.outline(pts.map(([u,v])=>{const [X,_,Z]=l.pt(u,0,v);return [X,Z]}),'#b07a51')
 }
}
function shrinePrecinct(c,env,rnd){
 const {terrain,height,roads}=env
 shrine(c,242,39.9,-14.74,rot,13.96,7.41,4.82,3)
 shrine(c,261.38,40,-16.11,rot,15.24,10.87,4.57,2,1)
 shrine(c,292.05,42,-17.85,rot,19.04,13.145,5.38,1,1)
 shrine(c,306.65,42,-18.99,rot,16.12,11.844,7.21,1,1)
 shrine(c,313,44.11,-36.25,rot,8.88,7.51,3.78,0,1)
 shrine(c,367.85,51.46,-31.09,rot,6.78,6.13,3.45,0,1)
 shrine(c,365.96,51.26,-41.88,.03,4.18,4.29,2.58,0,1)
 okusha(c,507.55,60.178,52.28,-1.45)
 shrine(c,505.73,59.99,62.96,PI,12.2,4.55,2.94,0,2)
 shrine(c,780.92,67.81,-152.75,.8,4.22,4.4,2.4,0,1)
 shrine(c,1126.2,190.91,-95.89,.32,4.09,3.62,2.44)
 shrine(c,1185.62,190.97,-13.76,PI,3.82,3.73,2.64)
 shrine(c,1286.35,215.53,-20.55,.02,4.62,4.18,2.58)
 shrine(c,1415.43,232.86,-1.12,.19,4.99,4.03,2.65)
 shrine(c,1447.62,178.62,-186.11,-1.48,4.03,3.74,2.36)
 shrine(c,1228.72,148.25,-242.91,-2.28,4.22,3.97,2.68)
 // A pair of stone messengers faces the central staircase.
 // Stone retaining wall and azalea beds beside the main stair.
 for(const sign of [-1,1]){
  for(let i=0;i<8;i++){
   const x=225.44+i*1.346,z=-13.56-i*.092+sign*5.349,y=height(x,z-sign*1.2)
   c.box(x,y-.47,z,1.338,1.32,.619,'concrete',.063,0,.019)
   c.box(x,y+.236,z,1.397,.166,.704,'sand',.063,0,.01)
   for(let j=0;j<3;j++){
    const X=x+.213*j,Z=z+sign*(.794+j*1.319),Y=terrain(X,Z)
    c.bush(X,Y-.109,Z,1.87,.91+sin(i*.613)*.167,2.02,i%3===0?0x526d3b:0x6a8139)
    c.plant(X,Y+.214,Z,.62,'fern',j)
   }
  }
  for(let i=0;i<5;i++){
   const x=233.56+i*.033,z=-14.259+sign*(7.36+i*1.53),y=terrain(x,z)
   c.box(x,y-.439,z,.84,1.87,1.53,'stone')
   c.bush(x,y+.23,z,1.91,.98,1.86,0x527137)
  }
 }
 kit(c,234.7,38.9,-19.932,-.96)
 kit(c,235.44,38.9,-8.334,-2.06)
 for(const sign of [-1,1]){
  for(let j=0;j<8;j++){
   if(j===0&&sign===1)continue
   const p=roads.approach.at(14+j*14),x=p.x+cos(p.yaw)*sign*6.1,z=p.z-sin(p.yaw)*sign*6.1
   stoneLamp(c,x,terrain(x,z),z,sign*1.57,1.19)
  }
  for(const j of [12,77,127]) {
   if(sign===1&&j===12)continue
   const p=roads.approach.at(j)
   const x=p.x+cos(p.yaw)*9.56*sign,z=p.z-sin(p.yaw)*9.56*sign
   c.tree(x,terrain(x,z),z,12+rnd()*5,sign===1?'camphor':'pine')
  }
  for(const j of [11,49,60]){
   const p=roads.large.at(j)
   const x=p.x+cos(p.yaw)*sign*3.89,z=p.z-sin(p.yaw)*sign*3.89
   stoneLamp(c,x,terrain(x,z),z,p.yaw-PI/2*sign,.94)
  }
  stoneLamp(c,499.5+sign*1.937,60.05,47,-PI,1.03)
 }
 for(const [X,Z,w,d,h,r] of [[172,-65,42,17,7,.05],[299,-74,37,13,7.42,.03],[206,-35,10,7,3.6,.02],[296,12,15,9,4.47,PI],[260,20,13,10,5,PI],[364,-80,9,9,3.85,-2.32],[1044,-243,13,5.1,3.32,0],[1057,-220,7.9,5.25,3.98,-1.29]]){
   const y=terrain(X,Z),l=local(c,X,y,Z,r)
   l.box(0,h/2-1,0,w,h+2,d,'plaster');l.block(0,0,w,d)
   l.box(0,.86,0,w+.02,1.73,d+.04,'darkwood')
   for(let i=0;i<w/2;i++){
    const u=-w/2+.8+i*1.96
    l.box(u,1.49,d*.5+.058,1.66,2.48,.29,'wood')
    l.box(u,1.53,d*.5+.22,1.38,2.16,.06,'glass')
    for(const j of [-1,0,1])l.box(u+j*.36,1.55,d*.5+.26,.061,2.32,.059,'darkwood')
   }
   roof(c,l,h+.14,w+2.58,d+2.09,1.66,0)
 }
 fence(c,[107,1.7],[203,-4],env,false);fence(c,[107,-12.31],[205,-17.24],env,false)
 fence(c,[345,-35.67],[359.61,-36.04],env)
 fence(c,[345,-30.86],[359.61,-31.53],env)
 fence(c,[1034.56,-233.07],[1041.74,-235.94],env)
 fence(c,[1035.15,-221.66],[1044.15,-218.96],env)
 for(const [a,b,A,B] of [[493.31,47.12,484.56,48.38],[494.05,46.67,498.06,42.87],[502.4,42.46,517.9,41.225],[518.21,42.14,519.15,62.67]]){
  const dx=A-a,dz=B-b,L=hypot(dx,dz),n=round(L/1.76)
  for(let i=0;i<=n;i++){
   const x=lerp(a,A,i/n),z=lerp(b,B,i/n),r=atan2(-dz,dx),l=local(c,x,60.24,z,r)
   l.box(0,.115,0,L/n+.032,2.8,.631,'stone')
   l.box(0,1.565,0,L/n+.064,.125,.783,'concrete')
   l.block(0,0,L/n,.55)
   for(let j=-2;j<=2;j++){
    const u=j*L/n/5
    l.box(u,2.171,0,.144,1.19,.171,verm)
    l.box(u,2.788,0,.174,.086,.209,bronze)
   }
   l.box(0,2.61,0,L/n+.042,.149,.166,verm)
  }
 }
 for(const [x,z,h] of [[502.7,40.2,13.6],[509.7,39,16.4],[517.3,36.8,12.6],[522.42,52.15,17.8],[488.3,47.6,13.8],[514.5,40.7,13.1]]){
  c.tree(x,terrain(x,z),z,h,'broad',3)
 }
 // Omokaru-ishi: two stone towers with a removable round capstone.
 for(const x of [513.5,515.91]){
  stoneLamp(c,x,60.16,44.872,0,.835)
  c.ball(x,62.385,44.872,.261,.258,.261,'stone')
 }
 for(const [x,z,r,txt] of [[219,-20,-1.49,'御本殿　↑\n千本鳥居　←'],[247,-24.5,-1.52,'←　奥社参道\n千本鳥居'],[337.35,-46.06,-1.48,'千本鳥居　→'],[433.06,-1.92,-2.42,'奥社参道\n右側通行　→'],[496.89,49.26,-1.92,'←　お山巡り\n奥社奉拝所'],[492.19,-31.43,.27,'熊鷹社　→'],[775.09,-146.86,-.85,'新池　・　熊鷹社'],[801,-352.42,.18,'←　御本社\n四ツ辻　→'],[1047,-234.34,-.68,'四ツ辻\n一ノ峰　→'],[1411.66,-.37,-1.2,'一ノ峰　上之社\n標高　二三三米']])signpost(c,env,x,z,r,txt)
 // Ot­suka groups on the mountain. Low votive gates, tablets and stacked stones.
 for(const [x,z,r] of [[782,-156,-.39],[789,-171,-1.4],[805,-356,-.66],[1125,-99,.08],[1186,-10.45,PI],[1285,-24,.02],[1414,-5.57,.08],[1423,-3.46,-.8],[1449,-187.4,-1.46],[1227.62,-244.25,PI],[580,-321,.52],[690,-345,-2.94]]){
  for(let n=0;n<18;n++){
   const u=(n%6-2.5)*1.147,v=-floor(n/6)*1.248
   const X=x+cos(r)*u+sin(r)*v,Z=z-sin(r)*u+cos(r)*v
   const nn=env.nearby(X,Z)
   if(nn&&nn.d<nn.r+1.68)continue
   const l=local(c,X,terrain(X,Z),Z,r+(rnd()-.5)*.25),h=.58+rnd()*.53
   l.box(0,.1,0,.86,.52,.67,'stone')
   l.box(0,.416,0,.69,.22,.61,'stone')
   l.box(0,h/2+.53,0,.52,h,.345,'concrete')
   l.ball(0,h+.536,0,.263,.216,.181,'concrete',7)
   if(!(n%3))l.label('稲\n荷\n大\n神',0,h/2+.536,.18,.34,h*.89,'#3c362b','transparent')
   if(n%3!==1){
    const e=rnd()*.12+.4
    for(const sign of [-1,1])l.box(.174*sign,.52+e/2,.319,.043,e,.04,verm)
    l.box(0,.52+e,.32,.62,.052,.075,verm);l.box(0,.39+e,.32,.51,.039,.044,verm)
   }
   l.block(0,0,.72,.75)
  }
 }
}


function wayfinding(c,frame,w,h,d){
 const cv=document.createElement('canvas');cv.width=1550;cv.height=329
 const p=cv.getContext('2d')
 p.fillStyle='#fffdf8';p.fillRect(0,0,1550,329)
 p.strokeStyle='#d5d3c2';p.lineWidth=4;p.strokeRect(6,6,1538,317)
 p.textAlign='center';p.textBaseline='middle'
 function text(x,y,str,s,col='#221c19'){
  p.fillStyle=col;p.font='bold '+s+'px "Microsoft YaHei","Yu Gothic","Noto Sans CJK JP",sans-serif';p.fillText(str,x,y)
 }
 text(318,61,'千本鳥居は',83);text(725,61,'右側通行',89,'#b22c12');text(1007,61,'です',83)
 text(525,146,'Please go',63);text(836,146,'right way',63,'#ad2f19')
 text(495,219,'千本鳥居請向',54);text(782,219,'右邊通行',54,'#ad2f19')
 text(652,284,'센본 도리이 신사 기둥문은 우측통행입니다',35)
 p.fillStyle='#c6301a';p.beginPath()
 for(const [x,y] of [[1236,46],[1405,46],[1405,173],[1508,173],[1321,287],[1138,173],[1236,173]])p.lineTo(x,y)
 p.closePath();p.fill()
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const cloth=new Shape(),m=24,n=6
 function pt(i,j){
  const t=i/m,v=j/n,k=sin(t*PI)
  return frame.pt((t-.5)*w,h+v*1.19-k*.178+.034*sin(v*3.7+t*26),d+.086*k*sin(v*4+t*4)+.031*cos(t*35+v*9))
 }
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  const shade=.84+.091*sin(i*.65+j*.8)
  cloth.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),[shade,shade,shade],1/m,1/n,i/m,j/n)
 }
 addModel(c.group,cloth.geo(),new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide}),false)
}

// The twin lanes meet on an apron above the larger gates. A rough stone bank,
// moss, votive lamps and the wayfinding banner frame the turn onto each path.
function precinctDetails(c,env,rnd){
 const {roads,terrain,height}=env
 const fork=local(c,434.21,54.073,2.67,-2.305)
 const granite=c.mat('concrete',0x8a887c)
 // The central apron and drainage grate sit right in front of the stone torii.
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)
  fork.box(i*.892,-.18,j*1.211,.886,.36,1.206,granite)
 fork.box(0,.009,-2.821,6.18,.046,.148,'iron')
 for(let i=-53;i<=53;i++)fork.box(i*.057,.038,-2.821,.014,.013,.148,'concrete')
 for(const i of [-1,1]){
  const x=i*2.66
  fork.cylinder(x,.12,-2.709,.407,.416,.26,granite,16)
  fork.cylinder(x,.28,-2.709,.266,.383,.117,granite,16)
  const [X,Y,Z]=fork.pt(x,.29,-2.709),[U,V,W]=fork.pt(i*2.36,4.72,-2.709)
  c.beam([X,Y,Z],[U,V,W],.226,granite,18)
  fork.cylinder(i*2.36,4.745,-2.709,.289,.264,.14,granite)
  fork.block(x,-2.709,.69,.69)
  const msg=i===1?'納　昭和六年初午吉日':'奉　稲荷山　参道'
  for(let j=0;j<msg.length;j++){
   const h=3.39-j*.236
   fork.label(msg[j],i*(2.66-(h-.29)*.0677),h,-2.48,.158,.18,'#4b483e','transparent')
  }
  fork.cylinder(i*3.39,2.88,-2.729,.026,.032,5.96,'iron',8)
  fork.rod([i*3.39,5.36,-2.73],[i*2.74,5.37,-2.31],.014,ivory,4)
  fork.rod([i*3.39,4.14,-2.73],[i*2.74,4.17,-2.318],.01,ivory,4)
  fork.box(i*3.21,.045,-2.14,.433,.079,.433,'iron')
  fork.cylinder(i*3.21,.385,-2.14,.038,.187,.71,0xc53810,16)
  for(const h of [.238,.367])fork.cylinder(i*3.21,h,-2.14,.187-(h-.07)*.205,.187-(h-.128)*.205,.055,ivory,16)
  c.contact(...fork.pt(i*3.21,.042,-2.14),.93)
  c.contact(...fork.pt(x,.02,-2.709),1.31)
 }
 fork.box(0,3.747,-2.709,6.89,.367,.228,granite)
 fork.box(0,4.286,-2.709,.385,.72,.263,granite)
 for(let i=-9;i<=9;i++){
  const x=i*.413,f=(x/3.91)**4
  fork.box(x,4.85+f*.292,-2.709,.431,.262,.411,granite,0,.329*(x/3.91)**3)
  fork.box(x,5.031+f*.315,-2.709,.427,.134,.52,'stone',0,.329*(x/3.91)**3)
 }
 // Center inscription, two narrow evergreen offerings.
 fork.box(0,.658,-4.44,.18,1.41,.24,'stone')
 fork.label('奉\n納',0,.903,-4.31,.128,.33,'#373531','transparent')
 fork.block(0,-4.44,.21,.25)
 for(const side of [-1,1]){
  fork.rod([0,1.28,-4.5],[side*.13,2.47,-4.44],.015,'bark',4)
  for(let j=0;j<4;j++){
   const [x,y,z]=fork.pt(.05*side*j,1.41+j*.245,-4.49)
   c.bush(x,y,z,.266-.041*j,.286,.214,0x455b20)
  }
 }
 wayfinding(c,fork,5.49,4.188,-2.33)
 // The return entrance is flush to the outer wall of the Okusha courtyard.
 const exit=local(c,491.69,60.293,53.154,1.592)
 for(let i=-3;i<=3;i++)for(let j=0;j<7;j++)
   exit.box(i*.918,-.21,1.78+j*1.19,.911,.42,1.185,granite)
 for(let i=0;i<34;i++)exit.box(i*.156-2.68,.012,1.194,.153,.052,.136,'iron')
 wayfinding(c,exit,5.3,3.36,1.89)
 for(const sign of [-1,1])exit.cylinder(sign*2.67,2.101,1.88,.022,.031,4.312,'iron',8)
 for(const road of ['north','south']){
  for(let k=10;k<roads[road].L-7;k+=13.84){
    const q=roads[road].at(k),lamp=local(c,q.x,q.y,q.z,q.yaw)
    lamp.box(0,2.376,0,1.766,.053,.067,bronze)
    lantern(lamp,0,2.198,0,.536)
  }
 }
 for(const name of ['north','south','large','arc','yotsu','mitsu']){
  const r=roads[name],a=name==='north'?-1:1
  for(let s=10;s<r.L-7;s+=1.28+rnd()*.34){
   const p=r.at(s)
   if(name==='mitsu'&&s<53||name==='arc'&&s<28||name==='yotsu'&&s>r.L-27)continue
   const side=name==='large'||name==='arc'?-1:a,d=(r.width*.5+.98+rnd()*.21)*side
   const x=p.x+cos(p.yaw)*d,z=p.z-sin(p.yaw)*d,n=env.nearby(x,z)
   if(n&&(n.id!==name||n.d<n.r+.57)||x>489&&x<506&&z>45&&z<63)continue
   const y=terrain(x,z),h=.24+rnd()*.39
   c.box(x,y+h*.2,z,.56,h+.46,1.369,rnd()<.65?'stone':'moss',p.yaw-.075+rnd()*.15,rnd()*.21-.1,.05-rnd()*.1)
   if(rnd()<.81)c.bush(x,y+.132,z,1.33,.56+rnd()*.6,1.21,rnd()>.47?0x536b37:0x82a14a)
  }
 }
 // Dense woodland behind the lower shrines and ornamental plantings on the approach.
 for(const [a,b,A,B] of [[101,6,212,-1],[108,-20,211,-26],[270,-31.5,326,-33.4],[1001,-219,1034,-217],[333,-19,342,-19],[434,13,441,22],[447,3,464,25],[765,-148,765,-136],[799,-166,812,-157],[817,-153,822,-110]]){
  const m=Math.ceil(hypot(A-a,B-b)/2.1)
  for(let i=0;i<=m;i++){
    const x=lerp(a,A,i/m)+rnd()*.45,z=lerp(b,B,i/m)+rnd()*.45,n=env.nearby(x,z)
    if(n&&n.d<n.r+.82)continue
    const y=terrain(x,z)
    c.bush(x,y-.04,z,2+rnd(),1+rnd()*.63,2+rnd()*.31,i%4===0?0x728830:0x5f7633)
    if(i%3===0)c.ball(x,y-.05,z,1.15,.61,1.76,'moss',6)
  }
 }
 fence(c,[776.6,-141.36],[780.28,-140.45],env,false)
 fence(c,[780.28,-140.45],[791.58,-159.6],env,false)
 // Vegetated margin where the 4 m terrain model meets the pond water.
 const pts=field.trails.pond
 for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i-1],[X,Z]=pts[i],L=hypot(X-x,Z-z)
  for(let k=0;k<L;k+=1.04+rnd()*.61){
    const u=lerp(x,X,k/L),v=lerp(z,Z,k/L),n=env.nearby(u,v)
    if(n&&n.d<n.r+.63)continue
    const h=max(66.71,terrain(u,v))
    c.ball(u,h-.12,v,.69+rnd()*.44,.45+rnd()*.23,.96,rnd()>.61?'concrete':'moss',7)
    if(rnd()<.44)c.bush(u,h+.07,v,1.26,.63,1.23,0x6c873e)
  }
 }
}

// Close vegetation and a bed of angular gravel, leaves and moss set the scale
// of the narrow corridors. Instances avoid per-pebble and per-leaf draw calls.
function understory(c,env){
 const rnd=seeded(64872),{terrain,roads,nearby}=env
 const grit=[],leaf=[]
 const weather=[0x675f55,0x49392e,0x574942,0x8f8d7c,0xbcb4a6,0x453730,0x212322,0x837964]
 const leaves=[0xbb8d3b,0x907538,0x715323,0x864323,0xb5974b]
 const hue=colors=>rgb(colors[floor(rnd()*colors.length)],.63+rnd()*.51)
 const boulder=new T.DodecahedronGeometry(1,0)
 const darkRock=c.mat('concrete',0x484437),moss=c.mat('moss',0x474730)
 function rock(x,y,z,w,h,d,angle){
  const g=boulder.clone().scale(w,h,d)
  c.mesh(g,rnd()>.46?darkRock:moss,x,y,z,angle,.21*rnd()-.1,.49*rnd()-.21)
  g.dispose()
 }
 for(const [a,b,A,B] of [[435.4,-.86,448.31,6.94],[432.03,5.95,437.9,17.52],[493.1,49.75,483.65,48.78],[484.58,56.8,496.8,58.5]]){
  const dx=A-a,dz=B-b,n=round(hypot(dx,dz)/.76)
  for(let i=0;i<n;i++){
   const x=lerp(a,A,i/n),z=lerp(b,B,i/n)
   const d=nearby(x,z)
   if(d&&d.d<d.r+.78)continue
   const y=terrain(x,z)
   rock(x,y-.093,z,.43+rnd()*.28,.66+rnd()*.42,.85,atan2(dx,dz))
   c.plant(x,y+.24,z,.66+rnd()*.42,'fern',i)
  }
 }
 for(const road of ['north','south']){
  const r=roads[road],sign=road==='north'?1:-1
  for(let s=3.59;s<r.L-4;s+=.032){
   const p=r.at(s)
   for(const side of [-1,1]){
     const d=side*(.748+rnd()*.496),x=p.x+cos(p.yaw)*d,z=p.z-sin(p.yaw)*d
     const w=.017+.05*rnd()**2
     grit.push([x,p.y-.037-(abs(d)-.75)*.052,z,rnd()*PI,w,w*(.49+rnd()*.58),w*.73,hue(weather)])
     if(rnd()>.74){
      const u=side*(.48+rnd()**.4*.88),e=.03+rnd()*.037
      leaf.push([p.x+cos(p.yaw)*u,p.y+(abs(u)<.74?.008:-.033),p.z-sin(p.yaw)*u,rnd()*6.28,e,e*.14,e*.46,hue(leaves)])
     }
   }
  }
  for(let s=4.48;s<r.L-8;s+=.72+rnd()*.67){
   const p=r.at(s),u=sign*(1.48+rnd()*.54)
   const x=p.x+cos(p.yaw)*u,z=p.z-sin(p.yaw)*u,y=terrain(x,z)
   if(rnd()>.33)rock(x,y+.04,z,.34+rnd()*.38,.224+rnd()*.371,.69+rnd()*.21,p.yaw)
   for(let i=0;i<3;i++){
    const a=x+cos(p.yaw)*sign*rnd()*1.4,b=z-sin(p.yaw)*sign*rnd()*1.19
    c.plant(a,terrain(a,b),b,.21+rnd()*.62,rnd()<.54?'fern':'grass',i)
   }
  }
  for(let s=2.1;s<r.L-6;s+=4.56+rnd()*2.44){
    const p=r.at(s),u=sign*(4.3+rnd()*2.9)
    const x=p.x+cos(p.yaw)*u,z=p.z-sin(p.yaw)*u,y=terrain(x,z),n=nearby(x,z)
    if(n&&n.d<n.r+1.64||x>488&&x<517&&z>41&&z<64)continue
    const h=11.8+rnd()*5.5
    c.tree(x,y,z,h,rnd()>.59?'broad':'cedar',floor(s*913))
    c.block(x,z,.51,.51)
    for(let i=0;i<5;i++){
      const q=i*PI/2.5+rnd()*.34,U=x+sin(q)*(1.27+rnd()),V=z+cos(q)*(1.1+rnd())
      c.beam([x,y+.73,z],[U,terrain(U,V)-.038,V],.083+rnd()*.063,'bark',6)
    }
  }
 }
 for(const [x,z,h] of [[1016,-233,15],[1005,-228,14],[1011,-216.5,19],[1029,-224.3,12],[1013,-211,18],[427,-7.26,18],[435,-4.15,21],[439,-1.05,17],[446,2.8,19],[443,1.8,18],[453,11.58,16],[444,11.34,13],[440,20.1,24],[432.45,10.23,13],[458,24.5,19],[459.34,35.13,20],[434,14.31,14],[441.17,21.1,16],[434.89,24.21,25],[478.09,27.13,22],[471.05,57.19,18],[489.17,42.1,19],[478.69,48.22,16]]){
  const n=nearby(x,z)
  if(n&&n.d<n.r+1.22)continue
  const y=terrain(x,z)
  c.tree(x,y,z,h*.82,rnd()<.62?'cedar':'broad',199)
  c.block(x,z,.62,.62)
 }
 // Broken stone embankments and the fern layer between the Senbon approach and the woods.
 const under=seeded(23436)
 for(let side of [-1,1]){
  for(let s=-10;s<23;s+=.91+under()*.69){
   const d=side*(4.1+under()*.61+.35*sin(s*.7))
   const x=433.82+s*.742+d*.67,z=2.31+s*.67-d*.742,n=nearby(x,z)
   if(n&&n.d<n.r+.59)continue
   const y=terrain(x,z)
   rock(x,y-.08,z,.54+under()*.32,.36+under()*.44,1.31,2.30)
   for(let i=0;i<9;i++){
    const e=d+side*(.38+under()**1.6*7.2),u=s+.8*under()
    const a=433.82+u*.742+e*.67,b=2.31+u*.67-e*.742,t=nearby(a,b)
    if(t&&t.d<t.r+.54)continue
    const h=terrain(a,b)
    if(i%6===0)c.bush(a,h-.13,b,1.42+under(),.83+under(),1.46,0x72854c)
    else c.plant(a,h-.06,b,.34+.61*under(),i%3===0?'grass':'fern',i)
   }
  }
 }
 const chip=new Shape(),straw=new Shape(),a=[1,1,1],b=[.7,.7,.7]
 chip.tri([-1,0,-.58],[-.2,1,-.22],[.89,0,-1],a)
 chip.tri([.89,0,-1],[-.2,1,-.22],[.53,0,1],b)
 chip.tri([.53,0,1],[-.2,1,-.22],[-1,0,-.58],a)
 straw.tri([-1,0,0],[0,1,-.5],[1,.44,.18],a)
 straw.tri([1,.44,.18],[.13,.66,1],[-1,0,0],b)
 batch(c.group,chip.geo(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),grit,68,false)
 batch(c.group,straw.geo(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),leaf,61,false)
 boulder.dispose()
}

// Trail-side cedars have actual branches. Distant woodland uses crossed
// instances, grouped in 95 m squares and culled on the CPU by Three.
function woodland(c,env,rnd){
 const map=new T.Texture(atlas);map.colorSpace=T.SRGBColorSpace
 if(atlas.complete)map.needsUpdate=true
 else atlas.addEventListener('load',()=>{map.needsUpdate=true},{once:true})
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.385})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    float treeID=mod(floor(abs(instanceMatrix[3].x*18.621+instanceMatrix[3].z*42.81)),8.);
    vMapUv.x=(mod(treeID,4.)+vMapUv.x)*.25;
    vMapUv.y=(floor(treeID*.25)+vMapUv.y)*.5;`)
 }
 const shape=new Shape(),items=[]
 for(let j=0;j<2;j++){
   const a=j*PI/2,X=cos(a)*.5,Z=sin(a)*.5
   shape.quad([-X,0,-Z],[-X,1,-Z],[X,1,Z],[X,0,Z])
 }
 const hues=[0xd3ebff,0xc1dff9,0xb7dcef,0xd3d3ed,0xd1dfcf,0xdcebdd,0xbfd8ee,0xd1e5ec]
 function valid(x,z){
  if(x<232&&z>-142&&z<61)return false
  if(x>765&&x<825&&z>-167&&z<-85||x>427&&x<452&&z>-2&&z<20)return false
  if(x<336&&z>-58&&z<34||x<175&&z>-67&&z<56||x<380&&x>325&&z>-64&&z<-11||x>486&&x<522&&z>37&&z<69||x>740&&x<793&&z>-211&&z<-144)return false
  if(x<1064&&x>1028&&abs(z+230)<16||x<1034&&x>992&&abs(z+227)<3+(1034-x)*.38)return false
  if(pads.some(([u,v,w,d])=>abs(x-u)<w+1.8&&abs(z-v)<d+1.8))return false
  const n=env.nearby(x,z)
  return !n||n.d>n.r+2.78
 }
 for(let z=-561;z<294;z+=8.1)for(let x=15;x<1672;x+=8.1){
   const X=x+8*rnd(),Z=z+8*rnd()
   if(!valid(X,Z))continue
   if(!env.nearby(X,Z)&&rnd()<.14)continue
   const h=11+10*rnd()+2.86*cos(x*.024)+2*sin(z*.045),w=h*(.74+.32*rnd())
   items.push([X,env.terrain(X,Z)-1.66,Z,PI*rnd(),w,h,w,rgb(hues[floor(rnd()*8)],.87+.36*rnd())])
 }
 batch(c.group,shape.geo(),mat,items,95,false)
 let count=0
 for(const name of ['north','large','south','oku','arc','shinike','yotsu','peak','loop','mitsu','back']){
  const road=env.roads[name]
  for(let s=0;s<road.L;s+=.6+2.7*rnd()){
   const point=road.at(s),k=rnd()<.5?-1:1,r=(road.width*.5+.86+rnd()*2.4)*k
   const x=point.x+cos(point.yaw)*r,z=point.z-sin(point.yaw)*r
   const d=env.nearby(x,z)
   if(x>427&&x<443&&z>-2&&z<12||(x>765&&x<825&&z>-167&&z<-85)||d&&d.d<d.r+.64||pads.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d))continue
   const y=env.terrain(x,z)
   if(rnd()<.36){
     const h=.16+rnd()*.64
     c.ball(x,y-.07,z,.52+rnd()*.37,h,.54+rnd()*.38,rnd()<.43?'moss':'stone',7)
   }
   if(rnd()<.67)c.bush(x,y-.1,z,1.1+rnd()*.85,.54+rnd()*.78,1.32,rnd()<.57?0x637e35:0x90a74c)
   if(count<104&&rnd()<(name==='north'||name==='large'||name==='south'?.4:.069)){
    const a=point.x+cos(point.yaw)*(r+2*k),b=point.z-sin(point.yaw)*(r+2*k)
    if(valid(a,b)){
     c.tree(a,env.terrain(a,b)-.13,b,8+10*rnd(),rnd()<.74?'cedar':rnd()<.52?'pine':'broad',++count)
     c.block(a,b,.44,.44)
    }
   }
  }
 }
 for(const [x,z,h,j] of [[217,-25,17,'camphor'],[214,-1,12,'pine'],[237,1.2,14,'pine'],[236,-29,13,'broad'],[270,-37,9,'pine'],[277,1.66,8,'maple'],[322,-29,15,'cedar'],[338,-21,15,'cedar'],[372,-53.4,19,'cedar'],[432,10.33,13,'cedar'],[440,.88,13,'broad'],[492,43,11,'pine'],[494,63,12,'cedar'],[511,39.52,14,'cedar']]){
   c.tree(x,env.terrain(x,z)-.14,z,h,j,++count)
   c.block(x,z,.54,.54)
 }
}

function clip(c) {
 const bounds=[]
 let gathered=false
 function gather(){
  // Called on the first frame after c.finish(), including its street batches.
  for(const o of c.group.children)if(o.isMesh&&!o.userData.panorama){
  const g=o.isInstancedMesh?o:o.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  const {center,radius}=g.boundingSphere
   if(radius<360)bounds.push([o,center,(radius+(o.isInstancedMesh&&o.castShadow?306:368))**2])
  }
  gathered=true
 }
 const last=new T.Vector3(0,0,0)
 c.tick((t,dt,camera)=>{
  if(!camera)return
  if(!gathered)gather()
  const p=camera.position
  if(last.distanceToSquared(p)<16)return
  last.copy(p)
  for(const [o,pt,range] of bounds)o.visible=p.distanceToSquared(pt)<range
 })
}

export default function build(c){
 const env=shrineRoads(c),{height,nearby}=env,rnd=seeded(12221)
 // Keep ownership distinct from the shared textures and foliage batches.
 const owned=new Set(),capture=o=>{if(o.material?.userData?.inari)owned.add(o.material)}
 land(c,env)
 torii(c,env,rnd)

 shrinePrecinct(c,env,rnd)
 woodland(c,env,rnd)
 precinctDetails(c,env,rnd)
 understory(c,env)
 street(c,env,local)
 clip(c)
 c.group.children.forEach(capture)
 const release=c.dispose
 c.dispose=()=>{
   c.group.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
   for(const m of owned){if(m){if(m.map?.isCanvasTexture)m.map.dispose();m.userData.joints?.dispose();m.dispose()}}
   release()
 }
 const views=[
  ['千本鸟居',432.94,2.41,2.415],['楼门',219.38,-12.999,1.496],['内拜殿',272.96,-16.4,1.49],
  ['奥社奉拜所',496.7,54.4,1.378],['熊鹰社与新池',778.53,-143.3,1.07],
  ['三辻',801,-348,2.28],['四辻眺望',1038.65,-226.84,-1.55],['一之峰',1417,5.84,-.21],...streetViews
 ]
 const transit=[90,-4.6,1.53]
 for(const [id,title,x,z,desc,act,rad] of [
  ['inariRomon','楼门',237.3,-14.31,'这座朱漆楼门建于 1589 年。向前穿门，沿外拜殿左侧绕行，可去本殿与千本鸟居。','参观',4.5],
  ['inariMain','内拜殿',281.38,-17.2,'本殿在内拜殿后方。参拜后向左回到北侧参道，沿石阶上山。','参拜',3.6],
  ['inariGate','千本鸟居',433.33,3.43,'参道在这里分为两条。沿右侧朱门前往奥社，回程可从另一条路看柱背的奉纳题字。','观察',4.6],
  ['inariOku','奥社奉拜所',502.58,53.12,'转身沿右前方的上山路前往新池，经过三辻即可到达四辻。','参拜',4.75],
  ['inariStone','重轻石',514.71,46.81,'许愿后试着托起石灯顶部的圆石。相传若比想象中轻，愿望就容易实现。','许愿',3.8],
  ['inariPond','熊鹰社',779,-146.5,'这里邻近新池。离开池畔后沿北侧的石阶攀升，下一处分岔是三辻。','观察',4.6],
  ['inariCross','四辻',1045.43,-229.59,'沿山脊向东南上行，依次经过三之峰、间之峰和二之峰，抵达一之峰。另一侧小路也能绕回四辻。','眺望',5.8],
  ['inariPeak','一之峰 · 上之社',1416.3,2.49,'到达稻荷山最高处，标高 233 米。北侧山路绕经御剑社，形成一圈参拜路。','登顶',5.1]
 ])c.spot(id,title,x,height(x,z)+1.46,z,desc,act,rad)
 for(const [x,z,r,v] of [[137,-4.9,1.58,3],[210,-14.49,-1.4,4],[254,-22.85,1.8,2],[279,-15.07,1.48,5],[425.65,-3.42,2.18,1],[500.56,55.14,1.25,7],[1047,-226,-1.52,2]]){c.npc(x,height(x,z),z,r,v);c.block(x,z,.38,.38)}
 function walkable(x,z){
  const n=nearby(x,z)
  if(n&&n.d<n.r+(n.id==='north'||n.id==='south'?.22:n.id==='mitsu'||n.id==='shinike'?1.68:n.id==='honmachi'||n.id==='shinko'?1.912:3.3))return true
  if(shopFloor(x,z)!==null)return true
  if(x>431&&x<437&&z>-1&&z<6)return true
  if(x>82&&x<231&&abs(z+9)<13||x>221&&x<314&&z>-53&&z<1)return true
  return pads.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d)
 }
 return {views,transit,spawn:views[0].slice(1),height,bounds:[70.18,-398,1540,112],walkable}
}
