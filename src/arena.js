import * as T from 'three'
import {mat} from './space.js'
const {PI,sin,cos}=Math,V=T.Vector3
// Entirely local geometry. The location saved at the barrier is not part of the city's navmesh.
export function release(root){
 root.removeFromParent()
 const seen=new Set()
 root.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  for(let r of [o.material,o.geometry])if(r&&!seen.has(r)){r.dispose();seen.add(r)}
 })
}
const vertex='varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}'
const fragment=String.raw`
 varying vec3 p;
 uniform float t;
 float rand(vec2 x){vec3 a=fract(x.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float fb(vec2 x){
   vec2 i=floor(x),u=fract(x);u=u*u*(3.-2.*u);
   return mix(mix(rand(i),rand(i+vec2(1,0)),u.x),mix(rand(i+vec2(0,1)),rand(i+1.),u.x),u.y);
 }
 float plume(vec2 v){return fb(v)*.53+fb(2.1*v+4.)*.24+fb(4.43*v)*.14+fb(9.12*v)*.065+fb(19.73*v)*.032;}
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float star(vec2 a,float speed){
   a.y+=t*speed;
   float u=rand(floor(a));
   vec2 f=fract(a)-vec2(.29+.4*fract(u*56.),.2+.55*fract(u*4.));
   f.x*=1.7;
   return smoothstep(.91,.998,u)*exp(-85.*dot(f,f));
 }
 void main(){
   vec3 c;vec3 d=normalize(p+vec3(.0001));vec2 uv=p.xz;
   #ifdef SHADOW_SKY
    vec2 q=vec2(atan(d.z,d.x)*2.5,d.y*6.);
    float mist=pow(plume(q+vec2(0.,t*.126)),2.);
    c=mix(vec3(.004,.006,.017),vec3(.18,.38,.47),exp(-3.6*abs(d.y))*(.43+.68*mist));
    c+=vec3(.04,.135,.12)*mist;
   #elif defined(RURAL_SKY)
    float cloud=plume((d.xz*2.+vec2(.013*t,0.))/(.045+abs(d.y)));
    vec3 l=normalize(vec3(.29,.17,-1.));
    c=mix(vec3(1.,.605,.395),vec3(.098,.176,.38),smoothstep(0.,.56,d.y));
    c+=vec3(1.,.52,.27)*(.45*cloud+1.6*pow(max(0.,dot(d,l)),48.)+3.*smoothstep(.998,.9988,dot(d,l)));
    c*=1.-.81*smoothstep(.045,.048,.19*plume(vec2(atan(d.z,d.x)*5.,7.))-.64*d.y);
   #else
    float d0=length(uv);
    float ripple=sin(d0*11.-4.*t);
    float n=plume(uv*vec2(1.1,4.6)+.12*ripple+.17*t);
    float h=pow(n,6.)*smoothstep(0.,12.,d0);
    #ifdef BLACK_POOL
     c=vec3(.002,.006,.011)+vec3(.30,1.04,1.45)*h+vec3(.01,.05,.065)*n*n;
     c+=vec3(.026,.18,.14)*smoothstep(.82,.96,ripple)*exp(-d0*.28)*n;
     c+=vec3(.036,.083,.107)*smoothstep(4.,29.,d0);
    #else
     c=vec3(.006,.016,.055)+vec3(.16,.8,1.4)*h;
     c+=vec3(.118,.154,.32)*smoothstep(8.,60.,d0);
     c+=vec3(.32,.47,.58)*star(uv*4.,.15);
    #endif
   #endif
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }
`
export function realm(scene,origin,yaw,id){
 const root=new T.Group(),t={value:0}
 root.position.copy(origin);root.rotation.y=-yaw;scene.add(root)
 let seed=9098
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const shader=key=>new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,defines:{[key]:1},uniforms:{t},side:T.DoubleSide})
 const add=(g,m,x=0,y=0,z=0)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o}
 add(new T.SphereGeometry(124,56,32),shader(id===11?'SHADOW_SKY':'RURAL_SKY'))
 const base=new T.PlaneGeometry(148,148).rotateX(-PI/2)
 const tex=base.attributes.uv
 for(let j=0;j<tex.count;j++)tex.setXY(j,tex.getX(j)*37,tex.getY(j)*37)
 if(id!==12)add(base,shader('BLACK_POOL')).receiveShadow=true
 else {
   const floor=mat('gravel',0x8b766a).clone();floor.fog=false;add(base,floor).receiveShadow=true
 }
 const layers={}
 function instance(shape,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const temp=new T.Object3D()
   temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix()
   ;(layers[shape]??=[]).push([temp.matrix,new T.Color(col)])
 }
 if(id===11){
  for(let i=0;i<96;i++){
   const a=i*2.3999,r=15+rnd()*24,h=7+rnd()*25
   instance('spire',i%2?0x101926:0x100d20,r*sin(a),h*.315,r*cos(a),1+rnd()*4,h,1.2,.16,rnd()*2,-.22*sin(a))
  }
  // Vertebrae and rib arches encircle the hollow.
  for(let i=0;i<27;i++){
   const a=(i-4)*.139,x=-4.4+6*sin(a),y=9+7*cos(a),z=-12+3*sin(a)
   instance('bone',0x888578,x,y,z,.76,.6,.95,a,0,-a)
   for(let j of [-1,1]){
    let size=1.14-.023*i
    instance('arch',0x77665e,x,y,z,size*j,1.12,size,0,.24*sin(a),.17*cos(a))
   }
  }
 }else if(id===12){
  const box=(col,...v)=>instance('rib',col,...v)
  // A small sunset halt. Low relief rails leave the whole duelling surface walkable.
  for(let j of [-1,1]){
   for(let z=-46;z<=45;z+=2)box(0x908578,j*7.3,-.02,z,5.4,.108,1.966)
   box(0xe4ae44,j*4.86,.047,0,.4,.025,92)
   for(let x of [.67,2.92])box(0x363841,j*x,.036,0,.12,.095,98)
   for(let z=-47;z<48;z+=.73)box(0x372621,j*1.78,.017,z,3.1,.062,.29)
   for(let z=-44;z<44;z+=6.7){
    box(0x503c35,j*12.6,2.17,z,.22,4.36,.24);box(0x5c524a,j*12.55,4.34,z,6,.22,.27,0,0,.068*j)
    box(0x343845,j*12.62,4.59,z,6.4,.23,6.71,0,0,.068*j)
    box(0xffdf9b,j*10.57,3.97,z,.18,.085,1.37)
    box(0x2d2330,j*16,4,z,.18,8,.18);box(0x292337,j*16,7.74,z,2.74,.144,.115)
    const h=2+rnd()*7
    box(0x624c50,j*(25+rnd()*6),h/2,z,6,h,6)
    for(let x of [-1,1])box(0x292337,j*16+x,7.88,z,.035,.032,6.78)
   }
   for(let i=0;i<2230;i++){
    let x=j*(5.27+4.09*rnd()),z=rnd()*83-41,h=.05+rnd()*.45
    box(0x4d5633,x,h/2,z,.022,h,.02)
    instance('petal',i%4?0xbe3027:0xff923d,x,h,z,.125,.09,.136,rnd()*.76,rnd()*7,rnd()*.66)
   }
  }
 }
 for(let [name,list] of Object.entries(layers)){
  let g
  if(name==='rib')g=new T.BoxGeometry()
  if(name==='petal'){
   g=new T.SphereGeometry(1,12,4);const p=g.attributes.position
   for(let j=0;j<p.count;j++){
    let x=p.getX(j),y=p.getY(j),z=p.getZ(j),r=.8+.45*cos(Math.atan2(z,x)*6)
    p.setXYZ(j,x*r,y*.57+r-.81,z*r)
   }
   g.computeVertexNormals()
  }
  if(name==='bone')g=new T.IcosahedronGeometry(1,2)
  if(name==='spire'){
    g=new T.CylinderGeometry(.09,1,1,12,44);const p=g.attributes.position
    for(let j=0;j<p.count;j++){
     let y=p.getY(j),v=1.04+.11*sin(28*y)+.09*cos(64*y)
     p.setXYZ(j,p.getX(j)*v+sin(12*y)*.29,y,p.getZ(j)*v+cos(y*8)*.32)
    }
    g.computeVertexNormals()
  }
  if(name==='arch'){
    const pts=[]
    for(let j=0;j<=16;j++){
      let f=j/16
      pts.push(new V(.17+4.8*sin(1.87*f),2.2*(1.-cos(f*2.14))-.48*sin(4*f),1.64*f))
    }
    const curve=new T.CatmullRomCurve3(pts)
    g=new T.TubeGeometry(curve,32,.165,9)
    const b=g.attributes.position
    for(let j=0;j<b.count;j++){
      const u=Math.floor(j/10)/32,q=curve.getPointAt(u),v=new V().fromBufferAttribute(b,j).lerp(q,u*u*.95)
      b.setXYZ(j,v.x,v.y,v.z)
    }
    g.computeVertexNormals()
  }
  const material=new T.MeshStandardMaterial({roughness:.67,fog:false,side:T.DoubleSide})
  if(id===11||name==='rib')material.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
    'vec3 coord=cameraPosition-vViewPosition*mat3(viewMatrix);',
    'float grain=.47*sin(coord.y*11.+coord.z*3.)+.31*sin(coord.x*33.+coord.y*29.)+.21*cos(coord.x*29.-coord.z*41.);',
    'outgoingLight*=1.+.18*grain;',
    id===11?'float vapor=.82*exp(-.34*max(0.,coord.y-cameraPosition.y+1.8))*(.71+.17*sin(coord.x*1.4)+.077*grain); outgoingLight=mix(outgoingLight,vec3(.042,.098,.12),min(.92,vapor+.27*smoothstep(4.,26.,length(vViewPosition))));':'outgoingLight=mix(outgoingLight,vec3(.46,.27,.24),smoothstep(13.,89.,length(vViewPosition)));',
    '#include <opaque_fragment>'
   ].join('\n'))
  }
  material.customProgramCacheKey=()=>id+name
  const o=new T.InstancedMesh(g,material,list.length)
  list.forEach(([mat,col],i)=>{o.setMatrixAt(i,mat);o.setColorAt(i,col)})
  root.add(o);o.receiveShadow=true;o.castShadow=id===12
 }
 const pts=[]
 for(let i=0;i<1800;i++)pts.push(rnd()*62-31,rnd()*25-3,rnd()*62-31)
 const snow=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.PointsMaterial({color:id===11?0x91f3d9:0xd9f2ff,size:.052,fog:false,transparent:true,depthWrite:false,opacity:.77,blending:T.AdditiveBlending}))
 root.add(snow)
 const glow=new T.PointLight(id===11?0x41f5bb:0xff8e44,110,24)
 glow.position.set(2,3,-4);root.add(glow)
 return {update(sec){t.value=sec;snow.position.y=sin(sec*.37)*1.86;snow.rotation.y=sec*.028},dispose(){release(root)}}
}
