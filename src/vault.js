// Closed, triangulated masonry sections. x goes right in the elevation,
// z out of it. The underside returns through the entire depth to the rear.
import * as T from 'three'
const {PI,sin,cos,hypot,asin}=Math
export function cutSection(c,f,outline,z,d,mat){
 let p=outline.map(q=>new T.Vector2(...q))
 if(T.ShapeUtils.isClockWise(p))p.reverse()
 const pos=[],uv=[],index=[],n=p.length,span=mat.userData?.scale||1
 const vertex=({x,y},z,s=x,t=y)=>{pos.push(x,y,z);uv.push(s/span,t/span)}
 for(let s of [1,-1])for(let a of p)vertex(a,z+s*d/2)
 for(let [a,b,h] of T.ShapeUtils.triangulateShape(p,[])){
  index.push(a,b,h,h+n,b+n,a+n)
 }
 let l=0
 for(let j=0;j<n;j++){
  let a=p[j],b=p[(j+1)%n],k=pos.length/3,h=a.distanceTo(b)
  vertex(a,z-d/2,l,0);vertex(b,z-d/2,l+h,0)
  vertex(b,z+d/2,l+h,d);vertex(a,z+d/2,l,d)
  index.push(k,k+1,k+2,k+2,k+3,k)
  l+=h
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 c.mesh(g,mat,...f.v(0,0,0),f.a)
}
export function archHead(c,f,x,spring,z,width,rise,head,d,wall,divisions=24){
 let radius=(width*width*.25+rise*rise)/(2*rise),a=asin(Math.min(1,width*.5/radius))
 let cy=spring+rise-radius,p=[]
 const on=(ang,r=radius)=>[x+sin(ang)*r,cy+cos(ang)*r]
 for(let i=0;i<=divisions;i++)p.push(on(a*(2*i/divisions-1)))
 p.push([x+width*.5,head],[x-width*.5,head])
 cutSection(c,f,p,z,d,wall)
 return {radius,a,on,cy}
}
// Small voussoirs over windows as well as the main set of three keystones.
// A few-mm recess between blocks leaves a dark mortar joint at oblique angles.
export function archStones(c,f,arch,z,thick,depth,materials,n,key,sides=false){
 let {a,radius:r,on}=arch,step=2*a/n,gap=.003/r
 for(let j=0;j<n;j++){
  let u=-a+j*step+gap,v=u+step-2*gap,k=Math.abs(j-(n-1)/2)
  let special=key&&(k<=key[0]||sides&&(j===0||j===n-1))
  let h=special?key[k===0?1:2]:thick
  cutSection(c,f,[on(u,r-.004),on(v,r-.004),on(v,r+h),on(u,r+h)],z+(special?.013:0),depth+(special?.024:0),special?key[3]:materials[(j*53+j%5)%materials.length])
 }
}
