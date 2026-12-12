import {sites,siteById} from './sites.js'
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
 const dialog=$('#methodology')
 if(!dialog.open)dialog.showModal()
 if(id==='methodology'){dialog.scrollTop=0;return}
 const target=document.getElementById(id)
 if(target.tagName==='DETAILS')target.open=true
 target.scrollIntoView({block:'start'})
 target.querySelector('summary')?.focus({preventScroll:true})
}
$('#methodsJump').onclick=e=>{e.preventDefault();jump('methodology')}
$('#closeNotes').onclick=()=>$('#methodology').close()
$('#methodology').onclick=e=>{
 if(e.target===$('#methodology')){
    const b=e.target.getBoundingClientRect()
    if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)e.target.close()
 }
}
function fitHeader(){
 document.documentElement.style.setProperty('--available','calc(100dvh - '+Math.ceil($('#mast').getBoundingClientRect().bottom+scrollY)+'px)')
}
new ResizeObserver(fitHeader).observe($('#mast'))
new ResizeObserver(fitHeader).observe($('.tool-navigation'))
fitHeader()
function launch(site,signal){
 const id=site.id,i=sites.indexOf(site),jp=id==='kyoto'
 const neighbours=[sites[(i+sites.length-1)%sites.length],sites[(i+1)%sites.length]]
 host.innerHTML=`<div class="location">
      <div><h2>${site.name}</h2><p>${site.place} <span>·</span> ${site.tag}</p><button id="evidence" class="text-link" title="History and evidence for ${site.name}">About<span> this monument</span></button></div>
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
        <div class="walk" role="group" aria-label="Move around the building" hidden>
          <button data-walk="rise" aria-label="Fly up" title="Fly up (E)">Up</button>
          <button data-walk="sink" aria-label="Fly down" title="Fly down (Q)">Down</button>
          <button data-walk="forward" aria-label="Move forward" title="Move forward">↑</button>
          <button data-walk="left" aria-label="Move left" title="Move left">←</button>
          <button data-walk="back" aria-label="Move back" title="Move back">↓</button>
          <button data-walk="right" aria-label="Move right" title="Move right">→</button>
        </div>
        <div id="settingNote" hidden>${['kyoto','lalibela','tonga'].includes(id)?'The landscape and planting are less certain.':'The surrounding buildings and landscape are less certain.'}</div>
        <div class="scene-tools">
          <button data-step="in" aria-label="Zoom in" title="Zoom in">+</button>
          <button data-step="out" aria-label="Zoom out" title="Zoom out">−</button>
          <button data-step="left" aria-label="Turn left" title="Turn left">↶</button>
          <button data-step="right" aria-label="Turn right" title="Turn right">↷</button>
        </div>
        <button class="expand" aria-label="Enter full screen" title="Full screen"><svg viewBox="0 0 24 24"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button>
      </div>
      <div class="controls">
        <div class="directions">
          <div class="cluster" role="group" aria-label="Camera">
            <button data-pose="orbit" title="Rotate around the monument">Orbit</button>
            <button data-pose="near" title="${jp?'Move across the pond':'Move at ground level'}">${jp?'Pond view':'Walk'}</button>
            <button data-pose="fly" title="Move freely from here">Fly</button>
          </div>
          <div class="jumps" role="group" aria-label="Jump to a view">
            <button id="reset" data-pose="home" title="Reset the view (Home)">Full view</button>
            <button data-pose="aerial" title="See the monument from above">Aerial</button>
            <button data-pose="close">${site.detail}</button>
          </div>
        </div>
        <div class="options">
          <button id="tape" aria-pressed="false" title="Measure a straight line on the model">Measure</button>
          <label><input type="checkbox" id="show" checked> Person</label>
          ${id==='jerusalem'?'':'<label title="A less certain reconstruction of the surroundings"><input type="checkbox" id="setting"> Surroundings</label>'}
          <label><input type="checkbox" id="dusk"> Sunset</label>
          ${jp?'<label class="ripple"><input type="checkbox" id="ripple"> Ripples</label>':''}
        </div>
      </div>
      <div class="support">
       ${jp?`<label class="interpret">Reconstruction <select id="alt"><option value="standard">Based on pre-fire surveys</option><option value="miyakami">Miyakami’s interpretation</option></select></label>`:''}
       ${id==='chichen'?`<label class="interpret">Possible finish <select id="stucco"><option value="0">Worn stucco</option><option value="1">More stucco surviving</option><option value="-1">Exposed stone</option></select></label>`:''}
       <details class="how"><summary>Controls</summary><span>Drag to turn, scroll to zoom and double-click a detail to centre it. Use W A S D to fly.</span></details>

      </div>
    </div>`
 const stage=$('.stage'),frame=$('.view-frame'),canvas=stage.querySelector('canvas'),notice=$('.loading')
 const poster=stage.querySelector('.poster')
 const poses=[...host.querySelectorAll('[data-pose]')]
 const expand=$('.expand')
 let api,failed=false
 const lifetime=new AbortController()
 signal.addEventListener('abort',()=>lifetime.abort(),{once:true})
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
   const fly=pose==='fly'
   eye=pose==='near'||fly
   api?.view(pose)
   const touch=matchMedia('(pointer:coarse)').matches
   const move=touch?'Use the arrows to move':'Move with W A S D'
   guide.textContent=eye?'Drag right to look right · '+move+(fly?(touch?' · Up and Down to change height':' · E up, Q down · Shift for speed'):' · Choose Fly to change height')+' · '+(touch?'Pinch':'Scroll')+' to zoom':touch?'Drag to orbit · Pinch to zoom · Drag with two fingers to pan':normalGuide
   canvas.setAttribute('aria-label',label+' W, A, S and D to move. E to ascend, Q to descend. Shift for faster movement.')
   for(const b of poses)if(b.closest('.cluster'))marked(b,b.dataset.pose===(eye?pose:'orbit'))
   frame.dataset.camera=eye?pose:'orbit'
   canvas.focus({preventScroll:true})
 }
 for(const b of poses)b.onclick=()=>setPose(b.dataset.pose)
 for(const b of host.querySelectorAll('[data-step]'))b.onclick=()=>{api?.nudge(b.dataset.step);custom()}
 // Movement works from every viewpoint and after using the toolbar.
 window.addEventListener('keydown',e=>{
   if(!api||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||!['w','a','s','d','q','e'].includes(e.key.toLowerCase()))return
   if(e.target.closest?.('select,textarea,input[type=text],#methodology,[contenteditable=true]')||window.scrollY>stage.offsetTop+stage.clientHeight)return
   e.preventDefault()
   if(!eye||('qe'.includes(e.key.toLowerCase())&&padMode()!=='fly'))setPose('fly')
   api.moveKey(e)
 },{signal})
 function padMode(){return stage.querySelector('.walk').dataset.mode}
 function custom(){if(!eye)frame.dataset.camera='orbit'}
 for(const type of ['pointerdown','wheel','keydown'])canvas.addEventListener(type,custom,{signal})
 function disabled(state){
    for(const b of host.querySelectorAll('.scene-tools button,.controls button,.controls input,#reset,#alt,#stucco'))b.disabled=state
 }
 disabled(true)
 function error(e){
    if(signal.aborted||failed)return
    failed=true;api=null;lifetime.abort()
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
   if(failed)return
   stage.dataset.drawCalls=stats.calls
   stage.dataset.triangles=stats.triangles
 }
 let updateId=0
 const guarded=async(change,revert)=>{
    const order=++updateId
    notice.textContent='Updating view…';notice.hidden=false
    try{await change();if(order===updateId&&!failed)notice.hidden=true}
    catch{
      if(failed||signal.aborted||order!==updateId)return
      revert()
      notice.textContent='Could not load this view. Your previous view is still available.'}
 }
 import('./viewer.js').then(async({createViewer})=>{
   if(signal.aborted||failed)return
   api=await createViewer(canvas,site,{show:true},lifetime.signal,report)
   if(!api||signal.aborted)return
   disabled(false)
   stage.setAttribute('aria-busy','false')
   poster.hidden=notice.hidden=true
   for(const b of poses)if(b.closest('.cluster'))marked(b,b.dataset.pose==='orbit')
   frame.dataset.camera='orbit'
   if(matchMedia('(pointer:coarse)').matches)guide.textContent='Drag to orbit · Pinch to zoom · Drag with two fingers to pan'
   const tape=$('#tape')
   tape.onclick=()=>{
      const on=tape.getAttribute('aria-pressed')!=='true'
      marked(tape,on)
      api.measure(on)
      if(on)canvas.focus({preventScroll:true})
   }
   if(id==='chichen')$('#stucco').onchange=e=>api.stucco(+e.target.value)
   if($('#setting'))$('#setting').onchange=async e=>{
     const box=e.target
     box.disabled=true
     const wait=setTimeout(()=>{notice.textContent='Loading surroundings…';notice.hidden=false},180)
     try{
       await api.setting(box.checked)
       if(signal.aborted)return
       $('#settingNote').hidden=!box.checked
       notice.hidden=true
     }catch{
       box.checked=false
       notice.textContent='Surroundings could not load. The monument is still available.'
       notice.hidden=false
     }finally{clearTimeout(wait);box.disabled=false}
   }
   $('#show').onchange=e=>api.human(e.target.checked)
   $('#dusk').onchange=e=>guarded(()=>api.light(e.target.checked),()=>{e.target.checked=!e.target.checked})
   if(jp){
      $('#alt').onchange=e=>guarded(()=>api.variant(e.target.value==='miyakami'),()=>{e.target.value=e.target.value==='standard'?'miyakami':'standard'})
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
 $('#methodology').close()
 document.title=site?site.name+' · The world in 1500':mode==='compare'?'Compare sizes · The world in 1500':baseTitle
 document.body.dataset.view=site?'visit':mode
 if(site)launch(site,controller.signal)
 if(mode==='compare')compare(controller.signal)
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
  if($('#methodology').open)return
  if(e.key==='Escape'&&current!=='map'&&!document.fullscreenElement&&!$('.view-frame.fit')&&!e.defaultPrevented)location.hash='map'
})
for(const a of [$('#mapLink'),$('#compareLink')])a.addEventListener('click',e=>{
  if(current===a.hash.slice(1)){e.preventDefault();window.scrollTo(0,0)}
})
route()
