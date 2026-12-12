import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {geoEqualEarth} from 'd3-geo'
import {BoxGeometry,Matrix4,Vector3} from 'three'
import {navigation,stairEdge} from '../src/navigation.js'
import {terrain} from '../src/landscape.js'
import {terrainMaterials} from '../src/data/land.js'
import {sites} from '../src/sites.js'
import {centres} from '../src/polities.js'
import {levels} from '../src/data/courses.js'

await MeshoptDecoder.ready
const readJSON=path=>JSON.parse(readFileSync(path,'utf8'))
test('Earth registration, distinct sites and NE course heights',()=>{
  const projection=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
  assert.equal(new Set(sites.map(x=>x.id)).size,sites.length)
  assert.ok(sites.length>=5)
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

test('Material scans, relief and aerial camera exist for each site',()=>{
  for(const s of sites){
    const raw=readFileSync('public/models/'+s.id+'-relief.bin')
    assert.equal(raw.byteLength,257*257*2)
    const z=terrain(s,new Int16Array(raw.buffer,raw.byteOffset,257*257))
    assert.ok(s.aerial.flat().every(Number.isFinite))
    assert.ok(Number.isFinite(z(...s.coords)))
    if(s.id==='giza'){
      assert.ok(Math.abs(z(114,110))<.02)
      assert.equal(z(334.41,-353.86),6)
      assert.equal(z(574.45,-739.19),8.5)
      assert.ok(z(-875,5)<z(631,-595))
    }
    const {layers}=terrainMaterials[s.id]
    for(const k of [s.id+'-land',...layers,layers[0]+'-n']){
      assert.ok(existsSync('public/textures/'+k.replace('grey_plaster','plaster')+'.webp'),s.id+' '+k)
    }
  }
})
test('Orbit clears roofs continuously and walking cannot tunnel through walls',()=>{
  const nav=navigation(),cube=new BoxGeometry(1,1,1),flat=()=>0
  nav.begin(14,5,Math.PI/2,0)
  nav.add(cube,new Matrix4().makeScale(19,16,.6).setPosition(0,8,0),false)
  const h=x=>nav.above(x,5,1.7)
  assert.ok(h(14)>16)
  for(let u=11;u<26;u+=.01)assert.ok(Math.abs(h(u)-h(u+.01))<.08)
  const p=new Vector3(10,1.6,5),goal=new Vector3(18,1.6,7)
  nav.move(p,goal,true,flat,1.6)
  assert.ok(p.x<13.7&&p.x>13&&Math.abs(p.z-7)<.01)
  const fly=new Vector3(14,27,5)
  nav.move(fly,new Vector3(14,1,5),false,flat,0)
  assert.ok(fly.y>16&&fly.y<16.5)
  nav.show(false);nav.move(p,goal,true,flat,1.6)
  assert.ok(p.distanceTo(goal)<.001&&h(14)===1.7)
})
test('A sideways step at El Castillo slides along the stair without a backwards jump',()=>{
  const left={x:5.03,z:28.7}
  stairEdge(left,{x:5.13,z:28.7},5.12,34.4)
  assert.deepEqual(left,{x:5.12,z:28.7})
  const right={x:-34.25,z:3}
  stairEdge(right,{x:-34.41,z:3},5.12,34.4)
  assert.deepEqual(right,{x:-34.4,z:3})
})
test('A single long motion can climb successive low treads',()=>{
  const nav=navigation(),cube=new BoxGeometry(1,1,1)
  nav.begin(0,0,0,0)
  for(let i=1;i<=6;i++){
     nav.add(cube,new Matrix4().makeScale(2,i*.28,.35).setPosition(0,i*.14,i*.35),false)
  }
  const p=new Vector3(0,1.6,-1)
  nav.move(p,new Vector3(0,1.6,2.1),true,()=>0,1.6)
  assert.ok(Math.abs(p.y-3.28)<.01)
})
