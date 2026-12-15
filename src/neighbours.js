// Small lots at the boundary of Yoshida. Geometry remains in metres so
// doors, balcony rails, drain pipes and window depths read at street level.
import * as T from 'three'
import {rng} from './space.js'
import {cityEdges} from './basin.js'
const {sin,cos,PI,max,min,abs,floor,ceil,round,hypot}=Math,Q=PI/2
const plaster=[0xd4c5b1,0xdddad2,0xb7b7ac,0xd9ccb9,0xc8b197,0xe5dccb,0xbba293,0xd3c9b8,0x998d7f]
const rails=[0x625346,0x646463,0x5a4841,0x30343b,0x83786a,0x453c38]
const roof=[0x4a545a,0x343538,0x414b55,0x575b60,0x65625d,0x844f3e]
const timber=[0x41342a,0x4c392c,0x71472d,0x574033]
const allotment=[0x9a9180,0xababa3,0xa9a297,0x9e978c,0x897d71]
const displays=['珈琲','古書','お茶','和菓子','京のパン','写真館','豆富','文具店','和紙','印刷','京うどん','手打そば']
const pick=(arr,r)=>arr[floor(r()*arr.length)]
function avenue(x,z){
 if(x>245&&z>-347)return -1.415
 if(z< -364)return .024
 if(z< -316&&x>-245)return x<-182&&z> -345?Q:PI-.035
 if(z>20)return PI+.015
 if(x< -335)return Q-.226
 if(x< -218)return z< -100?(x<-300?-Q-.18:.237):z< -48?-Q:.02
 return 0
}
export function neighbours(c,tools,M){
 const {frame}=tools,{wall,room,bucket}=M
 for(const [i,[x,z,w0,d0,angle,height,type,seed]] of cityEdges(0).entries()){
  if(x< -320&&z< -170&&z> -190&&d0<2.3)continue
  const r=rng(Math.round(x*874+z*16272)+seed*31317)
  const far=x>275-z*.166||z< -381||z>65||x< -348||x<-282&&z< -300
  const target=avenue(x,z),turns=round((target-angle)/Q),a=angle+Q*turns
  const w=max(1.85,(turns%2?d0:w0)-.23),d=max(1.95,(turns%2?w0:d0)-.23)
  const f=frame(x,z,a),a0=w*.5,a1=d*.5
  const pitch=type===1||type===2
  const ridgeAlong=!!(abs(turns%2)===1&&r()<.82)
  const rise=pitch?min((ridgeAlong?w:d)*(.175+.102*r()),2.164):0
  const H=max(2.783,height-rise*.76-.146),fl=max(1,round(H/(height<11?3.03:3.27))),story=H/fl
  const historic=pitch&&type===1&&r()<.41
  const business=(type===2||type===0||type===4)&&!far&&w>4&&(z>19||z< -364||x< -172&&z< -306||x<-226&&z< -6)
  const color=pick(plaster,r),rail=pick(rails,r),tile=pick(roof,r),wood=pick(timber,r)
  let material=historic?'plaster':type===4&&r()<.32?'brick':'concrete'
  const painted=material==='brick'?pick([0xab7360,0x8b5746,0xc99672,0x948579],r):color
  const basement=historic?wood:pick(allotment,r)
  const sill=r()<.5?0xb4b0a8:rail
  const pitchedAxis=ridgeAlong?1:0
  const balcony=height>8.8&&w>4.3&&type!==3&&r()<.695
  const backing=type===4?0x797771:0x535960
  f.bl(0,0,w-.057,d-.057)
  f.rect(0,0,w,d,type===1?'#c6afa0':'#b1aca6')
  const base=wall(x,z,a)
  base.flat(-a0-.09,a0+.09,.035,-a1-.062,a1+.909,'concrete',basement,true,.4,.78)
  const accent=rng(seed*5447+i*713)
  function sash(g,u,v,y,t,front,open){
   const trim=historic?wood:rail
   const n=(u+v)*.5
   g.panel(u-.083,v+.083,y-.065,t+.064,.014,'alloy',trim,.85)
   const color=new T.Color().setRGB(.12+.833*r(),r()<.15?.89:.12+.42*r(),.176+r()*.82)
   g.pane(u,v,y,t,.041,room,color)
   if(!front||far)return
   g.band(n-.025,n+.025,y,t,.045,.093,'alloy',trim,1,false)
   g.band(u-.138,v+.137,y-.105,y-.036,.003,.172,'concrete',sill)
   if(historic){
    for(let l=u+.121;l<v;l+=.182)g.panel(l,l+.031,y,t,.121,'mortar',wood,.89)
    g.band(u-.05,v+.05,t,t+.12,.021,.44,'wood',wood)
   }else if(open){
    g.band(u-.13,v+.106,y+.13,y+.191,.122,.421,'alloy',trim)
   }
  }
  for(let side=0;side<4;side++){
   const along=side%2?a1:a0,depth=side%2?a0:a1
   const sub=f.sub(0,0,side*Q).sub(0,depth)
   const front=side===0,nearby=front&&!far
   c.screen(...sub.p(0,-.076),along*2-.122,sub.a,.043,H-.015)
   const g=wall(...sub.p(0,0),sub.a)
   const n=max(1,floor((2*along+.27)/(type===4?3.58:2.93))),step=(along*2-.532)/n
   g.panel(-along,along,-.397,.33,0,'concrete',basement,.35,.69)
   g.panel(-along,along,.33,H,0,material,painted,.829,.97)
   if(pitch&&side%2===pitchedAxis){
    g.band(-along-.225,along+.225,H-.289,H-.086,-.018,.329,'wood',historic?wood:rail,.812)
    if(!far)g.band(-along-.239,along+.239,H-.203,H-.096,.32,.441,'alloy',rail)
   }
   if(pitch&&side%2!==pitchedAxis){
    const top=bucket(material,x,z),id=top.p.length/3
    for(let [u,v] of [[-along,0],[along,0],[0,rise]]){
     top.point(...g.pos(u,H+v,0),sin(sub.a),0,cos(sub.a),u,v+H,painted,v?.49:.92)
    }
    top.i.push(id,id+1,id+2)
   }
   if(!pitch)g.band(-along-.064,along+.064,H-.079,H+.27,-.185,.053,'concrete',basement,1,true,true)
   if(nearby){
    g.band(-along,along,.29,.359,0,.052,'concrete',0x9e978c)
    const u=along-.167
    g.band(u-.042,u+.042,.11,H,.003,.157,'alloy',rail,.87)
    for(let y=.47;y<H-.3;y+=2.722)g.band(u-.074,u+.074,y,y+.055,.006,.173,'alloy',0xaca395,.92)
    if(historic)for(let h of [-1,1])g.band(h*(along-.133)-.065,h*(along-.133)+.065,.19,H,.003,.121,'wood',wood)
   }
   for(let k=0;k<fl;k++){
    let y=k*story,deck=front&&balcony&&k>0
    if(k===0&&front&&business){
     const style=pick([0x3c3936,0x7e462f,0x305048,0x293649,0x624932],r)
     const top=min(story-.37,3.28)
     g.band(-along+.168,along-.168,.17,top-.56,0,.092,'wood',wood)
     const count=max(3,round((w-.68)/1.121)),seg=(w-.79)/count
     for(let j=0;j<count;j++){
      const u=j*seg-along+.395
      g.pane(u+.045,u+seg-.035,.263,top-.665,.105,room,new T.Color().setRGB(r(),.687+.255*r(),.23+.63*r()))
      if(historic)for(let l=1;l<5;l++)g.panel(u+seg*l/5-.012,u+seg*l/5+.012,.289,top-.692,.141,'mortar',wood)
     }
     g.band(-along+.094,along-.094,top-.603,top,.081,.471,'mortar',style)
     sub.b(0,top+.061,.636,2*along-.16,.104,1.25,'tile',0,0,.127)
     sub.text(pick(displays,r),0,top-.311,.495,min(4.22,w*.66),.397,'#ece4d7')
     if(r()<.43){
      sub.b(along-.477,top+.142,.73,.545,1.805,.326,style)
      sub.text('営\n業\n中',along-.477,top+.142,.899,.404,1.356,'#fcf2ce')
     }
     continue
    }
    if(k===0&&front){
     const u=-along+min(1.62,step*.51+.129),half=min(.652,step*.373),top=min(2.44,story*.87)
     g.band(u-half-.049,u+half+.049,.12,top,0,.071,historic?'wood':'alloy',wood)
     g.pane(u-half+.12,u+half-.133,.451,top-.189,.095,room,new T.Color().setRGB(.374,.13,.2))
     if(nearby){
      // Recessed genkan. A glass transom, name tile, gas riser and letter
      // slot give the small houses a human scale even from across the road.
      g.band(u-half-.088,u+half+.088,top-.352,top-.286,.046,.153,'alloy',rail)
      g.panel(u-half+.129,u+half-.126,top-.257,top-.061,.137,'alloy',0x675b4d)
      let gate=u+half+.267
      if(gate<along-.523){
       g.band(gate-.086,gate+.11,1.473,1.742,.01,.072,'mortar',0xd8d2bd)
       g.band(gate-.096,gate+.095,1.167,1.365,.006,.074,'alloy',0x594e49)
       g.panel(gate-.073,gate+.048,1.23,1.311,.08,'mortar',0x2a2723)
       const hue=pick([0x414943,0x652c2c,0x8b3f31,0x644e37,0x414952],accent)
       g.band(gate-.163,gate+.177,.723,1.011,.024,.179,'alloy',hue)
       g.band(gate-.174,gate+.196,.998,1.056,.011,.204,'alloy',rail)
       g.panel(gate-.129,gate+.138,.899,.937,.183,'alloy',0x24221e)
      }
      if(accent()<.67&&w>4.45){
       let ac=along-.878
       g.band(ac-.503,ac+.473,.142,.759,.003,.443,'alloy',0xc2c3ba)
       g.panel(ac-.443,ac+.136,.194,.686,.447,'alloy',0x727977)
       for(let j=0;j<6;j++)g.panel(ac-.429,ac+.126,.216+j*.084,.236+j*.084,.454,'alloy',0xb3b7b3)
       g.band(ac+.23,ac+.271,.301,1.67,.002,.126,'alloy',0x8c8f85)
       g.panel(ac+.218,ac+.406,.442,.527,.454,'mortar',0x40595b)
       sub.bl(ac,.229,.938,.441)
      }
      if(w>3.67&&accent()<.66){
       const x=u-half-.349
       if(x> -along+.183){
        sub.cy(x,.27,.456,.248,.171,.389,accent()<.5?0x925345:0x82776b,7)
        sub.cy(x,.429,.456,.265,.251,.072,0xb07657,7)
        c.bush(...sub.v(x,.435,.456),.714,.524+accent()*.597,.703,pick([0x3b5633,0x607235,0x627c49],accent))
        sub.bl(x,.456,.368,.414)
       }
      }
      g.band(u-half-.087,u+half+.087,.046,.133,0,.447,'concrete',0x9a9d91)
      g.band(u-half-.176,u+half+.17,top+.071,top+.173,0,.844,'concrete',0x746557)
      g.band(u+half-.117,u+half-.067,.916,1.19,.075,.172,'alloy',0xacb6bb)
      if(historic)for(let j=-3;j<=3;j++)g.panel(u+.111*j-.022,u+.111*j+.022,.349,top-.146,.129,'mortar',wood)
     }
    }
    if(side!==0&&r()<.185&&fl<=3)continue
    for(let j=k===0&&front?1:0;j<n;j++){
     if(!front&&r()<.26&&height<14)continue
     const x0=(j+.5)*step-along+.266
     const ww=min(2.143,step*(front?.76:side===2?.58:.49))
     const v=y+story*(deck?.154:.276),e=y+story*.811
     sash(g,x0-ww*.5,x0+ww*.5,v,e,nearby,!deck&&r()<.212)
    }
    if(deck){
     const upper=y+min(1.303,story*.39)
     g.band(-along+.186,along-.184,y+.051,y+.201,0,.936,'concrete',basement)
     g.band(-along+.23,along-.23,y+.202,upper-.122,.821,.921,'mortar',backing,.84,true,true)
     g.band(-along+.18,along-.18,upper-.056,upper,.803,.928,'alloy',rail)
     for(let h of [-1,1]){
      const p=h*(along-.244)
      g.band(p-.057,p+.057,y+.19,upper,0,.886,'concrete',basement)
     }
     if(nearby)for(let j=0;j<=n;j++){
      const p=-along+.271+step*j
      g.band(p-.039,p+.039,y+.173,upper,.828,.939,'alloy',rail)
     }
    }else if(k===1&&historic&&front){
     sub.b(0,y+.209,.446,2*along+.064,.139,1.036,'tile',0,0,.246)
     g.band(-along,along,y+.172,y+.347,.021,.276,'wood',wood)
    }
    if(!front&&k===0&&along>3.1&&!far&&r()<.38){
     const p=-along+.839
     g.band(p-.435,p+.433,.267,.894,.016,.402,'alloy',0xbab9b0,.9)
     g.panel(p-.351,p+.16,.327,.812,.416,'alloy',0x676e6e)
     for(let j=0;j<6;j++)g.panel(p-.352,p+.186,.345+j*.084,.368+j*.084,.429,'mortar',0xc6c0ae)
    }
   }
  }
  if(pitch){
   const span=(ridgeAlong?d:w)+.37,run=(ridgeAlong?a0:a1)+.345
   const rf=f.sub(0,0,Q*pitchedAxis)
   const lift=rise*run/(run-.345)
   for(let s of [-1,1]){
    rf.b(0,H+rise-lift*.5+.048,run*.5*s,span,.165,hypot(run,lift),c.mat('tile',tile),0,0,s*Math.atan2(lift,run))
    rf.b(0,H+rise-lift+.061,s*run,span+.08,.122,.112,rail)
    if(!far){
     for(let j of [-1,1])rf.b(j*(span*.5-.03),H+rise-lift*.5+.135,s*run*.5,.151,.134,hypot(run,lift),rail,0,0,s*Math.atan2(lift,run))
    }
   }
   rf.b(0,H+rise+.128,0,span+.045,.231,.241,rail)
  }else{
   base.flat(-a0,a0,H,-a1,a1,'concrete',0x757674,true,.87)
   if(w>5.67&&d>4.11){
    const u=(r()-.5)*(w-3.76),v=(r()-.5)*(d-3.65)
    f.b(u,H+.953,v,3.077,1.907,3.201,c.mat('concrete',0xadad9f))
    f.b(u,H+1.974,v,3.38,.19,3.471,0x777871)
    f.b(u+.25,H+.802,v+1.611,1.541,1.621,.081,rail)
   }
  }
 }
}
