// Honbu 5, 6, 21. Survey sides run from local left to right when
// viewed from the street. Dimensions below are on the outside arris.
// Brick, concrete returns and the sill below a window are separate faces.
const {PI,cos,sin,round,min,max,abs,hypot}=Math
const both=[-1,1],Q=PI/2
const AL='alloy',MO='mortar',CAST='precast',COT='cutgrain'
const nickel=0xa4a39a,smoke=0x635e56,lead=0x514d45,bronze=0x674a37
const ink=0x283839,warm=0xddd7cb
const ash=0xa4a098,light=0xc1beb5,dim=0x99958a
const clay=0xba8961,oxy=0xbe6b42,ceramic=0xb18563
export function faculties(c,t,M,pane,frontDoor){
 const {frame,lights}=t

 function facade(b,s,y,H,n,entrance,r){
  if(![333,265,497,701,703].includes(b.sid))return false
  const {x,z,w,a,i}=s,L=-w/2,R=w/2
  const main=y<.05&&entrance&&hypot(entrance.x-x,entrance.z-z)<.15
  const f=frame(x,z,a),g=M.wall(x,z,a)
  const {band,side,flat,panel}=g
  if(w>2.511)c.screen(...f.p(0,-.55),w-1.1,a,y+.144,H-.132)
  function hole(l,u,b,t,m,h,d,shade=1){
    flat(l,u,b,-d,.001,m,h,true,.566*shade,.978*shade)
    flat(l,u,t,-d,.001,m,h,false,.427*shade,.733*shade)
    side(l,b,t,-d,.001,m,h,true,.938*shade,.419*shade)
    side(u,b,t,-d,.001,m,h,false,.905*shade,.436*shade)
  }
  function glass(l,u,b,t,dep,m,h,cols=2,rows=1,metal=nickel,offset=0,blind=.98,lit=.129){
    let d=-dep
    hole(l,u,b,t,m,h,dep+.043)
    panel(l,u,b,t,d-.035,AL,smoke,.778)
    pane(g,l+.033,u-.033,b+.043,t-.043,d,r,blind,lit)
    let dw=(u-l-.08)/cols
    for(let j=0;j<=cols;j++){
      let x=l+.04+j*dw,a=j===0||j===cols?.059:.031
      band(x-a,x+a,b,t,d-.006,d+.057,AL,metal,.923,false)
    }
    for(let j=0;j<=rows;j++){
      let v=b+.037+(t-b-.074)*j/rows+(j&&j<rows?offset:0),a=!j||j===rows?.037:.028
      band(l,u,v-a,v+a,d-.007,d+.061,AL,metal,.971,false)
    }
  }
  function setIn(l,u,a0,a1,x,w,b,t,m,h,d=.238,cols=2,rows=1,metal=nickel,off=0){
    let k=x-w/2,K=x+w/2
    panel(l,k,a0,a1,0,m,h)
    panel(K,u,a0,a1,0,m,h)
    panel(k,K,a0,b,0,m,h)
    panel(k,K,t,a1,0,m,h)
    glass(k,K,b,t,d,m,h,cols,rows,metal,off)
  }
  function tube(x,y,H,r=.062,h=ash,di=.154){
    f.cy(x,(y+H)*.5,di,r,r,H-y,h,8)
    f.cy(x,H-.14,di,r*1.372,r,.16,h,8)
    for(let y0=y+.453;y0<H-.163;y0+=2.831){
      f.cy(x,y0,di,r*1.216,r*1.216,.034,smoke,8)
      f.b(x,y0,di/2,.146,.077,di+.004,h)
    }
  }
  function lip(h,col=0xb7b3a8,d=.073){
    band(L-d,R+d,h-.073,h+.103,-.231,d,AL,col,.983,true,true)
    band(L,R,h-.133,h-.074,-.032,.021,MO,smoke,.919,false)
  }
  function doors(x,width,height=3.024,ew=.095,col=0x909189){
    const l=x-width/2,u=x+width/2
    glass(l,u,.081,height,.274,CAST,ash,4,2,lead,.696,.051,.817)
    band(l-.17,u+.17,.079,.156,-.325,.419,MO,0xa69f8b)
    band(l,u,.17,.29,-.26,-.221,AL,lead)
    band(l,u,.988,1.04,-.253,-.192,AL,nickel)
    for(let s of both){
      band(x+.162*s-.018,x+.162*s+.018,.818,1.369,-.233,-.135,AL,0xb09a78)
      band(x+s*width/2-.077,x+s*width/2+.077,.09,height,-.08,ew,AL,col)
      f.b(x+s*(width/2+.277),1.709,.074,.262,.635,.142,ink)
    }
    f.text(String(b.no).padStart(2,'0'),u+.278,1.766,.154,.212,.206,'#f5e8c2')
    f.text(b.label,x,2.717,-.135,min(width-.1,2.229),.258,'#fff8e8','#2b3a37')
    f.b(x,.096,.803,width+.677,.086,1.676,0x908e83)
    f.b(x,.149,.583,width*.74,.014,.68,0x635744)
    const p=f.p(x,2.38)
    if(b.sid!==333||main)c.landmarks.push({id:b.sid,no:b.no,name:b.label,x:p[0],z:p[1],yaw:f.a+PI})
  }
  // Horizontal cuts through the wall below a sill. One continuous
  // jamb, a wide shadowed reveal and a separate metal grille per opening.
  function nine(l,u,x,b,t){
    const dx=.709,dy=.704,d=.174
    let last=b
    for(let j=0;j<3;j++){
      let y0=3.685+dy*j
      let m=j? 'stripe':CAST,h=j?clay:ash
      let y1=y0-d,y2=y0+d
      if(j===1){
        panel(l,u,last,4.035,0,CAST,ash)
        panel(l,u,4.035,4.135,0,MO,oxy)
        last=4.135
      }
      panel(l,u,last,y1,0,m,h)
      let L=l
      for(let k=-1;k<=1;k++){
        let x0=x+k*dx,a=x0-d,b=x0+d
        panel(L,a,y1,y2,0,m,h)
        hole(a,b,y1,y2,m,h,.448)
        panel(a,b,y1,y2,-.447,AL,0x191918)
        for(let s of both)band(x0+s*.081-.009,x0+s*.081+.009,y1,y2,-.42,-.393,AL,lead,.724,false)
        L=b
      }
      panel(L,u,y1,y2,0,m,h)
      last=y2
    }
    panel(l,u,last,t,0,'stripe',clay)
  }
  function intake(x,y){
    band(x-.121,x+.121,y-.091,y+.087,-.009,.038,AL,0xd8d3c9,.984,false)
    panel(x-.088,x+.088,y-.067,y+.044,.043,MO,ink)
    band(x-.123,x+.123,y+.011,y+.069,.029,.128,AL,0xd6d6d1,.952,false)
    side(x-.11,y-.071,y+.031,.049,.113,AL,0xc1bcb4,false)
    side(x+.11,y-.071,y+.031,.049,.113,AL,0xc1bcb4,true)
  }
  function east(){
    const long=w>24,ct=long?13:1,S=(w-.626)/ct
    if(long){
     const B=6.239
     for(let j=0;j<ct;j++){
       const x=L+.313+S*(j+.5),l=j?x-S/2:L,u=j===ct-1?R:x+S/2
       const portal=main&&j===2,blank=main&&j>=4&&j<=8
       if(portal){
        const d=2.357
        panel(l,x-d/2,0,3.017,0,CAST,ash)
        panel(x+d/2,u,0,3.017,0,CAST,ash)
        panel(x-d/2,x+d/2,0,.092,0,CAST,ash)
        doors(x,d,3.017,.035,lead)
        band(x-2.161,x+2.161,3.018,3.199,-.034,2.053,AL,0x797875,.894,true,true)
        for(let s of both)f.b(x+1.072*s,2.985,.917,.297,.057,.209,lights)
       }else if(!blank&&j%3===1){
        setIn(l,u,0,3.017,x,1.704,.711,2.613,CAST,ash,.159,2,1)
       }else panel(l,u,0,3.017,0,CAST,ash,.778,.983)
       if(blank||j===0||j===ct-1){
         panel(l,u,3.017,4.035,0,CAST,ash)
         panel(l,u,4.035,B,0,'stripe',clay)
       }else nine(l,u,x,3.017,B)
       // Windows and square trickle vents in the upper tile cladding.
       for(let k=0;k<6;k++){
          let y0=B+k*3.969,v=y0+.659,Y=k===5?H:y0+3.969
          let span=1.588
          setIn(l,u,y0,Y,x,span,v,v+1.728,'stripe',clay,.31,2,1,nickel)
          band(x-span*.5-.124,x+span*.5+.124,v-.107,v+.039,-.332,.11,CAST,light,.953)
          panel(l,x-span*.5,v+.212,v+.282,.008,MO,oxy)
          panel(x+span*.5,u,v+.212,v+.282,.008,MO,oxy)
          for(let s of both)intake(x+.445*s,v+2.161)
       }
      }
      for(let yy of [1.441,2.897])band(L,R,yy,yy+.046,-.004,.022,CAST,0xc9c6bc,.912,false)
    }else{
       panel(L,R,0,4.026,0,CAST,ash,.804,1)
       const sgn=i===0?1:-1
       let a=L,z=L+1.298
       panel(a,z,4.026,H,0,'stripe',clay)
       panel(z,R-1.115,4.026,H,0,'stripe',clay)
       panel(R-1.115,R,4.026,H,0,'stripe',clay)
       for(let k=0;k<7;k++){
         let v=k?7.173+(k-1)*3.969:4.086
         panel(L,R,v-.06,v+.027,.008,MO,oxy)
         band(L,R,v+.018,v+.052,-.011,.017,'stripe',ceramic,.96,false)
       }
       for(let yy of [1.441,2.897])band(L,R,yy,yy+.046,-.004,.022,CAST,0xc9c6bc,.912,false)
       f.b(sgn*.398,1.261,.035,2.126,1.858,.115,0x847d70)
       for(let k=0;k<13;k++)f.b(sgn*.398,.495+k*.133,.121,2.041,.066,.096,smoke)
       tube(sgn*(R-1.118),.069,H-.052,.074,dim)
    }
    lip(H,0xb2b2ad,.503)
    band(L,R,H-.222,H-.137,-.049,.132,CAST,dim,.871,false)
  }

  // The low link has two multi-light gallery windows above an open passage.
  function link(){
    if(y>.2){
      if(w>13&&abs(sin(a))>.86){
        const W=min(w-2.351,13.721),D=W*.466
        let first=L
        for(let s of both){
           let x=s*W*.249,l=x-.426*D,u=x+.426*D
           panel(first,l,y,H,0,CAST,ash,.917)
           panel(l,u,y,y+1.318,0,CAST,ash,.921)
           panel(l,u,H-3.041,H,0,CAST,ash)
           glass(l,u,y+1.318,H-3.041,.169,CAST,ash,8,3,nickel,0,.97,.067)
           band(l-.05,u+.05,y+1.263,y+1.332,-.168,.061,AL,smoke,.921,false)
           first=u
        }
        panel(first,R,y,H,0,CAST,ash)
        band(L,R,H-1.149,H-1.086,-.007,.013,MO,0x7d7873,.857,false)
      }else panel(L,R,y,H,0,CAST,dim,.942)
      lip(H)
      if(i===0){
        const base=f.sub(0,-8.879)
        const q=H+.109
        for(let k=0;k<=13;k++){
          base.b(0,q+.658,(k-6.5)*.731,11.47,.056,.044,nickel)
          if(k%2===1)continue
          for(let s of both)base.b(s*5.637,q+.328,(k-6.5)*.731,.075,.68,.075,nickel)
        }
        for(let s of both)base.b(s*5.637,q+.668,0,.115,.075,9.687,nickel)
      }
      return
    }
    if(w>13&&abs(sin(a))<.5){
      const ct=4,dx=(w-2.067)/ct
      for(let j=0;j<ct;j++){
        let x=(j-1.5)*dx,l=j?x-dx/2:L,u=j<ct-1?x+dx/2:R
        setIn(l,u,.032,H,x,dx-.379,.811,3.217,CAST,ash,.174,4,2,nickel,.328)
        band(x-dx*.5+.125,x+dx*.5-.125,.742,.825,-.143,.116,CAST,light,.951,true)
      }
    }else if(w>5.613){
      panel(L,-1.27,.03,H,0,CAST,ash,.844)
      panel(1.27,R,.03,H,0,CAST,ash,.844)
      panel(-1.27,1.27,3.118,H,0,CAST,ash)
      doors(0,2.54,3.118,.041,smoke)
      band(-2.117,2.117,3.13,3.238,-.092,.851,AL,light)
    }else if(w>2.2)setIn(L,R,0,H,0,w-1.103,.91,3.263,CAST,ash,.248,2,2,nickel,.633)
    else panel(L,R,0,H,0,CAST,ash)
    band(L,R,.03,.448,-.046,.057,CAST,0x777570,.825,false)
  }
  function ironGallery(x,b,w,d=1.07,m=0x9b8571,y=1.031){
    band(x-w/2,x+w/2,b-.164,b-.081,-.117,d,AL,m,.835,true,true)
    for(let v of [b-.054,b+y])band(x-w/2,x+w/2,v-.021,v+.031,d-.036,d+.022,AL,m,.931,true,true)
    let count=round(w/.146)
    for(let k=0;k<=count;k++){
      let u=x-w/2+w*k/count
      f.b(u,b+y*.5,d,.025,y+.121,.025,m)
    }
    for(let z of both){
      const u=x+z*w*.5
      f.b(u,b+y,d/2,.049,.063,d,m)
      f.b(u,b-.187,d/2,.092,.231,d,m)
      for(let j=0;j<=6;j++)f.b(u,b+y*.467,d*j/6,.025,y+.116,.025,m)
    }
    for(let k=0;k<=3;k++)f.b(x+(k-1.5)*(w*.245),b-.219,d/2,.107,.142,d,m)
  }
  function north(){
   const tall=b.sid===701,m='salt'
   const s0=tall?0xb98c6c:0xa2795a
   const skin=(i,isSun)=>isSun?0xb38962:s0
   const h=skin(i,i===4||i===1)
   const fin=(x,a,b,d=.074,W=.172)=>{
     band(x-W*.5,x+W*.5,a,b,-.046,d,m,0xa87955,.916,true)
   }
   const wFace=(i===0||i===2||i===1)&&!tall
   const eFace=tall&&(i===1||i===7)
   if(!tall&&i===2){
     // Recess above the bust of Oda. A pair of deep storeys within
     // closely spaced square piers. The west side gets dark after noon.
     const ct=10,dx=w/ct
     for(let j=0;j<ct;j++){
       let x=(j+.5)*dx+L,l=L+dx*j,u=l+dx,l0=l+.246,u0=u-.246
       for(let k=0;k<2;k++){
         let lo=k*5.427,hi=lo+5.427
         let col=j%5===0?0x977664:0xa68671
         const high=hi-1.027
         panel(l,u,high,hi,0,m,h,.927,.973)
         flat(l,u,high,-.721,0,COT,0x97786b,false,.649,.881)
         panel(l,u,lo,high,-.714,COT,col,.556,.941)
         panel(l,l0,lo,high,-.051,COT,col,.901)
         panel(u0,u,lo,high,-.051,COT,col,.901)
         side(l0,lo,high,-.735,-.052,COT,col,true,.978,.547)
         side(u0,lo,high,-.735,-.052,COT,col,false,.978,.547)
         flat(l0,u0,lo+.158,-.723,0,CAST,0xa39784)
         if(k===0){
           panel(l0,u0,lo,lo+.158,0,CAST,0x76675a,.821)
         }else{
           band(l0,u0,lo,lo+.122,-.719,.053,CAST,light,.893,true)
         }
         if(j%2===1){
           f.cy(x,high-.424,-.588,.106,.106,.203,0x9c9b91,9)
           f.cy(x,high-.526,-.588,.099,.099,.013,ink,9)
         }
       }
       for(let k=0;k<2;k++){
         let lo=10.854+k*4.09,hi=k===0?lo+4.09:H
         if(j%3===0)setIn(l,u,lo,hi,x,.788,lo+.97,lo+2.863,m,h,.522,1,1,bronze)
         else panel(l,u,lo,hi,0,m,h)
       }
     }
     for(let y0 of [5.363,10.775])band(L,R,y0,y0+.084,-.11,.053,MO,light,.812,false)
   }else if(wFace||eFace){
     // Fire stair and the small, deep-set lights in its end wall.
     let ct=w>10?4:2,dx=w/ct
     for(let j=0;j<ct;j++){
       let x=L+(j+.5)*dx,l=L+j*dx,u=l+dx
       for(let k=0;k<n;k++){
         const lo=k*H/n,hi=(k+1)*H/n
         let IsVent=(!tall&&i===0&&(j===1||j===2))||(j===1&&k%2===0)
         if(tall&&i===1&&j===3&&k>0){
           setIn(l,u,lo,hi,x,1.638,lo+.211,lo+2.823,m,h,.369,2,2,bronze,.427)
           ironGallery(x,lo+.194,2.859,1.128,0xb39b87)
         }else if(IsVent){
           const highDoor=!tall&&i===0&&(k===3||k===1)
           setIn(l,u,lo,hi,x,highDoor?.876:.705,lo+(highDoor?.213:.957),hi-(highDoor?.881:1.386),m,h,.488,1,1,bronze)
           if(highDoor)ironGallery(x,lo+.197,2.832,.879)
         }else panel(l,u,lo,hi,0,m,h,k===0?.814:1,1)
       }
     }
     for(let x of [L+.288,R-.288])tube(x,.127,H,.076,0x896f57)
     if(!tall&&i===0){
       for(let s of both){
        f.b(s*4.908,1.473,.513,1.884,2.933,1.047,0x928375)
        for(let j=0;j<21;j++)band(s*4.908-1,s*4.908+1,.207+.123*j,.301+.123*j,1.02,1.189,AL,0x64513f,.831,false)
        f.bl(s*4.908,.551,1.926,1.181)
       }
     }
   }else if(w<3.121||(!tall&&i===3)||tall&&i===0&&w<13){
      panel(L,R,0,H,0,m,h,.916,1)
   }else{
     const count=max(1,round((w-1.695)/(tall?3.112:3.031))),dx=(w-1.567)/count
     for(let j=0;j<count;j++){
       let x=(j-count*.5+.5)*dx,l=j?x-dx/2:L,u=j<count-1?x+dx/2:R
       for(let k=0;k<n;k++){
         let y0=H*k/n,Y=H*(k+1)/n
         let high=k===0,port=main&&high&&(j===Math.floor((count-1)*.5))
         if(port){
           const ww=min(2.312,dx-.232)
           panel(l,x-ww/2,0,3.012,0,m,h)
           panel(x+ww/2,u,0,3.012,0,m,h)
           panel(l,u,3.012,Y,0,m,h)
           doors(x,ww,3.012,.093,0x665342)
           band(x-1.95,x+1.95,3.017,3.191,-.073,1.546,AL,0x8c8171,.956,true,true)
           for(let s of both)f.b(x+s*1.51,2.999,.643,.241,.063,.231,lights)
           continue
         }
         if((!tall&&i===5||tall&&i===0)&&j%4!==0){
            panel(l,u,y0,Y,0,m,h,high?.831:.946,1)
            continue
         }
         let width=min(dx*.56,tall?1.613:1.448)
         if(j%3===0)width-=.285
         let y1=y0+(high?.996:.943),y2=Y-(high?.929:1.008)
         setIn(l,u,y0,Y,x,width,y1,y2,m,h,.324,width>1.313?2:1,1,0x927d69)
         band(x-width/2-.083,x+width/2+.083,y1-.086,y1+.013,-.35,.067,AL,0xbca38b,.947)
       }
     }
     for(let x of [L+.431,R-.431]){
       fin(x,.172,H-.039,.082,.254)
       tube(x,.071,H,.061,0x7a664f,.178)
     }
   }
   if(!(!tall&&i===2))band(L,R,.054,.309,-.011,.016,MO,0x766859,.88,false)
   lip(H,0xbab1a5,.127)
  }

  // White Education building. Render louvers as independent steps, with
  // the wall recessed between tall fluted piers and an overhanging eave.
  function pedagogy(){
    const sideEnd=i===3||i===7||i===5
    let m=sideEnd?'salt':COT,h=sideEnd?0xb38c6b:0xd4c9b0
    const pier=0xded3bb
    let edge=i===6?1.323:.52
    let ct=max(0,round((w-2*edge)/(sideEnd?3.273:2.106)))
    const dx=(w-2*edge)/max(1,ct)
    if(!ct)panel(L,R,0,H,0,m,h)
    else{
       let q=Math.floor(ct/2)
       for(let j=0;j<ct;j++){
          let x=(j+.5-ct*.5)*dx,l=j?x-dx/2:L,u=j===ct-1?R:x+dx/2
          for(let k=0;k<4;k++){
             let lo=k*3.957,hi=k===3?H:lo+3.957
             if(sideEnd&&(j%3!==1||i===5)){
               panel(l,u,lo,hi,0,m,h)
               continue
             }
             if(main&&k===0&&j===q){
               let ww=dx-.274
               panel(l,x-ww/2,lo,3.126,0,m,h)
               panel(x+ww/2,u,lo,3.126,0,m,h)
               panel(l,u,3.126,hi,0,m,h)
               doors(x,ww,3.126,.249,light)
               band(x-2.39,x+2.39,3.107,3.325,-.076,1.734,CAST,0xbfb9a7,.951,true,true)
               band(x-2.31,x+2.31,3.311,3.366,-.064,1.746,AL,lead)
               for(let s of both){
                 f.b(x+1.694*s,3.068,1.203,.487,.084,.184,lights)
               }
               continue
             }
             let w0=sideEnd?.892:min(1.375,dx-.548),l0=x-w0/2,u0=x+w0/2
             let b0=lo+.882,t0=hi-.754
             setIn(l,u,lo,hi,x,w0,b0,t0-.326,m,h,.164,w0>1?2:1,1,0x9e9f96)
             band(l0-.027,u0+.027,b0-.056,b0+.029,-.19,.076,AL,0xadafa7,.945,false)
             panel(l0,u0,t0-.326,t0,.012,AL,smoke)
             for(let p=0;p<7;p++)band(l0,u0,t0-p*.048-.016,t0-p*.048+.002,.016,.077,AL,0x989889,.881,false)
          }
          if(!sideEnd){
            const wide=j%4===0
            const ww=wide?.315:.24,ex=x-dx/2
            band(ex-ww,ex+ww,.042,H-.221,-.042,.199,COT,pier)
            for(let k=0;k<3;k++)panel(ex-ww,ex+ww,3.361+3.957*k,3.383+3.957*k,.204,MO,dim)
            if(wide){
               tube(ex,.094,H-.245,.057,0xb0a492,.302)
               f.cy(ex,H-.671,.313,.184,.069,.369,0x626056,8)
               f.b(ex,H-.452,.306,.34,.084,.346,0x898779)
            }
          }
       }
       if(!sideEnd)band(R-edge-.267,R-edge+.267,.059,H-.182,-.079,.15,COT,pier)
    }
    if(!sideEnd&&i===6){
      for(let x of [L,R-.77])band(x,x+.77,.061,H,-.084,.231,'salt',0xa67a57)
    }
    band(L,R,.075,.32,-.022,.063,CAST,dim,.864,false)
    band(L-.774,R+.774,H-.26,H-.033,-.22,.856,COT,pier,.989,true,true)
    band(L-.791,R+.791,H-.063,H+.027,-.182,.882,AL,light,.966,true,true)
  }
  switch(b.sid){
   case 333:link();break
   case 265:east();break
   case 497:case 701:north();break
   case 703:pedagogy();break
  }
  return true
 }
 return {facade}
}
