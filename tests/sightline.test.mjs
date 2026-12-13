import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Group,Mesh,PerspectiveCamera,Raycaster,Vector2,Vector3} from 'three'
import {sightline,magnify} from '../src/sightline.js'
import {rises} from '../src/data/floodplain.js'
import {site} from '../src/entries/cahokia.js'

test('A lateral wheel gesture keeps the picked detail in the same pixel',()=>{
 const camera=new PerspectiveCamera(40,1.67,.02,1000)
 camera.position.set(-19,14,37)
 const orbit={target:new Vector3(3,5,-2)}
 camera.lookAt(orbit.target)
 camera.updateMatrixWorld()
 const direction=camera.getWorldDirection(new Vector3())
 const rig=camera.clone()
 const point=new Vector2(.71,-.67),r=new Raycaster()
 r.setFromCamera(point,camera)
 const anchor=r.ray.at(31,new Vector3())
 for(const factor of [.72,.75,.92,.89,1.1,1.24,1.3]){
   r.setFromCamera(point,camera)
   magnify(camera,orbit,rig,r.ray,camera.position.distanceTo(anchor),factor,90)
   camera.position.copy(rig.position)
   camera.lookAt(orbit.target)
   camera.updateMatrixWorld()
   const {x,y}=anchor.clone().project(camera)
   assert.ok(Math.hypot(x-point.x,y-point.y)<1e-8)
   assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(direction)<1e-8)
 }
})

test('Camera rays pass between facing stones and stop just before solid surfaces',()=>{
 const root=new Group(),probes=sightline()
 const wall=new Mesh(new BoxGeometry(4,7,.35,24,16,1))
 const invisible=wall.clone(),footprint=wall.clone()
 invisible.visible=false
 footprint.userData.passThrough=true
 for(const s of [-1,1]){
   const post=new Mesh(new BoxGeometry(.5,4,1))
   post.position.x=s*1.12
   root.add(post)
 }
 wall.position.z=-3
 root.position.x=6
 root.add(wall,invisible,footprint)
 root.updateMatrixWorld()
 const origin=new Vector3(6,0,5),direction=new Vector3(0,0,-1)
 assert.ok(Math.abs(probes.nearest([root],origin,direction)-7.825)<1e-6)
 const next=new Vector3(6,0,-9)
 assert.equal(probes.stop([root],origin,next),true)
 assert.ok(Math.abs(next.z+2.505)<1e-6)
 assert.equal(probes.stop([root],next,origin.clone()),false)
 assert.equal(probes.nearest([root],new Vector3(7,0,5),direction),4.5)
})

test('The surveyed neighbours use the same datum at their edges and remain outside the central earthwork',()=>{
 assert.equal(rises.length,8)
 for(const [x,z,data] of rises){
   const h=Buffer.from(data,'base64')
   assert.equal(h.length,37**2)
   assert.ok(Math.max(...h)>30&&Math.max(...h)<site.height*10)
   for(let i=0;i<h.length;i++){
     const u=(i%37-18)*4,v=(Math.floor(i/37)-18)*4
     if(Math.max(Math.abs(u),Math.abs(v))===72||Math.max(Math.abs(x+u),Math.abs(z+v))<=145)assert.equal(h[i],0)
   }
 }
})
