import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {restoreVertices} from '../src/planes.js'
import {outletGeometry} from '../src/models/makara.js'
import {votive} from '../src/models/votive.js'

test('Plane deltas wrap in both coordinate words and colour channels',()=>{
 const data=new Uint8Array(32)
 const planes=new Uint8Array(32)
 planes[0]=252;planes[2]=255;planes[1]=6
 planes[17]=255;planes[19]=255
 planes[26]=250;planes[28]=10;planes[30]=255
 planes[21]=129;planes[27]=5;planes[29]=248
 restoreVertices(data,planes,2)
 assert.deepEqual(Array.from(data),[252,255,0,0,0,0,0,0,0,0,0,0,0,250,4,249,
   2,0,0,0,0,0,0,0,255,255,129,0,0,5,253,5])
 assert.throws(()=>restoreVertices(data,planes.subarray(1),2),/Incomplete/)
})
test('The five setbacks of Borobudur carry a hundred makara outlets',()=>{
 const mesh=gunzipSync(readFileSync('public/models/borobudur.bin'))
 const {parts}=JSON.parse(mesh.subarray(0,mesh.indexOf(10)))
 const plan=parts.flatMap(p=>p.opts?.userData?.instances??[])
 const mouths=plan.filter(([type])=>type==='makara')
 assert.equal(mouths.length,100)
 assert.equal(plan.filter(([type])=>type==='buddha').length,504)
 assert.equal(new Set(mouths.map(row=>row.slice(2,5).join(','))).size,100)
 for(const level of [0,1,2]){
   const g=outletGeometry(level)
   assert.ok(g.boundingSphere.radius<.72)
   for(const {array} of Object.values(g.attributes))assert.ok(array.every(Number.isFinite))
   g.dispose()
 }
})
test('The votive mould has a closed border and finite relief on the entire brick',()=>{
 for(let y=0;y<=168;y++)for(let x=0;x<=92;x++){
   const z=votive(x/92,y/168)
   assert.ok(z>=0&&z<.12)
   if(!x||!y||x===92||y===168)assert.equal(z,0)
 }
})
