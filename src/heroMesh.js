import * as T from 'three'

// All tailoring and hair curves use millimetres, in the male MotionBuilder
// bind pose, +Z forward. A batch carries one material and one set of weights.
const {cos,sin,PI,abs,max,min,pow}=Math
export const V=T.Vector3
export const TAB=PI*2, sat=x=>max(0,min(1,x)), sstep=T.MathUtils.smoothstep
export const round=(n,exp)=>Math.sign(n)*pow(abs(n),exp)
const colors=new Map()
function color(hex){
  if(!colors.has(hex))colors.set(hex,new T.Color(hex))
  return colors.get(hex)
}
export class Wardrobe {
  constructor(scene){
    this.scene=scene
    this.bones=[]
    this.joints={}
    this.reset()
    if(!scene){this.binding=()=>[0,0,0];return}
    scene.updateMatrixWorld(true)
    scene.traverse(node=>{
      if(node.isBone){
        this.joints[node.name.slice(6)]=this.bones.length
        this.bones.push(node)
      }
    })
    this.lock('Spine2')
  }
  reset(){
    this.points=[];this.indices=[];this.uv=[];this.colors=[];this.skin=[];this.weights=[]
  }
  lock(name){
    const i=this.joints[name]
    if(i==null)throw Error('Required rig joint missing: '+name)
    const pair=[i,i,0]
    this.binding=()=>pair
  }
  // binding() returns indices of two bones and the fractional weight of the second.
  vertex(p,tint=0xffffff,shade=1,u=0,v=0){
    const [i,j,b]=this.binding(p)
    this.points.push(p.x/1000,p.y/1000,p.z/1000)
    const c=color(tint)
    this.colors.push(c.r*shade,c.g*shade,c.b*shade)
    this.skin.push(i,j,0,0);this.weights.push(1-b,b,0,0)
    this.uv.push(u,v)
  }
  rows(count,sides,write,flip=false,split=false,cap=false){
    let base=this.points.length/3
    for(let i=0;i<count;i++)for(let j=0;j<sides;j++){
      const angle=TAB*(j/(sides-+split)-.5)
      write(i,angle,j)
      if(!i||split&&j===sides-1)continue
      const a=base+(i-1)*sides+j,b=a+sides,c=base+(i-1)*sides+(j+1)%sides,d=c+sides
      if(flip)this.indices.push(a,b,c,c,b,d)
      else this.indices.push(a,c,b,c,d,b)
    }
    if(cap){
      const end=base+(count-1)*sides
      for(let i=1;i<sides-1;i++)this.indices.push(base,base+i+1,base+i,end,end+i,end+i+1)
    }
  }
  // Profile entries [height, width radius, depth radius, forward, side, roundness].
  loft(profile,tint,sides=28,modify=null,cap=false){
    this.rows(profile.length,sides,(i,t)=>{
      const [y,w,d,z=0,x=0,k=1]=profile[i]
      const p=new V(x+w*round(sin(t),k),y,z+d*round(cos(t),k))
      const a={tint,shade:1,u:0,v:0}
      modify?.(p,a,t,i)
      this.vertex(p,a.tint,a.shade,a.u,a.v)
    },false,false,cap)
  }
  // Swept variable radius ellipses. A parallel transported frame keeps
  // folds, trouser creases, zips and hand-shaped locks from flipping.
  cord(rows,tint,segments=rows.length*2,sides=8,axis=[1,0,0],modify=null,exp=1){
    const curve=new T.CatmullRomCurve3(rows.map(v=>new V(...v)),false,'catmullrom',.43)
    const across=new V(...axis).normalize(),depth=new V(),p=new V()
    let c,w,d,f
    this.rows(segments+1,sides,(i,t,j)=>{
      if(!j){
        f=i/segments
        c=curve.getPoint(f)
        const tan=curve.getTangent(f)
        if(abs(across.dot(tan))>.995)across.set(0,0,1)
        if(abs(across.dot(tan))>.995)across.set(0,1,0)
        depth.crossVectors(tan,across).normalize()
        across.crossVectors(depth,tan).normalize()
        const section=f*(rows.length-1),a=Math.floor(section),b=min(a+1,rows.length-1),k=section-a
        const mix=(idx)=>rows[a][idx]*(1-k)+rows[b][idx]*k
        w=mix(3);d=rows[0].length<5?w:mix(4)
      }
      p.copy(c).addScaledVector(across,round(cos(t),exp)*w).addScaledVector(depth,round(sin(t),exp)*d)
      const a={tint,shade:1}
      modify?.(p,a,t,f,i)
      this.vertex(p,a.tint,a.shade)
    },false,false,true)
  }
  thread(points,r,tint,segments=points.length*2,axis=[1,0,0]){
    this.cord(points.map(p=>[...p,r]),tint,segments,6,axis)
  }
  finish(name,{map=null,roughness=.78,shine=.08,outline=0}={}){
    if(!this.points.length)return
    if(this.skin.some(n=>n==null||n<0)||this.points.some(n=>!Number.isFinite(n)))throw Error('Bad bind pose '+name)
    const geometry=new T.BufferGeometry()
    for(const [key,values,n] of [['position',this.points,3],['color',this.colors,3],['skinWeight',this.weights,4]]){
      geometry.setAttribute(key,new T.Float32BufferAttribute(values,n))
    }
    if(map)geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.skin,4))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness,side:T.DoubleSide})
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float rim = 1. - abs(dot(normal, normalize(vViewPosition)));
        outgoingLight += diffuseColor.rgb * (${shine.toFixed(4)} + .13 * pow(rim, 2.5));
        #include <opaque_fragment>`)
    }
    mat.customProgramCacheKey=()=>name
    const cloth=new T.SkinnedMesh(geometry,mat)
    cloth.name=name
    this.scene.add(cloth)
    cloth.bind(new T.Skeleton(this.bones))
    cloth.castShadow=cloth.receiveShadow=true
    cloth.boundingSphere=new T.Sphere(new V(0,.94,0),1.42)
    if(outline){
      const line=new T.MeshBasicMaterial({color:0x171322,side:T.BackSide})
      line.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
          vec3 transformed=vec3(position)+normal*${(outline/1000).toFixed(5)};`)
      }
      line.customProgramCacheKey=()=>name+'-outline'
      const ink=new T.SkinnedMesh(geometry,line)
      ink.name=name+'-line'
      this.scene.add(ink)
      ink.bind(cloth.skeleton)
      ink.boundingSphere=cloth.boundingSphere
    }
    this.reset()
    return cloth
  }
}

