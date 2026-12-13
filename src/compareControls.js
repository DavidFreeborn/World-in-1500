// Lock a picked model for the duration of a drag. A touch starting on the
// blank paper slides the row. A second finger changes the camera scale.
export function bindComparison(root,actions,signal){
 const plot=root.querySelector('#plot')
 const rail=root.querySelector('.row-progress')
 const points=new Map()
 const on=(target,type,fn,options)=>target.addEventListener(type,fn,{signal,...options})
 function point(event){
   const r=plot.getBoundingClientRect()
   return {x:event.clientX-r.left,y:event.clientY-r.top}
 }
 function gesture(){
   const [a,b]=points.values()
   if(!b)return a
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 let pan=false,chosen
 on(plot,'pointerdown',e=>{
   if(e.target.closest('a,button')||e.button>2||points.size>=2)return
   const surface=plot.querySelector('canvas:not([hidden])')??plot
   surface.focus({preventScroll:true})
   if(!points.size){
     pan=e.button!==0||e.shiftKey||actions.still()
     if(!pan){
       chosen=actions.pick(point(e),true)
       if(e.pointerType==='touch'&&!chosen&&actions.scrollable())pan=true
     }
   }
   plot.setPointerCapture(e.pointerId)
   points.set(e.pointerId,point(e))
 })
 on(plot,'pointermove',e=>{
   if(!points.has(e.pointerId)){
     if(!points.size&&!actions.still())actions.pick(point(e),false)
     return
   }
   const a=gesture()
   points.set(e.pointerId,point(e))
   const b=gesture()
   if(points.size===2)actions.zoom(b.distance/a.distance,a.x,a.y)
   if(points.size===2||pan||e.shiftKey)actions.pan(b.x-a.x,b.y-a.y)
   else actions.turn((b.x-a.x)*Math.PI/Math.min(470,plot.clientWidth),chosen)
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])on(plot,event,e=>points.delete(e.pointerId))
 on(plot,'contextmenu',e=>e.preventDefault())
 on(plot,'wheel',e=>{
   if(e.metaKey)return
   const {x,y}=point(e)
   const step=e.deltaMode===1?16:e.deltaMode===2?plot.clientHeight:1
   if((Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)&&!e.ctrlKey){
     actions.pan(-(e.deltaX||e.deltaY)*step,0)
   }else actions.zoom(Math.exp(Math.max(-.8,Math.min(.8,-e.deltaY*step*.00235))),x,y)
   e.preventDefault()
 },{passive:false})
 on(plot,'dblclick',e=>{
   if(e.target.closest('a,button'))return
   const {x,y}=point(e)
   actions.focus(x,y)
 })
 function step(name,shift){
   const dx={left:-1,right:1}[name]??0,dy={up:1,down:-1}[name]??0
   if(name==='fit')actions.fit()
   else if(name==='in'||name==='out')actions.zoom(name==='in'?1.38:1/1.38)
   else if(shift||actions.still())actions.pan(-dx*58,-dy*52)
   else if(dx)actions.turn(dx*Math.PI/10)
   else actions.pan(0,-dy*52)
 }
 on(plot,'keydown',e=>{
   if(e.target.closest('a,button')||e.ctrlKey||e.metaKey||e.altKey)return
   const action={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'fit','=':'in','+':'in','-':'out'}[e.key]
   if(action){e.preventDefault();step(action,e.shiftKey)}
 })
 for(const button of root.querySelectorAll('[data-camera]'))on(button,'click',()=>step(button.dataset.camera))
 for(const button of root.querySelectorAll('[data-page-row]'))on(button,'click',()=>actions.page(button.dataset.pageRow==='prev'?-1:1))
 let grab=0
 const slide=e=>{
   const track=rail.getBoundingClientRect(),handle=rail.querySelector('.row-window').getBoundingClientRect()
   actions.scrollTo((e.clientX-track.left-grab)/(track.width-handle.width||1))
 }
 on(rail,'pointerdown',e=>{
   if(!actions.scrollable()||e.button!==0)return
   const handle=rail.querySelector('.row-window').getBoundingClientRect()
   grab=e.clientX>=handle.left&&e.clientX<=handle.right?e.clientX-handle.left:handle.width/2
   rail.setPointerCapture(e.pointerId)
   slide(e)
 })
 on(rail,'pointermove',e=>{if(rail.hasPointerCapture(e.pointerId))slide(e)})
 on(rail,'keydown',e=>{
   const delta={ArrowLeft:-.25,ArrowRight:.25,PageDown:1,PageUp:-1}[e.key]
   if(delta)actions.page(delta)
   else if(e.key==='Home'||e.key==='End')actions.scrollTo(e.key==='End'?1:0)
   else return
   e.preventDefault()
 })
}
