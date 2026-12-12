import {Euler,MathUtils,Vector3} from 'three'

// A second navigation mode keeps the eye at a fixed height above the rendered
// terrain. Its limits leave clearance for projecting stairs, rocks and eaves.
const limits={
 pisa:[9.5,42],delhi:[8.38,46],chichen:[34.4,60],giza:[117.87,146]
}
export function eyeLevel(canvas,camera,orbit,site,signal,invalidate,feet){
 const stage=canvas.closest('.stage')
 const pad=stage.querySelector('.walk')
 const controls=[...pad.querySelectorAll('[data-walk]')]
 const keys={w:'forward',s:'back',a:'left',d:'right'}
 const presses=new Map(),fingers=new Map()
 const attitude=new Euler(0,0,0,'YXZ'),direction=new Vector3()
 const jp=site.id==='kyoto'
 const clamp=MathUtils.clamp
 let active=false,yaw=0,pitch=0,frame=0,last=0
 function turn(){
   pitch=clamp(pitch,-1.495,1.56)
   camera.quaternion.setFromEuler(attitude.set(pitch,yaw,0))
   invalidate()
 }
 function lookAt(point){
   direction.copy(point).sub(camera.position).normalize()
   yaw=Math.atan2(-direction.x,-direction.z)
   pitch=Math.asin(direction.y)
   turn()
 }
 function zoom(delta){
   camera.fov=clamp(camera.fov*delta,17,82)
   camera.updateProjectionMatrix()
   invalidate()
 }
 function aim(step){
   const angle=camera.fov*.0027
   if(step==='left')yaw+=angle
   if(step==='right')yaw-=angle
   if(step==='up')pitch+=angle
   if(step==='down')pitch-=angle
   if(step==='in')zoom(.8)
   if(step==='out')zoom(1.25)
   turn()
 }
 function move(right,front){
   const pos=camera.position
   let x=pos.x+right*Math.cos(yaw)-front*Math.sin(yaw)
   let z=pos.z-right*Math.sin(yaw)-front*Math.cos(yaw)
   if(jp){
     x=clamp(x,-9.4,9.4);z=clamp(z,8.76,21.5)
   }else{
     const [lo,hi]=limits[site.id]
     const dist=site.id==='giza'||site.id==='chichen'?Math.max(Math.abs(x),Math.abs(z)):Math.hypot(x,z)
     const factor=clamp(dist,lo,hi)/Math.max(.01,dist)
     x*=factor;z*=factor
   }
   const [floor,human]=feet()
   if(human&&Math.hypot(x-site.figure[0],z-site.figure[2])<.56)return
   pos.set(x,jp?site.near[0][1]:floor(x,z)+site.near[0][1],z)
   invalidate()
 }
 function tick(t){
   frame=0
   if(!active||!presses.size)return
   let dx=0,dz=0
   for(const action of presses.values()){
     if(action==='forward')dz++
     if(action==='back')dz--
     if(action==='right')dx++
     if(action==='left')dx--
   }
   if(dx||dz){
     const d=Math.min(54,t-last)*.00235/Math.hypot(dx,dz)
     move(dx*d,dz*d)
   }
   last=t;frame=requestAnimationFrame(tick)
 }
 function press(key,action){
   if(!active||presses.has(key))return
   presses.set(key,action)
   if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function clear(){
   cancelAnimationFrame(frame);frame=0
   presses.clear();fingers.clear()
 }
 function tap(action){
   move(action==='left'?-.58:action==='right'?.58:0,action==='forward'?.58:action==='back'?-.58:0)
 }
 for(const b of controls){
   const action=b.dataset.walk
   b.addEventListener('pointerdown',e=>{
     if(e.button!==0)return
     e.preventDefault()
     b.setPointerCapture(e.pointerId)
     tap(action)
     press(e.pointerId,action)
   },{signal})
   for(const event of ['lostpointercapture','pointercancel','pointerup']){
     b.addEventListener(event,e=>presses.delete(e.pointerId),{signal})
   }
   b.addEventListener('click',e=>{if(e.detail===0)tap(action)},{signal})
   b.addEventListener('contextmenu',e=>e.preventDefault(),{signal})
 }
 canvas.addEventListener('keydown',e=>{
   if(!active||e.ctrlKey||e.metaKey||e.altKey)return
   const key=e.key.toLowerCase(),action=Object.hasOwn(keys,key)&&keys[key]
   if(action){e.preventDefault();press(e.code,action)}
 },{signal})
 window.addEventListener('keyup',e=>presses.delete(e.code),{signal})
 window.addEventListener('blur',clear,{signal})
 canvas.addEventListener('blur',clear,{signal})
 document.addEventListener('visibilitychange',clear,{signal})
 signal.addEventListener('abort',clear,{once:true})
 canvas.addEventListener('wheel',e=>{
    if(!active)return
    e.preventDefault()
    zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?13:1)*.0016,-.27,.27)))
 },{passive:false,signal})
 canvas.addEventListener('pointerdown',e=>{
    if(!active||e.button!==0)return
    fingers.set(e.pointerId,[e.clientX,e.clientY])
    canvas.setPointerCapture(e.pointerId)
 },{signal})
 canvas.addEventListener('pointermove',e=>{
    if(!active||!fingers.has(e.pointerId))return
    const [x,y]=fingers.get(e.pointerId),u=e.clientX,v=e.clientY
    if(fingers.size===1){
      const k=MathUtils.degToRad(camera.fov)/Math.max(canvas.clientHeight,200)
      yaw+=(u-x)*k;pitch+=(v-y)*k;turn()
    }else if(fingers.size===2){
      const [a,b]=[...fingers].find(([k])=>k!==e.pointerId)[1]
      zoom(clamp(Math.hypot(x-a,y-b)/Math.max(1,Math.hypot(u-a,v-b)),.6,1.6))
    }
    fingers.set(e.pointerId,[u,v])
 },{signal})
 for(const event of ['lostpointercapture','pointercancel','pointerup']){
   canvas.addEventListener(event,e=>fingers.delete(e.pointerId),{signal})
 }
 return {
   get active(){return active},aim,lookAt,
   set(enabled){
     active=enabled;orbit.enabled=!enabled;pad.hidden=!enabled
     clear()
     camera.fov=40;camera.updateProjectionMatrix()
     if(!enabled)return
     const [eye,target]=site.near
     camera.position.fromArray(eye)
     if(camera.aspect<.9)camera.position.z+=(eye[2]-target[2])*(Math.min(1.6,.9/camera.aspect)-1)
     move(0,0)
     lookAt(new Vector3(...target))
   }
 }
}
