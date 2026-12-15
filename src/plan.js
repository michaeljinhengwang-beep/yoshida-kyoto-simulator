export function mapDraw(el,c,world,pos,yaw,stamp,goal,mini){
 const ctx=el.getContext('2d'),[x0,z0,x1,z1]=world.bounds,w=el.width,h=el.height
 const sc=mini?3.1:Math.min((w-70)/(x1-x0),(h-70)/(z1-z0)),cx=mini?pos.x:(x1+x0)*.5,cz=mini?pos.z:(z1+z0)*.5
 const X=x=>w/2+(x-cx)*sc,Z=z=>h/2+(z-cz)*sc
 ctx.fillStyle=world.bounds[0]>0?'#92ac87':'#c1cfb3';ctx.fillRect(0,0,w,h)
 ctx.strokeStyle='#405e4d14';ctx.lineWidth=1
 const grid=mini?20:x1-x0>800?100:25
 for(let x=x0;x<=x1;x+=grid){ctx.beginPath();ctx.moveTo(X(x),0);ctx.lineTo(X(x),h);ctx.stroke()}
 for(let z=z0;z<=z1;z+=grid){ctx.beginPath();ctx.moveTo(0,Z(z));ctx.lineTo(w,Z(z));ctx.stroke()}
 ctx.lineJoin=ctx.lineCap='round'
 const path=p=>{ctx.beginPath();for(let [x,z] of p)ctx.lineTo(X(x),Z(z))}
 for(let s of c.roads){path(s.p);ctx.strokeStyle='#8d906e88';ctx.lineWidth=Math.max(6,s.w*sc+2);ctx.stroke();ctx.strokeStyle=s.color;ctx.lineWidth=Math.max(4,s.w*sc);ctx.stroke()}
 for(let s of c.shapes){path(s.p);ctx.closePath();if(s.holes)for(let ring of s.holes){ctx.moveTo(X(ring[0][0]),Z(ring[0][1]));for(let [x,z] of ring)ctx.lineTo(X(x),Z(z));ctx.closePath()}ctx.fillStyle=s.color;ctx.fill('evenodd');ctx.strokeStyle='#6f5d4955';ctx.lineWidth=1.5;ctx.stroke()}
 const circle=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#fffdf4';ctx.lineWidth=3;ctx.stroke()}
 for(let s of c.spots)circle(X(s.x),Z(s.z),s===goal?12:8,s===goal?'#e78e2b':s.id==='bus'?'#3c77bd':s.items?'#965196':stamp.has(s.id)?'#1c6859':'#ac5645')
 const points=[]
 if(!mini)world.views.forEach(([label,x,z],i)=>{
   let u=X(x),v=Z(z)
   const free=(a,b)=>a>=23&&a<=w-23&&b>=23&&b<=h-23&&!points.some(p=>Math.hypot(p.u-a,p.v-b)<43)
   if(!free(u,v)){
    // Search around the actual location so labels cannot climb out of the map.
    slots: for(let r=1;r<=5;r++)for(let j=0;j<r*8;j++){
     const a=j*Math.PI/(4*r),U=u+Math.sin(a)*r*46,V=v-Math.cos(a)*r*46
     if(free(U,V)){u=U;v=V;break slots}
    }
   }
   points.push({u,v,i})
   ctx.strokeStyle='#163c3799';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(x),Z(z));ctx.lineTo(u,v);ctx.stroke()
   circle(u,v,20,'#154746');ctx.font='bold 21px Segoe UI';ctx.textAlign='center';ctx.fillStyle='#fffce6';ctx.fillText(i+1,u,v+7)
 })
 ctx.save();ctx.translate(X(pos.x),Z(pos.z));ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(15,15);ctx.lineTo(0,9);ctx.lineTo(-15,15);ctx.closePath()
 ctx.fillStyle='#163948';ctx.strokeStyle='#fffff9';ctx.lineWidth=4;ctx.stroke();ctx.fill();ctx.restore()
 ctx.textAlign='center';ctx.fillStyle='#143a42';ctx.font='bold 23px Segoe UI';ctx.fillText('N',mini?w/2:30,31)
 return points
}
