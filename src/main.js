import {sites,siteById,fmt} from './sites.js'
import {setupMap} from './map.js'
import {setupScale} from './scale.js'
import {notes} from './notes.js'

const $=s=>document.querySelector(s)
const host=$('#visit')
const compare=setupScale($('#compare'))
setupMap()
$('#notes').innerHTML=notes()
let current,controller,lastPin
const baseTitle=document.title
function marked(b,value){b.setAttribute('aria-pressed',String(value))}
function jump(id){
 $('#methodology').open=true
 const target=document.getElementById(id)
 if(target.tagName==='DETAILS')target.open=true
 target.scrollIntoView({block:'start'})
 target.querySelector('summary')?.focus({preventScroll:true})
}
$('#methodsJump').onclick=e=>{e.preventDefault();jump('methodology')}
function launch(site,signal){
 const id=site.id,i=sites.indexOf(site),jp=id==='kyoto'
 const neighbours=[sites[(i+sites.length-1)%sites.length],sites[(i+1)%sites.length]]
 host.innerHTML=`<div class="location">
      <div><h2>${site.name}</h2><p>${site.place} <span>·</span> ${site.tag}</p></div>
      <div class="steps">
        <a href="#${neighbours[0].id}" title="${neighbours[0].name}" aria-label="Previous monument, ${neighbours[0].name}">←</a>
        <span>${i+1} / ${sites.length}</span>
        <a href="#${neighbours[1].id}" title="${neighbours[1].name}" aria-label="Next monument, ${neighbours[1].name}">→</a>
      </div>
    </div>
    <div class="view-frame">
      <div class="stage" aria-busy="true">
        <img class="poster" alt="View of ${site.name}" src="./views/${id}.webp">
        <canvas aria-label="3D reconstruction of ${site.name}. Arrow keys rotate and tilt. Use plus and minus to zoom, Home to reset." tabindex="0"></canvas>
        <div id="measureText" role="status" hidden></div>
        <div class="loading" role="status">Loading 3D model…</div>
        <div class="walk" role="group" aria-label="Move at eye level" hidden>
          <button data-walk="forward" aria-label="Move forward" title="Move forward">↑</button>
          <button data-walk="left" aria-label="Move left" title="Move left">←</button>
          <button data-walk="back" aria-label="Move back" title="Move back">↓</button>
          <button data-walk="right" aria-label="Move right" title="Move right">→</button>
        </div>
        <div class="scene-tools">
          <button data-step="in" aria-label="Zoom in" title="Zoom in">+</button>
          <button data-step="out" aria-label="Zoom out" title="Zoom out">−</button>
          <button data-step="left" aria-label="Turn left" title="Turn left">↶</button>
          <button data-step="right" aria-label="Turn right" title="Turn right">↷</button>
        </div>
        <button class="expand" aria-label="Enter full screen" title="Full screen"><svg viewBox="0 0 24 24"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button>
      </div>
      <div class="controls">
        <div role="group" aria-label="Views" class="cluster">
          <button data-pose="home">Full view</button>
          <button data-pose="near">${jp?'Pond view':'Ground level'}</button>
          <button data-pose="close">${site.detail}</button>
        </div>
        <div class="options">
          <button id="tape" aria-pressed="false" title="Measure a straight line on the model">Measure</button>
          <label><input type="checkbox" id="show" checked> Person</label>
          <label><input type="checkbox" id="dusk"> Sunset</label>
          ${jp?'<label class="ripple"><input type="checkbox" id="ripple"> Ripples</label>':''}
        </div>
      </div>
    </div>
    <div class="support"><span>Drag to rotate · Scroll or pinch to zoom · Double-click a detail to centre it</span><button id="reset">Reset view</button></div>
    <div class="site-notes">
       <div><h3>${site.period}</h3><p>${site.intro}</p></div>
       <div><h3>${fmt(site.height)} high</h3><p>${site.caveat} <button class="text-link" id="evidence">Evidence and sources</button></p>
       ${jp?`<label class="interpret">Reconstruction <select id="alt"><option value="standard">Based on pre-fire surveys</option><option value="miyakami">Miyakami’s interpretation</option></select></label>`:''}</div>
    </div>`
 const stage=$('.stage'),frame=$('.view-frame'),canvas=stage.querySelector('canvas'),notice=$('.loading')
 const poster=stage.querySelector('.poster')
 const poses=[...host.querySelectorAll('[data-pose]')]
 const expand=$('.expand')
 let api
 $('#evidence').onclick=()=>jump('notes-'+id)
 function fullscreen(){
   const active=document.fullscreenElement===frame||frame.classList.contains('fit')
   expand.title=active?'Exit full screen':'Full screen'
   expand.setAttribute('aria-label',expand.title)
   expand.classList.toggle('opened',active)
 }
 expand.onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(frame.requestFullscreen&&!frame.classList.contains('fit')){
       try{await frame.requestFullscreen();return}catch{}
    }
    frame.classList.toggle('fit');fullscreen()
 }
 document.addEventListener('fullscreenchange',fullscreen,{signal})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&frame.classList.contains('fit')){e.preventDefault();frame.classList.remove('fit');fullscreen()}},{signal})
 const guide=host.querySelector('.support span'),normalGuide=guide.textContent
 const label=canvas.getAttribute('aria-label')
 let eye=false
 function setPose(pose){
   eye=pose==='near'
   api?.view(pose)
   guide.textContent=eye?'Drag to look around · Move with the arrows on the left or W A S D · Scroll or pinch to zoom':normalGuide
   canvas.setAttribute('aria-label',label+(eye?' Use W, A, S and D to move at eye level.':''))
   poses.forEach(b=>marked(b,b.dataset.pose===pose))
   if(eye)canvas.focus({preventScroll:true})
 }
 for(const b of poses)b.onclick=()=>setPose(b.dataset.pose)
 for(const b of host.querySelectorAll('[data-step]'))b.onclick=()=>{api?.nudge(b.dataset.step);custom()}
 $('#reset').onclick=()=>setPose('home')
 function custom(e){if(!eye&&e?.key!=='Home')poses.forEach(b=>marked(b,false))}
 for(const type of ['pointerdown','wheel','keydown'])canvas.addEventListener(type,custom,{signal})
 function disabled(state){
    for(const b of host.querySelectorAll('.scene-tools button,.controls button,.controls input,#reset,#alt'))b.disabled=state
 }
 disabled(true)
 function error(e){
    if(signal.aborted)return
    console.warn('Viewer unavailable',e.message)
    stage.setAttribute('aria-busy','false');stage.classList.add('unavailable')
    notice.hidden=false
    notice.textContent='Still view · Interactive 3D could not start in this browser.'
    disabled(true)
    poster.hidden=false
    host.querySelector('.support').hidden=true
    stage.querySelector('.walk').hidden=true
 }
 canvas.addEventListener('webglcontextlost',()=>error(Error('WebGL context lost')),{signal})
 const report=stats=>{
   stage.dataset.drawCalls=stats.calls
   stage.dataset.triangles=stats.triangles
 }
 const guarded=async(change)=>{
    notice.textContent='Updating view…';notice.hidden=false
    try{await change();notice.hidden=true}
    catch{notice.textContent='Could not load this view. Your previous view is still available.'}
 }
 import('./viewer.js').then(async({createViewer})=>{
   if(signal.aborted)return
   api=await createViewer(canvas,site,{show:true},signal,report)
   if(!api||signal.aborted)return
   disabled(false)
   stage.setAttribute('aria-busy','false')
   poster.hidden=notice.hidden=true
   marked(poses[0],true)
   const tape=$('#tape')
   tape.onclick=()=>{
      const on=tape.getAttribute('aria-pressed')!=='true'
      marked(tape,on)
      api.measure(on)
      if(on)canvas.focus({preventScroll:true})
   }
   $('#show').onchange=e=>api.human(e.target.checked)
   $('#dusk').onchange=e=>guarded(()=>api.light(e.target.checked))
   if(jp){
      $('#alt').onchange=e=>guarded(()=>api.variant(e.target.value==='miyakami'))
      $('#ripple').onchange=e=>api.play(e.target.checked)
   }
 }).catch(error)
}

function route(){
 let mode=location.hash.slice(1)
 if(!Object.hasOwn(siteById,mode)&&mode!=='compare')mode='map'
 if(controller)controller.abort()
 controller=new AbortController()
 const site=siteById[mode]
 if(site)lastPin=mode
 $('#map').hidden=mode!=='map'
 $('#mapLink').toggleAttribute('data-selected',mode==='map')
 $('#compare').hidden=mode!=='compare'
 for(const [link,page] of [[$('#mapLink'),'map'],[$('#compareLink'),'compare']]){
   if(mode===page)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')
 }
 host.hidden=!site
 host.replaceChildren()
 $('#methodology').open=false
 document.title=site?site.name+' · The world in 1500':mode==='compare'?'Compare sizes · The world in 1500':baseTitle
 document.body.dataset.view=site?'visit':mode
 if(site)launch(site,controller.signal)
 if(mode==='compare')compare()
 if(current){
   let target=(site?host:$('#'+mode)).querySelector('h2')
   if(mode==='map')target=lastPin&&$('#ink a[href="#'+lastPin+'"]')||$('#viewport')
   if(target){
     if(target.tagName==='H2')target.tabIndex=-1
     target.focus({preventScroll:true})
   }
 }
 current=mode
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&current!=='map'&&!document.fullscreenElement&&!$('.view-frame.fit')&&!e.defaultPrevented)location.hash='map'
})
for(const a of [$('#mapLink'),$('#compareLink')])a.addEventListener('click',e=>{
  if(current===a.hash.slice(1)){e.preventDefault();window.scrollTo(0,0)}
})
route()
