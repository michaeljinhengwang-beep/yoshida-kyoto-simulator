import {outerFinish,streetLayer,streetAtlas,peripheralBlocks} from './fringe.js'
// Elevation in site metres. Geometry is divided into angular sectors and city lots.
// Only the relevant site's buffers exist once a scene is entered.
import * as T from 'three'
import surveys from './surround.js'
import {airUniforms,haze} from './air.js'
import {unpack} from './offline.js'
import atlas from './inari-trees.json'
const {sin,cos,max,min,abs,hypot,PI,floor}=Math
const tau=2*PI
const functions=`
 float cityHash(vec2 x){vec3 p=fract(x.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float cell(vec2 p){
  vec2 a=floor(p),r=fract(p);r=r*r*(3.-2.*r);
  return mix(mix(cityHash(a),cityHash(a+vec2(1,0)),r.x),mix(cityHash(a+vec2(0,1)),cityHash(a+1.),r.x),r.y);
 }
`
const landscape=`
 varying vec3 where,irr;
 ${haze}
 ${functions}
 void main(){
  vec3 dir=where-cameraPosition;
  float d=length(dir);
  float moss=cell(where.xz*.018);
  float under=cell(where.xz*.072);
  float fine=cell(where.xz*.57);
  vec3 hill=mix(vec3(.043,.074,.036),vec3(.15,.172,.075),moss*.7+under*.3);
  hill=mix(hill,vec3(.281,.128,.055),smoothstep(.725,.993,under)*moss*.83);
  vec3 lots=mix(vec3(.135,.156,.153),vec3(.23,.213,.184),cell(where.xz*.16));
  vec3 col=mix(lots,hill,irr.g);
  col*=.41+.78*irr.r;
  col*=.81+.19*under+.09*moss+.13*fine;
  // Smooth high-frequency canopy at long distance while retaining the valleys.
  col=mix(col,col*.79+vec3(.029,.036,.041),smoothstep(450.,10542.,d));
  col=atmosphereMix(col,dir/d,d,where.y);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }
`
function ridges(idx,data,mesh,material,ownRidge,fields){
 const raw=new Int16Array(unpack(data.y).buffer),rad=data.r,n=data.steps,rows=rad.length
 const [ox,oz]=data.origin
 let total=0
 // Restore the delta predictor on each ring.
 for(let i=0;i<rows;i++){
  let k=n*i
  total+=raw[k];raw[k]=total
  for(let j=1;j<n;j++)raw[k+j]+=raw[k+j-1]
 }
 const rock=material({side:T.DoubleSide,uniforms:{...airUniforms,...fields},
  vertexShader:`varying vec3 where,irr;
    void main(){where=position;irr=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:data.border?streetAtlas+landscape.replace('col=atmosphereMix','col=litGround(col,where.xz,1.);col=atmosphereMix'):landscape})
 const X=new Float32Array(n),Z=new Float32Array(n)
 for(let j=0;j<n;j++){X[j]=sin(tau*j/n);Z[j]=-cos(tau*j/n)}
 // A single 29 km sector has a sphere so large that the frustum test
 // accepts even the sectors behind the player. Split near and far arcs.
 const bands=[0,82,138,213,rows-1]
 for(let k=0;k<bands.length-1;k++)for(let start=0;start<n;start+=n/16){
  let begin=bands[k],end=bands[k+1]
  const width=n/16+1,pts=new Float32Array(width*(end-begin+1)*3),color=new Uint8Array(pts.length),I=[],low=[]
  for(let i=begin;i<=end;i++)for(let col=0;col<width;col++){
   const j=(start+col)%n,k=i*n+j,y=raw[k]/6,r=rad[i]
   const x=ox+r*X[j],z=oz+r*Z[j],v=(i-begin)*width+col,a=v*3
   const lo=i===0?0:i-1,hi=i===rows-1?i:i+1
   const slopeR=(raw[hi*n+j]-raw[lo*n+j])/(6*(rad[hi]-rad[lo]))
   const slopeT=(raw[i*n+(j+1)%n]-raw[i*n+(j+n-1)%n])/(12*max(1,r)*tau/n)
   const dx=X[j]*slopeR-Z[j]*slopeT,dz=Z[j]*slopeR+X[j]*slopeT
   const ndl=max(0,(.741-.487*dx-.458*dz)/hypot(dx,dz,1))
   pts[a]=x;pts[a+1]=y;pts[a+2]=z
   const woody=min(1,max(0,(y-[6,72,47][idx])*.049+hypot(dx,dz)*1.18))
   color[a]=min(255,ndl*255);color[a+1]=woody*255;color[a+2]=0
   if(i>begin&&col&&!(idx===0&&r<185||idx===1&&r<165)){
     I.push(v-width-1,v-width,v-1,v-1,v-width,v)
     // The low-cost mesh uses the same vertices along sector boundaries.
     if(!(col%2)&&(!(i-begin&1)||i===end)){
      const d=width*((i-begin&1)?1:2)
      low.push(v-d-2,v-d,v-2,v-2,v-d,v)
     }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pts,3));geo.setAttribute('normal',new T.BufferAttribute(color,3,true));geo.setIndex(I)
  const sec=mesh(geo,rock)
  sec.userData.ridge=true;geo.computeBoundingBox()
  sec.userData.coarse=new T.BufferGeometry()
  sec.userData.coarse.attributes=geo.attributes
  sec.userData.coarse.setIndex(low)
  sec.userData.coarse.boundingBox=geo.boundingBox
  sec.userData.high=geo
  ownRidge(geo,sec.userData.coarse)
 }
}
const townV=`
 attribute vec4 baseLot,form;
 varying vec3 where,tint;
 varying vec3 plane;
 varying vec2 dims;
 varying vec3 stats;
 void main(){
  float c=cos(baseLot.w),s=sin(baseLot.w);
  mat2 spin=mat2(c,-s,s,c);
  float height=form.z;
  vec3 local=position;
  float id=form.w;
  float seed=fract(id);
  bool gable=floor(id)==1.||floor(id)==2.;
  float eave=gable?min(.276*form.y,2.85):0.;
  float peak=max(0.,local.y-1.);
  vec2 outXY=spin*(local.xz*form.xy);
  float q=local.y<0.?-9.:height-.72*eave+peak*eave;
  where=baseLot.xyz+vec3(outXY.x,q,outXY.y);
  bool roof=normal.y>.12;
  vec3 plate=normalize(vec3((spin*normal.xz).x,normal.y,(spin*normal.xz).y));
  if(roof&&!gable)plate=vec3(0.,1.,0.);
  float sun=max(0.,dot(plate,normalize(vec3(50.,76.,47.))));
  vec3 wall=mix(vec3(.232,.211,.186),vec3(.653,.598,.496),seed);
  if(id>=3.)wall=mix(vec3(.19,.156,.129),vec3(.508,.516,.492),seed);
  vec3 clay=mix(vec3(.057,.078,.099),vec3(.221,.212,.206),seed);
  if(seed>.875&&gable)clay=vec3(.247,.135,.075);
  if(!gable)clay=mix(clay,vec3(.441,.418,.37),seed);
  tint=mix(wall,clay,roof?1.:0.)*(vec3(.36,.423,.505)+vec3(.77,.658,.54)*sun);
  float span=abs(normal.z)>.55?form.x:form.y;
  plane=vec3(uv.x*span,q,roof?1.:0.);
  dims=vec2(span,height);
  stats=vec3(eave,seed,floor(id));
  gl_Position=projectionMatrix*viewMatrix*vec4(where,1.);
 }`
const townF=`
 varying vec3 where,tint,plane,stats;
 varying vec2 dims;
 ${haze}
 ${functions}
 ${outerFinish}
 void main(){
    vec3 ray=where-cameraPosition;
    float d=length(ray);
    vec3 col=buildingFinish(where,tint,plane,dims,stats,d);
    col=atmosphereMix(col,ray/max(.021,d),d,where.y);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
 }`
function district(idx,data,mesh,material){
 // Two gables, long elevations and two end walls. Rotation, scale and elevation
 // live on each instance, omitting rear faces and hidden undersides.
 const p=[],n=[],uv=[],I=[]
 function side(points,N){
  const i=p.length/3;let k=0
  for(const a of points){p.push(...a);n.push(...N);uv.push([0,1,1,0,.5][k++],a[1])}
  I.push(i,i+1,i+2,i,i+2,i+3)
  if(points.length===5)I.push(i+3,i+2,i+4)
 }
 for(const d of [-1,1]){
  let u=d*.5
  side([[-u,-1,u],[u,-1,u],[u,1,u],[-u,1,u]],[0,0,d])
  side([[u,-1,u],[u,-1,-u],[u,1,-u],[u,1,u],[u,2,0]],[d,0,0])
  side([[-u,1,u],[u,1,u],[u,2,0],[-u,2,0]],[0,.89,d*.455])
 }
 const body=material({vertexShader:townV,fragmentShader:townF})
 const lots=new Map(),raw=unpack(data.town),s=new Int16Array(raw.buffer)
 for(let i=0;i<s.length;i+=8){
  const x=s[i]/8,z=s[i+1]/8,h=s[i+2]/16,w=s[i+3]*.1,l=s[i+4]*.1,a=s[i+6]*.0001
  const cell=floor(x/242)*1000+floor(z/242)
  let chunk=lots.get(cell)
  if(!chunk){chunk={points:[],forms:[],box:new T.Box3()};lots.set(cell,chunk)}
  const y=s[i+5]/12
  const seed=raw[2*i+15]/256,id=raw[2*i+14]
  chunk.points.push(x,h,z,a);chunk.forms.push(w,l,y,id+seed)
  const r=hypot(w,l)/2
  chunk.box.expandByPoint(new T.Vector3(x-r,h-9,z-r));chunk.box.expandByPoint(new T.Vector3(x+r,h+y+4,z+r))
 }
 const pos=new T.Float32BufferAttribute(p,3),nor=new T.Float32BufferAttribute(n,3),st=new T.Float32BufferAttribute(uv,2)
 for(let {points,forms,box} of lots.values()){
   const g=new T.InstancedBufferGeometry()
   g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('uv',st);g.setIndex(I)
   g.setAttribute('baseLot',new T.InstancedBufferAttribute(new Float32Array(points),4))
   g.setAttribute('form',new T.InstancedBufferAttribute(new Float32Array(forms),4))
   g.instanceCount=forms.length/4;g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
   const o=mesh(g,body)
   o.name='Kyoto / regional skyline'
 }
}
let leaves=null
function forest(idx,data,mesh,material){
 if(!leaves){
  leaves=new T.TextureLoader().load(atlas.map)
  leaves.colorSpace=T.SRGBColorSpace;leaves.anisotropy=2
 }
 const body=material({side:T.DoubleSide,uniforms:{...airUniforms,tress:{value:leaves}},
  vertexShader:`
   attribute vec4 grove;
   varying vec3 where;
   varying float value,ink;
   varying vec2 leafUV;
   void main(){
    float t=grove.w;
    float z=fract(t);
    float k=floor(t);
    float size=6.9+z*8.54;
    vec3 base=grove.xyz;
    vec3 across=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);
    where=base+across*(size*(uv.x-.5)*.9)+vec3(0.,size*(uv.y-.17),0.);
    vec2 quadrant=vec2(mod(k,4.),floor(k*.25));
    leafUV=(quadrant+uv*vec2(.985,.995)+vec2(.0075,.0025))*.25;
    leafUV.y*=2.;
    value=.49+.36*uv.y+.167*fract(z*73.1);
    ink=fract(128.64*z);
    gl_Position=projectionMatrix*viewMatrix*vec4(where,1.);
   }`,
  fragmentShader:`
   varying vec3 where;
   varying float value,ink;
   varying vec2 leafUV;
   uniform sampler2D tress;
   ${haze}
   void main(){
    vec4 sampleTree=texture2D(tress,leafUV);
    vec3 ray=where-cameraPosition;
    float d=length(ray);
    if(sampleTree.a<.362)discard;
    vec3 tint=mix(vec3(.81,.971,.884),vec3(1.221,.719,.38),smoothstep(.76,.99,ink)*.78);
    vec3 col=sampleTree.rgb*value*tint;
    col=atmosphereMix(col,ray/d,d,where.y);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`})
 const buf=new Int16Array(unpack(data.grove).buffer),lots=new Map(),v=new T.Vector3()
 let seed=1199
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<buf.length;i+=3){
  const x=buf[i]/8,z=buf[i+1]/8,h=buf[i+2]/8
  if(idx===0&&x<313-z*.148)continue
  const dist=hypot(x-data.origin[0],z-data.origin[1])
  if(rand()<(dist>1750?.93:dist>1120?.782:dist>672?.55:.18))continue
  const k=floor(x/315)*1000+floor(z/315)
  let lot=lots.get(k)
  if(!lot){lot={p:[],box:new T.Box3()};lots.set(k,lot)}
  lot.p.push(x,h-.51,z,rand()*7.999);lot.box.expandByPoint(v.set(x,h,z))
 }
 if(data.border){
  const trees=new Int16Array(unpack(data.border.plants).buffer)
  for(let i=0;i<trees.length;i+=4){
   const x=trees[i]*.125,z=trees[i+1]*.125,h=trees[i+2]*.125
   const k=floor(x/315)*1000+floor(z/315)
   if(!lots.has(k))lots.set(k,{p:[],box:new T.Box3()})
   const lot=lots.get(k)
   lot.p.push(x,h-.36,z,min(trees[i+3]/256,7.997))
   lot.box.expandByPoint(v.set(x,h,z))
  }
 }
 const q=new T.PlaneGeometry(1,1)
 for(let {p,box} of lots.values()){
   const g=new T.InstancedBufferGeometry()
   g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);g.setIndex(q.index)
   g.setAttribute('grove',new T.InstancedBufferAttribute(new Float32Array(p),4))
   g.instanceCount=p.length/4;g.boundingBox=box.expandByScalar(17);g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
   mesh(g,body)
 }
}
export function basin(c,idx){
 const data=surveys[idx],own=[]
 function material(props){
  const m=new T.ShaderMaterial({uniforms:airUniforms,...props})
  m.userData.noShadow=true;own.push(m);return m
 }
 function mesh(g,m){
  let o=new T.Mesh(g,m)
  o.renderOrder=3
  o.userData.panorama=true;o.name='山並み';c.group.add(o)
  return o
 }
 const fields=streetLayer(c,data,own)
 ridges(idx,data,mesh,material,(g,l)=>own.push(g,l),fields)
 peripheralBlocks(data,mesh,material,functions)
 district(idx,data,mesh,material)
 forest(idx,data,mesh,material)
 const release=c.dispose
 c.dispose=()=>{for(let m of own)m.dispose();release()}
}
export function cityEdges(index){return surveys[index].close}
