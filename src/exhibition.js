// Faculty of Letters exhibition hall, a registered cultural property.
// The two wings share the original shallow L-shaped footprint (#533).
// A long side elevation, elliptical end lunettes, and an iron entrance
// porch connect the museum to the tree-lined north approach.
import * as T from 'three'
import {rng} from './space.js'
import {dressed} from './cladding.js'
import {archHead,archStones,cutSection} from './vault.js'
import {kawara} from './kawara.js'
const {PI,sin,cos,hypot,atan2,abs,acos,asin,sqrt,max,min,round}=Math,Q=PI*.5,both=[-1,1]
const mint=0x80967f,tea=0x626f57,pale=0xddd6c6,cream=0xe7e4dc,shadow=0x5a554e
const metal=0x4e7166,ore=0x5f837b,patina=0x84a999
const shade=0x4b4842,roof=0x434848
export function exhibition(c,t){
 const {frame,ash,marble,slate,lights,brass,oak,granite,tree,lawn,glass,kit,bikes,owned,fabric,occlude,paving}=t
 const r=rng(35533)
 const H=10.277,W=37.819,D=10.816,N=49.922,b=11.458
 const F=frame(-107.79,-212.135,.037834)
 const E=F.sub(W/2,-N/2,Q),face=f=>fabric.wall(...f.p(0,0),f.a)
 const skin='cutgrain',tone=0xc3b49e
 const plaster=dressed('cutgrain',0xc1b4a1)||c.mat('plaster',0xc6b6a3)
 if(plaster.userData.relief)owned.push(plaster)
 const paleStone=c.mat('stone',0xc6baa5),pewter=c.mat('concrete',0x8c8982)
 const plate=c.mat('concrete',0xd8d4ca),shale=c.mat('concrete',0x877e72)
 // Opaque partition well inside the reveals, including the east corner.
 function core(x,z,w,d){
  F.b(x,H*.49,z,w-.697,H*.979,d-.697,shade)
  F.bl(x,z,w,d)
  occlude(F,x,.082,z,w+2.802,d+2.461,true)
 }
 core(0,-D/2,W,D)
 core((W-b)/2,-(N+D)/2,b,N-D)
 c.outline([[-W/2,0],[W/2,0],[W/2,-N],[W/2-b,-N],[W/2-b,-D],[-W/2,-D]].map(p=>F.p(...p)),'#c7baa0')
 const opt={hip:5.297,curve:.008,bend:1.016,segments:4,tile:0x55585c,cap:0x45484e,wood:shade,pitch:.287}
 kawara(c,F.sub(0,-D/2),W+.572,D+.781,H+.165,2.716,opt)
 kawara(c,E.sub(0,-b/2),N+.745,b+.708,H+.147,2.801,opt)
 function bead(g,a,b,w,m=plate,d=.112){
   let [x,y,z]=a,[u,v]=b
   g.b((x+u)/2,(y+v)/2,z,hypot(x-u,y-v)+.011,w,d,m,0,atan2(v-y,u-x))
 }
 function coursing(g,l,u,y,Y,col=tone){
   if(u-l<.007||Y-y<.007)return
   g.panel(l,u,y,Y,-.023,skin,col,.793,1)
   const step=.453
   for(let j=Math.floor((y-1.016)/step);j*step+1.015<Y;j++){
     let a=max(y,1.016+j*step),v=min(Y,1.016+(j+1)*step-.014)
     if(v-a>.004)g.band(l,u,a,v,-.024,.008,skin,col,.999,false)
   }
 }
 function plinth(g,l,u){
  const n=max(1,round((u-l)/1.299))
  g.panel(l,u,0,1.033,.025,'basalt',0x776d63)
  for(let row=0;row<2;row++)for(let j=0;j<=n;j++){
    let stride=(u-l)/n,offset=row?.5:0
    let a=l+max(0,j-offset)*stride,v=l+min(n,j+1-offset)*stride
    g.band(a+.009,v-.009,row*.493+.024,(row+1)*.493+.013,.024,.11,'basalt',j%2?0x9b9182:0x928876,.927)
  }
  g.band(l,u,1.002,1.087,-.016,.144,skin,0xb3a895,.909)
 }
 // The first floor has square lintels. At the upper level there is a
 // shallow segmental arch, rather than a semicircle over a flat card.
 function opening(g,w,y,h,upper,types=0){
   let v=face(g),l=-w/2,u=w/2,d=-.23
   const ornament=types===2,n=ornament?3:w<1.12?1:2
   const rise=upper&&!types?.244:0
   if(rise){
    const a=archHead(c,g,0,h,-.113,w,rise,h+rise+.333,.281,plaster,13)
    archStones(c,g,a,.037,.143,.111,[paleStone,plaster],9,[0,.421,.183,plate])
    for(let j=-6;j<=6;j++){
      const x=w*j/13,a0=rise*(1.-(x/u)**2)
      g.b(x,h+a0,d+.044,w/13+.003,.044,.074,mint,0,-2*rise*x/(u*u))
    }
   }
   const back=d-.042,topY=h+rise
   v.flat(l,u,y,d-.003,.074,skin,0xcbc1af,true,.721,.947)
   if(!rise)v.flat(l,u,h,d-.011,.074,skin,0xa89679,false,.471,.729)
   v.side(l,y,h,back,.031,skin,tone,true,.954,.546)
   v.side(u,y,h,back,.031,skin,tone,false,.771,.953)
   v.panel(l,u,y,topY,back,'alloy',0x303631)
   const m0=new T.Color().setRGB(.156+r()*.319,.196+.198*r(),.71+r()*.279)
   v.pane(l+.036,u-.036,y+.052,topY-.033,d,fabric.room,m0)
   v.band(l-.121,u+.121,y-.134,y-.026,-.036,.227,skin,0xcabfae,.951)
   v.band(l-.133,u+.133,y-.038,y+.019,-.039,.216,skin,0xe0d5c2)
   const cross=h-(rise?.481:.646)
   for(let j=0;j<=n;j++){
    let x=(j/n-.5)*(w-.079),top=h+rise*(1.-(x/u)**2)
    v.band(x-.042,x+.042,y,top,d-.009,d+.083,'alloy',mint)
    if(j<n){
      let x0=x+(w-.079)/n*.5
      v.band(x0-.021,x0+.021,y+.029,cross,d,d+.045,'alloy',mint)
      if(ornament)for(let h0 of both)bead(g,[x0+h0*.299,cross+.046,d+.034],[x0-h0*.299,h-.062],.038,mint,.061)
    }
   }
   v.band(l,u,y,y+.074,d,d+.072,'alloy',mint)
   v.band(l,u,cross-.041,cross+.041,d,d+.088,'alloy',mint)
   if(!rise)v.band(l,u,h-.056,h,d,d+.071,'alloy',mint)
   for(let j=1;j<3;j++)v.band(l,u,y+(cross-y)*j/3-.008,y+(cross-y)*j/3+.008,d,d+.022,'alloy',0x9fafa2,.737)
   for(let x of [l,u]){
    v.band(x-.065,x+.065,y-.101,h,.019,.071,skin,0xc1b6a6,.933)
    v.band(x-.058,x+.058,y-.417,y-.134,.016,.058,skin,0xbeb09c,.913)
   }
 }
 function bay(f,w,span=1.649,type=0){
   const p=face(f)
   const hi=type===1?8.697:type===2?8.893:8.597
   const mid=type===2?2.463:span
   for(let s of both){
    let l=s>0?mid/2:-w*.5,u=s>0?w*.5:-mid/2
    coursing(p,l,u,1.048,9.756)
    if(type!==1){
     p.band(s*(mid*.5+.092)-.04,s*(mid*.5+.092)+.04,1.252,hi+.036,.004,.064,skin,0xccbfad,.971)
    }
   }
   plinth(p,-w*.5,w*.5)
   p.panel(-mid/2,mid/2,1.076,1.491,.018,skin,tone,.92)
   opening(f,mid,1.487,4.004,false,type)
   p.panel(-mid*.5,mid*.5,4.002,5.941,.01,skin,tone)
   p.band(-mid*.5-.012,mid*.5+.012,4.009,4.183,-.039,.067,skin,0xd2c7b6,.91)
   if(type!==1){
    // Flat relief panel with the stepped lower returns of the original.
    p.band(-mid*.484,mid*.484,4.669,5.737,.013,.119,skin,0xbcae9a)
    for(let s of both){
     let x=mid*.408*s
     p.band(x-mid*.076,x+mid*.076,4.496,4.67,.014,.119,skin,0xbcae9a)
    }
    p.panel(-.066,.066,4.441,4.494,.034,'alloy',shade)
   }
   opening(f,mid,5.94,hi,true,type)
   coursing(p,-mid/2,mid/2,hi+(type?0:.553),9.754)
   p.band(-w*.5,w*.5,9.748,10.244,-.187,.08,skin,0xb4a896,.873)
 }
 // Toothed eaves with metal weather caps.
 function ledge(g,x,w,y,z=.132){
  let n=max(1,round(w/.333)),step=w/n
  g.b(x,y+.069,z,w,.165,.466,plate)
  g.b(x,y+.171,z+.041,w+.021,.063,.519,roof)
  g.b(x,y-.024,z,w-.023,.041,.419,pewter)
  for(let j=0;j<n;j++)g.b(x+(j+.5)*step-w/2,y-.136,z-.041,.148,.232,.257,plaster)
 }
 function lunette(f,main=false){
   const cy=main?10.219:10.331,rx=main?.926:1.085,ry=main?.847:.611
   let a=main?3.519:3.014,h=main?2.133:1.697
   const high=u=>H-.013+(main?h*(1-(u/a)**2):h*(1-abs(u/a)))
   let cap=[[a,9.175],[-a,9.175]]
   for(let i=0;i<=26;i++){
    let u=a*(i/13-1)
    cap.push([u,high(u)])
   }
   let shape=new T.Shape(cap.map(p=>new T.Vector2(...p)))
   const hole=new T.Path()
   hole.absellipse(0,cy,rx,ry,0,PI*2,false)
   shape.holes.push(hole)
   let geo=new T.ExtrudeGeometry(shape,{depth:.476,steps:1,bevelEnabled:false,curveSegments:28})
   c.mesh(geo,plaster,...f.v(0,0,-.137),f.a)
   // The curved section is backed with recessed glazing. Individual
   // muntins meet the boundary of the ellipse instead of protruding.
   let win=new T.CircleGeometry(1,48).scale(rx+.03,ry+.025,1)
   c.mesh(win,glass[3],...f.v(0,cy,.064),f.a)
   for(let j=0;j<40;j++){
    let t=j*PI/20,l=(j+1)*PI/20
    bead(f,[rx*cos(t),cy+ry*sin(t),.338],[rx*cos(l),cy+ry*sin(l)],.105,plate,.128)
    bead(f,[rx*.954*cos(t),cy+ry*.954*sin(t),.126],[rx*.954*cos(l),cy+ry*.954*sin(l)],.047,mint,.067)
   }
   for(let u of both)for(let k of [-2,-1,0,1,2]){
    let d=k*.421,A=1/rx**2+1/ry**2,B=2*d*u/ry**2,C=d*d/ry**2-1
    const t=sqrt(max(0,B*B-4*A*C)),x=(-B-t)/(2*A),y=(-B+t)/(2*A)
    if(y-x<.072)continue
    bead(f,[x,cy+u*x+d,.119],[y,cy+u*y+d],.033,0xb7c1b4,.038)
   }
   for(let s of both){
    const w=main?1.699:1.459
    ledge(f,s*(a-w/2+.11),w,H+.015,.449)
    const x=s*(a-.822)
    f.b(x,9.394,.212,1.451,.446,.276,plaster)
    f.b(x,9.185,.218,1.548,.106,.323,plate)
    f.b(x,8.652,.128,.588,1.077,.131,plaster)
    for(let m of both)f.b(x+m*.293,8.629,.212,.065,1.223,.088,plate)
    f.b(x,8.094,.196,.373,.086,.111,plaster)
   }
   const n=main?32:2
   for(let j=0;j<n;j++){
    let x=(2*j/n-1)*a,u=x+a*2/n
    for(let [z,y,r,m,d] of [[.201,0,.184,plate,.536],[.236,.111,.079,pewter,.591],[.254,.179,.077,cream,.607],[.263,.229,.039,roof,.631]]){
     bead(f,[x,high(x)+y,z],[u,high(u)+y],r,m,d)
    }
   }
   for(let i=-9;i<=9;i++){
    let x=i*.291
    f.b(x,high(x)-.241,.323,.153,.251,.228,plaster,0,main?-2*x*h/(a*a):-Math.sign(x)*atan2(h,a))
   }
   if(main){
    // Stepped parapet behind the pediment, and a profiled central console.
    for(let [w,h,k] of [[6.112,11.877,1.616],[4.619,12.68,1.882]]){
     f.b(0,h-k/2,-.127,w,k,.408,plaster)
     f.b(0,h,-.114,w+.175,.187,.568,cream)
     f.b(0,h+.102,-.105,w+.213,.073,.622,pewter)
    }
    cutSection(c,f,[[-.142,8.937],[.142,8.937],[.291,9.848],[-.291,9.848]],.389,.301,paleStone)
    for(let [h,w] of [[9.858,.651],[9.942,.708]])f.b(0,h,.408,w,.082,.362,plate)
    for(let s of both)bead(f,[s*.292,9.533,.421],[s*1.572,9.195],.065,paleStone,.094)
   }else{
    f.b(0,H+.08,-.149,a*2-.293,.541,.247,plaster)
    for(let s of both)f.b(s*1.958,11.662,-.341,.438,.955,.391,plate)
   }
 }
 const wing=(g,start,end,count,front=true)=>{
   let d=(end-start)/count
   for(let j=0;j<count;j++)bay(g.sub(start+(j+.5)*d,0),d,front?1.757:1.529,0)
   ledge(g,(start+end)*.5,end-start,H)
 }
 // A projecting centre bay between two flanking slit windows repeats
 // on the short corner risalits. Top and bottom windows share the same jamb.
 function terminal(g){
   bay(g,3.487,2.449,2)
   for(let s of both)bay(g.sub(s*2.515,0),1.545,.799,1)
   lunette(g)
   for(let s of both){
    g.cy(s*3.273,5.106,.161,.077,.077,10.19,0x574f4c,8)
    for(let i=0;i<4;i++)g.b(s*3.265,1.483+i*2.461,.089,.183,.048,.195,shade)
   }
 }
 const corner=W/2-3.287
 // Central portal. The doorway is recessed below a stone arch and a
 // double row of dark green casements.
 const mid=F.sub(0,.282),left=F.sub(-corner,.152),right=F.sub(corner,.152)
 for(let s of both){
   let x0=s<0?-corner+3.287:3.452,x1=s<0?-3.452:corner-3.287
   wing(F,x0,x1,3)
   terminal(s<0?left:right)
   let g=face(mid)
   let a=s<0?-3.452:1.25,b=s<0?-1.25:3.452
   coursing(g,a,b,1.034,9.868)
   plinth(g,a,b)
   mid.b(3.412*s,5.111,-.145,.12,10.225,.322,plaster)
   mid.cy(3.461*s,5.135,.152,.084,.085,10.242,0x5b544e,9)
   mid.b(2.574*s,8.689,.133,.622,1.414,.164,plaster)
   mid.b(2.576*s,9.09,.144,1.429,.078,.251,paleStone)
   F.b(s*(corner-3.296),5.131,.051,.121,10.254,.222,plaster)
 }
 let g=face(mid)
 const arch=archHead(c,mid,0,2.843,-.12,2.482,.316,3.693,.287,plaster)
 archStones(c,mid,arch,.018,.253,.116,[plaster],9,[0,.522,.234,paleStone])
 coursing(g,-1.252,1.252,3.691,5.688)
 opening(mid,2.497,5.702,8.872,true,2)
 mid.b(0,8.987,-.047,2.508,.247,.143,plaster)
 lunette(mid,true)
 mid.b(0,1.747,-.272,2.496,2.911,.104,glass[1])
 mid.b(0,.262,-.091,2.616,.19,.59,granite)
 mid.b(0,1.383,-.122,2.431,2.094,.133,tea)
 mid.b(0,2.486,-.089,2.533,.129,.151,mint)
 for(let s of both){
   let v=mid.sub(s*.591,-.039)
   v.b(0,1.402,.004,1.141,2.041,.068,0x7a8e5e)
   for(let y of [.683,1.126,2.087])v.b(0,y,.043,.931,.318,.041,0x708557)
   for(let x of [-.24,.24])v.b(x,1.597,.046,.425,.394,.035,0x667951)
   v.b(s*.543,1.401,.106,.076,2.055,.112,0x859763)
   v.b(-s*.441,1.251,.102,.04,.202,.06,brass)
   mid.b(s*1.271,1.573,-.143,.077,2.659,.377,paleStone)
   mid.b(s*1.168,1.54,.011,.137,2.59,.146,0x91a878)
   for(let x of [.398,.834])mid.b(s*x,2.794,-.109,.056,.579,.067,mint)
 }
 mid.b(0,2.819,-.093,.048,.611,.081,mint)
 mid.b(1.819,1.991,.112,.819,.403,.072,0x3c3025)
 mid.text('京都大学\n文学部陳列館',1.82,1.993,.164,.707,.288,'#f7d691')
 mid.b(1.883,1.435,.097,.459,.323,.051,0xe6e1d0)
 mid.text('23',1.84,1.443,.133,.273,.208,'#bc7e38')
 mid.b(-1.743,1.884,.066,.278,.279,.081,0x3f7368)
 mid.text('文',-1.746,1.889,.118,.192,.195,'#f5e9c7')
 // Tree-lined return of the L in the direction of Imadegawa.
 for(let s of both)terminal(E.sub(s*(N/2-3.287),.151))
 wing(E,-N*.5+6.574,N*.5-6.574,11)
 const northEnd=E.sub(N/2,-b/2,Q)
 wing(northEnd,-b/2,b/2,3,false)
 const court=E.sub(D/2,-b,PI)
 wing(court,-(N-D)*.5,(N-D)*.5,11,false)
 const inner=F.sub(-b/2,-D,PI)
 wing(inner,-(W-b)*.5,(W-b)*.5,7,false)
 wing(F.sub(-W/2,-D/2,-Q),-D/2,D/2,3,false)

 // Wrought-iron porch. Each face of each bracket lies in its own plane.
 const J=mid.sub(0,2.149)
 const fl=paving.flags||ash
 J.b(0,.093,.08,5.837,.104,4.869,fl)
 J.b(0,.121,2.49,6.03,.036,.301,plate)
 J.b(0,.171,-2.04,3.117,.117,.514,paleStone)
 J.b(0,.181,-2.151,2.752,.194,.459,plate)
 const copper=c.mat('copper',0x5c8074)
 const P=2.184,Z=2.012
 const curl=(f,x,y,rx,ry,z,s=1,m=ore,start=0,end=2*PI,n=13,taper=0,rr=.016)=>{
    let prev
    for(let i=0;i<=n;i++){
      const a=start+(end-start)*i/n,k=1-taper*i/n
      let v=[x+s*k*rx*cos(a),y+k*ry*sin(a),z]
      if(i)f.beam(prev,v,rr,m,5)
      prev=v
    }
 }
 function brace(f,s=1){
   f.b(.655*s,3.961,.009,1.191,.067,.103,metal)
   f.b(.068*s,3.325,0,.048,1.157,.106,metal)
   curl(f,1.351*s,2.684,1.265,1.243,0,s,metal,Q,PI,15,0,.048)
   curl(f,1.351*s,2.684,1.191,1.171,0,s,patina,Q,PI,14,0,.015)
   for(let [x,y,q] of [[.294,3.692,.193],[.618,3.786,.116],[.199,3.377,.092],[.904,3.863,.049],[.152,3.108,.045]]){
      curl(f,s*x,y,q,q,0,s,metal,0,PI*2,12)
      if(q>.1)curl(f,s*x,y,q,q,0,s,ore,Q,PI*2.7,15,.942)
   }
 }
 for(let s of both){
    const f=J.sub(s*P,Z)
    f.b(0,.293,0,.529,.311,.517,pewter)
    f.b(0,.451,0,.483,.096,.481,paleStone)
    for(let [lo,hi,r0,r1,m] of [[.488,.543,.221,.222,metal],[.534,.642,.212,.148,ore],[.642,.938,.148,.124,metal],[.927,1.009,.138,.166,patina],[1.002,1.084,.155,.089,ore],[1.084,1.127,.12,.12,metal],[1.127,3.859,.084,.067,ore],[3.84,4.068,.108,.199,ore]]){
       f.cy(0,(lo+hi)/2,0,r1,r0,hi-lo,m,14)
    }
    for(let y of [1.164,2.559,2.613,3.08,3.751,3.829])f.cy(0,y,0,.114,.115,.039,metal,12)
    for(let k=0;k<9;k++)f.cy(.129*cos(PI*2*k/9),.777,.129*sin(PI*2*k/9),.018,.028,.318,patina,6)
    f.b(0,4.06,0,.388,.113,.383,metal)
    f.bl(0,0,.491,.491)
    brace(f,-s)
    brace(f.sub(0,0,Q))
    brace(J.sub(s*P,-1.992,-Q))
    J.b(s*P,4.088,-.024,.129,.191,4.291,metal)
    J.b(s*2.451,4.245,.021,.09,.162,4.532,ore)
    for(let i=0;i<=16;i++){
       let d=-1.798+i*.225
       curl(J.sub(s*P,d,Q),0,4.032,.106,.105,0,1,metal,0,2*PI,9)
    }
 }
 J.b(0,4.128,.018,4.529,.103,4.363,metal)
 J.b(0,4.236,.024,5.163,.171,4.399,patina)
 J.b(0,4.33,.035,5.265,.112,4.513,metal)
 J.b(0,4.399,.043,5.332,.038,4.61,ore)
 for(let x=-7;x<=7;x++)J.b(x*.271,4.049,0,.184,.088,4.103,0xb4c4b9)
 for(let i=-1;i<=1;i++)J.b(0,3.986,i*1.638,4.327,.125,.119,ore)
 for(let i=-9;i<=9;i++)curl(J,i*.224,4.016,.103,.107,Z,1,patina,0,PI*2,9)
 // Chain, frosted glass pendant, gallery and finial.
 J.cy(0,3.815,.162,.017,.018,.458,metal,7)
 J.cy(0,3.572,.162,.089,.239,.131,metal,12)
 J.orb(0,3.426,.162,.179,.211,.179,0xfdf6de,11)
 J.cy(0,3.265,.162,.134,.069,.082,ore,12)
 J.orb(0,3.191,.162,.038,.062,.038,metal,7)
 kawara(c,J.sub(0,.022,Q),4.49,5.288,4.429,.786,{hip:1.2,ribs:false,material:copper,cap:0x4d716a,bend:1.912,segments:8,curve:.042,wood:metal,pitch:.34,edge:.057})
 // Cresting on the fascia and ridge. Thin enough for a light silhouette.
 for(let i=-11;i<=11;i++){
    const x=.226*i
    J.b(x,4.49,2.313,.034,.213,.048,metal)
    J.b(x,4.608,2.313,.073,.069,.055,ore,0,.778)
    if(i<11)curl(J,x+.113,4.557,.11,.103,2.313,1,metal,PI,2*PI,7)
 }
 J.cy(0,5.369,.963,.036,.044,.445,metal,8)
 J.orb(0,5.481,.963,.079,.075,.079,ore)
 J.cy(0,5.608,.963,0,.059,.193,metal,8)
 mid.spot('letters','文学部陈列馆',0,1.664,2.091,'这座 1914 年落成的陈列馆用于展示历史、考古和美术藏品。抬头看看椭圆花窗、断开的山花和浅绿色铁艺雨棚。','观察',3.07)
 function globe(f){
    f.b(0,.19,0,.468,.352,.469,shale)
    f.cy(0,.692,0,.118,.19,.671,0x514c42)
    f.cy(0,2.274,0,.059,.081,2.511,0x524c43)
    for(let y of [1.023,1.196,3.227,3.31])f.cy(0,y,0,.105,.113,.053,shade)
    f.cy(0,3.464,0,.193,.063,.242,shade)
    f.orb(0,3.777,0,.214,.231,.214,0xf9f6e7)
    f.bl(0,0,.444,.444)
 }
 for(let s of both){
    globe(F.sub(s*3.735,3.144))
    const g=F.sub(s*10.798,2.425)
    lawn([[-6.352,-.939],[6.352,-.939],[6.352,.867],[-6.352,.867]].map(v=>g.p(...v)),.096)
    g.b(0,.134,.895,12.788,.126,.122,pewter)
    for(let x of [-6.344,6.344])g.b(x,.134,0,.12,.126,1.84,pewter)
    for(let i=-7;i<=7;i++){
       const [x,z]=g.p(.795*i,.191+r()*.19)
       c.bush(x,.106,z,.86+.26*r(),.763+.251*r(),1.019,0x4c6738)
    }
 }
 for(let [x,z,h,m] of [[-15.412,4.793,9.3,'broad'],[17.118,4.603,8.32,'maple'],[-6.297,3.321,6.25,'maple']])tree(...F.p(x,z),h,m)
 const edge=E.sub(0,2.514)
 for(let k=-1;k<=1;k++){
   let u=edge.sub(k*15.302,.085)
   lawn([[-6.101,-.949],[6.108,-.949],[6.108,1.109],[-6.101,1.109]].map(v=>u.p(...v)),.099)
   u.b(0,.121,1.141,12.268,.132,.135,pewter)
   for(let i=-6;i<=6;i++)c.bush(...u.v(.89*i,.086,.49*r()),1.17,.685+.322*r(),.941,0x4a6334)
   tree(...u.p(3.998,.64),7.86+1.281*r(),'broad')
 }
 bikes.line(F.sub(11.275,4.298),6,.687,.731)
 return {view:['文学部陈列馆',...F.p(-6.146,13.782),-F.a+.347,.284],extra:['陈列馆 · 东翼',...E.p(-15.747,12.545),-E.a+.767,.239]}
}
