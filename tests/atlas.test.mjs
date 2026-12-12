import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {geoEqualEarth} from 'd3-geo'
import {sites} from '../src/sites.js'
import {centres} from '../src/polities.js'
import {levels} from '../src/data/courses.js'

await MeshoptDecoder.ready
const readJSON=path=>JSON.parse(readFileSync(path,'utf8'))
test('Earth registration, distinct sites and NE course heights',()=>{
  const projection=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
  assert.equal(new Set(sites.map(x=>x.id)).size,5)
  for(const s of sites){
    const [x,y]=projection(s.coords)
    assert.ok(x>=0&&x<=1440&&y>=0&&y<=701)
    const lonlat=projection.invert([x,y])
    assert.ok(Math.hypot(...lonlat.map((n,i)=>n-s.coords[i]))<1e-8)
  }
  assert.equal(levels.length,204)
  assert.equal(levels[0],0)
  assert.ok(levels.slice(1).every((n,i)=>n>levels[i]&&n-levels[i]<1.5))
  assert.ok(Math.abs(levels[70]-2237.7*.0254)<.0001)
  assert.ok(Math.abs(levels.at(-1)-5451.8*.0254)<.0001)
})
test('Each political centre has coordinates, a distinct seat and a documented source',()=>{
  const notes=readFileSync('research/polities.md','utf8')
  const projection=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
  assert.equal(centres.length,35)
  assert.equal(new Set(centres.map(x=>x.seat)).size,centres.length)
  for(const {seat,coords,source,url,text,at} of centres){
    const [x,y]=projection(coords)
    assert.ok(x>=0&&x<=1440&&y>=0&&y<=701,seat)
    assert.ok(at>=0&&source&&text.length>30,seat)
    assert.equal(new URL(url).protocol,'https:')
    assert.ok(notes.includes(url),seat)
  }
})
for(const {id,height} of [...sites,{id:'miyakami',height:14},...sites.map(s=>({id:'person-'+s.id,height:1.7}))]){
 test(id+' web mesh decodes in bounds and agrees with the orthographic drawing',()=>{
   const packed=gunzipSync(readFileSync('public/models/'+id+'.bin'))
   const end=packed.indexOf(10),header=JSON.parse(packed.subarray(0,end))
   const dimensions=readJSON('public/plates/'+id+'.json')
   const H=header.min[1]+header.size[1]
   assert.equal(header.name,id)
   assert.ok(Math.abs(dimensions.front.height-H)<.001)
   assert.ok(Math.abs(height-H)<(height>2?.51:.00001))
   assert.ok(Math.abs(dimensions.front.width-header.size[0])<.001)
   let o=end+1,triangles=0
   for(const part of header.parts){
     const [a,b]=part.bytes
     const vertices=new Uint8Array(part.count*16)
     const indices=new Uint32Array(part.triangles*3)
     MeshoptDecoder.decodeVertexBuffer(vertices,part.count,16,packed.subarray(o,o+a))
     MeshoptDecoder.decodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4,packed.subarray(o+a,o+a+b))
     assert.ok(indices.every(n=>n<part.count))
     assert.ok(part.step>0)
     triangles+=part.triangles;o+=a+b
     if(!['plain','tile','bronze'].includes(part.kind)){
       for(const suffix of ['','-n'])assert.ok(existsSync('public/textures/'+part.kind+suffix+'.webp'))
     }
   }
   assert.equal(o,packed.length)
   assert.ok(triangles>10000&&triangles<510000)
   if(!id.startsWith('person-')){
     assert.equal(dimensions.base.height,5)
     assert.ok(Math.abs(dimensions.plan.height-header.size[2])<.001)
     for(const mode of ['base','small','plan','front'])assert.ok(existsSync('public/plates/'+id+'-'+mode+'.webp'))
   }
 })
}
