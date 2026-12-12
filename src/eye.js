import {stairEdge,wallClearance} from './navigation.js'
import {Euler,MathUtils,Vector3} from 'three'

// Walking follows the ground. Flight keeps the current view direction.
const limits={jerusalem:[29.22,111],tonga:[0,26],lalibela:[0,17],pisa:[8.9,250],delhi:[8.53,221],chichen:[34.4,178],giza:[117.87,183]}
export function eyeLevel(canvas,camera,orbit,site,signal,invalidate,feet,constrainFlight){
 const stage=canvas.closest('.stage')
 const pad=stage.querySelector('.walk')
 const controls=[...pad.querySelectorAll('[data-walk]')]
 const keys={w:'forward',s:'back',a:'left',d:'right',q:'sink',e:'rise'}
 const presses=new Map(),fingers=new Map()
 const next=new Vector3(),prior=new Vector3()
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
   // W, A, S and D keep their horizontal heading even looking at a roof.
   const travel=front
   let x=pos.x+right*Math.cos(yaw)-travel*Math.sin(yaw)
   let z=pos.z-right*Math.sin(yaw)-travel*Math.cos(yaw)
   const [floor,human,nav]=feet()
   if(fly){
     prior.copy(pos)
     pos.set(x,pos.y+vertical,z)
     constrainFlight(true,prior)
     if(nav){
       next.copy(pos);pos.copy(prior)
       nav.move(pos,next,false,floor,0)
     }
     turn()
     return
   }
   if(jp){
     x=clamp(x,-15,13);z=clamp(z,8.76,25)
   }else{
     const [lo,hi]=limits[site.id]
     if(['giza','chichen'].includes(site.id)){
       x=clamp(x,-hi,hi);z=clamp(z,-hi,hi)
       const wall=site.id==='giza'?lo:28.7
       if(Math.max(Math.abs(x),Math.abs(z))<wall){
          if(Math.abs(pos.x)>=Math.abs(pos.z))x=Math.sign(pos.x)*wall
          else z=Math.sign(pos.z)*wall
       }
       if(site.id==='chichen'){
         next.set(x,pos.y,z)
         stairEdge(next,pos,5.12,lo)
         x=next.x;z=next.z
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
   if(['lalibela','tonga'].includes(site.id)){
     next.set(x,pos.y,z);wallClearance(next,pos,site.id,true);x=next.x;z=next.z
   }
   if(!jp&&nav){
     next.set(x,pos.y,z)
     nav.move(pos,next,true,floor,site.near[0][1])
   }else pos.set(x,jp?site.near[0][1]:floor(x,z)+site.near[0][1],z)
   invalidate()
 }
 function distance(){
   const {x,y,z}=camera.position
   const d=['giza','chichen'].includes(site.id)?Math.max(Math.abs(x),Math.abs(z)):Math.hypot(x,z)
   const side=site.width*.5*(site.id==='giza'?Math.max(0,1-y/146.6):site.id==='chichen'?Math.max(.26,1-y/36):1)
   return Math.max(d-side,y-site.height,0)
 }
 const speed=()=>fly?clamp(2+.212*distance(),2,42):2.1
 let started=0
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
     const ramp=.18+.82*MathUtils.smoothstep(t-started,0,166)
     const d=clamp(t-last,0,46)*.001*speed()*ramp*(sprint?2.7:1)/Math.hypot(dx,dz,dy)
     move(dx*d,dz*d,dy*d)
   }
   last=t;frame=requestAnimationFrame(tick)
 }
 function press(key,action){
   if(!active||presses.has(key))return
   presses.set(key,action)
   if(!frame){started=last=performance.now();frame=requestAnimationFrame(tick)}
   repaint()
 }
 function release(key){
   const action=presses.get(key)
   if(!action)return
   if(performance.now()-started<74)tap(action)
   presses.delete(key)
   if(!presses.size){cancelAnimationFrame(frame);frame=0}
   repaint()
 }
 function repaint(){
   for(const el of controls)el.classList.toggle('held',[...presses.values()].includes(el.dataset.walk))
 }
 function clear(){
   cancelAnimationFrame(frame);frame=0
   presses.clear();fingers.clear();sprint=false;repaint()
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
     b.addEventListener(event,e=>release(e.pointerId),{signal})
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
 window.addEventListener('keyup',e=>{release(e.code||e.key);if(e.key==='Shift')sprint=false},{signal})
 window.addEventListener('blur',clear,{signal})
 canvas.addEventListener('blur',clear,{signal})
 document.addEventListener('visibilitychange',clear,{signal})
 signal.addEventListener('abort',clear,{once:true})
 canvas.addEventListener('wheel',e=>{
    if(!active||e.ctrlKey||e.metaKey)return
    e.preventDefault()
    const d=clamp(e.deltaY*(e.deltaMode?13:1),-200,200)
    zoom(Math.exp(d*.0017))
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
      yaw-=(u-x)*k;pitch-=(v-y)*k;turn()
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
     const keepWalking=active&&!fly&&mode==='fly'
     active=mode==='near'||mode==='fly';fly=mode==='fly'
     orbit.enabled=!active;pad.hidden=!active;pad.dataset.mode=mode
     if(!keepWalking)clear()
     if(fly){
       attitude.setFromQuaternion(camera.quaternion,'YXZ')
       yaw=attitude.y;pitch=attitude.x;turn()
       return
     }
     camera.fov=40;camera.updateProjectionMatrix()
     if(!active)return
     const [eye,target]=site.near
     camera.position.fromArray(eye)
     if(camera.aspect<.9&&site.id!=='delhi')camera.position.z+=(eye[2]-target[2])*(Math.min(1.6,.9/camera.aspect)-1)
     move(0,0)
     lookAt(new Vector3(...target))
   }
 }
}
