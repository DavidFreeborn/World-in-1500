import {sites,fmt} from './sites.js'
import {ensurePlates} from './comparePlates.js'
import {compareStage} from './compareStage.js'
import './compare.css'

const catalogue=[...sites].sort((a,b)=>b.height-a.height)
const initial=catalogue.map(s=>s.id)
const defaults=()=>({mode:'3d',humans:true,overlap:false})
const pressed=(button,on)=>button.setAttribute('aria-pressed',on)

export function setupScale(host){
 const choices=catalogue.map(s=>`<div class="choice"><label><input type="checkbox" value="${s.id}"><span>${s.name}</span><small>${fmt(s.height)}</small></label><button data-only="${s.id}" aria-label="Only ${s.name}">Only</button></div>`).join('')
 host.innerHTML=`<h2 class="compare-sr">Monuments at the same scale</h2>
 <div class="compare-bar">
   <div class="cluster compare-views" role="group" aria-label="View">
     <button data-mode="3d" title="Oblique view">Angled</button>
     <button data-mode="front">Front</button>
     <button data-mode="plan"><span>From </span>above</button>
   </div>
   <div class="compare-options">
     <button data-option="human" title="Show people 1.70 m tall">People</button>
     <button data-option="overlay" title="Line up the centres of the monuments">Overlay</button>
     <div class="compare-picker">
       <button data-option="choose" aria-expanded="false" aria-controls="selection">Monuments</button>
       <div id="selection" role="group" aria-label="Monuments to compare" hidden><div class="pick-all"><button id="every">Select all</button><button id="chosen">Done</button></div>${choices}</div>
     </div>
     <button data-option="all" title="Restore the original selection and view">Reset</button>
   </div>
 </div>
 <figure id="plot" aria-label="Monuments at a common scale in metres" aria-describedby="compare-key">
   <div class="comparison-marks" aria-hidden="true"></div>
   <div class="drawings" aria-hidden="true"></div>
   <div class="compare-room" hidden></div>
   <div class="comparison-names"></div>
   <div class="compare-status" role="status" hidden></div>
   <div class="compare-warning" role="status" hidden></div>
 </figure>
 <div class="row-bar">
    <button data-page-row="prev" title="Scroll left" aria-label="Scroll left">←</button>
    <div class="row-progress" role="scrollbar" tabindex="0" aria-label="Scroll along the monuments" aria-orientation="horizontal" aria-controls="plot" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
       <div class="row-track"><div class="row-notches"></div><div class="row-window"></div></div>
    </div>
    <button data-page-row="next" title="Scroll right" aria-label="Scroll right">→</button>
 </div>
 <div class="turn-bar">
   <div class="turn-selection">
     <label for="turn">Rotate</label>
     <select id="turn"></select>
     <div class="cluster compare-rotation">
       <button data-camera="left" title="Turn left" aria-label="Turn left">↶</button>
       <button data-camera="right" title="Turn right" aria-label="Turn right">↷</button>
     </div>
     <a id="visitSelected" hidden>Visit</a>
   </div>
   <span id="identification">Drag one monument to turn it. Drag the sky to turn all.</span>
   <span class="row-position"></span>
   <div class="cluster compare-tools" role="group" aria-label="Zoom controls">
     <button data-camera="out" title="Zoom out" aria-label="Zoom out">−</button>
     <button data-camera="in" title="Zoom in" aria-label="Zoom in">+</button>
     <button data-camera="fit" title="Fit the selection on one line">Fit all</button>
   </div>
   <ul id="compare-key" class="compare-sr" aria-label="Selected monuments and approximate heights"></ul>
 </div>
 <span class="comparison-ruler" aria-hidden="true"></span>`
 const $=s=>host.querySelector(s)
 const plot=$('#plot'),room=$('.compare-room'),status=$('.compare-status')
 const warning=$('.compare-warning'),key=$('#compare-key'),picker=$('.compare-picker')
 const overlay=$('[data-option=overlay]'),human=$('[data-option=human]')
 const choose=$('[data-option=choose]'),selection=$('#selection')
 const modes=[...host.querySelectorAll('[data-mode]')],boxes=[...selection.querySelectorAll('input')]
 const turn=$('#turn'),hint=$('#identification'),visit=$('#visitSelected')
 const active=new Set(initial)
 let state=defaults(),version=0,stage,session,controller,engine,fallback=false
 function identify(){
    const s=catalogue.find(s=>s.id===turn.value)
    hint.textContent=fallback?'Still views at the same scale':host.dataset.live==='false'?'Zoom and scroll while the models load.':s?s.name+' · '+fmt(s.height):state.overlap?'Choose a monument to turn it on its own.':'Drag one monument to turn it. Drag the sky to turn all.'
    turn.disabled=fallback
    visit.hidden=!s
    if(s)visit.href='#'+s.id
 }
 turn.onchange=identify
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
   session=stage=undefined
   stop3d()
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
   warning.textContent='Still views. Choose Angled to retry 3D.'
   warning.hidden=false
   update(true)
 }
 function controls(list){
   const {mode,humans,overlap}=state
   for(const b of modes)pressed(b,b.dataset.mode===mode)
   pressed(overlay,overlap)
   overlay.disabled=list.length===1
   human.disabled=fallback&&mode==='plan'
   pressed(human,humans&&!human.disabled)
   for(const b of boxes){b.checked=active.has(b.value);b.disabled=active.size===1&&b.checked}
   const ids=list.map(s=>s.id).join(',')
   if(ids!==key.dataset.ids){
     const old=turn.value
     turn.replaceChildren(new Option('All together',''),...list.map(s=>new Option(s.name+' · '+s.height+' m',s.id)))
     if(active.has(old))turn.value=old
     key.dataset.ids=ids
     key.innerHTML=list.map(s=>`<li>${s.name} · ${fmt(s.height)}</li>`).join('')
   }
   identify()
   plot.dataset.view=mode
   plot.dataset.overlay=overlap
   plot.dataset.people=humans&&!human.disabled
 }
 async function update(reset=false){
   if(!session||host.hidden)return
   const id=++version
   const list=catalogue.filter(s=>active.has(s.id))
   if(list.length===1)state.overlap=false
   const live=engine?.loaded(list)
   host.dataset.live=!!live
   controls(list)
   for(const btn of host.querySelectorAll('.compare-rotation button'))btn.disabled=!live
   if(live){
     stage.update(list,state,engine,reset)
     if(id===version){message('');plot.setAttribute('aria-busy','false')}
     return
   }
   plot.setAttribute('aria-busy','true')
   try{
     await ensurePlates(list,session.signal)
     if(id!==version)return
     stage.update(list,state,null,reset)
     if(fallback){
       message('')
       plot.setAttribute('aria-busy','false')
       return
     }
     message('Preparing 3D…')
     const {createComparison}=await import('./compare3d.js')
     if(id!==version)return
     if(!engine){
       controller=new AbortController()
       room.innerHTML='<canvas tabindex="0" aria-label="3D comparison. Left and right arrows rotate. Shift and arrows pan. Plus and minus zoom. Home fits the row."></canvas>'
       engine=createComparison(room,controller.signal,unavailable)
     }
     await engine.show(list,n=>{
       if(id===version)message(n<list.length?`Preparing 3D · ${n} of ${list.length}`:'Preparing 3D…')
     })
     if(id===version)update()
   }catch{
     if(id!==version)return
     if(!fallback)unavailable()
     else{
       message('A drawing did not load. Select the view again to retry.')
       plot.setAttribute('aria-busy','false')
     }
   }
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
 $('#every').onclick=()=>{initial.forEach(id=>active.add(id));update()}
 $('#chosen').onclick=()=>{menu(false);choose.focus()}
 for(const b of selection.querySelectorAll('[data-only]'))b.onclick=()=>{
   active.clear();active.add(b.dataset.only);update()
 }
 $('[data-option=all]').onclick=()=>{
   active.clear()
   turn.value=''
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
   stage=compareStage(host,session.signal,unavailable)
   fallback=false
   warning.hidden=true
   return update()
 }
}
