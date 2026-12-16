import {unpack} from './offline.js'

// Codes 0..14 contain small signed second differences. Larger jumps such
// as a roof edge live in a separate stream following the packed nibbles.
// Reconstruction already produces the 16-bit texels expected by WebGL.
export function unfoldHeights({size,raw}){
 const [width,height]=size,pixels=width*height
 const data=unpack(raw),out=new Uint16Array(pixels*4)
 let k=0,rest=pixels*2
 for(let plane=0;plane<4;plane++){
  // Keeping the planes together in storage lets DEFLATE recognise the
  // patterns of an entire channel. Write directly into interleaved RGBA.
  let previous=0
  for(let i=0,j=plane;i<pixels;i++,j+=4,k++){
   let code=(data[k>>1]>>((k&1)*4))&15
   if(code===15){
    code=data[rest++]
    if(code===255)code=data[rest++]|(data[rest++]<<8)
   }
   const dy=(code>>>1)^-(code&1)
   previous=(previous+dy)&65535
   out[j]=previous+(i>=width?out[j-width*4]:0)
  }
 }
 if(rest!==data.length)throw Error('Height field length mismatch')
 return out
}
