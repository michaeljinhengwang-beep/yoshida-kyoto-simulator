// Original parametric character modelling tools. Points are in metres, +Z
// faces the viewer. Each joint gets one indexed colour mesh, even for a
// hundred little strands. No GLBs, stock characters or clothing textures.
import * as T from 'three'
const {cos,sin,PI,max,min,floor}=Math, V=T.Vector3, TAU=2*PI
export const lerp=(a,b,v)=>a+(b-a)*v
export const sat=x=>min(1,max(0,x))
export const pow=(a,k)=>Math.sign(a)*Math.pow(Math.abs(a),k)
export const tone=(c,v=1)=>new T.Color(c).multiplyScalar(v)
export const mix=(a,b,v)=>new T.Color(a).lerp(new T.Color(b),v)
export const group=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group()
 parent.add(g);g.position.set(x,y,z)
 return g
}
export function spline(a,v){
 let t=sat(v)*(a.length-1),i=min(floor(t),a.length-2)
 t-=i
 const x=a[max(0,i-1)],y=a[i],z=a[i+1],w=a[min(a.length-1,i+2)]
 return y+.5*t*(z-x+t*(2*x-5*y+4*z-w+t*(3*(y-z)+w-x)))
}
export function fit(rows,y,k){
 let i=1
 while(i<rows.length-1&&rows[i][0]<y)i++
 const a=rows[i-1],b=rows[i],t=sat((y-a[0])/(b[0]-a[0]))
 const c=rows[max(0,i-2)],d=rows[min(rows.length-1,i+1)]
 const ma=(b[k]-c[k])/(b[0]-c[0]),mb=(d[k]-a[k])/(d[0]-a[0])
 return lerp(a[k],b[k],t*t*(3-2*t))+t*(1-t)*(b[0]-a[0])*(ma*(1-t)-mb*t)
}
export function inkMaterial(light){
 return new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,uniforms:{light},
  vertexShader:`
   varying vec3 paint,wn,view;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    vec3 n=normalize(normalMatrix*normal);
    wn=n*mat3(viewMatrix);view=normalize(-p.xyz)*mat3(viewMatrix);
    paint=color;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 paint,wn,view;
   uniform vec3 light;
   void main(){
    vec3 n=normalize(wn),v=normalize(view);
    if(dot(n,v)<0.)n=-n;
    vec3 sun=normalize(vec3(-.5,.84,.4));
    float edge=1.-clamp(dot(n,v),0.,1.);
    float l=dot(n,sun)*.58+n.y*.15+dot(n,v)*.20;
    vec3 cel=mix(vec3(.678,.583,.674),vec3(.935,.953,1.),smoothstep(-.157,.091,l));
    cel+=vec3(.121,.098,.042)*smoothstep(.36,.77,l);
    float hairlight=pow(max(0.,dot(n,normalize(vec3(.31,.62,-.64)))),4.);
    vec3 rim=vec3(1.,.69,.41)*(.25*hairlight+.024)*pow(edge,2.);
    vec3 rgb=(paint*cel+rim)*light;
    float line=smoothstep(.74,1.,edge);
    gl_FragColor=vec4(mix(rgb,rgb*.54,line),1.);
    #include <colorspace_fragment>
   }`
 })
}
// Surface builders keep a low draw-call count on touch devices.
export function pen(parent,mat){
 let pos=[],colors=[],tri=[],normalFix=[],tangent=[]
 let start=0
 function patch(nx,ny,fn,col,flip=false,closed=false){
  const base=pos.length/3
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
   const u=j/nx,v=i/ny,pt=fn(u,v)
   const c=typeof col==='function'?col(u,v,pt):col
   let color=c?.isColor?c:new T.Color(c)
   pos.push(pt[0],pt[1],pt[2]);colors.push(color.r,color.g,color.b)
   if(i<ny&&j<nx){
    let n=base+i*(nx+1)+j,d=n+nx+1
    if(flip)tri.push(n,d,n+1,n+1,d,d+1)
    else tri.push(n,n+1,d,n+1,d+1,d)
   }
   if(closed&&j===0)normalFix.push([base+i*(nx+1),base+i*(nx+1)+nx])
  }
  return base
 }
 function oval(x,y,z,w,h,d,col,n=12,k=9,r=0){
  return patch(n,k,(u,v)=>{
   const a=u*TAU,b=(v-.5)*PI*.9999,X=w*sin(a)*cos(b),Y=h*sin(b)
   return [x+cos(r)*X-sin(r)*Y,y+cos(r)*Y+sin(r)*X,z+d*cos(a)*cos(b)]
  },col,false,true)
 }
 // [height, horizontal radius, depth radius, centre Z, centre X]
 function revolve(rows,col,n=24,k=rows.length*2,mod=null){
  const low=rows[0][0],hi=rows.at(-1)[0]
  return patch(n,k,(u,v)=>{
   let y=lerp(low,hi,v),a=TAU*u,r=fit(rows,y,1),d=fit(rows,y,2),
       z=rows[0].length>3?fit(rows,y,3):0,x=rows[0].length>4?fit(rows,y,4):0
   return mod?mod(x+r*sin(a),y,z+d*cos(a),a,v,x,z):[x+r*sin(a),y,z+d*cos(a)]
  },col,false,true)
 }
 function tube(path,radius,col,n=6,steps=0){
  const vs=path.map(a=>new V(...a)),path3=new T.CatmullRomCurve3(vs)
  const h=steps||Math.max(2,path.length*3)
  const x=new V(0,0,1),y=new V()
  let p
  patch(n,h,(u,v)=>{
   if(u===0){
    p=path3.getPoint(v)
    const tangent=path3.getTangent(v)
    if(Math.abs(x.dot(tangent))>.98)x.set(1,0,0)
    y.crossVectors(tangent,x).normalize();x.crossVectors(y,tangent).normalize()
   }
   const r=typeof radius==='number'?radius:spline(radius,v)
   return p.clone().addScaledVector(x,cos(TAU*u)*r).addScaledVector(y,sin(TAU*u)*r).toArray()
  },col,false,true)
 }
 function polygon(points,col,reverse=false){
  const a=pos.length/3,c=new T.Color(col)
  for(const q of points){pos.push(...q);colors.push(c.r,c.g,c.b)}
  for(let i=1;i<points.length-1;i++)tri.push(a,a+(reverse?i+1:i),a+(reverse?i:i+1))
 }
 function flush(){
  if(!pos.length)return null
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(tri);geo.computeVertexNormals()
  const a=new V(),b=new V(),norm=geo.attributes.normal
  for(let [i,j] of normalFix){
   a.fromBufferAttribute(norm,i).add(b.fromBufferAttribute(norm,j)).normalize()
   norm.setXYZ(i,a.x,a.y,a.z);norm.setXYZ(j,a.x,a.y,a.z)
  }
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=false
  parent.add(mesh);pos=[];tri=[];colors=[];normalFix=[]
  return mesh
 }
 return {patch,oval,revolve,tube,polygon,flush}
}
