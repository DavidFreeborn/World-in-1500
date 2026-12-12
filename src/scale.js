import {sites,fmt} from './sites.js'
import {drawPlates} from './comparePlates.js'
import './compare.css'

// Keep a recognisable opening set as the catalogue grows. Sort by the height
// in the notes, but never use that rounded height to scale a model or a plate.
const initial=sites.slice(0,5).map(s=>s.id)
const catalogue=[...sites].sort((a,b)=>b.height-a.height).map((s,i)=>({...s,number:i+1}))

export function setupScale(host){
 const choices=catalogue.map(s=>`<label><input type="checkbox" value="${s.id}"> ${s.name}</label>`).join('')
 const selection=`<div id="selection" role="group" aria-label="Monuments to compare">${choices}</div>`
 host.innerHTML=`<div class="compare-title">
   <h2>Monuments at the same scale</h2>
   <div class="cluster" role="group" aria-label="Comparison view">
     <button data-mode="3d">3D</button><button data-mode="front">Front</button><button data-mode="plan">From above</button>
   </div>
 </div>
 ${catalogue.length>8?`<details class="catalogue"><summary></summary>${selection}</details>`:selection}
 <figure id="plot" aria-label="Monuments at a common scale in metres">
   <div class="drawings"></div>
   <div class="compare-room" hidden></div>
   <div class="compare-status" role="status" hidden></div>
 </figure>
 <div class="scale-controls">
   <div class="cluster" role="group" aria-label="Comparison options">
     <button data-option="overlay" title="Overlap the drawings at their centres">Overlay</button>
     <button data-option="human">People</button>
     <button data-option="detail" title="Show the bottom five metres of each building from the front">First 5 metres</button>
   </div>
   <button data-option="all" title="Restore the original selection and view">Reset</button>
 </div>
 <p class="compare-warning" role="status" hidden></p>
 <p id="reading" aria-live="polite"></p>
 <div id="scaleKey"></div>`
 const $=s=>host.querySelector(s)
 const plot=$('#plot'),room=$('.compare-room'),drawings=$('.drawings'),status=$('.compare-status')
 const reading=$('#reading'),warning=$('.compare-warning'),key=$('#scaleKey')
 const overlay=$('[data-option=overlay]'),human=$('[data-option=human]'),detail=$('[data-option=detail]')
 const modeButtons=[...host.querySelectorAll('[data-mode]')]
 const boxes=[...host.querySelectorAll('#selection input')]
 const active=new Set(initial)
 const dimensions=new Map()
 const pressed=(button,value)=>button.setAttribute('aria-pressed',value)
 let mode='3d',humans=true,overlap=false,close=false
 let generation=0,session,controller,engine,loaded=false
 function stop3d(){
   controller?.abort()
   controller=engine=undefined
   loaded=false
   room.hidden=true
   room.replaceChildren()
 }
 function leave(){
   generation++
   session?.abort()
   session=undefined
   stop3d()
   drawings.replaceChildren()
 }
 function fallback(){
   stop3d()
   if(mode!=='3d')return
   warning.hidden=false
   warning.textContent='Interactive 3D is unavailable. You can still compare the drawings or select 3D to try again.'
   mode='front'
   redraw()
 }
 function controls(list){
   for(const b of modeButtons)pressed(b,b.dataset.mode===mode)
   pressed(overlay,overlap);pressed(human,humans);pressed(detail,close)
   overlay.disabled=list.length===1||close
   human.hidden=detail.hidden=mode==='plan'
   for(const b of boxes){b.checked=active.has(b.value);b.disabled=active.size===1&&b.checked}
   const summary=$('.catalogue summary')
   if(summary)summary.textContent=`Choose monuments (${list.length} of ${catalogue.length})`
   const figures=humans?' Each person is 1.70 m tall.':''
   reading.textContent=mode==='3d'?
     (matchMedia('(pointer: coarse)').matches?'Drag to turn or tilt. Pinch to zoom. Use two fingers to pan.':
     'Drag to turn or tilt. Scroll to zoom. Shift-drag to pan.')+figures:
     close?'Each drawing shows the first five metres above ground.'+figures:
     (mode==='plan'?'The views include eaves, stairs and landings. The main entrances face the bottom of the drawing.':
       'Heights are approximate.'+figures)+(overlap?' The drawings overlap at their centres.':'')
   key.innerHTML=list.map(s=>`<a href="#${s.id}"><span class="key">${s.number}</span><div>${s.name}<small>${mode==='plan'?s.width+' m · '+s.breadth:fmt(s.height)+' high'}</small></div></a>`).join('')
 }
 function message(text){
   status.hidden=false
   status.textContent=text
 }
 async function redraw(){
   if(!session||host.hidden||!plot.clientWidth)return
   const version=++generation
   const current=()=>generation===version
   const list=catalogue.filter(s=>active.has(s.id))
   if(list.length===1)overlap=false
   const spatial=mode==='3d'
   const options={mode,humans,overlap,close}
   const plates=preview=>drawPlates(plot,list,options,dimensions,session.signal,preview)
   controls(list)
   plot.dataset.view=mode
   plot.style.height=''
   plot.setAttribute('aria-busy','true')
   status.hidden=true
   if(spatial){
     warning.hidden=true
     // The preview is optional. Neither the drawings nor their metadata are
     // prerequisites for the 3D view, including on a slow connection.
     if(room.hidden){
       drawings.replaceChildren()
       message('Loading 3D models…')
       plates(true).then(drawing=>{
         if(current()&&room.hidden)drawings.replaceChildren(...drawing.children)
       }).catch(()=>{})
     }
     try{
       const {createComparison}=await import('./compare3d.js')
       if(!current())return
       if(!engine){
         controller=new AbortController()
         engine=createComparison(room,controller.signal,fallback)
       }
       await engine.show(list,humans,n=>{
         if(current()&&room.hidden)message(n<list.length?`Loading 3D models… ${n} of ${list.length}`:'Preparing the 3D view…')
       })
       if(!current())return
       room.hidden=false
       loaded=true
       engine.resize()
       if(!current())return
       drawings.replaceChildren()
       status.hidden=true
     }catch{
       if(current())fallback()
       return
     }
   }else{
     if(!loaded&&controller)stop3d()
     room.hidden=true
     engine?.pause()
     const delay=setTimeout(()=>{if(current())message('Loading drawings…')},180)
     try{
       const drawing=await plates(false)
       if(!current())return
       plot.style.height=drawing.height+'px'
       drawings.replaceChildren(...drawing.children)
       status.hidden=true
     }catch{
       if(!current())return
       drawings.replaceChildren()
       message('A drawing did not load. Check your connection and select this view again.')
     }finally{clearTimeout(delay)}
   }
   plot.setAttribute('aria-busy','false')
 }
 boxes.forEach(b=>b.onchange=()=>{
   if(b.checked)active.add(b.value)
   else if(active.size>1)active.delete(b.value)
   redraw()
 })
 for(const button of modeButtons)button.onclick=()=>{
   mode=button.dataset.mode
   if(mode==='3d')overlap=false
   close=false
   redraw()
 }
 overlay.onclick=()=>{
   if(mode==='3d')mode='front'
   overlap=!overlap
   redraw()
 }
 human.onclick=()=>{humans=!humans;redraw()}
 detail.onclick=()=>{
   mode='front'
   close=!close;overlap=false
   if(close)humans=true
   redraw()
 }
 $('[data-option=all]').onclick=()=>{
   active.clear()
   initial.forEach(id=>active.add(id))
   overlap=close=false;humans=true;mode='3d'
   engine?.fit()
   redraw()
 }
 // Only viewport changes affect the available drawing area. The plates
 // themselves can change the figure height without triggering another fetch.
 let width=0,height=0
 const resize=new ResizeObserver(()=>{
   const w=plot.clientWidth,h=window.innerHeight
   if(w===width&&h===height)return
   width=w;height=h
   if(session&&mode!=='3d')redraw()
 })
 return signal=>{
   leave()
   if(signal?.aborted)return
   session=new AbortController()
   signal?.addEventListener('abort',leave,{once:true})
   session.signal.addEventListener('abort',()=>{resize.disconnect();dimensions.clear()})
   resize.observe(plot)
   return redraw()
 }
}
