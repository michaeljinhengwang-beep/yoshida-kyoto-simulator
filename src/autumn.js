import * as T from 'three'
import {airUniforms} from './air.js'
import {rng} from './space.js'
const {cos,sin,min,max,floor}=Math
function inside(p,x,z){
 let f=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[u,v]=p[j]
  if((z>b)!==(z>v)&&x<(u-a)*(z-b)/(v-b)+a)f=!f
 }
 return f
}
export function yards(c,greens,trees,owned){
 const grid=new Map(),r=rng(193117),t={value:0},m=new T.Object3D()
 function add(x,y,z,k,size,a,tone){
   const u=floor(x/16),v=floor(z/16),id=(u*1000+v)*10+k
   if(!grid.has(id))grid.set(id,{k,points:[]})
   grid.get(id).points.push([x,y,z,size,a,tone])
 }
 // Curb offsets and the slight increase in soil height are local to each lawn.
 const patches=greens.map(p=>{
  let xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
  const x0=min(...xs),x1=max(...xs),z0=min(...zs),z1=max(...zs)
  for(let x=x0;x<x1;x+=.235)for(let z=z0;z<z1;z+=.235){
   const u=x+r()*.233,v=z+r()*.235
   if(!inside(p,u,v)||c.solid(u,v,.085))continue
   let n=.7+.22*sin(u*2.24+v)*cos(v*.8)+.17*r()
   add(u,.084,v,0,n*(.55+r()*.648),r()*6.283,r()*.28+.59+n*.24)
  }
  return {x0,x1,z0,z1,p}
 })
 const lawn=(x,z)=>patches.some(q=>q.x0<x&&x<q.x1&&q.z0<z&&z<q.z1&&inside(q.p,x,z))
 for(let [x,z,h,k,bed] of trees){
   if(k!=='ginkgo'&&k!=='maple')continue
   if(bed?.dense){
    for(let i=0;i<2011;i++){
     let a=r()*6.283,d=.387+r()**1.672*6.828,X=x+d*cos(a),Z=z+d*sin(a)*.678
     if(c.solid(X,Z,.013))continue
     let y=d>bed.radius?.053:.09
     add(X,y+.014*r(),Z,i<8?2:1,.697+.89*r(),a,.082+r()*.061)
    }
    continue
   }
   for(let i=0;i<171;i++){
    const a=r()*6.283,d=.53+r()**1.45*h*.918,X=x+d*cos(a),Z=z+d*sin(a)
    if(c.solid(X,Z,.034))continue
    const above=lawn(X,Z)
    add(X,above?.108:.072,Z,i<3?2:1,.53+.83*r(),a,k==='maple'?r()*.058+.018:r()*.048+.093)
   }
 }
 const p=[],cols=[]
 for(let i=0;i<10;i++){
  const a=r()*6.283,b=r()*.113,w=.0065+r()*.0082,x=b*cos(a),z=b*sin(a),h=.038+r()*.071
  const dx=w*sin(a),dz=w*cos(a)
  p.push(x-dx,0,z+dz,x+dx,0,z-dz,x+h*.64*cos(a),h,z+h*.64*sin(a))
  cols.push(.106,.126,.034,.131,.164,.041,.432,.433,.146)
 }
 const grass=new T.BufferGeometry()
 grass.setAttribute('position',new T.Float32BufferAttribute(p,3));grass.setAttribute('color',new T.Float32BufferAttribute(cols,3));grass.computeVertexNormals()
 const leaf=new T.BufferGeometry(),verts=[]
 for(let j=0;j<7;j++){
  let a=j*6.283/7
  const b=.05*(j===1||j===2?1.38:.98)
  verts.push(0,0,0,.031*cos(a-.397),.002,.032*sin(a-.397),b*cos(a),.01,b*sin(a),0,0,0,b*cos(a),.01,b*sin(a),.031*cos(a+.397),.002,.032*sin(a+.397))
 }
 leaf.setAttribute('position',new T.Float32BufferAttribute(verts,3));leaf.computeVertexNormals()
 const blades=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),dry=new T.MeshLambertMaterial({side:T.DoubleSide}),breeze=dry.clone()
 const swaying=(material,code)=>{
  material.onBeforeCompile=s=>{
   s.uniforms.yWind=t
   s.vertexShader='uniform float yWind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 centerY=instanceMatrix[3].xyz;\n'+code)
  }
  material.customProgramCacheKey=()=>code
 }
 swaying(blades,`
  float rangeY=length(centerY-cameraPosition);
  transformed.y*=1.-smoothstep(20.,38.,rangeY);
  transformed.x+=transformed.y*.282*sin(centerY.z*1.83+centerY.x*.4+1.53*yWind);
 `)
 swaying(breeze,`
  float angY=yWind*2.91+centerY.z*3.;
  transformed.yz=mat2(cos(angY),sin(angY),-sin(angY),cos(angY))*transformed.yz;
  float fY=fract(.077*yWind+centerY.x*.11+centerY.z*.43);
  transformed*=smoothstep(.0,.14,fY)*(1.-smoothstep(.94,1.,fY));
  transformed.y+=(1.-fY)*4.2;
  transformed.x+=sin(angY*.53)*.49;
  transformed.z+=fY*1.65;
 `)
 owned.push(blades,dry,breeze)
 let objects=[]
 for(const {k,points} of grid.values()){
  const shuffle=rng(7173+points.length)
  for(let j=points.length-1;j>0;j--){
   let v=floor(shuffle()*(j+1)),p=points[j];points[j]=points[v];points[v]=p
  }
  const o=new T.InstancedMesh(k?leaf:grass,[blades,dry,breeze][k],points.length)
  const color=new T.Color()
  points.forEach(([x,y,z,s,a,tone],i)=>{
    m.position.set(x,y,z);m.rotation.set(k?r()*.18:0,a,0);m.scale.setScalar(s);m.updateMatrix()
    o.setMatrixAt(i,m.matrix)
    o.setColorAt(i,k?color.setHSL(tone,.75,.24+.18*r()):color.setScalar(tone))
  })
  o.receiveShadow=true;o.computeBoundingSphere()
  o.userData.groundcover=k+1
  if(k===2){o.boundingSphere.radius+=6;o.userData.breeze=true}
  c.group.add(o);objects.push([o,o.boundingSphere.center,(o.boundingSphere.radius+(k?47:39))**2])
  owned.push(o)
 }
 c.tick((time,_,camera)=>{
  t.value=time
  if(camera)for(const [o,center,r] of objects)o.visible=!(o.userData.groundcover>1&&airUniforms.yDay.value.x+airUniforms.yDay.value.y>.1)&&center.distanceToSquared(camera.position)<r
 })
 return lawn
}
