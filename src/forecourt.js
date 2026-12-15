// Library axis and the former law faculty gardens. Roads are traced in
// campus metres, not aligned to a square grid.
import {rng} from './space.js'
const {PI,sin,cos,floor,hypot}=Math,Q=PI/2,A=.058,both=[-1,1]
export function forecourt(c,t){
 const {frame,paving,road,polygon,lawn,tree,bikes,bench,kit,ash,pine,marble,granite,glass,lights,occlude}=t
 const {stroke,run,curb,light,serviceBox,noCar,extinguisher,iron,nickel,pipe,concrete,dark}=kit
 const r=rng(410842)
 // On each side of the central brick access the mature tree plots sit
 // between, not beneath, the parallel rows of parked bicycles.
 road([[-75.139,-87.262],[-76.78,-114.331],[-78.29,-134.221],[-79.73,-159.134]],5.476,paving.brick,.051)
 road([[-85.14,-93.613],[-85.656,-131.032],[-86.817,-158.124]],5.744,paving.brick,.052)
 road([[-69.222,-94.097],[-70.518,-114.538],[-71.26,-125.697],[-73.144,-159.327]],6.024,paving.court,.0471)
 road([[-69.286,-124.816],[-84.57,-124.21],[-92.388,-123.767]],6.995,paving.brick,.053)
 road([[-72.83,-112.317],[-84.627,-111.616]],3.295,paving.brick,.048)
 const L=frame(-80.311,-124,A)
 for(let j of [-1,1])L.b(0,.062,3.328*j,19.65,.012,.184,0xa19a87)
 for(let j of [-8,-4,4,8])L.b(j,.061,0,.183,.011,6.467,0xa39a88)
 // Curb, drains, manhole lids.
 run([[-72.783,-90.417],[-74.136,-110.481],[-74.723,-120.971]],curb2)
 run([[-75.103,-128.175],[-77.17,-158.631]],curb2)
 function curb2(f,L){curb(f,L,.215,.127,true)}
 for(let z of [-95.833,-113.863,-130.318,-148.267])paving.cover(-68.128+(z+115)*.062,z,.612,false,.18,.059)
 const stands=[
  [-80.923,-98.732,-Q+A,16,.87],[-81.954,-115.499,-Q+A,11,.896],
  [-76.462,-114.475,Q+.065,10,.72],[-78.24,-141.518,Q+.062,16,.896],
  [-78.81,-152.037,Q+.058,11,.8],[-84.219,-148.543,-Q+A,16,.781],
  [-88.713,-94.137,.052,14,.848]
 ]
 for(let [x,z,a,n,k] of stands)bikes.line(frame(x,z,a),n,k,.655)
 for(let i=0;i<8;i++){
  let z=-95.43-i*8.422,x=-66.391+(z+125)*.061
  if(i!==3&&i!==4){
    const u=frame(x,z,A)
    u.b(0,.044,0,2.087,.104,2.11,concrete)
    u.b(0,.094,0,1.83,.041,1.817,c.mat('gravel',0x80705b))
    tree(x,z,11.8+r()*4.38,'poplar')
    for(let a of both)c.bush(...u.v(.59*a,.093,.45*a),.97,.618,.896,0x748239)
    occlude(u,0,.131,0,3.712,3.781)
  }
 }
 // The library clock and marks by the delivery entrance.
 for(let [x,z,a] of [[-77.39,-105.275,Q],[-79.136,-156.065,Q],[-63.8,-103,-Q]])noCar(frame(x,z,a+.06))
 for(let [x,z,a] of [[-71.987,-86.733,3.2],[-87.267,-129.216,Q],[-63.95,-163.061,0]])light(frame(x,z,a),0,5.324)
 serviceBox(frame(-89.327,-149.629,Q+.055),2.937,1.896)
 extinguisher(frame(-87.006,-118.151,Q+.058))
 // Larger trees are set back beyond the public path to the clock hall.
 for(let [x,z,h,s] of [
  [-90.667,-153.671,10.316,'garden'],[-97.565,-154.771,10.919,'keyaki'],[-83.795,-118.937,6.314,'keyaki'],
  [-86.525,-96.49,8.213,'garden'],[-67.77,-97.202,6.33,'garden'],
  [-60.898,-104.623,11.816,'keyaki'],[-43.836,-100.161,8.519,'garden'],
  [-42.864,-114.413,10.939,'garden'],[-46.78,-108.052,10.79,'keyaki'],
  [-30.267,-119.938,8.21,'avenue'],[-36.674,-103.924,8.845,'keyaki'],
  [29.68,-111.564,9.934,'garden'],[33.348,-97.983,8.951,'keyaki'],[49.27,-102.659,9.831,'garden']
 ])tree(x,z,h,s)
 // Freestanding timetable, not blocking the doorway.
 const U=frame(-85.773,-130.963,Q+.153)
 for(let j of both){
  U.b(j*.842,1.162,0,.087,2.194,.109,iron)
  U.b(j*.842,.168,0,.246,.303,.252,granite)
 }
 U.b(0,1.521,0,1.963,1.398,.082,pine)
 U.b(0,1.458,.046,1.828,1.182,.027,0x263136)
 U.b(0,2.271,0,2.062,.058,.29,0x52655c)
 U.text('附属図書館',-.134,1.903,.064,1.313,.276,'#f0ecdf')
 U.text('Kyoto University Library',-.148,1.704,.064,1.29,.103,'#e6e3cf','transparent','sans-serif')
 for(let j of [0,1,2]){
  U.text(['平　日','土日祝','自習室24'][j],-.487,1.467-.206*j,.064,.65,.144,'#dadfdd')
  U.text(['8:30 ～ 21:30','10:00 ～ 19:00','24 hours'][j],.352,1.467-.206*j,.064,.817,.148,'#e2ce91','transparent','sans-serif')
 }
 U.bl(0,0,1.971,.14)
 return ['附图前 · 林荫道',-70.531,-101.232,-.261,.073]
}
