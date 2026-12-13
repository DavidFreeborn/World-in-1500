import {unpack} from './decode.js'
self.onmessage=async({data:{key,bytes}})=>{
 try{
   const parts=await unpack(bytes)
   const buffers=parts.flatMap(p=>[p.pos,p.normal,p.uv,p.rgb,p.index].filter(Boolean).map(a=>a.buffer))
   self.postMessage({key,parts},buffers)
 }catch(e){self.postMessage({key,error:e.message})}
}
