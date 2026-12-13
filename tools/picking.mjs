// Compare the same 256 sight lines against stationary architecture.
// See research/performance.md for the optional earlier module.
import {readFileSync} from 'node:fs'
import {Vector3,BufferGeometry,BufferAttribute,Mesh} from 'three'
import assert from 'node:assert/strict'
import {unpack} from '../src/decode.js'
import {sightline} from '../src/sightline.js'
const old=process.argv.includes('--compare')?(await import('../qa/previous-sightline.mjs')).sightline:null
for(const id of ['borobudur','strasbourg','angkor']){
 const parts=await unpack(readFileSync('dist/models/'+id+'.bin'))
 const roots=parts.map(({pos,index})=>{
   const g=new BufferGeometry()
   g.setAttribute('position',new BufferAttribute(pos,3))
   g.setIndex(new BufferAttribute(index,1))
   g.computeBoundingSphere()
   return new Mesh(g)
 })
 const lookups=Array.from({length:256},(_,i)=>{
   const a=i*Math.PI/128,r=id==='angkor'?280:82
   const eye=new Vector3(r*Math.cos(a),12+23*(i%17)/16,r*Math.sin(a))
   const dir=new Vector3(0,8,0).sub(eye).normalize()
   return [eye,dir]
 })
 const both=old?[old(),sightline()]:[sightline()]
 function check(k){
   const t=performance.now()
   const depths=lookups.map(([eye,d])=>both[k].nearest(roots,eye,d))
   const elapsed=performance.now()-t
   return {depths,elapsed}
 }
 const a=check(0)
 assert.ok(a.depths.every(Number.isFinite),id)
 if(old)assert.deepEqual(a.depths,check(1).depths)
 const total=both.map(()=>[])
 for(let i=0;i<6;i++)for(const k of old?(i%2?[1,0]:[0,1]):[0]){
   const {depths,elapsed}=check(k)
   assert.deepEqual(depths,a.depths)
   total[k].push(Math.round(elapsed*100)/100)
 }
 console.log(id,a.depths.filter(Number.isFinite).length,'hits',JSON.stringify(total))
}
