import {imageFor} from '../src/assets.js'
import {figures} from '../src/figures.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {geoEqualEarth} from 'd3-geo'
import {BoxGeometry,Matrix4,Vector3} from 'three'
import {navigation,pagodaRadius,passageFloor,stairEdge,wallClearance} from '../src/navigation.js'
import {terrain} from '../src/landscape.js'
import {terrainMaterials} from '../src/data/land.js'
import {sites,figureId} from '../src/sites.js'
import {centres} from '../src/polities.js'
import {regionNote} from '../src/regionNotes.js'
import {build as heketa} from '../src/models/tonga.js'
import {levels} from '../src/data/courses.js'

import {unpack} from '../src/decode.js'

test('The pagoda camera clears every eave and bell',async()=>{
  const parts=await unpack(readFileSync('public/models/kaifeng.bin'))
  let gap=Infinity
  for(const {pos} of parts)for(let i=0;i<pos.length;i+=3){
    gap=Math.min(gap,pagodaRadius(pos[i+1])-Math.hypot(pos[i],pos[i+2]))
  }
  assert.ok(gap>.10,'minimum radial clearance '+gap)
})

test('A level approach follows the two gate stairs without jumping',()=>{
  for(const [id,x,start,end,top] of [['trowulan',0,6,0,2.48],['nanmadol',1,40,18,2.05]]){
    let previous=0
    for(let z=start;z>=end;z-=.1){
      const y=passageFloor(id,x,z)
      assert.ok(y>=previous&&y-previous<.09)
      previous=y
    }
    assert.ok(Math.abs(previous-top)<.0001)
  }
  for(let z=0;z<6;z+=.1)assert.equal(passageFloor('trowulan',0,z),passageFloor('trowulan',0,-z))
})

await MeshoptDecoder.ready
const readJSON=path=>JSON.parse(readFileSync(path,'utf8'))
test('Earth registration, distinct sites and NE course heights',()=>{
  const projection=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
  assert.equal(new Set(sites.map(x=>x.id)).size,sites.length)
  assert.ok(sites.length>=31)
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
for(const folder of ['models','scale'])for(const {id,height} of [...sites,{id:'miyakami',height:14},...[...new Set(sites.map(figureId))].map(id=>({id,height:1.7}))]){
 if(folder==='scale'&&id==='miyakami')continue
 test(folder+' '+id+' web mesh decodes in bounds and agrees with the orthographic drawing',()=>{
   const packed=gunzipSync(readFileSync('public/'+folder+'/'+id+'.bin'))
   const end=packed.indexOf(10),header=JSON.parse(packed.subarray(0,end))
   const dimensions=readJSON('public/plates/'+id+'.json')
   const H=header.min[1]+header.size[1]
   assert.equal(header.name,id)
   assert.ok(Math.abs(dimensions.front.height-H)<.001)
   assert.ok(Math.abs(height-H)<(height>2?.51:.00001))
   assert.ok(Math.abs(dimensions.front.width-header.size[0])<.001)
   const stride=header.stride??16
   assert.equal(stride,folder==='scale'?12:16)
   const bounds=new Set()
   let o=end+1,triangles=0
   for(const part of header.parts){
     const [a,b]=part.bytes
     const vertices=new Uint8Array(part.count*stride)
     const indices=new Uint32Array(part.triangles*3)
     MeshoptDecoder.decodeVertexBuffer(vertices,part.count,stride,packed.subarray(o,o+a))
     MeshoptDecoder.decodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4,packed.subarray(o+a,o+a+b))
     assert.ok(indices.every(n=>n<part.count))
     const raw=new Uint16Array(vertices.buffer)
     for(let i=0;i<raw.length;i+=stride/2)for(let j=0;j<3;j++){
       const q=raw[i+j]
       if(q===0||q===65535)bounds.add(j*65536+q)
     }
     assert.ok(part.step>0)
     triangles+=part.triangles;o+=a+b
     const image=imageFor(part.kind,id)
     if(image){
       for(const suffix of ['','-n'])assert.ok(existsSync('public/textures/'+image+suffix+'.webp'))
     }
   }
   assert.equal(o,packed.length)
   assert.equal(bounds.size,6,id+" coordinate extrema")
   const ceiling=folder==='scale'?75000:({angkor:1550000,thanjavur:1300000,moscow:1200000,gao:1100000,
     pisa:1140000,istanbul:1400000,gyantse:685000,gonbad:630000,uxmal:1280000,raqchi:1340000,nanmadol:1400000,
     kaifeng:1100000,tulum:950000,andria:720000,trowulan:660000,wudang:650000,
     strasbourg:1200000,sanchi:1300000,borobudur:1500000})[id]??610000
   assert.ok(triangles>(folder==='scale'?2000:10000)&&triangles<ceiling,id+' has '+triangles+' triangles in '+folder)
   if(!id.startsWith('person-')){
     assert.equal(dimensions.base.height,5)
     assert.ok(Math.abs(dimensions.plan.height-header.size[2])<.001)
     for(const mode of ['base','small','plan','front'])assert.ok(existsSync('public/plates/'+id+'-'+mode+'.webp'))
   }
 })
}

test('Material scans, relief and aerial camera exist for each site',()=>{
  for(const s of sites){
    for(const name of ['home','aerial','near','close']){
      assert.ok(s[name]?.flat().length===6&&s[name].flat().every(Number.isFinite),s.id+' '+name)
    }
    assert.ok(s.figure.length===4&&s.figure.every(Number.isFinite))
    if(s.isolated){
      assert.ok(s.bounds||s.radius||s.terrain,s.id)
      assert.ok(existsSync('research/'+s.id+'.md'),s.id)
      continue
    }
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
    if(s.id==='jerusalem'){
       assert.ok(existsSync('public/textures/jerusalem-n.webp'))
       continue // The shrine stands alone, with no landscape layer.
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

test('A visitor can reach the court through the western passage',()=>{
 const p=new Vector3(.12,1.68,16.23)
 for(let i=0;i<48;i++){
   const old=p.clone()
   p.z-=.1
   wallClearance(p,old,'lalibela')
   assert.ok(p.y<1.9&&p.z<old.z)
 }
})
test('The rock-cut church has a separate court and navigable approach',()=>{
 const raw=gunzipSync(readFileSync('public/models/lalibela-court.bin'))
 const {name,size}=JSON.parse(raw.subarray(0,raw.indexOf(10)))
 assert.equal(name,'lalibela-court')
 assert.ok(size[0]>32&&size[1]>11&&size[2]>32)
 const p=new Vector3(2.5,1.64,5.8)
 wallClearance(p,new Vector3(4,1.64,5.8),'lalibela',true)
 assert.ok(p.x>3.5&&p.x<4)
 p.set(13,1.64,6);wallClearance(p,null,'lalibela',true)
 assert.ok(p.x<11)
})
test('Heketa has a clear walk below the lintel but a solid beam overhead',()=>{
 const p=new Vector3(0,1.61,0)
 wallClearance(p,null,'tonga',true)
 assert.deepEqual(p.toArray(),[0,1.61,0])
 p.y=3.1
 wallClearance(p,new Vector3(0,2.65,0),'tonga')
 assert.ok(p.y<3)
})
test('Map layers retain finite projected polygons and documented source joins',()=>{
 const rows=readJSON('public/atlas/regions.json')
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 for(const test of [r=>r.c===null,r=>r.c!==null])assert.ok(rows.filter(test).length>=20)
 for(const {name,x,y,d,entry} of rows){
   assert.ok(name&&x>=0&&x<=1440&&y>=0&&y<=701)
   assert.ok(d.startsWith('M')&&d.endsWith('Z')&&!/NaN|Infinity/.test(d),name)
   if(entry!==null)assert.ok(centres[entry]?.url,name)
 }
})

test('Every mapped region has its own history and a source',()=>{
 const rows=readJSON('public/atlas/regions.json')
 const texts=new Set()
 for(const row of rows){
   const {text,source,url}=regionNote(row)
   assert.ok(text&&source&&url,row.name)
   assert.equal(new URL(url).protocol,'https:',row.name)
   assert.ok(!texts.has(text),row.name)
   texts.add(text)
 }
})

test('The three Heketa solids fit the recorded above-ground volumes',()=>{
 const group=heketa({mat:()=>undefined})
 const expected=[13.7,11.4,3.7]
 assert.equal(group.children.length,expected.length)
 group.children.forEach(({geometry:g},j)=>{
   const arr=g.index.array,p=g.attributes.position,a=new Vector3(),b=a.clone(),c=a.clone()
   let volume=0
   for(let i=0;i<arr.length;i+=3){
     a.fromBufferAttribute(p,arr[i]);b.fromBufferAttribute(p,arr[i+1]);c.fromBufferAttribute(p,arr[i+2])
     volume+=a.dot(b.cross(c))/6
   }
   assert.ok(Math.abs(volume-expected[j])<.08)
 })
})

test('Each site has a distinct scale figure and a record of the evidence',()=>{
 const ids=sites.map(figureId)
 assert.equal(new Set(ids).size,sites.length)
 for(const site of sites){
   assert.equal(figureId(site),'person-'+site.id)
   const {caption,source,url,evidence}=figures[site.id]
   assert.ok(caption&&source&&evidence)
   assert.equal(new URL(url).protocol,'https:')
 }
})
