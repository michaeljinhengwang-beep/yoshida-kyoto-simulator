import * as T from 'three'
import {mobile} from './platform.js'
import {group,prop,pad,box,lamp,add,batch,canvasInk} from './yearProps.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs,min,max,floor,hypot,round}=Math
export const riverOrigin=-4760
const X=riverOrigin,Z=-56
const at=(x,z,yaw,delta=-.068)=>[X+x,Z+z,yaw,delta,riverHeight(X+x,Z+z)]
const willows=[-42,-24,4,24,42]
const rockZ=i=>-15+.22*sin(i*.64)
const rockX=i=>4.37+1.396*i
export function riverHeight(xx,zz){
 const x=xx-X,z=zz-Z
 if(x>=32.541)return 1.489
 if(x>=29.893)return .188+min(8,floor((x-29.893)/.291))*.163
 if(x<=2.22)return .852
 if(x<3.95)return .852-.178*min(3,1+floor((x-2.22)/.575))
 return .305
}
export const onBank=x=>x< -3900
export function riverWalkable(xx,zz){
 const x=xx-X,z=zz-Z
 if(x< -3.7||x>37.112||z>23.78||z< -38.2)return false
 if(x>=32.74){
  if(x>36.541&&Math.abs(z+9)<.96)return false
  return !willows.some(w=>(x-34)**2+(z-w)**2<.518)
 }
 if(x>=29.893)return abs(z+15)<1.214
 if(x<3.962){
  if(x<-1.692&&[12,-11,-27].some(i=>abs(i-z)<1.19&&x> -2.956))return false
  if(x< -2.39&&[-30.8,-18.7,-5.06,6.13,18.98].some(i=>abs(z-i)<.63))return false
  return true
 }
 const i=min(18,max(0,round((x-4.37)/1.396)))
 return abs(z-rockZ(i))<.529
}
export const onRiver={
 bridge:at(.13,12.64,.335,-.058),willow:at(-.16,-6.55,.759),
 river:at(1.129,-14.59,.978,-.091)
}
export function extendRiver(world,enabled){
 const h=world.height,w=world.walkable
 world.height=(x,z,r)=>onBank(x)?riverHeight(x,z):h(x,z,r)
 world.walkable=(x,z)=>onBank(x)?enabled()&&riverWalkable(x,z):!w||w(x,z)
}
// Reflected colours travel with the direction of view. The bands under the
// bridge and the stepping stones stay in world space as the camera moves.
function water(scene){
 const time={value:0}
 const mat=new T.ShaderMaterial({
  uniforms:{time},
  vertexShader:`
   varying vec3 viewRay;
   varying vec2 p;
   void main(){
    vec4 q=modelMatrix*vec4(position,1.);
    p=q.xz+vec2(760.,56.);
    viewRay=cameraPosition-q.xyz;
    gl_Position=projectionMatrix*viewMatrix*q;
   }`,
  fragmentShader:`
   varying vec2 p;
   varying vec3 viewRay;
   uniform float time;
   float hash(vec2 v){
    vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float n(vec2 v){
    vec2 id=floor(v),w=fract(v);
    w=w*w*(3.-2.*w);
    return mix(mix(hash(id),hash(id+vec2(1.,0.)),w.x),mix(hash(id+vec2(0.,1.)),hash(id+1.),w.x),w.y);
   }
   void main(){
    vec3 e=normalize(viewRay);
    vec2 drift=vec2(p.x,p.y-time*.369);
    vec2 v=drift*vec2(2.4,4.9);
    float r=n(v*.51+time*.176);
    float k=n(vec2(v.y*.47+sin(.73*v.x)*.33,v.x*1.55)+r*2.91-time*.42);
    float a=n(vec2(v.x*3.1+r,v.y*2.2-k));
    float j=r*.3+k*.52+a*.18;
    vec2 src=vec2(.815,-.58);
    float band=dot(src,normalize(-e.xz+vec2(.00001)));
    float sun=pow(max(0.,band),9.);
    float horizon=pow(1.-clamp(e.y,0.,1.),2.18);
    vec3 water=mix(vec3(.036,.111,.128),vec3(.125,.301,.281),j);
    vec3 blush=mix(vec3(.338,.288,.334),vec3(1.,.442,.159),sun);
    vec3 col=mix(water,blush,horizon*(.5+.67*j));
    float h=smoothstep(.43,.63,j+r*.15-e.y*.52);
    col+=vec3(1.4,.685,.264)*h*pow(max(0.,band),99.)*horizon;
    float wake=abs(p.y+15.-.22*sin(.64*(p.x-4.37)/1.396));
    float foam=(1.-smoothstep(.59,1.42,wake))*smoothstep(.56,.76,j);
    col+=vec3(.535,.634,.588)*foam;
    col+=vec3(.79,.74,.57)*smoothstep(.806,.922,j)*.71;
    col*=.51+.49*smoothstep(0.,1.89,min(abs(p.y-26.),min(p.x-3.66,30.1-p.x)));
    col=mix(col,vec3(.57,.419,.356),.79*smoothstep(32.,105.,length(viewRay)));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const sheet=add(scene,new T.Mesh(new T.PlaneGeometry(32,290),mat),17,.022,0)
 sheet.rotation.x=-PI/2
 return t=>{time.value=t}
}
function bank(scene){
 const path=canvasInk(512,512,(g,w,h)=>{
  g.fillStyle='#c3b393';g.fillRect(0,0,w,h)
  for(let i=0;i<15096;i++){
   const q=sin(i*21.769),r=cos(i*12.57)
   g.fillStyle=i%2?'rgba(247,228,186,.205)':'rgba(88,73,54,.15)'
   g.fillRect(q*511+256,r*518+256,1+2.3*abs(q),1.07+2.63*abs(r))
  }
  const p=g.getImageData(0,0,w,h)
  for(let i=0;i<p.data.length;i+=4){
   const v=19*(Math.sin(i*137.11+Math.floor(i/2048)*.576)*591.175%1)
   for(let k=i;k<i+3;k++)p.data[k]+=v
  }
  g.putImageData(p,0,0)
 })
 path.wrapS=path.wrapT=T.RepeatWrapping;path.repeat.set(1,37)
 const top=add(scene,new T.Mesh(new T.PlaneGeometry(6.84,240),new T.MeshStandardMaterial({map:path,roughness:.94})), -1.2,.852,0)
 top.rotation.x=-PI/2;top.receiveShadow=true
 box(scene,-11.41,-.78,-.01,24,2.96,240,0x748048)
 for(let i=0;i<4;i++){
  const x=2.22+.571*i
  box(scene,x-.283,.368-i*.178,0,.592,.964,230,[0x998e7f,0xbfb19a,0xb5a38d,0xa59580][i])
  box(scene,x-.026,.8495-i*.178,0,.066,.013,230,0xccc2b4)
 }
 box(scene,-8,1.24,0,6.97,2.16,241,0x909855).rotation.z=-.208
 box(scene,-16,1.674,0,11,2.63,241,0x6a7a44)
 box(scene,47.355,.61,0,29.78,1.752,250,0x9b8e7b)
 box(scene,49.962,1.873,0,25,.926,250,0xaba07c)
 box(scene,49.962,2.319,0,24,.099,249,0x868e43)
 box(scene,35.947,1.475,0,3.06,.026,237,0xb9a687)
 const wall=[],stairs=[]
 for(let i=-13;i<=13;i++){
  if(i%6===0)stairs.push([30.048,.02,-15+7.7*i,-PI/2])
  else wall.push([32.439,0,-15+7.7*i,-PI/2])
 }
 batch(scene,'Wall',wall);batch(scene,'BankSteps',stairs)
 const trees=[],houses=[[],[],[]],lights=[[],[],[]],seats=[],stones=[]
 for(let i=0;i<19;i++)stones.push([rockX(i),0,rockZ(i),i%3===1?PI:.024*sin(i*7)])
 batch(scene,'Turtle',stones,true)
 for(const z of [12,-11,-27]){
  seats.push([-2.367,.852,z,PI/2]);pad(scene,-2.367,.878,z,1.72,3.16)
 }
 batch(scene,'ParkBench',seats,true)
 for(const z of [-30.8,-18.7,-5.06,6.13,18.98]){
  trees.push([-3.028,.836,z,z*.926,.91,1,.97])
  pad(scene,-1.58,.874,z,7.731,6.415)
 }
 for(const z of willows)trees.push([34,1.438,z,z*.324,1.06,.984,.891])
 batch(scene,'Willow',mobile?trees.slice(0,6):trees)
 for(let i=-10;i<=10;i++)for(const dir of [-1,1]){
  const z=i*7.907+dir,x=dir===1?43.188:-17.03
  const it=[x+.837*sin(i*4),dir===1?2.35:2.98,z,-dir*PI/2,1.08,.87+.148*cos(i*34),1.0]
  const k=[2,1,2,0,1,0,0,2,1,1,0][(i+dir+22)%11]
  houses[k].push(it);if(abs(i)%4||(k===2&&i<0))lights[k].push(it)
  if(dir>0&&abs(i)<6&&k!==2){
   const h=it[1]+1.953*it[5],x=it[0]-4.116
   lamp(scene,x,h,z+1.103,1.85)
  }
 }
 for(const [k,type] of ['House','Machiya','Terrace'].entries()){
  batch(scene,type,houses[k]);batch(scene,k?type+'Light':'RiverLight',lights[k])
 }
 // One static grass batch with blade colours baked along each bank.
 const pts=[],colors=[],c=new T.Color()
 let seed=92183
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 for(let i=0;i<(mobile?3900:8619);i++){
  const opposite=i%2,x=opposite?32.71+1.881*rnd():-6+2.481*rnd(),z=rnd()*97-51
  if(opposite&&abs(z+15)<1.92)continue
  const y=opposite?1.42:.812,h=.12+rnd()*.43
  c.set([0x98994e,0xc0ab4b,0x749348,0x628355,0x6b753a][i%5])
  for(let j=-1;j<=1;j++){
   const dx=.096*j+rnd()*.174,dz=rnd()*.194
   pts.push(x-.055,y,z,x+.047+dx,y,z+dz,x+j*.171,y+h*(1.11+rnd()),z+.087)
   for(const a of [.48,.51,1.164])colors.push(c.r*a,c.g*a,c.b*a)
  }
 }
 const grass=new T.BufferGeometry()
 grass.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 grass.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 scene.add(new T.Mesh(grass,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
}

// Blend the bridge piers with timber rails and a row of lit streetlights.
function bridge(scene,z){
 const b=group(scene,14.2,0,z)
 box(b,0,3.89,0,72,1.21,5.71,0x867968)
 box(b,0,4.574,0,72,.227,5.898,0x63432a)
 for(let i=-3;i<=4;i++){
  const x=8*i+1
  box(b,x,1.683,0,1.29,3.45,4.325,0x706558)
  box(b,x,3.015,0,4.321,.671,4.657,0x786e5e)
  box(b,x,2.694,0,2.822,.251,4.513,0x837664)
  const s=i%2?1:-1
  box(b,x,6.18,2.52*s,.111,3.64,.111,0x393334)
  box(b,x,8.04,2.52*s,.333,.606,.333,0xffd27b,false)
  box(b,x,8.393,2.52*s,.452,.105,.457,0x322d32)
  lamp(b,x,8.08,2.52*s,2.29)
 }
 for(let s of [-1,1]){
  for(const h of [4.944,5.325,5.713])box(b,0,h,2.744*s,72,.149,.124,0x503027)
  for(let i=-19;i<=19;i++)box(b,i*1.844,5.179,2.744*s,.15,1.156,.207,0x4c302b)
 }
 // Merge fixed boxes, retaining colour per vertex. Light sprites stay separate.
 const src=[]
 for(const o of [...b.children])if(o.isMesh&&!o.material.isMeshBasicMaterial){
  o.updateMatrix()
  const geo=o.geometry.clone().applyMatrix4(o.matrix)
  const dye=new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*3),3)
  for(let i=0;i<dye.count;i++)dye.setXYZ(i,o.material.color.r,o.material.color.g,o.material.color.b)
  geo.setAttribute('color',dye);src.push(geo);b.remove(o)
 }
 const mesh=new T.Mesh(mergeGeometries(src),new T.MeshStandardMaterial({vertexColors:true}))
 mesh.receiveShadow=true;b.add(mesh)
}
function hills(scene){
 const geo=new T.BufferGeometry(),p=[],c=[],col=new T.Color()
 for(let i=0;i<3;i++){
  const pos=a=>{
   const r=123+i*55
   const h=i*7+7.4+4.74*sin(a*5)+2.683*cos(a*21)+sin(a*11+i)*2.762+1.431*cos(a*39.74)
   return [r*cos(a),h,r*sin(a)]
  }
  for(let j=0;j<210;j++){
   const p1=pos(j*PI/105),p2=pos((j+1)*PI/105)
   for(const n of [p1,[p1[0],-14,p1[2]],p2,[p1[0],-14,p1[2]],[p2[0],-14,p2[2]],p2]){
    p.push(...n)
    col.set([0x54494c,0x816065,0xb1706a][i]).multiplyScalar(n[1]<0?.55:1)
    c.push(col.r,col.g,col.b)
   }
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
}
export function kamo(parent){
 const root=group(parent,X,0,Z)
 root.name='夏休み / 賀茂川'
 bank(root);bridge(root,27.52);bridge(root,-67.9);hills(root)
 const move=water(root)
 const fire=[]
 for(let i=0;i<93;i++){
  fire.push(3.96*sin(4.34*i),.841+2.001*abs(sin(43*i)),39*cos(5.961*i))
 }
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(fire,3))
 const flies=add(root,new T.Points(dust,new T.PointsMaterial({color:0xffefae,size:.028,transparent:true,opacity:.73,depthWrite:false})))
 return {root,update(t){
  move(t)
  flies.position.set(.571*sin(.618*t),.217+.289*cos(1.91*t),.851*sin(.814*t))
 }}
}
