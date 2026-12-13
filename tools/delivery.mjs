// Production-only lossless repack. Keep the source meshes usable by the
// compiler, miniature generator and other tools without a second bake.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {restoreVertices} from '../src/planes.js'
import assert from 'node:assert/strict'
await MeshoptDecoder.ready
const cache='.cache/planes'
const version=createHash('sha256').update(readFileSync(import.meta.filename)).update(readFileSync('src/planes.js')).digest('hex').slice(0,10)
mkdirSync(cache,{recursive:true})
let total=0,saved=0
for(const name of readdirSync('dist/models')){
 if(!name.endsWith('.bin')||name.endsWith('-relief.bin'))continue
 const path='dist/models/'+name
 const input=readFileSync(path)
 total+=input.length
 if(input.length<250000)continue
 const key=createHash('sha256').update(input).digest('hex')
 const file=cache+'/'+version+'-'+key+'.bin'
 let candidate
 if(existsSync(file))candidate=readFileSync(file)
 else{
   const source=gunzipSync(input)
   let pos=source.indexOf(10)+1
   const header=JSON.parse(source.subarray(0,pos))
   if(header.planes)continue
   const chunks=[]
   for(const part of header.parts){
     const {count,bytes:[a,b]}=part
     const vertex=new Uint8Array(count*16),planes=new Uint8Array(vertex.length)
     MeshoptDecoder.decodeVertexBuffer(vertex,count,16,source.subarray(pos,pos+a))
     const words=new Uint16Array(vertex.buffer)
     for(let i=0;i<count;i++){
       const p=i*16
       for(let j=0;j<5;j++){
         const k=i*8+j,m=2*j*count+i
         const d=words[k]-(i?words[k-8]:0)
         planes[m]=d
         planes[m+count]=d>>8
       }
       for(let j=10;j<14;j++)planes[j*count+i]=vertex[p+j]
       planes[14*count+i]=vertex[p+14]-vertex[p+13]
       planes[15*count+i]=vertex[p+15]-vertex[p+13]
     }
     const check=new Uint8Array(vertex.length)
     restoreVertices(check,planes,count)
     assert.equal(Buffer.compare(vertex,check),0,name)
     chunks.push(planes,source.subarray(pos+a,pos+a+b))
     part.bytes=[planes.length,b]
     pos+=a+b
   }
   assert.equal(pos,source.length)
   header.planes=1
   candidate=gzipSync(Buffer.concat([Buffer.from(JSON.stringify(header)+'\n'),...chunks]),{level:6})
   writeFileSync(file,candidate)
 }
 if(candidate.length<input.length){
   saved+=input.length-candidate.length
   writeFileSync(path,candidate)
 }
}
console.log('Model transfer',total,'→',total-saved,'bytes ('+Math.round(saved*100/total)+'% smaller)')
