import {Vector3,MathUtils} from 'three'

// One camera. Dragging turns about the point of interest. Moving translates
// both ends of the viewing line, so the next drag still has a stable centre.
export function navigationKeys(canvas,rig,orbit,site,signal,nudge,shift,custom){
 const root=canvas.closest('.view-frame')
 const keys={w:'forward',a:'left',s:'back',d:'right',q:'sink',e:'rise'}
 const held=new Map(),buttons=[...root.querySelectorAll('[data-move]')]
 let raf=0,last=0,fast=false
 function move(dx,dz,dy,dt){
   const sight=rig.getWorldDirection(new Vector3())
   const heading=new Vector3(sight.x,0,sight.z).normalize()
   // Descend towards the subject from above. A shallow gaze still
   // carries the eye along the ground, including down the rock trench.
   const forward=heading.clone().lerp(sight,MathUtils.smoothstep(-sight.y,.08,.28)).normalize()
   const d=rig.position.distanceTo(orbit.target)
   const range=Math.max(0,rig.position.length()-site.width*.45)
   const speed=MathUtils.clamp(3.8+.63*Math.min(d,range),3.8,140)
   const k=dt*speed*(fast?2.8:1)/Math.hypot(dx,dz,dy)
   custom()
   shift(new Vector3(-heading.z*dx,dy,heading.x*dx).addScaledVector(forward,dz).multiplyScalar(k),dz===1&&!dx&&!dy)
 }
 function tick(t){
   raf=0
   if(!held.size)return
   const active=new Set(held.values())
   const x=+active.has('right')-active.has('left'),z=+active.has('forward')-active.has('back'),y=+active.has('rise')-active.has('sink')
   if(x||z||y)move(x,z,y,MathUtils.clamp(t-last,0,45)/1000)
   last=t;raf=requestAnimationFrame(tick)
 }
 function tap(action){
   move(+(action==='right')-(action==='left'),+(action==='forward')-(action==='back'),+(action==='rise')-(action==='sink'),.057)
 }
 function paint(){
   for(const b of buttons)b.classList.toggle('held',[...held.values()].includes(b.dataset.move))
 }
 function press(k,a){
   if(held.has(k))return
   held.set(k,a);tap(a);paint()
   if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function release(k){
   held.delete(k)
   if(!held.size){cancelAnimationFrame(raf);raf=0}
   paint()
 }
 function clear(){held.clear();release('');fast=false}
 for(const b of buttons){
   b.onpointerdown=e=>{
     if(e.button!==0)return
     e.preventDefault()
     b.setPointerCapture(e.pointerId)
     press(e.pointerId,b.dataset.move)
   }
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>release(e.pointerId)
   b.onclick=e=>{if(!e.detail)tap(b.dataset.move)}
 }
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||document.querySelector('dialog[open]')||
      e.target.closest?.('select,textarea,input[type=text],[contenteditable=true]'))return
   fast=e.shiftKey
   const a=keys[e.key.toLowerCase()]
   if(a){e.preventDefault();press(e.code||e.key,a)}
 },{signal})
 window.addEventListener('keyup',e=>{release(e.code||e.key);fast=e.shiftKey},{signal})
 window.addEventListener('blur',clear,{signal})
 document.addEventListener('visibilitychange',clear,{signal})
 signal.addEventListener('abort',clear,{once:true})
 canvas.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented)return
   const a={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out'}[e.key]
   if(e.key==='Home'){e.preventDefault();root.querySelector('#reset').click()}
   if(a){e.preventDefault();nudge(a,e.repeat)}
 },{signal})
 return clear
}
