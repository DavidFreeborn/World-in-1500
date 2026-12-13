import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'

import {restoreVertices} from './planes.js'

const linear=Uint16Array.from({length:256},(_,i)=>Math.round(65535*(i/255)**2.2))

// Independent of Three.js. Return typed arrays in the layout WebGL consumes.
// Chart models can carry precomputed colours instead of texture coordinates.
export async function unpack(buffer){
 const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
 const raw=new Uint8Array(await new Response(stream).arrayBuffer())
 const end=raw.indexOf(10)
 const {parts,min,size,stride=16,planes}=JSON.parse(new TextDecoder().decode(raw.subarray(0,end)))
 let offset=end+1
 await codec.ready
 return parts.map(({kind,step,opts,count,triangles,bytes:[a,b]})=>{
   const start=offset;offset+=a+b
   const data=new Uint8Array(count*stride)
   const index=count<65535?new Uint16Array(triangles*3):new Uint32Array(triangles*3)
   if(planes)restoreVertices(data,raw.subarray(start,start+a),count)
   else codec.decodeVertexBuffer(data,count,stride,raw.subarray(start,start+a))
   codec.decodeIndexBuffer(new Uint8Array(index.buffer),index.length,index.BYTES_PER_ELEMENT,raw.subarray(start+a,start+a+b))
   const pos=new Float32Array(count*3),uv=stride===16?new Float32Array(count*2):null
   const normal=new Int8Array(count*3),rgb=new Uint16Array(count*3)
   const u16=new Uint16Array(data.buffer),i16=new Int16Array(data.buffer),i8=new Int8Array(data.buffer)
   for(let i=0;i<count;i++){
     const u=i*stride/2,last=i*stride+stride
     for(let c=0;c<3;c++){
       pos[i*3+c]=min[c]+u16[u+c]*size[c]/65535
       normal[i*3+c]=i8[last-6+c]
       rgb[i*3+c]=linear[data[last-3+c]]
     }
     if(uv){
       uv[2*i]=i16[u+3]/step
       uv[2*i+1]=i16[u+4]/step
     }
   }
   return {kind,opts,pos,normal,uv,rgb,index}
 })
}
