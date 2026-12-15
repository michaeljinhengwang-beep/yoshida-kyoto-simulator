import * as T from 'three'

// Sizes in millimetres in the two Rocketbox bind poses. The pack and shoes
// are stitched into one skinned mesh per student and share a small weave map.
const V=T.Vector3,{sin,cos,PI,abs}=Math
const soft=(x,k)=>Math.sign(x)*abs(x)**k
const smooth=T.MathUtils.smoothstep
function weave(){
  const pixel=new Uint8Array(128*128*4)
  let seed=174822
  for(let i=0;i<pixel.length;i+=4){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const v=Math.min(255,178+(seed>>>26)+((i>>2)^(i>>9))%2*15+sin((i>>2)*PI/4)*10)
    pixel.set([v,v,v,255],i)
  }
  const map=new T.DataTexture(pixel,128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipMapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=map.needsUpdate=true
  return new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide,map})
}
let material
export function campusKit(scene,female){
  const body=[],bones=[],positions=[],colors=[],uv=[],joints=[],weights=[],tri=[]
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{
    if(o.isMesh&&o.material.name.includes('body'))body.push(o)
    if(o.isBone)bones.push(o)
  })
  const bone=key=>bones.findIndex(o=>o.name==='Bip01_'+key)
  let transform=v=>v,weightAt=()=>[bone('Spine2'),bone('Spine1'),.28]
  function vertex(point,color,shade=1){
    const [a,b,k]=weightAt(point)
    const {x,y,z}=transform(point)
    const c=new T.Color(color).multiplyScalar(shade*(.982+.018*sin(x*.1-y*.049)))
    positions.push(x*.001,y*.001,z*.001)
    colors.push(c.r,c.g,c.b)
    joints.push(a,b,0,0)
    weights.push(1-k,k,0,0)
    uv.push((x+z*.58+y*.16)/213,(y+z*.84)/213)
  }
  function strip(n,layers,make,rev=false){
    const base=positions.length/3
    for(let i=0;i<layers;i++)for(let j=0;j<n;j++){
      make(i,j*2*PI/n,j)
      if(!i)continue
      const a=base+(i-1)*n+j,b=a+n,c=base+(i-1)*n+(j+1)%n,d=c+n
      if(rev)tri.push(a,c,b,c,d,b)
      else tri.push(a,b,c,c,b,d)
    }
  }
  // Rounded piping, woven straps, and laces with parallel-transport frames.
  function tube(rows,w,h,tint,segments,axis=[1,0,0],sides=7){
    const curve=new T.CatmullRomCurve3(rows.map(v=>new V(...v)))
    const x=new V(...axis),y=new V()
    let p
    strip(sides,segments+1,(i,t,j)=>{
      if(j===0){
        p=curve.getPoint(i/segments)
        const d=curve.getTangent(i/segments)
        if(abs(x.dot(d))>.998)x.set(0,0,1)
        y.crossVectors(d,x).normalize();x.crossVectors(y,d).normalize()
      }
      const r=Math.min(w,h)/Math.max(w,h)>.7?1:.5
      vertex(p.clone().addScaledVector(x,w*soft(cos(t),r)).addScaledVector(y,h*soft(sin(t),r)),tint,.96+.04*cos(t))
    },true)
  }
  // Replace both heeled boot islands including sole and heel cap, leaving
  // the complete denim hem in place. Offsets refer to the pinned 0.1.3 mesh.
  if(female){
    const g=body[0].geometry
    const index=[]
    for(let i=0;i<g.index.count;i+=3){
      const n=g.index.getX(i)
      if(n>=875&&n<1203)continue
      index.push(n,g.index.getX(i+1),g.index.getX(i+2))
    }
    g.setIndex(index)
    for(const s of [-1,1]){
      const key=s>0?'L_':'R_'
      const foot=bone(key+'Foot'),toe=bone(key+'Toe0')
      weightAt=({z})=>[foot,toe,smooth(z,38,126)*.92]
      const a=.248*s
      transform=({x,y,z})=>new V(134*s+x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a))
      const midsole=0xf0e7d1,upper=0xeeeae1,dark=0x32434c
      // heel to toe: length, half width, cuff profile, tread rise
      const lines=[[-115,2,44,9],[-113,18,53,5],[-108,28,61,3],[-96,36,67,2],[-91,37,81,1],
        [-65,40,132,0],[-44,41,136,0],[-19,41,113,2],[3,42,94,3],[28,46,77,2],
        [51,49,66,0],[75,50,57,0],[95,48,51,1],[116,42,47,4],[132,35,40,8],[143,24,33,12],[149,13,28,15],[151,2,25,16]]
      function shell(tint,expand,low,hi,power=.56){
        const first=positions.length/3
        strip(14,lines.length,(i,t)=>{
          const [z,w,h,rise]=lines[i],cy=(hi(h,rise)+low(rise))*.5
          const x=(w+expand)*soft(cos(t),power)
          const y=cy+(cy-low(rise))*soft(sin(t),power)
          vertex(new V(x,y,z),tint,(.83+.17*sin(t))*(1-.23*smooth(y,72,130)))
        },true)
        const last=first+(lines.length-1)*14
        for(let k=1;k<13;k++)tri.push(first,first+k+1,first+k,last,last+k,last+k+1)
      }
      shell(0x7b664d,1.35,r=>r,(h,r)=>r+7,.35)
      shell(midsole,1.5,r=>r+5,(h,r)=>r+19,.38)
      shell(upper,0,r=>r+12,(h,r)=>h,.65)
      for(let d of [-1,1]){
        tube([[d*38,38,-66],[d*41,39,-36],[d*41,41,-6],[d*43,39,22],[d*47,32,50]],2.15,6,dark,7,[1,0,0])
        tube([[d*25,88,4],[d*25,73,22],[d*24,64,40],[d*23,57,58]],3,5,0xd0c5ac,7,[1,0,0])
      }
      for(let i=0;i<5;i++){
        const z=5+12*i,y=[94,85,77,71,66][i]
        tube([[-24,y-5,z],[0,y+2,z+3],[24,y-6,z+7]],2.3,2,0xfcf8ec,5,[0,0,1])
      }
      tube([[-15,38,-114],[0,42,-116],[15,38,-114]],2,8,dark,5,[0,0,1])
    }
  }
  const shoeIndices=tri.length
  // A canvas daypack. The curve follows the upper back. Adjustable webbing
  // gets the spine mix of the adjacent torso at each height.
  const spine=bone('Spine'),mid=bone('Spine1'),top=bone('Spine2')
  const cloth=female?0x304b52:0x33383d,trim=female?0x1a3036:0x22242b
  const accent=female?0x8e5332:0x593d30,metal=0xbda882,light=0x9c3d27
  weightAt=()=>[top,mid,.46]
  transform=({x,y,z})=>new V(x*(female?1:1.11),y+(female?0:24),z+(female?0:2)-.035*(y-1140))
  function panel(x,y,z,w,h,d,r,tint){
    const rows=[[0,.46,.41],[.018,.89,.76],[.05,.967,.914],[.14,1,.99],
      [.34,1.01,1],[.51,1,1.02],[.65,1,1],[.79,.987,.99],[.88,.96,.98],
      [.94,.891,.935],[.978,.775,.853],[.997,.54,.69],[1,.01,.01]]
    strip(w<70?14:w<190?20:28,rows.length,(i,t)=>{
      const [v,rw,rd]=rows[i]
      const ripple=sin(t*13+v*8+sin(t*6))*sin(t*4-v*9)*1.25
      const a=soft(cos(t),r),b=soft(sin(t),r)
      const p=new V(x+(w*.5*rw+ripple)*a,y+h*v,z+(d*.5*rd+ripple)*b)
      vertex(p,tint,(.8+.19*v+.024*ripple)*(1-.2*(1-abs(b))))
    })
  }
  panel(0,938,-189,279,384,144,.45,cloth)
  panel(0,934,-192,280,67,148,.4,accent)
  panel(0,996,-251,236,147,85,.43,trim)
  panel(0,1002,-260,230,143,75,.43,cloth)
  const zip=[[-137,1060,-212],[-139,1132,-212],[-133,1223,-212],[-122,1265,-211],[-90,1301,-211],[-40,1319,-207],[22,1321,-205],[83,1308,-208],[117,1276,-210],[132,1230,-211],[138,1162,-212],[136,1060,-212]]
  tube(zip,4,4,trim,36,[0,0,1])
  tube(zip.map(([x,y,z])=>[x,y,z-3]),1.8,1.7,0x71736a,36,[0,0,1],5)
  tube([[-53,1304,-168],[-42,1342,-160],[-9,1353,-157],[34,1346,-162],[53,1309,-169]],9,3,trim,13,[0,0,1])
  tube([[-113,1102,-285],[-75,1108,-297],[-2,1108,-299],[76,1107,-297],[113,1101,-283]],3.5,5,trim,18,[0,0,1])
  tube([[-111,1113,-284],[-72,1118,-298],[0,1118,-299],[75,1117,-297],[112,1112,-286]],5.8,7,cloth,18,[0,0,1])
  panel(-72,1103,-300,10,9,9,.39,metal)
  tube([[-71,1107,-302],[-70,1092,-304],[-65,1069,-302]],5,2,accent,5)
  panel(0,1195,-260,50,35,9,.48,trim)
  panel(0,1199,-264,46,29,7,.38,accent)
  // Embroidered twin peaks on a little woven patch.
  tube([[-16,1207,-269],[-7,1220,-269],[2,1207,-269]],1.5,1.5,0xead9ad,4,[0,0,1])
  tube([[-2,1207,-269],[9,1217,-269],[15,1207,-269]],1.5,1.5,0xead9ad,4,[0,0,1])
  for(const s of [-1,1]){
    panel(126*s,975,-180,48,130,113,.52,cloth)
    panel(126*s,1081,-180,50,23,122,.45,trim)
    tube([[s*129,1248,-215],[s*130,1235,-226],[s*131,1215,-235]],5,2,accent,5,[0,0,1])
  }
  transform=p=>p
  weightAt=({x,y})=>{
    const clav=bone((x>0?'L_':'R_')+'Clavicle')
    if(y>1300)return [top,clav,smooth(y,1300,female?1440:1490)*.74]
    return y<1168?[mid,spine,smooth(1168-y,0,124)]:[top,mid,1-smooth(y,1168,1300)]
  }
  for(const s of [-1,1]){
    const path=(female?[
      [74,1280,-166],[92,1367,-153],[111,1427,-127],[118,1454,-85],
      [118,1455,-45],[114,1428,-6],[105,1387,28],[99,1354,65],
      [102,1298,99],[115,1256,83],[134,1210,38],[145,1171,5],[144,1116,-43],
      [142,1085,-84],[120,1020,-154]
    ]:[
      [85,1305,-182],[106,1384,-140],[128,1451,-118],[141,1490,-71],
      [146,1496,-30],[149,1488,14],[146,1462,48],[143,1406,98],
      [139,1343,116],[144,1280,111],[158,1234,86],[177,1182,57],
      [183,1136,9],[182,1100,-35],[151,1062,-112],[123,1038,-174]
    ]).map(([x,y,z])=>[s*x,y,z])
    tube(path,15,5,trim,34)
    tube(path.slice(0,11),21,8,trim,29)
    const pad=path.slice(0,11).map(([x,y,z])=>[x,y+smooth(y,1390,1440)*4,z+smooth(z,-40,15)*5])
    tube(pad,18,7,cloth,29)
    tube([pad[8],pad[9]].map(([x,y,z],i)=>[x,y,z+7]),12,3,accent,8)
    tube([pad[9],pad[10]].map(([x,y,z])=>[x,y+12,z+4]),6,3,trim,5)
  }

  if(joints.some(i=>i<0))throw Error('Unbound accessory')
  const geometry=new T.BufferGeometry()
  for(const [name,values,n] of [['position',positions,3],['color',colors,3],['uv',uv,2],['skinWeight',weights,4]]){
    geometry.setAttribute(name,new T.Float32BufferAttribute(values,n))
  }
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geometry.userData.shoes=shoeIndices
  geometry.setIndex(tri)
  geometry.computeVertexNormals()
  const kit=new T.SkinnedMesh(geometry,material??=weave())
  kit.name='CampusKit'
  scene.add(kit)
  kit.bind(new T.Skeleton(bones))
  return kit
}
