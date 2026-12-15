// A low, laterally spreading maple. The branching habit is organized in
// layered fans with light coming through between them. Leaflets have
// toothed lobes, red petioles and midribs. Only the last fork sits on a card.
import * as T from 'three'
import {rng} from './space.js'
const {PI,sin,cos,hypot,sqrt,floor,pow,min,max,abs,atan2}=Math,tau=PI*2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
let foliage
function leaves(){
 if(typeof window==='undefined')return null
 const c=document.createElement('canvas'),q=c.getContext('2d')
 const r=rng(994)
 c.width=c.height=1024
 function line(x,y,u,v,w,h){
   q.beginPath();q.moveTo(x,y);q.lineTo(u,v)
   q.lineWidth=w;q.strokeStyle=h;q.stroke()
 }
 function leaf(x,y,ang,k,tone){
   q.save();q.translate(x,y);q.rotate(ang);q.scale(k*.74,k)
   line(0,0,0,-14,1.64,'#b4946f')
   q.translate(0,-12)
   let dark=tone*(.63+.135*r())
   let fill=q.createLinearGradient(-14,0,11,-24)
   fill.addColorStop(0,'rgb('+dark+','+(dark*.932)+','+(dark*.773)+')')
   fill.addColorStop(.46,'rgb('+tone+','+(tone*.964)+','+(tone*.925)+')')
   fill.addColorStop(1,'rgb('+(tone*1.11)+','+(tone*1.207)+','+(tone*1.099)+')')
   let last=[0,0],vs=[]
   q.beginPath();q.moveTo(0,0)
   for(let j=-3;j<=3;j++){
     const a=.629*j+.066*r(),L=(34-abs(j)*6.4)*(.819+.298*r())
     const xy=(d,e)=>[sin(a)*d+cos(a)*e,-cos(a)*d+sin(a)*e]
     const l=L/30
     q.lineTo(...xy(8,-2.08))
     for(let v of [[11,-4.9],[11.6,-3.5],[14,-5.1],[14.3,-3.3],[17,-4.7],[17.4,-3.1],[20,-3.5],[19.9,-2.3],[23,-2.7],[22.6,-1.99],[30,0],[21,2.5],[22,3.3],[18.9,2.6],[18.6,4.3],[16,3.5],[16.5,4.9],[14,3],[13.4,4.7],[10,2.7]])q.lineTo(...xy(v[0]*l,v[1]*l))
     vs.push(xy(L*.818,0))
   }
   q.lineTo(0,0);q.closePath();q.fillStyle=fill;q.fill()
   for(let v of vs)line(0,0,...v,.62,'#fff4c686')
   q.restore()
 }
 for(let slot=0;slot<4;slot++){
   q.save();q.translate(256+(slot%2)*512,475+floor(slot/2)*512)
   const groups=[]
   let sx=(r()-.5)*109
   const point=t=>[sx*t*t-23*t,-422*t]
   for(let j=0;j<9;j++)line(...point(j/9),...point((j+1)/9),4.3-j*.41,'#976d50')
   for(let j=0;j<16;j++){
      let t=.058+j*.049+r()*.058,a=j%2?1:-1
      if(slot===2&&j%3===1)continue
      let [x,y]=point(t),L=(184-116*pow(t,1.95))*(.623+.45*r())
      let u=max(-183,min(184,x+a*L)),v=y-77-r()*69
      if(v< -404)v=-404
      let b=x*.493+u*.507,c=y*.61+v*.39
      line(x,y,b,c,2.14,'#99734f');line(b,c,u,v,1.37,'#ad8464')
      let n=7+floor(r()*4)
      for(let i=0;i<n;i++){
        const k=.142+i*.824/n,d=i%2?1:-1
        const xx=(1-k)*x+u*k, yy=y*(1-k)+v*k
        let aa=atan2(u-x,y-v)+d*(.491+1.123*r())
        let X=xx+sin(aa)*(r()*27+11),Y=yy-cos(aa)*(r()*29+12)
        if(abs(X)>203||Y< -416)continue
        line(xx,yy,X,Y,1.3,'#af7654')
        for(let k=0;k<2;k++)groups.push([X,Y,aa+(k?1:-1)*(.332+r()*.91),.434+.574*r(),113+116*r()-Y*.042])
      }
   }
   for(let args of groups)leaf(...args)
   q.restore()
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.generateMipmaps=true
 return tex
}

export function maples(c,owned,skeleton,clock){
 let mat,bark
 function init(){
   foliage??=leaves()
   bark=c.mat('bark',0x494336)
   mat=new T.MeshLambertMaterial({map:foliage,side:T.DoubleSide,vertexColors:true,alphaTest:.357,emissive:0x090401})
   mat.shadowSide=T.DoubleSide
   mat.name='Acer palmatum'
   mat.userData.canopy=true
   owned.push(mat)
   mat.onBeforeCompile=s=>{
    s.uniforms.mTime=clock
    s.vertexShader='uniform float mTime; varying float mEdge;\n'+s.vertexShader
     .replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 R = position;
      float wiggle = sin(mTime*1.731 + 1.06*R.y + dot(R.xz,vec2(1.563,.214)));
      float flank = cos(mTime*1.131 + dot(R.xz,vec2(.534,.931)));
      mEdge=fract(uv.y*2.);
      transformed += (.24+.71*mEdge)*vec3(.049*flank,.024*wiggle,.019*flank)*smoothstep(.7,3.51,R.y);
     `)
    s.fragmentShader='varying float mEdge;\n'+s.fragmentShader
     .replace('#include <opaque_fragment>',`
       float mCover=smoothstep(.173,.893, mEdge);
       float mBack=max(0.,1.-abs(dot(normal,normalize(vViewPosition))));
       outgoingLight+=diffuseColor.rgb*vec3(.322,.186,.111)*(.279+mCover*.538+mBack*.744);
       #include <opaque_fragment>`)
   }
   mat.customProgramCacheKey=()=>'Yoshida / Acer 01'
 }

 return function acer(X,Y,Z,h,seed,amber=false){
   if(!mat)init()
   const r=rng((seed*65537+X*347.36+Z*253.264)|0)
   const root=skeleton(),leafP=[],N=[],I=[],uv=[],C=[]
   const thick=min(.31,.024*h),phi=tau*r(),S=sin(phi),D=cos(phi)
   const right=(d,a)=>V(d*sin(a),0,d*cos(a))
   const palette=amber?[0xc0813a,0x9e5b21,0xd89f37,0xcf7025,0x718340]:[0xba4429,0xc3531c,0xb72621,0x942d1e,0xbc641f]
   const shade=new T.Color(palette[floor(r()*4)]),sun=new T.Color(palette[floor(r()*4)])
   const umber=new T.Color(0x96552c)
   function fan(v,a,w,slope,k,frost){
      const R=right(1,a+PI/2),F=right(cos(slope),a);F.y=sin(slope)
      const slot=floor(r()*4),dx=slot%2,dy=floor(slot/2)
      const m=leafP.length/3
      const back=V(v.x/h,.46+k*.327,v.z/h).normalize()
      let phase=r()-.5
      for(let j=0;j<3;j++){
        let t=j*.5
        for(let i of [-1,1]){
          let p=v.clone().addScaledVector(F,w*(t-.051)).addScaledVector(R,(i*.489+phase*t*.417)*w)
          p.y+=w*(.174*t-.257*t*t+.097*i*phase)
          leafP.push(p.x,p.y,p.z)
          const n=back.clone().addScaledVector(F,(t-.368)*.758).addScaledVector(R,.514*i)
          n.y+=.095*t;n.normalize();N.push(n.x,n.y,n.z)
          let col=shade.clone().lerp(sun,.617*t+.301*k).lerp(umber,.22*phase+.124)
          col.multiplyScalar((.72+1.343*k+t*.938)*frost*(.868+.279*r()))
          col.g*=.746+.294*t+.777*r()
          C.push(col.r,col.g,col.b)
          uv.push((dx+.5+i*.497)*.5,1-(dy+.993-.989*t)*.5)
        }
        if(j>0){let l=m+j*2;I.push(l-2,l-1,l,l-1,l+1,l)}
      }
   }
   // Exposed root flare then a curled trunk divided from two offsets.
   let bend=V(S*.208,.091,D*.206),toe=V(0,-.114,0)
   const hip=V(S*.133,h*.174,D*.121)
   const shoulder=V(S*.334,h*.281,D*.175)
   root.rod([toe,bend.multiplyScalar(.234),hip,shoulder],[1.663*thick,1.354*thick,thick*.946,thick*.781],9)
   for(let k=0;k<7;k++){
      let theta=phi+k*2.388
      let q=right(thick*(1.135+r()*.472),theta);q.y=.038
      let b=right(thick*(2.34+r()*.877),theta+.114);b.y=-.081
      root.rod([toe.clone().add(V(0,.411,0)),q,b],[thick*.798,thick*.692,.014],5)
   }
   const stems=4
   for(let j=0;j<stems;j++){
      const u=j/stems,a=phi+2.38*j+.117*r()
      let loft=j===0?.134:r()*.112-.036,reach=h*(j===0?.052:.195+.126*r())
      let origin=j===0||j===1?shoulder:hip
      const mid=right(reach*.524,a+.119).add(origin);mid.y=h*(.367+loft*.5)
      const elbow=right(reach*.631,a-.261).add(origin);elbow.y=h*(.517+loft*.72)
      const tip=right(reach,a+.085).add(origin);tip.y=h*(.724+loft)
      let W=thick*(j===0?.622:.47)
      root.rod([origin,mid,elbow,tip],[W,W*.748,W*.479,.017],6)
      // Shoots follow the stem but split into alternating, inclined planes.
      for(let k=0;k<5;k++){
        const m=(k+.15)*.2
        const theta=a+(k%2?1:-1)*(.411+1.163*r())
        let base=k<2?mid.clone().lerp(elbow,m*1.627):elbow.clone().lerp(tip,(m-.407)*1.736)
        const d=h*(.176+r()*.124-.12*m)
        let soft=right(d*.53,theta+.097).add(base)
        soft.y+=h*(.065+.092*r())
        let end=right(d,theta-.177).add(base)
        end.y+=h*(.063+.115*r())
        let w0=(1-m*.571)*W*.472
        root.rod([base,soft,end],[w0,w0*.579,.008],4)
        const lum=.762+r()*.612
        for(let z=-2;z<=2;z++){
          let m0=z*.511,ad=theta+m0*(.883+r()*.636)
          let p=soft.clone().lerp(end,z===0?.951:.644-.273*abs(m0))
          const gain=h*(.158+r()*.105)*(k===4?.759:1.)
          const joint=p.clone().addScaledVector(right(1,ad),gain*.187)
          joint.y+=.114+gain*.132*r()
          if(z)root.rod([p,joint],[max(.008,w0*.572),.006],3)
          const dip=-.22+r()*.829+(k===4?.52:0)
          fan(joint,ad,gain,dip,m,lum)
          if(abs(z)<2)fan(joint,ad+(r()-.5)*1.328,gain*.881,dip+.707,m,lum*.93)
        }
      }
   }
   const g=new T.BufferGeometry()
   for(let [k,v,n] of [['position',leafP,3],['normal',N,3],['uv',uv,2],['color',C,3]])
     g.setAttribute(k,new T.Float32BufferAttribute(v,n))
   g.setIndex(I)
   c.mesh(root.finish(),bark,X,Y,Z)
   c.mesh(g,mat,X,Y,Z)
   c.contact(X,Y,Z,h*.356,h*.332)
 }
}
