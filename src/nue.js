import * as T from 'three'

const {sin,cos,PI,min,max,abs}=Math
const sat=x=>min(1,max(0,x))
const lerp=(x,y,t)=>x+(y-x)*t
function ease(a,b,x){
  const q=sat((x-a)/(b-a))
  return q*q*(3-2*q)
}

// Opaque, hand-lit surfaces. Store even the little face details in the same
// index buffer so the number of feathers doesn't determine the draw count.
function surface(){
  const xyz=[],rgb=[],idx=[],c=new T.Color()
  function point(p,color,light=1){
    xyz.push(...p)
    c.setHex(color)
    rgb.push(c.r*light,c.g*light,c.b*light)
    return xyz.length/3-1
  }
  function strip(start,cols,rows){
    for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
      const a=start+j*cols+i,b=a+cols
      idx.push(a,b,a+1,b,b+1,a+1)
    }
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(idx)
    return g
  }
  function oval(x,y,z,w,h,d,color,tilt=0,n=14){
    const start=xyz.length/3,rows=n/2+1
    for(let j=0;j<rows;j++){
      const v=PI*j/(rows-1),b=-cos(v)
      for(let i=0;i<=n;i++){
        const a=cos(i*2*PI/n)*sin(v),q=sin(i*2*PI/n)*sin(v)
        point([x+w*a*cos(tilt)-h*b*sin(tilt),y+w*a*sin(tilt)+h*b*cos(tilt),z+d*q],color,
          .28+.55*max(0,.75*b-.2*a+.61*q)+.27*(1-abs(q)))
      }
    }
    strip(start,n+1,rows)
  }
  // A tapered tuft with a central fold and a slight curl at the tip.
  function tuft(a,b,width,color,rise=.016){
    const start=xyz.length/3,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
    for(const t of [0,.4,.79,1]){
      const curl=sin(t*PI),r=width*(.65*(1-t)+curl*.53)
      for(const f of [-1,0,1]){
        point([lerp(a[0],b[0],t)+f*r*dy/l,lerp(a[1],b[1],t)-f*r*dx/l,
          lerp(a[2],b[2],t)+curl*rise*(2-abs(f))],color,(f===0?1:f<0?.28:.55)*(.5+.68*curl))
      }
    }
    strip(start,3,4)
  }
  // Domed inset panels with a dark bevel, ordered around their centres.
  function panel(points,color,z,edge=.008){
    let x=0,y=0
    for(const p of points){x+=p[0];y+=p[1]}
    x/=points.length;y/=points.length
    const k=point([x,y,z],color,1.03)
    for(const s of [.88,1]){
      for(const [a,b] of points)point([lerp(x,a,s),lerp(y,b,s),z-edge*(s===1?1:.39)],
        s===1?0x261824:color,s===1?.95:.73+(b-y)*2.6)
    }
    const n=points.length
    for(let i=0;i<n;i++){
      const a=k+1+i,b=k+1+(i+1)%n
      idx.push(k,a,b,a,b,a+n,b,b+n,a+n)
    }
  }
  return {geometry,point,strip,oval,tuft,panel}
}

function plumage(){
  const g=surface()
  const ink=0x191626
  // One continuous cambered wing, followed by three overlapping feather
  // tracts. More span and less chord toward the outer flight feathers.
  function vertex(u,v,depth,color,light){
    const span=2.19*u+(.05+.098*u)*v
    return g.point([.16+span,
      .138+.093*sin(2*PI*u)+.13*u*u*u+(.295-.123*u)*(.2-v)+.071*sin(PI*v)+depth,
      .2-.36*u*u-(.76-.45*u*u*u)*v+depth*.63],color,light)
  }
  const start=vertex(0,-.03,-.03,ink,1)
  for(let j=0;j<=6;j++)for(let i=0;i<=24;i++){
    if(!j&&!i)continue
    vertex(i/24*.975,j/7-.03,-.04,ink,.67+.46*sin(i*.19))
  }
  g.strip(start,25,7)
  // The mantle wraps onto the underside, staying russet even in the
  // low-angle fly-by. Each tapered covert overlaps its neighbour.
  for(let i=0;i<22;i++){
    const u=(i+.48)/22,vary=sin(i*4.93)
    let first
    for(const t of [0,.2,.59,.82,1]){
      const w=.033*(1-.21*t)*min(1,4*(1-t))
      for(const side of [-1,-.1,.14,1]){
        const deep=sin(PI*t),light=(.74+.105*vary)*(1-.49*abs(side))
        const k=vertex(u+w*side+t*t*.042,-.143+(.65+.086*vary)*t,
          .072-.264*t-.042*deep+.043*abs(side)*deep,
          t===1?0x381c2c:t>.6?0x912839:0xd14c34,light*(1.18-.49*t))
        if(first===undefined)first=k
      }
    }
    g.strip(first,4,5)
  }
  for(const [layer,n,root,length,base,rim] of [
    [0,17,.23,.94,0x352c46,0x161425],
    [1,20,.008,.826,0xb23e31,0x421c29],
    [2,24,-.092,.596,0xcf5035,0x692333],
    [3,26,-.145,.344,0xe05d3f,0x882932]
  ]){
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,outer=u**3
      const wave=sin(i*32.9+layer*2.1)
      const tip=length*(1+.051*wave+.08*sin(u*PI))
      const sweep=(.017+.046*outer+.008*wave)*(1-.16*layer)
      const light=.78+.17*wave+.09*sin(i*.73)+.11*layer
      let first
      for(const t of [0,.23,.56,.8,.93,1]){
        const curve=sin(PI*t)
        const w=(.61+.22*curve)*min(1,(1-t)*4.2)/n
        for(const s of [-1,-.37,0,.12,1]){
          const ridge=1-abs(s),shade=s===0?1.18:s<0?.69:.89
          const color=s===-1||t===1?rim:base
          const k=vertex(u*(1-.025*layer)+s*w+sweep*t*t,
            root+tip*t+.057*abs(s)*curve,
            .024*layer+.016*ridge+.011*wave*t-.069*t*t*outer-.043*t*t,
            color,light*shade*(.54+.56*curve+.13*t))
          if(first===undefined)first=k
        }
      }
      g.strip(first,5,6)
    }
  }
  return g.geometry()
}

function bird(){
  const body=surface(),face=surface(),jaw=surface(),eyes=surface()
  body.oval(0,.018,-.074,.328,.31,.629,0x652333,0,22)
  body.oval(0,-.108,-.02,.286,.253,.489,0x282437,0,18)
  for(let j=-5;j<=5;j++){
    const u=j/5
    let first
    for(const t of [0,.52,.85,1])for(const side of [-1,0,1]){
      const k=body.point([u*(.09+.28*t)+side*.071*min(1,(1-t)*5),
        -.059-.14*t+.08*u*u+(.084-.036*abs(side))*sin(PI*t),
        -.42-(.73-.195*u*u)*t],abs(j)>3||t===1?0x252135:0x862738,side===0?1:.31)
      if(first===undefined)first=k
    }
    body.strip(first,3,4)
  }
  for(let row=0;row<4;row++)for(let j=0;j<19;j++){
    const a=j*2*PI/19+row*.172,x=sin(a),y=cos(a)
    const z=.145-row*.161,r=.343-.014*row*row
    body.tuft([x*r*.92,y*r*.91,z+.074],
      [x*(r+.021),y*(r+.031),z-.32+.045*sin(7.42*j)],.068,
      y<-.3?0x342639:j%3?0xa43b2e:0x8a2832,-.049)
  }
  // Collar, strong cheek line and distinct swept-back crest.
  face.oval(0,.025,.377,.326,.331,.287,0x54202a,0,24)
  for(let j=0;j<37;j++){
    const a=2*PI*j/37,x=sin(a),y=cos(a)
    const l=.37+.039*cos(j*15.42)+.108*max(y,0)**3
    face.tuft([x*.178,.043+y*.2,.53],[x*l,.046+y*l,.232+.077*sin(j*14.2)],
      .058,y<-.28?0x302538:j%3?0xaa382c:0x612537,.043)
  }
  for(let j=-5;j<=5;j++){
    const u=j/5
    face.tuft([.198*u,.193,.602-.04*u*u],[.36*u,.497-.178*u*u+.043*sin(6.72*j),.27],
      .048,j%3?0xe15538:0x602533,.034)
  }
  for(const s of [-1,1]){
    const reflect=pts=>pts.map(([x,y])=>[s*x,y])
    for(let j=0;j<6;j++)face.tuft([s*.192,.184-.051*j,.572],
      [s*(.315+.038*sin(j*4.8)),.214-.073*j,.434],.061,j%2?0xac3927:0x722031,.031)
    // Two ivory plates on either side of a black eye socket. Their bevels
    // break the continuous line where cheek, brow and nasal bridge meet.
    face.panel(reflect([[.02,.099],[.013,.248],[.19,.259],[.244,.245],[.2,.113],[.162,.067]]),
      0xeee5d7,.656,.028)
    face.panel(reflect([[.016,.078],[.088,.119],[.204,.122],[.222,.02],[.175,-.012],[.132,.008],[.036,-.026]]),
      0xe1d8ce,.674,.03)
    face.oval(s*.112,.116,.661,.088,.076,.031,0x65565c,s*.25,16)
    face.oval(s*.112,.116,.675,.078,.061,.03,0x0d0814,s*.25,16)
    face.panel(reflect([[.018,.123],[.046,.192],[.185,.21],[.178,.198],[.074,.166]]),0x302535,.691)
    eyes.oval(s*.102,.116,.703,.025,.025,.009,0xffbd15,0,14)
    eyes.oval(s*.102,.113,.713,.006,.008,.002,0x0d0710,0,8)
    eyes.oval(s*.108,.126,.712,.0047,.0047,.002,0xfffae1,0,8)
    face.tuft([s*.057,-.025,.659],[s*.244,-.093,.594],.038,0x8c3c31)
    face.tuft([s*.065,-.027,.631],[s*.206,-.14,.543],.05,0x68232b)
    face.tuft([s*.141,.065,.694],[s*.16,.026,.681],.0043,0x413134,.001)
  }
  face.panel([[-.081,.249],[0,.266],[.081,.249],[.062,.161],[.043,.121],[0,.103],[-.043,.121],[-.062,.161]],
    0xfff2df,.702,.021)
  face.panel([[-.059,.086],[.059,.086],[.069,.001],[.033,-.028],[-.033,-.028],[-.069,.001]],
    0xefe4d5,.714,.024)
  face.tuft([-.062,.232,.701],[.055,.222,.707],.0033,0x3c3433,.001)
  face.oval(0,-.099,.589,.16,.095,.052,0x160918,0,18)
  jaw.oval(0,-.14,.596,.146,.054,.055,0x742531)
  jaw.oval(0,-.12,.644,.091,.025,.013,0x994352)
  for(let j=-3;j<=3;j++){
    const x=.032*j,k=j*j/9
    for(const row of [0,1]){
      const y=(row?-.129:-.039)+.019*k,h=row?.028:.032+(abs(j)===2?.013:0)
      const dy=row?h:-h,w=.0153
      ;(row?jaw:face).panel([[x-w,y],[x+w,y],[x+.78*w,y+dy],[x-.82*w,y+dy]],
        row?0xd6bdac:0xffebd0,.67-.034*k,.0065)
    }
  }
  return [body,face,jaw,eyes].map(g=>g.geometry())
}

// Camera-independent branching discharges. A narrow white core and a
// broader violet falloff share a single dynamic ribbon mesh.
function lightning(parent){
  const steps=20,lanes=3,count=2*lanes*(steps+1)*6
  const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  const g=surface()
  for(let j=0;j<2*lanes;j++){
    for(let i=0;i<=steps;i++){
      for(const c of [0,0x8f36ec,0xffe9ff,0xffe9ff,0x8f36ec,0])
        g.point([0,0,0],c,i===0||i===steps?.075:1)
    }
    g.strip(j*(steps+1)*6,6,steps+1)
  }
  const geo=g.geometry()
  geo.setAttribute('position',pos)
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,forceSinglePass:true})
  const mesh=new T.Mesh(geo,mat)
  mesh.frustumCulled=false
  mesh.renderOrder=4
  parent.add(mesh)
  const bands=[-1,-.3,-.089,.089,.3,1]
  return (t,cheap,k,pose)=>{
    mesh.visible=k>.025
    if(!mesh.visible)return
    const frame=Math.floor(t*(cheap?24:40))
    mat.opacity=k*(.82+.17*sin(frame*2.48))
    let index=0
    for(let lane=0;lane<(cheap?2:lanes);lane++)for(const s of [-1,1]){
      const seed=frame*8.79+lane*15.07+14.22*s
      for(let i=0;i<=steps;i++){
        const v=i/steps,amp=sin(v*PI),a=seed+v*11.7
        const u=lane===0?v:lane===1?.07+.62*v:.55+.37*v
        const x=.2+u*2.22+amp*.04*sin(i*34.52+seed)
        const y=.16+.09*sin(u*PI*2)+amp*(.13*sin(a)+.072*sin(i*14.1+seed))-
          (lane===1?.37*amp:lane===2?-.27*amp:0)
        const z=.472-.31*u*u+.077*cos(a)+amp*.091
        const r=(lane===0?.103:.055)*(.43+.72*amp)*(.87+.13*sin(seed+i))
        const px=pose.x(x)*s,py=y+pose.y(x),pz=z+pose.z(x)
        for(const b of bands)pos.setXYZ(index++,px,py+b*r,pz+r*b*.46)
      }
    }
    pos.needsUpdate=true
    geo.setDrawRange(0,index/6/(steps+1)*steps*30)
  }
}

export function nue(parent){
  const root=new T.Group()
  root.name='Nue'
  parent.add(root)
  const shell=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  const [body,face,jaw,eyes]=bird().map(g=>new T.Mesh(g,shell))
  root.add(body,face)
  face.add(jaw,eyes)
  const iris=shell.clone()
  eyes.material=iris
  const wing=plumage(),p=wing.attributes.position
  p.setUsage(T.DynamicDrawUsage)
  const neutral=p.array.slice()
  wing.boundingSphere=new T.Sphere(new T.Vector3(1,0,0),2.6)
  const left=new T.Mesh(wing,shell),right=new T.Mesh(wing,shell)
  left.scale.x=-1
  root.add(left,right)
  const arc=lightning(root)
  // Bending follows the humerus, wrist and primaries in succession. The
  // same deformation drives both the shared left/right mesh and the arcs.
  let ax,ay,az,bx,by,bz,cx,cy,cz
  const pose={
    x:x=>.16+(x-.16)*ax+max(x-.82,0)*bx+max(x-1.54,0)*cx,
    y:x=>(x-.16)*ay+max(x-.82,0)*by+max(x-1.54,0)*cy,
    z:x=>(x-.16)*az+max(x-.82,0)*bz+max(x-1.54,0)*cz
  }
  return (time,cheap=false)=>{
    const t=sat(time),open=ease(.025,.25,t),dive=ease(.438,.566,t),vanish=ease(.885,.974,t)
    const k=ease(.102,.31,t)*(1-ease(.833,.941,t))
    const beat=t*PI*6.2-.54,fold=1-open+vanish
    const a=.138+.51*(1-open)+.31*sin(beat)+.22*ease(.372,.443,t)-.49*dive
    const b=.26*sin(beat-.78)+.56*(1-open)+.095-.16*dive
    const c=.4*sin(beat-1.32)+.08+.19*dive
    const sweep=.31*dive+.95*fold
    ax=cos(a)*cos(sweep*.5);ay=sin(a);az=-cos(a)*sin(sweep*.5)
    const wx=cos(b)*cos(sweep),wy=sin(b),wz=-cos(b)*sin(sweep)
    bx=wx-ax;by=wy-ay;bz=wz-az
    cx=cos(c)*cos(sweep*1.26)-wx;cy=sin(c)-wy;cz=-cos(c)*sin(sweep*1.26)-wz
    for(let i=0;i<p.count;i++){
      const j=3*i,x=neutral[j]
      p.setXYZ(i,pose.x(x),neutral[j+1]+pose.y(x),neutral[j+2]+pose.z(x))
    }
    p.needsUpdate=true
    root.scale.setScalar(.004+.996*ease(0,.092,t)*(1-vanish))
    root.rotation.x=.15*(1-open)+.112*dive-.048*sin(beat)
    root.rotation.z=.079*sin(t*PI*3.3)*dive
    face.rotation.x=-.087*dive-.083*sin(beat+.5)
    face.rotation.z=-.68*root.rotation.z
    jaw.position.y=.048-.059*ease(.24,.45,t)+.024*ease(.65,.76,t)+.005*sin(t*35)
    iris.color.setScalar(.058+1.65*max(1-ease(.13,.24,t),ease(.34,.467,t)))
    arc(t,cheap,k,pose)
  }
}
