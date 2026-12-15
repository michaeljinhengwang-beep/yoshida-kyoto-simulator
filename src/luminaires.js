// Register positions in local metres next to the actual fittings. The
// offline voxel bake consumes the list; production only needs the result.
export function roomEmitters(c,name,frame,lo,hi,resolution=3.4){
 if(typeof window!=='undefined')return null
 const lamps=[]
 const [x,z]=frame.p(0,0)
 ;(c.lamps??=[]).push({name,x,z,a:frame.a,lo,hi,resolution,lamps})
 const warm=[1,.827,.637],day=[.795,.917,1]
 return {
   bar(x,y,z,width,flux=1.024,hue=warm,axis=0,range=7.37){
    lamps.push([x,y,z,flux,...hue,range,Math.cos(axis)*width*.376,0,-Math.sin(axis)*width*.376,0])
   },
   window(x,y,z,width,flux=.679,axis=0,range=7.106){
    lamps.push([x,y,z,flux,...day,range,Math.cos(axis)*width*.372,0,-Math.sin(axis)*width*.372,1])
   }
 }
}
