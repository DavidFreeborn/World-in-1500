import {Euler,MathUtils,Vector3} from 'three'

// Walking follows the ground. Flight keeps the current view direction.
const limits={pisa:[9.2,48],delhi:[8.12,46],chichen:[34.4,65],giza:[117.87,178]}
export function eyeLevel(canvas,camera,orbit,site,signal,invalidate,feet,constrainFlight){
 const stage=canvas.closest('.stage')
 const pad=stage.querySelector('.walk')
 const controls=[...pad.querySelectorAll('[data-walk]')]
 const keys={w:'forward',s:'back',a:'left',d:'right',q:'sink',e:'rise'}
 const presses=new Map(),fingers=new Map()
 const attitude=new Euler(0,0,0,'YXZ'),direction=new Vector3()
 const jp=site.id==='kyoto'
 const clamp=MathUtils.clamp
 let fly=false,sprint=false,active=false,yaw=0,pitch=0,frame=0,last=0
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
 function move(right,front,vertical=0){
   const pos=camera.position
   const travel=fly?front*Math.cos(pitch):front
   let x=pos.x+right*Math.cos(yaw)-travel*Math.sin(yaw)
   let z=pos.z-right*Math.sin(yaw)-travel*Math.cos(yaw)
   const [floor,human]=feet()
   if(fly){
     pos.set(x,pos.y+vertical+front*Math.sin(pitch),z)
     constrainFlight(true)
     turn()
     return
   }
   if(jp){
     x=clamp(x,-15,13);z=clamp(z,8.76,25)
   }else{
     const [lo,hi]=limits[site.id]
     if(['giza','chichen'].includes(site.id)){
       x=clamp(x,-hi,hi);z=clamp(z,-hi,hi)
       const wall=site.id==='giza'?lo:Math.min(Math.abs(x),Math.abs(z))<5.12?lo:28.7
       if(Math.max(Math.abs(x),Math.abs(z))<wall){
          if(Math.abs(pos.x)>=Math.abs(pos.z))x=Math.sign(pos.x)*wall
          else z=Math.sign(pos.z)*wall
       }
     }else{
       const dist=Math.hypot(x,z),factor=clamp(dist,lo,hi)/Math.max(.01,dist)
       x*=factor;z*=factor
     }
   }
   if(human){
     const dx=x-site.figure[0],dz=z-site.figure[2],d=Math.hypot(dx,dz)
     if(d<.63&&d>.0001){x=site.figure[0]+dx*.63/d;z=site.figure[2]+dz*.63/d}
   }
   pos.set(x,jp?site.near[0][1]:floor(x,z)+site.near[0][1],z)
   invalidate()
 }
 function distance(){
   const {x,y,z}=camera.position
   const d=['giza','chichen'].includes(site.id)?Math.max(Math.abs(x),Math.abs(z)):Math.hypot(x,z)
   const side=site.width*.5*(site.id==='giza'?Math.max(0,1-y/146.6):site.id==='chichen'?Math.max(.26,1-y/36):1)
   return Math.max(d-side,y-site.height,0)
 }
 const speed=()=>fly?clamp(1.8+.26*distance(),2,48):2.25
 function tick(t){
   frame=0
   if(!active||!presses.size)return
   let dx=0,dz=0,dy=0
   for(const action of presses.values()){
     if(action==='forward')dz++
     if(action==='back')dz--
     if(action==='right')dx++
     if(action==='left')dx--
     if(action==='rise')dy++
     if(action==='sink')dy--
   }
   if(dx||dz||dy){
     const d=clamp(t-last,0,50)*.001*speed()*(sprint?3:1)/Math.hypot(dx,dz,dy)
     move(dx*d,dz*d,dy*d)
   }
   last=t;frame=requestAnimationFrame(tick)
 }
 function press(key,action){
   if(!active||presses.has(key))return
   presses.set(key,action)
   tap(action)
   if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function clear(){
   cancelAnimationFrame(frame);frame=0
   presses.clear();fingers.clear();sprint=false
 }
 function tap(action){
   const d=Math.min(1.4,speed()*.053)
   move(action==='left'?-d:action==='right'?d:0,action==='forward'?d:action==='back'?-d:0,action==='sink'?-d:action==='rise'?d:0)
 }
 for(const b of controls){
   const action=b.dataset.walk
   b.addEventListener('pointerdown',e=>{
     if(e.button!==0)return
     e.preventDefault()
     b.setPointerCapture(e.pointerId)
     press(e.pointerId,action)
   },{signal})
   for(const event of ['lostpointercapture','pointercancel','pointerup']){
     b.addEventListener(event,e=>presses.delete(e.pointerId),{signal})
   }
   b.addEventListener('click',e=>{if(e.detail===0)tap(action)},{signal})
   b.addEventListener('contextmenu',e=>e.preventDefault(),{signal})
 }
 function moveKey(e){
   const action=keys[e.key.toLowerCase()]
   sprint=e.shiftKey
   if(action)press(e.code||e.key,action)
 }
 window.addEventListener('keydown',e=>{if(e.key==='Shift')sprint=true},{signal})
 window.addEventListener('keyup',e=>{presses.delete(e.code||e.key);if(e.key==='Shift')sprint=false},{signal})
 window.addEventListener('blur',clear,{signal})
 canvas.addEventListener('blur',clear,{signal})
 document.addEventListener('visibilitychange',clear,{signal})
 signal.addEventListener('abort',clear,{once:true})
 canvas.addEventListener('wheel',e=>{
    if(!active)return
    e.preventDefault()
    const d=clamp(e.deltaY*(e.deltaMode?13:1),-200,200)
    if(e.ctrlKey)zoom(Math.exp(d*.0016))
    else move(0,-d*.00225*speed())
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
   moveKey,
   set(mode){
     active=mode==='near'||mode==='fly';fly=mode==='fly'
     orbit.enabled=!active;pad.hidden=!active;pad.dataset.mode=mode
     clear()
     if(fly){
       attitude.setFromQuaternion(camera.quaternion,'YXZ')
       yaw=attitude.y;pitch=attitude.x;turn()
       return
     }
     camera.fov=40;camera.updateProjectionMatrix()
     if(!active)return
     const [eye,target]=site.near
     camera.position.fromArray(eye)
     if(camera.aspect<.9)camera.position.z+=(eye[2]-target[2])*(Math.min(1.6,.9/camera.aspect)-1)
     move(0,0)
     lookAt(new Vector3(...target))
   }
 }
}
