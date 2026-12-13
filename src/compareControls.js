// Pick a model once per gesture, even if the pointer leaves its outline. Store screen
// coordinates here so a pinch can preserve the point under the fingers.
export function bindComparison(room,actions,signal){
 const canvas=room.querySelector('canvas')
 const points=new Map()
 const on=(type,action,options)=>canvas.addEventListener(type,action,{signal,...options})
 function point(event){
   const r=canvas.getBoundingClientRect()
   return {x:event.clientX-r.left,y:event.clientY-r.top}
 }
 function gesture(){
   const [a,b]=points.values()
   if(!b)return a
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 let pan=false,chosen
 on('pointerdown',e=>{
   if(e.button>2||points.size>=2)return
   canvas.focus({preventScroll:true})
   if(!points.size){
     pan=e.button!==0||e.shiftKey
     if(!pan)chosen=actions.pick(point(e),true)
   }
   canvas.setPointerCapture(e.pointerId)
   points.set(e.pointerId,point(e))
 })
 on('pointermove',e=>{
   if(!points.has(e.pointerId)){if(!points.size)actions.pick(point(e),false);return}
   const a=gesture()
   points.set(e.pointerId,point(e))
   const b=gesture()
   if(points.size===2)actions.zoom(b.distance/a.distance,a.x,a.y)
   if(points.size===2||pan||e.shiftKey)actions.pan(b.x-a.x,b.y-a.y)
   else actions.turn((b.x-a.x)*Math.PI/Math.min(470,canvas.clientWidth),chosen)
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])on(event,e=>points.delete(e.pointerId))
 on('contextmenu',e=>e.preventDefault())
 on('wheel',e=>{
   if(e.ctrlKey||e.metaKey)return
   e.preventDefault()
   const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1)
   const {x,y}=point(e)
   actions.zoom(Math.exp(Math.max(-.8,Math.min(.8,-delta*.00235))),x,y)
 },{passive:false})
 on('dblclick',e=>{
   const {x,y}=point(e)
   actions.focus(x,y)
 })
 function step(name,shift){
   const dx={left:-1,right:1}[name]??0,dy={up:1,down:-1}[name]??0
   if(name==='fit')actions.fit()
   else if(name==='in'||name==='out')actions.zoom(name==='in'?1.38:1/1.38)
   else if(shift)actions.pan(dx*52,-dy*52)
   else if(dx)actions.turn(dx*Math.PI/10)
   else actions.pan(0,-dy*52)
 }
 on('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey)return
   const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'fit','=':'in','+':'in','-':'out'}[e.key]
   if(action){e.preventDefault();step(action,e.shiftKey)}
 })
 for(const button of room.querySelectorAll('[data-camera]')){
   button.addEventListener('click',()=>step(button.dataset.camera),{signal})
 }
}
