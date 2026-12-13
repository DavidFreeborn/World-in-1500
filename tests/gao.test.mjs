import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferGeometry,BufferAttribute,Mesh,Group,Vector3} from 'three'
import {sightline} from '../src/sightline.js'
import {unpack} from '../src/decode.js'

// Check all three flights, both turns and the summit on the actual
// quantised geometry. Probe each tread at its centre and on both sides.
test('Gao has continuous footing and clearance through the low passage',async()=>{
 const trace=sightline(),m=new Group()
 for(const {pos,index} of await unpack(readFileSync('public/models/gao.bin'))){
   const geometry=new BufferGeometry()
   geometry.setAttribute('position',new BufferAttribute(pos,3))
   geometry.setIndex(new BufferAttribute(index,1))
   m.add(new Mesh(geometry))
 }
 const norm=new Vector3(0,-1,0),up=new Vector3(0,1,0)
 const points=[]
 for(let j=0;j<27;j++){
  const t=(j+.5)/27
  points.push([-6.05+11.24*t,6.342*(j+1)/27,6-.946*t+.445])
 }
 points.push([5.45,6.34,5.5],[5.768,6.34,5.47],[5.768,6.34,5.182],[5.768,6.34,4.925],[5.768,6.34,4.61],[5.768,6.34,4.21],[5.768,6.34,3.85],[5.768,6.34,3.51],[5.768,6.34,3.29])
 for(let j=0;j<23;j++){
  const t=(j+.5)/23,z=3.19-(3.19+1.657)*t
  points.push([(5.18-1.04*t)*(1+z/96)+.11*t+.403,6.343+5.819*(j+1)/23,z])
 }
 points.push([4.56,12.16,-1.84],[4.54,12.16,-2.094],[4.25,12.16,-2.103],[3.9,12.16,-2.09],[3.53,12.16,-2.09],[3.25,12.16,-2.09],[2.91,12.16,-2.09],[2.69,12.16,-2.09])
 for(let j=0;j<20;j++){
  const t=(j+.5)/20
  points.push([2.649-(2.649+1.146)*t,12.163+4.829*(j+1)/20,-1.708+.402*t-.371])
 }
 points.push([-1.32,16.992,-1.67],[-1.555,16.992,-1.67],[-1.56,16.992,-1.421],[-1.56,16.992,-1.19],[-1.56,16.992,-.81],[-1.56,16.992,-.55])
 let min=100
 for(const [i,[x,y,z]] of points.entries()){
  const arc=i>70&&i<85
  const dir=points[Math.min(i+1,points.length-1)].map((v,j)=>v-points[Math.max(0,i-1)][j])
  const [ux,,uz]=new Vector3(...dir).setY(0).normalize().toArray()
  for(const q of [-.17,0,.17]){
    const p=new Vector3(x+uz*q,y+.24,z-ux*q)
    const h=.24-trace.nearest([m],p,norm,.81)
    const ceiling=.24+trace.nearest([m],p,up,2.2)-h
    min=Math.min(min,ceiling)
    assert.ok(Math.abs(h)<=.122,'bad stair height at sample '+i+' offset '+q)
    assert.ok(ceiling>=(arc?.75:1.63),'blocked stair at sample '+i+' offset '+q)
  }
 }
 assert.equal(points.length*3,279)
 assert.ok(min<1.1)
})
