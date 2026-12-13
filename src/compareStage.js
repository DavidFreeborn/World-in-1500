import {comparisonGuide,entry,layout,frame,space} from './compareGuide.js'
import {bindComparison} from './compareControls.js'
import {dimensions,previews} from './comparePlates.js'

const homeYaw=-Math.PI/8
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))

// One camera for the plates, the live scene and the non-WebGL fallback.
// Swapping the image source never changes the scroll position or zoom.
export function compareStage(root,signal,onFailure){
 const $=s=>root.querySelector(s)
 const plot=$('#plot'),room=$('.compare-room')
 const preview=previews($('.drawings')),guide=comparisonGuide(root)
 const selector=$('#turn'),hint=$('#identification')
 let view,pose,options,renderer,yaw=homeYaw,raf=0
 let along=0,stacked=0,overview=false
 const fitButton=$('[data-camera=fit]')
 const memory=new Map()
 function paint(){
   cancelAnimationFrame(raf);raf=0
   if(!view||signal.aborted)return
   if(!pose.overlap)along=pose.scroll?pose.offset/pose.scroll:along
   if(pose.overlap)stacked=pose.lift
   guide(view,pose,options.mode)
   plot.dataset.ppm=pose.ppm.toFixed(6)
   plot.dataset.offset=pose.offset.toFixed(2)
   const fitted=pose.ppm<=view.fit+.0001
   fitButton.textContent=fitted&&view.fit<view.ppm?'Enlarge':'Fit all'
   fitButton.title=fitted&&view.fit<view.ppm?'Return to the larger view':'Fit the selection on one line'
   $('[data-camera=out]').disabled=fitted
   $('[data-camera=in]').disabled=pose.ppm>=view.maxZoom-.001
   if(!renderer){
     preview.paint(view,pose,options)
     return
   }
   try{
     renderer.draw(view,pose,options,yaw)
     room.hidden=false
     plot.tabIndex=-1
     preview.clear()
   }catch(error){
     onFailure(error)
   }
 }
 function invalidate(){
   if(!raf&&!signal.aborted)raf=requestAnimationFrame(paint)
 }
 function update(list,state,engine,reset=false){
   const {clientWidth:w,clientHeight:h}=plot
   if(w<80||h<50)return
   const changed=!view||view.items.length!==list.length||list.some((s,i)=>s.id!==view.items[i].site.id)
   const cameraChanged=state.mode!==options?.mode
   const resize=!view||view.w!==w||view.h!==h
   const rearrange=resize||changed||cameraChanged||reset
   const swap=state.overlap!==options?.overlap
   renderer=engine
   room.hidden=!renderer
   plot.tabIndex=renderer?-1:0
   options={...state}
   if(rearrange){
     const old=view
     const previous=pose
     const items=list.map(site=>{
       if(!memory.has(site.id))memory.set(site.id,entry(site,dimensions(site.id)))
       return memory.get(site.id)
     })
     if(reset||cameraChanged){
       for(const m of memory.values())m.angle=0
       yaw=state.mode==='3d'?homeYaw:0
     }
     if(changed||reset){along=0;stacked=0}
     view=layout(w,h,items,state.mode)
     if(changed||reset||cameraChanged)overview=view.long
     const keep=old&&!changed&&!reset&&!cameraChanged
     const resized=keep&&old.w===w
     const relative=keep?previous.ppm/old.ppm:1
     const requested=resized?previous.ppm:view.ppm*relative
     const ppm=overview?view.fit:clamp(requested,view.fit,view.maxZoom)
     space(view,ppm)
     pose=frame(view,ppm,along*Math.max(0,view.span*ppm-view.width),0,state.overlap)
   }else if(swap){
     pose=frame(view,pose.ppm,along*Math.max(0,view.span*pose.ppm-view.width),state.overlap?stacked:0,state.overlap)
   }
   paint()
 }
 function position(x,y=pose.lift){
   pose=frame(view,pose.ppm,x,y,pose.overlap)
   invalidate()
 }
 function page(amount){position(pose.offset+view.width*amount*.835)}
 function pan(dx,dy){position(pose.offset-dx,pose.lift+dy)}
 function zoom(factor,x,y){
   const button=x===undefined
   if(button){
     const selected=memory.get(selector.value)
     const centre=selected&&!pose.overlap?pose.x+selected.x*pose.ppm:view.mid
     x=centre>=view.left&&centre<=view.left+view.width?centre:view.mid
     y=view.height/2+view.pad
   }
   const ppm=clamp(pose.ppm*factor,view.fit,view.maxZoom)
   overview=ppm<=view.fit+.0001
   const ratio=ppm/pose.ppm
   const u=(x-pose.x)/pose.ppm
   const anchor=view.items.find(m=>m.x+m.slot/2>=u)??view.items.at(-1)
   const delta=u-anchor.x
   space(view,ppm)
   const nx=x-(anchor.x+delta)*ppm,ny=y+(pose.y-y)*ratio
   const centre=frame(view,ppm,view.left-nx,0,pose.overlap)
   let lift=overview?0:ny-centre.y
   // When zooming with the buttons, use the buildings on screen to set
   // the vertical centre. A pyramid several screens away should not push
   // the smaller monuments below the frame.
   if(button&&!pose.overlap&&ppm>view.ppm){
     const visible=view.items.filter(m=>{
       const cx=centre.x+m.x*ppm
       return cx>=view.left&&cx<=view.left+view.width
     })
     if(visible.length){
       const top=Math.max(...visible.map(m=>m.top)),bottom=Math.max(...visible.map(m=>m.bottom))
       lift=view.pad+(centre.height+(top-bottom)*ppm)/2-centre.y
     }
   }
   pose=frame(view,ppm,centre.offset,lift,pose.overlap)
   invalidate()
 }
 function fit(){
   if(!view)return
   overview=pose.ppm>view.fit+.0001
   const ppm=overview?view.fit:view.ppm
   space(view,ppm)
   pose=frame(view,ppm,overview?0:along*Math.max(0,view.span*ppm-view.width),0,pose.overlap)
   if(!overview)reveal(selector.value)
   paint()
 }
 function focus(x,y){
   zoom(2.35,x,y)
   pan(view.mid-x,view.height*.52+view.pad-y)
 }
 function turn(angle,id=selector.value){
   if(!view||!angle)return
   const chosen=memory.get(id)
   if(chosen)chosen.angle=(chosen.angle+angle)%(2*Math.PI)
   else yaw=(yaw+angle)%(2*Math.PI)
   invalidate()
 }
 function pick({x,y},press){
   if(!view)return
   let nearest,dist=Infinity
   const {tilt}=view,{ppm}=pose
   if(!pose.overlap)for(const m of view.items){
     const d=Math.abs(x-(pose.x+m.x*ppm))
     if(y<pose.y-m.top*ppm-10||y>pose.y+m.bottom*ppm+10||d>m.radius*ppm+8||d>=dist)continue
     const level=Math.max(0,(pose.y-y)/ppm)
     if((m.site.id==='giza'||m.site.id==='chichen')&&options.mode!=='plan'){
       const taper=clamp(level/(m.height*Math.cos(tilt)),0,1)
       const cap=m.site.id==='giza'?.065:.45
       if(d>m.radius*ppm*(1-taper*(1-cap))+9)continue
     }
     dist=d;nearest=m
   }
   if(press&&!pose.overlap){
     selector.value=nearest?.site.id||''
     selector.dispatchEvent(new Event('change'))
   }
   const m=nearest??memory.get(selector.value)
   const text=m?m.site.name+' · '+m.site.height+' m':pose.overlap?'Choose a monument to turn it on its own.':'Drag one monument to turn it. Drag the sky to turn all.'
   if(hint.textContent!==text)hint.textContent=text
   return selector.value
 }
 function reveal(id){
   if(!view||pose.overlap||!memory.has(id))return
   const m=memory.get(id)
   const cx=pose.x+m.x*pose.ppm
   const half=Math.min(view.width/2,m.slot*pose.ppm/2)
   if(cx-half<view.left-.5||cx+half>view.left+view.width+.5)position(m.x*pose.ppm-view.width/2)
 }
 selector.addEventListener('change',()=>reveal(selector.value),{signal})
 bindComparison(root,{
   still:()=>!renderer,scrollable:()=>pose?.scroll>.5,
   fit,pick,turn,pan,zoom,focus,page,scrollTo:f=>position(pose.scroll*f)
 },signal)
 const observer=new ResizeObserver(()=>{
   if(view&&options)update(view.items.map(m=>m.site),options,renderer)
 })
 observer.observe(plot)
 signal.addEventListener('abort',()=>{
   cancelAnimationFrame(raf)
   observer.disconnect()
   preview.clear()
   $('.comparison-marks').replaceChildren()
   $('.comparison-names').replaceChildren()
 },{once:true})
 return {update}
}
