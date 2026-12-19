import * as T from 'three'

// One draw per attachment. Blender scripts bake transforms and material assignments.
// Convert the sRGB swatches to the same linear space as the campus lights.
export function blenderMesh(rows){
 const xyz=[],colors=[],triangles=[],rgb=new T.Color()
 for(const [,swatch,points,index] of rows){
  const base=xyz.length/3
  rgb.setHex(swatch)
  for(let i=0;i<points.length;i+=3){
   xyz.push(points[i],points[i+1],points[i+2])
   colors.push(rgb.r,rgb.g,rgb.b)
  }
  for(const i of index)triangles.push(i+base)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(triangles);geo.computeVertexNormals();geo.computeBoundingSphere()
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide}))
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
