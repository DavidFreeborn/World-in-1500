// Run after npm run build with node tools/zoom.mjs. Observe the actual
// WebGL view matrices and colour buffer, without adding a viewer test API.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {sculpture} from '../src/sculpture.js'
import {Group,PerspectiveCamera,BufferAttribute,BufferGeometry,DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {unpack} from '../src/decode.js'
import {siteById} from '../src/sites.js'
import {local,localPage} from './local.mjs'

function observe(){
 const api=window.zoomProbe={frames:[],errors:[],wheels:[],enabled:false}
 addEventListener('webglcontextlost',()=>api.errors.push('context lost'),true)
 addEventListener('wheel',event=>{
   const b=event.target.getBoundingClientRect()
   api.wheels.push({x:2*(event.clientX-b.left)/b.width-1,y:1-2*(event.clientY-b.top)/b.height,dy:event.deltaY})
 },true)
 const locations=new WeakMap(),programs=new WeakMap()
 let program,active,largest=0
 const gl=WebGL2RenderingContext.prototype
 const {getUniformLocation,useProgram,uniformMatrix4fv,drawElements}=gl
 gl.getUniformLocation=function(p,name){
   const loc=getUniformLocation.call(this,p,name)
   if(loc&&(name==='viewMatrix'||name==='projectionMatrix'))locations.set(loc,{p,name})
   return loc
 }
 gl.useProgram=function(p){
   program=p
   return useProgram.call(this,p)
 }
 gl.uniformMatrix4fv=function(loc,transpose,value,...args){
   const entry=locations.get(loc)
   if(entry){
     const {p,name}=entry
     if(!programs.has(p))programs.set(p,{})
     programs.get(p)[name]=Array.from(value)
   }
   return uniformMatrix4fv.call(this,loc,transpose,value,...args)
 }
 gl.drawElements=function(mode,count,...args){
   const state=programs.get(program)
   // Pick the largest perspective mesh of the frame. Ignore the
   // orthographic shadow pass, environment preparation and screen quad.
   if(api.enabled&&count>largest&&state?.viewMatrix&&state.projectionMatrix?.[11]===-1&&this.canvas.matches?.('.stage canvas')){
     active={gl:this,view:state.viewMatrix,projection:state.projectionMatrix}
     largest=count
   }
   return drawElements.call(this,mode,count,...args)
 }
 const scratch=document.createElement('canvas')
 scratch.width=96;scratch.height=54
 const ctx=scratch.getContext('2d',{willReadFrequently:true})
 function readback({gl,view,projection}){
   // preserveDrawingBuffer is off. Read immediately at the end of each
   // rendering callback, before Chromium hands the image to the compositor.
   const c=gl.canvas
   ctx.drawImage(c,0,0,96,54)
   const {data}=ctx.getImageData(0,0,96,54)
   const error=gl.getError()
   if(error||gl.isContextLost())api.errors.push('WebGL error '+error)
   let sum=0,squares=0,white=0
   const pixels=data.length/4
   for(let i=0;i<data.length;i+=4){
     const l=(data[i]+data[i+1]+data[i+2])/3
     sum+=l;squares+=l*l
     if(Math.min(data[i],data[i+1],data[i+2])>239)white++
   }
   const mean=sum/pixels,deviation=Math.sqrt(Math.max(0,squares/pixels-mean*mean))
   if(white>.1*pixels||mean>239||deviation<.75)api.errors.push('blank or white frame '+JSON.stringify({mean,deviation,white}))
   const style=getComputedStyle(c)
   if(!c.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||style.visibility!=='visible'||+style.opacity<.95||!c.clientWidth)api.errors.push('canvas hidden during navigation')
   api.frames.push({view,projection,mean,white:white/pixels})
 }
 const request=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=cb=>request(time=>{
   largest=0;active=null
   cb(time)
   if(active)readback(active)
 })
}

// Use Three's conventional triangle raycast against the shipped mesh as
// an independent reference for the distance to each selected carving.
async function loadModel(id){
 const parts=await unpack(await readFile('dist/models/'+id+'.bin'))
 const root=new Group(),camera=new PerspectiveCamera()
 for(const {pos,index,opts} of parts){
   const material=new MeshBasicMaterial({side:DoubleSide})
   material.name=opts?.name
   material.userData=opts?.userData??{}
   const g=new BufferGeometry()
   g.setAttribute('position',new BufferAttribute(pos,3))
   g.setIndex(new BufferAttribute(index,1))
   root.add(new Mesh(g,material))
 }
 // Reconstruct the active surfaces from the measured view, including the
 // shared statues that replace their distant silhouettes during the zoom.
 const detail=sculpture(id,root)
 return {
   update({view,projection}){
     if(!detail)return
     camera.matrixWorld.fromArray(view).invert().decompose(camera.position,camera.quaternion,camera.scale)
     camera.projectionMatrix.fromArray(projection)
     detail.update(camera)
     root.updateMatrixWorld()
   },
   surfaces:()=>root.children.filter(m=>m.visible)
 }
}
function pose({view:m,projection:p}){
 assert.ok(m.every(Number.isFinite)&&p.every(Number.isFinite),'invalid camera transform')
 const right=new Vector3(m[0],m[4],m[8]),up=new Vector3(m[1],m[5],m[9]),forward=new Vector3(-m[2],-m[6],-m[10])
 const eye=new Vector3().addScaledVector(right,-m[12]).addScaledVector(up,-m[13]).addScaledVector(forward,m[14])
 const ray=(x,y)=>forward.clone().addScaledVector(right,x/p[0]).addScaledVector(up,y/p[5]).normalize()
 return {eye,forward,ray}
}

async function test(browser,id,width,height){
 const page=await localPage(browser,width,height)
 const monitorErrors=[]
 page.on('pageerror',e=>monitorErrors.push(e.message))
 page.on('console',m=>{
   if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY|context lost/i.test(m.text()))monitorErrors.push(m.text().slice(0,320))
 })
 page.on('response',r=>{if(r.status()>=400)monitorErrors.push(r.status()+' '+r.url())})
 await page.addInitScript(observe)
 const model=await loadModel(id)
 await page.goto(local+'#'+id)
 await page.waitForSelector('.stage[data-site="'+id+'"][aria-busy="false"]:not(.unavailable)',{timeout:50000})
 const c=page.locator('.stage canvas')
 await page.evaluate(()=>{window.zoomProbe.enabled=true})
 let current,wheels=0,frames=0,peakWhite=0,action=''
 const status=()=>id+' '+width+' '+action
 async function flush(){
   const batch=await page.evaluate(async()=>{
     await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
     const {frames,wheels,errors}=window.zoomProbe
     return {samples:frames.splice(0),wheel:wheels.at(-1),errors}
   })
   assert.deepEqual([...monitorErrors,...batch.errors],[],status())
   for(const sample of batch.samples){
     peakWhite=Math.max(peakWhite,sample.white)
     frames++
   }
   for(const sample of batch.samples){current=pose(sample);model.update(sample)}
   return batch
 }
 async function reset(){
   action='detail preset'
   await page.locator('[data-pose=close]').click()
   await c.focus()
   const {samples}=await flush()
   assert.ok(samples.length,status()+' never rendered')
   // A close preset inside the old rectangular exclusion zone must start
   // at the declared terrace, not at the monument's outer perimeter.
   const [eye,target]=siteById[id].close.map(point=>new Vector3(...point))
   const p=samples.at(-1).projection,scale=Math.min(1.63,Math.max(1,.9*p[0]/p[5]))
   eye.sub(target).multiply(new Vector3(scale,1,scale)).add(target)
   assert.ok(current.eye.distanceTo(eye)<.002,status()+' displaced from preset')
   assert.ok(current.forward.distanceTo(target.sub(eye).normalize())<.0002,status()+' preset lost its target')
 }
 const distance=(ray,where=current.eye)=>new Raycaster(where,ray).intersectObjects(model.surfaces(),false)[0]?.distance
 async function wheel(dy){
   const before=current
   await page.mouse.wheel(0,dy)
   await page.waitForFunction(n=>window.zoomProbe.wheels.length===n,++wheels,{timeout:5000})
   const {samples,wheel}=await flush()
   assert.equal(wheel.dy,dy,status()+' wheel delivery')
   const axis=before.ray(wheel.x,wheel.y)
   for(const sample of samples){
     const {eye,forward}=pose(sample),delta=eye.sub(before.eye)
     assert.ok(forward.distanceTo(before.forward)<.0002,status()+' changed bearing')
     const travel=delta.dot(axis)
     assert.ok(travel*Math.sign(dy)<.001,status()+' dolly reversed direction')
     assert.ok(delta.addScaledVector(axis,-travel).length()<.003,status()+' jumped off the pointer ray')
   }
   return {axis,moved:before.eye.distanceTo(current.eye)}
 }
 async function orbit(radius){
   const start=current
   for(const key of ['ArrowRight','ArrowLeft']){
     action='reverse orbit '+key
     const before=current
     await c.press(key)
     const {samples}=await flush()
     assert.ok(samples.length,status()+' did not render')
     const turn=before.forward.angleTo(current.forward)
     assert.ok(turn>.08&&turn<.211,status()+' rotation '+turn)
     assert.ok(before.eye.distanceTo(current.eye)<radius*.22+.02,status()+' jumped away from detail')
   }
   assert.ok(current.forward.distanceTo(start.forward)<.001,status()+' failed to restore bearing')
   assert.ok(current.eye.distanceTo(start.eye)<.01,status()+' failed to restore eye')
 }
 await reset()
 for(const [u,v] of [[.5,.5],[.385,.574],[.638,.417]]){
   if(wheels)await reset()
   const b=await c.boundingBox()
   const x=Math.round(b.x+b.width*u),y=Math.round(b.y+b.height*v)
   await page.mouse.move(x,y)
   const origin=current.eye
   let depth
   for(let j=0;j<18;j++){
     action='wheel in '+u+','+v+' step '+j
     const {axis,moved}=await wheel(-170)
     if(!j){
       depth=distance(axis,origin)
       assert.ok(depth>.5&&depth<40,status()+' did not pick masonry, focus '+depth)
     }
     // A wheel tick is proportional to the remaining distance. Contact
     // can shorten a move but cannot throw the eye outside the structure.
     const limit=Math.min(depth*(1-Math.exp(-170*.00235)),Math.max(0,depth-.32))
     assert.ok(Math.abs(moved-limit)<.008,status()+' expected '+limit+' m, moved '+moved+' m')
     depth-=moved
   }
   assert.ok(Math.abs(depth-.32)<.01,status()+' failed to reach the surface')
   for(let j=0;j<5;j++){
     action='wheel out from contact '+u+','+v+' step '+j
     const {moved}=await wheel(170)
     assert.ok(Math.abs(moved-depth*Math.expm1(170*.00235))<.008,status()+' stalled or jumped '+moved+' m')
     depth+=moved
   }
   // Reverse on the centre target after backing away. Occlusion is valid
   // on off-centre targets, where an orbit can hit an adjacent carving.
   if(u===.5)await orbit(depth)
 }
 // Change the focus four times without returning to the preset. Both
 // small wheel deltas and a large capped tick are exercised.
 await reset()
 const box=await c.boundingBox()
 for(const [u,v,dy] of [[.57,.53,-42],[.435,.484,-470],[.516,.571,61],[.465,.49,-87]]){
   action='retarget '+u+','+v+' wheel '+dy
   await page.mouse.move(Math.round(box.x+u*box.width),Math.round(box.y+v*box.height))
   const origin=current.eye
   const {axis,moved}=await wheel(dy)
   const depth=distance(axis,origin)
   const expected=Math.abs(depth*Math.expm1(Math.max(-.42,dy*.00235)))
   assert.ok(depth>.8&&Math.abs(moved-expected)<.008,status()+' expected '+expected+' m, moved '+moved+' m')
 }

 // Check pointer capture and the actual drag path, including every
 // intermediate frame as the mouse moves in each direction.
 await reset()
 const initial=current,range=distance(initial.forward)
 const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2)
 const step=Math.max(3,Math.round(box.height*.009))
 await page.mouse.move(x,y)
 await page.mouse.down()
 for(const k of [1,2,3,4,3,2,1,0]){
   action='drag '+k
   const before=current
   await page.mouse.move(x+k*step,y)
   const {samples}=await flush()
   assert.ok(samples.length,status()+' drag was lost')
   for(const sample of samples){
     const state=pose(sample)
     assert.ok(state.eye.distanceTo(before.eye)<.12*Math.max(range,8),status()+' jumped on drag')
     assert.ok(state.forward.angleTo(before.forward)<.081,status()+' jumped on rotation')
   }
   if(k===4)assert.ok(current.forward.angleTo(initial.forward)>.08,status()+' failed to turn')
 }
 await page.mouse.up()
 assert.ok(current.eye.distanceTo(initial.eye)<.01,status()+' drag did not return to detail')
 assert.ok(current.forward.distanceTo(initial.forward)<.001,status()+' drag failed to restore bearing')

 // The keyboard controls must also stop at the first visible surface.
 // An extra sequence of inputs at contact must not accumulate dead travel.
 await reset()
 const start=current
 const depth=distance(start.forward)
 for(let j=0;j<21;j++){
   action='keyboard dolly '+j
   const before=current
   await c.press(j<20?'=':'-')
   await flush()
   const delta=current.eye.clone().sub(before.eye)
   const moved=delta.dot(start.forward)
   const left=depth-start.eye.distanceTo(before.eye)
   const expected=j<20?Math.min(.21*left,Math.max(0,left-.32)):left*(1-1/.79)
   assert.ok(Math.abs(moved-expected)<.008,status()+' expected '+expected+' m, moved '+moved+' m')
   assert.ok(delta.addScaledVector(start.forward,-moved).length()<.003,status()+' jumped sideways')
   assert.ok(start.forward.distanceTo(current.forward)<.0002,status()+' changed bearing')
   if(j===19)assert.ok(Math.abs(left-moved-.32)<.01,status()+' keyboard failed to reach carving')
 }
 await flush()
 assert.ok(frames>80,id+' too few rendered frames to assess')
 console.log(id,width+'×'+height,wheels,'wheel events,',frames,'frames, peak white',+(100*peakWhite).toFixed(2)+'%')
 await page.close()
}
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 for(const [width,height] of [[412,842],[1200,826]])for(const id of ['borobudur','sanchi'])await test(browser,id,width,height)
}finally{await browser.close()}
