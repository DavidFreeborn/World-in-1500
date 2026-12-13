import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import sharp from 'sharp'
import * as T from 'three'
import {unpack} from '../src/decode.js'
import {summit} from '../src/summit.js'
import {fitTerrace} from '../src/terrace.js'
import {imageFor} from '../src/assets.js'
import {sites} from '../src/sites.js'

const model=id=>readFileSync('public/models/'+id+'.bin')
const header=id=>{
 const data=gunzipSync(model(id))
 return JSON.parse(data.subarray(0,data.indexOf(10)))
}

test('The 1150 summit floor, screen and every upright meet the earth. Switching back restores the survey.',async()=>{
 const [{pos,index,normal}]=await unpack(model('cahokia'))
 const geometry=new T.BufferGeometry()
 geometry.setIndex(new T.BufferAttribute(index,1))
 geometry.setAttribute('position',new T.BufferAttribute(pos,3))
 geometry.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 const mound=new T.Mesh(geometry,new T.MeshBasicMaterial())
 mound.material.userData.occupied={value:0}
 const scene=new T.Scene(),assets={own:x=>x,texture:async()=>null}
 const house=await summit(assets),context={summit:house}
 const initial=pos.slice(),floor=fitTerrace({children:[mound]},scene,context,assets,true)
 const {x,y,z}=house.position
 const old=floor(x,z)
 house.visible=true
 context.setDate(true)
 assert.notEqual(mound.geometry,geometry)
 assert.equal(mound.geometry.attributes.normal.array.constructor,Float32Array)
 const sample=(a,b)=>assert.ok(Math.abs(floor(x+a,z+b)-y)<.0001,`uneven floor at ${a},${b}`)
 for(let u=-173;u<=173;u++)for(let v=-87;v<=72;v++)sample(u/10,v/10)
 const timbers=house.children.find(t=>t.isInstancedMesh)
 const matrix=new T.Matrix4(),base=new T.Vector3(),top=new T.Vector3()
 let rooted=0
 for(let i=0;i<timbers.count;i++){
   timbers.getMatrixAt(i,matrix)
   base.set(0,-.5,0).applyMatrix4(matrix)
   top.set(0,.5,0).applyMatrix4(matrix)
   if(top.y-base.y<1.5)continue
   sample(base.x,base.z)
   assert.ok(y+base.y<floor(x+base.x,z+base.z))
   rooted++
 }
 assert.equal(rooted,569)
 // Check against independent triangle intersections as well as the camera sampler.
 const ray=new T.Raycaster()
 mound.material.side=T.DoubleSide
 for(const [u,v] of [[-17.2,-8.6],[17.2,7.1],[15,-6],[-15,6],[0,12],[0,0]]){
   ray.set(new T.Vector3(x+u,80,z+v),new T.Vector3(0,-1,0))
   const hit=ray.intersectObject(mound)[0]
   assert.ok(Math.abs(hit.point.y-y)<.0001)
 }
 house.visible=false
 context.setDate(false)
 assert.equal(mound.geometry,geometry)
 assert.deepEqual(pos,initial)
 assert.equal(floor(x,z),old)
})

test('The two Byzantine domes use different profiles and share the masonry palette',()=>{
 const first=header('istanbul-537'),second=header('istanbul-562')
 assert.ok(second.size[1]-first.size[1]>5)
 for(const id of ['istanbul-537','istanbul-562']){
   assert.equal(imageFor('stone',id),imageFor('stone','istanbul'))
   assert.equal(imageFor('ashlar',id),'cutstone')
   assert.ok(!sites.some(site=>site.id===id))
 }
})

test('The portal paintings stay separate from the early cathedral',async()=>{
 const base=header('moscow'),paint=header('moscow-paint')
 assert.ok(base.parts.every(p=>p.kind!=='fresco'))
 assert.ok(paint.parts.length&&paint.parts.every(p=>p.kind==='fresco'))
 assert.ok(paint.min[1]>0&&paint.min[1]+paint.size[1]<base.size[1]/2)
 assert.ok(!sites.some(s=>s.id==='moscow-paint'))
 for(const suffix of ['','-n']){
    const image=await sharp('public/textures/fresco'+suffix+'.webp').metadata()
    assert.ok(image.width>=1024&&image.height>=1024)
 }
 for(const phase of ['istanbul','istanbul-537','istanbul-562']){
    const fabric=header(phase).parts.map(p=>imageFor(p.kind,phase))
    assert.ok(fabric.includes('fired')&&fabric.includes('enamel'))
 }
})

test('The five glazed finishes have matching colour and relief at full resolution',async()=>{
 for(const [id,kind,w,h] of [['kaifeng','song',1536,768],['samarkand','timurid',768,1152],
   ['samarkand','girih',1024,1024],['samarkand','banai',896,896],['kaifeng','votive',576,1056]]){
   assert.ok(header(id).parts.some(p=>p.kind===kind))
   for(const suffix of ['','-n']){
     const {width,height}=await sharp('public/textures/'+kind+suffix+'.webp').metadata()
     assert.deepEqual([width,height],[w,h])
   }
 }
})
