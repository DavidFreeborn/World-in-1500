// Run after building. Compare the arrays delivered to WebGL, including
// cache hits in the build process, placements and untouched index buffers.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {unpack} from '../src/decode.js'
let models=0,batches=0,vertices=0,triangles=0,source=0,served=0
for(const file of readdirSync('public/models')){
 if(!file.endsWith('.bin')||file.endsWith('-relief.bin'))continue
 const raw=readFileSync('public/models/'+file),web=readFileSync('dist/models/'+file)
 const [a,b]=await Promise.all([unpack(raw),unpack(web)])
 source+=raw.length
 served+=web.length
 assert.equal(a.length,b.length,file)
 for(let i=0;i<a.length;i++){
   for(const key of ['pos','normal','rgb','uv','index']){
     const x=a[i][key],y=b[i][key]
     if(x===null){assert.equal(y,null);continue}
     assert.equal(x.constructor,y.constructor)
     assert.equal(Buffer.compare(Buffer.from(x.buffer,x.byteOffset,x.byteLength),
       Buffer.from(y.buffer,y.byteOffset,y.byteLength)),0,file+' '+i+' '+key)
   }
   assert.equal(a[i].kind,b[i].kind)
   assert.deepEqual(a[i].opts,b[i].opts)
   batches++
   vertices+=a[i].pos.length/3
   triangles+=a[i].index.length/3
 }
 models++
}
console.log({models,batches,vertices,triangles,source,served})
