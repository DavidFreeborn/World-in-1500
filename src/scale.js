import {sites,fmt} from './sites.js'
import {drawPlates} from './comparePlates.js'
import './compare.css'

// Heights here are rounded for reading. The renderer measures the meshes.
const initial=sites.slice(0,5).map(s=>s.id)
// Keep the atlas pin number even when sorting and comparing a subset.
const catalogue=sites.map((s,i)=>({...s,number:i+1})).sort((a,b)=>b.height-a.height)
const defaults=()=>({mode:'3d',humans:true,overlap:false})

export function setupScale(host){
 const choices=catalogue.map(s=>`<label><input type="checkbox" value="${s.id}"><span class="compare-number">${s.number}</span><span>${s.name}</span><small>${fmt(s.height)}</small></label>`).join('')
 host.innerHTML=`<h2 class="compare-sr">Monuments at the same scale</h2>
 <div class="compare-bar">
   <div class="cluster compare-views" role="group" aria-label="View">
     <button data-mode="3d" title="Oblique view">Angled</button>
     <button data-mode="front">Front</button>
     <button data-mode="plan"><span>From </span>above</button>
     <button data-option="detail" title="Compare the bottom five metres at full height">First 5 m<span>etres</span></button>
   </div>
   <div class="compare-options">
     <button data-option="human" title="Show people 1.70 m tall">People</button>
     <button data-option="overlay" title="Line up the centres of the monuments">Overlay</button>
     <div class="compare-picker">
       <button data-option="choose" aria-expanded="false" aria-controls="selection">Monuments</button>
       <div id="selection" role="group" aria-label="Monuments to compare" hidden>${choices}</div>
     </div>
     <button data-option="all" title="Restore the original selection and view">Reset</button>
   </div>
 </div>
 <figure id="plot" aria-label="Monuments at a common scale in metres" aria-describedby="compare-key">
   <div class="drawings"></div>
   <div class="compare-room" hidden></div>
   <div class="compare-status" role="status" hidden></div>
   <div class="compare-warning" role="status" hidden></div>
 </figure>
 <ol id="compare-key" aria-label="Selected monuments and approximate heights"></ol>`
 const $=s=>host.querySelector(s)
 const plot=$('#plot'),room=$('.compare-room'),drawings=$('.drawings'),status=$('.compare-status')
 const warning=$('.compare-warning'),key=$('#compare-key'),picker=$('.compare-picker')
 const overlay=$('[data-option=overlay]'),human=$('[data-option=human]'),detail=$('[data-option=detail]')
 const choose=$('[data-option=choose]'),selection=$('#selection')
 const modes=[...host.querySelectorAll('[data-mode]')],boxes=[...selection.querySelectorAll('input')]
 const active=new Set(initial),dimensions=new Map()
 let state=defaults(),beforeDetail
 let version=0,session,controller,engine,fallback=false
 const pressed=(button,on)=>button.setAttribute('aria-pressed',on)
 const menu=open=>{
   choose.setAttribute('aria-expanded',open)
   selection.hidden=!open
 }
 choose.onclick=()=>menu(selection.hidden)
 picker.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!selection.hidden){
     e.preventDefault()
     menu(false)
     choose.focus({preventScroll:true})
   }
 })
 function stop3d(){
   controller?.abort()
   controller=engine=undefined
   room.hidden=true
   room.replaceChildren()
 }
 function leave(){
   version++
   session?.abort()
   session=undefined
   dimensions.clear()
   stop3d()
   drawings.replaceChildren()
   menu(false)
 }
 function message(text){
   status.hidden=!text
   status.textContent=text
 }
 function unavailable(){
   if(!session||fallback)return
   fallback=true
   stop3d()
   if(state.mode==='3d')state.mode='front'
   warning.textContent='Showing still views. Select Angled to retry 3D.'
   warning.hidden=false
   update()
 }
 function controls(list){
   const {mode,humans,overlap}=state
   for(const b of modes)pressed(b,b.dataset.mode===mode)
   pressed(overlay,overlap);pressed(detail,mode==='detail')
   overlay.disabled=list.length===1||mode==='detail'
   human.disabled=fallback&&mode==='plan'
   pressed(human,humans&&!human.disabled)
   for(const b of boxes){b.checked=active.has(b.value);b.disabled=active.size===1&&b.checked}
   const ids=list.map(s=>s.id).join(',')
   if(ids!==key.dataset.ids){
     key.dataset.ids=ids
     key.innerHTML=list.map(s=>`<li><span class="compare-number">${s.number}</span><a href="#${s.id}">${s.name}</a><small>${fmt(s.height)}</small></li>`).join('')
   }
   plot.dataset.view=mode
   plot.dataset.overlay=overlap
   plot.dataset.people=humans&&!human.disabled
 }
 async function update(reset=false){
   if(!session||host.hidden)return
   const id=++version
   const list=catalogue.filter(s=>active.has(s.id))
   if(list.length===1||state.mode==='detail')state.overlap=false
   controls(list)
   // Camera and visibility changes are synchronous. The live canvas stays
   // put, with no transient loading state or replacement of the legend.
   if(engine?.apply(list,state,reset)){
     if(id===version&&plot.getAttribute('aria-busy')==='true'){
       message('')
       plot.setAttribute('aria-busy','false')
     }
     return
   }
   plot.setAttribute('aria-busy','true')
   if(fallback){
     try{
       const drawing=await drawPlates(plot,list,{...state,close:state.mode==='detail'},dimensions,session.signal)
       if(id!==version)return
       drawings.replaceChildren(...drawing.children)
       message('')
     }catch{
       if(id!==version)return
       message('A drawing did not load. Select the view again to retry.')
     }
   }else{
     message('Loading 3D models…')
     try{
       const {createComparison}=await import('./compare3d.js')
       if(id!==version)return
       if(!engine){
         controller=new AbortController()
         engine=createComparison(room,controller.signal,unavailable)
       }
       await engine.show(list,n=>{
         if(id===version)message(n<list.length?`Loading 3D models… ${n} of ${list.length}`:'Preparing the 3D view…')
       })
       if(id!==version)return
       room.hidden=false
       engine.apply(list,state,true)
       if(id!==version)return
       drawings.replaceChildren()
       message('')
     }catch{
       if(id===version)unavailable()
       return
     }
   }
   plot.setAttribute('aria-busy','false')
 }
 function select(view){
   state.mode=view
   if(view==='3d'&&fallback){
     fallback=false
     warning.hidden=true
   }
   update(true)
 }
 boxes.forEach(b=>b.onchange=()=>{
   if(b.checked)active.add(b.value)
   else if(active.size>1)active.delete(b.value)
   update()
 })
 for(const b of modes)b.onclick=()=>select(b.dataset.mode)
 overlay.onclick=()=>{state.overlap=!state.overlap;update()}
 human.onclick=()=>{state.humans=!state.humans;update()}
 detail.onclick=()=>{
   if(state.mode==='detail')select(fallback?'front':beforeDetail)
   else{
     beforeDetail=state.mode
     select('detail')
   }
 }
 $('[data-option=all]').onclick=()=>{
   active.clear()
   initial.forEach(id=>active.add(id))
   state=defaults()
   select('3d')
 }
 return signal=>{
   leave()
   if(signal?.aborted)return
   session=new AbortController()
   signal?.addEventListener('abort',leave,{once:true})
   const options={signal:session.signal}
   const outside=e=>{if(!selection.hidden&&!picker.contains(e.target))menu(false)}
   document.addEventListener('pointerdown',outside,options)
   document.addEventListener('focusin',outside,options)
   const plates=new ResizeObserver(()=>{if(fallback)update()})
   plates.observe(plot)
   session.signal.addEventListener('abort',()=>plates.disconnect())
   fallback=false
   warning.hidden=true
   return update()
 }
}
