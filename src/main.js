import './visit.css'
import {formatFor} from './homeFit.js'
import {prepare,warm,cancelWarm} from './assets.js'
import {sites,siteById} from './sites.js'
import {setupMap} from './map.js'
import {setupScale} from './scale.js'
import {notes} from './notes.js'

const $=s=>document.querySelector(s)
const host=$('#visit')
const compare=setupScale($('#compare'))
setupMap()
$('#notes').innerHTML=notes()
let current,controller,lastPin,stepDirection=0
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
// On a desktop connection, fetch the shared rendering code in idle time.
// Opening the map alone never starts WebGL or fetches monument geometry.
const connection=navigator.connection
if(window.requestIdleCallback&&!matchMedia('(pointer:coarse)').matches&&!connection?.saveData&&
   (!connection?.effectiveType||connection.effectiveType==='4g')){
   window.addEventListener('load',()=>requestIdleCallback(()=>{
     if(!document.hidden&&current==='map')import('./viewer.js').catch(()=>{})
   },{timeout:180}),{once:true})
}
const waiting=new Map()
function preview(id){
 const stage=$('.stage')
 const ratio=stage?stage.clientWidth/stage.clientHeight:(innerWidth-56)/Math.max(180,innerHeight-245)
 const url='./views/'+id+formatFor(ratio).suffix+'.webp'
 if(waiting.has(url))return
 const poster=new Image()
 poster.fetchPriority='low'
 poster.src=url
 waiting.set(url,poster)
 if(waiting.size>6)waiting.delete(waiting.keys().next().value)
}
let intent
for(const type of ['pointerout','focusout','touchcancel'])document.addEventListener(type,e=>{
 const a=e.target.closest?.('a')
 if(!a||a.contains(e.relatedTarget))return
 clearTimeout(intent)
},{passive:true})
for(const type of ['pointerover','focusin','touchstart'])document.addEventListener(type,e=>{
 const id=e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1)
 if(id&&Object.hasOwn(siteById,id)){
   preview(id)
   clearTimeout(intent)
   intent=setTimeout(()=>warm(siteById[id]),e.type==='touchstart'?0:145)
   if(!navigator.connection?.saveData)import('./viewer.js').catch(()=>{})
 }
},{passive:true})
function launch(site,signal){
 const id=site.id,i=sites.indexOf(site),jp=id==='kyoto'
 const neighbours=[sites[(i+sites.length-1)%sites.length],sites[(i+1)%sites.length]]
 host.innerHTML=`<div class="location">
      <div><h2>${site.name}</h2><p>${site.place} <span>·</span> ${site.tag}</p><button id="evidence" class="text-link" title="History and evidence for ${site.name}">About<span> this monument</span></button></div>
      <div class="steps">
        <a href="#${neighbours[0].id}" title="${neighbours[0].name}" aria-label="Previous monument, ${neighbours[0].name}">←</a>
        <a href="#${neighbours[1].id}" title="${neighbours[1].name}" aria-label="Next monument, ${neighbours[1].name}">→</a>
      </div>
    </div>
    <div class="view-frame">
      <div class="stage" data-site="${id}" aria-busy="true">
        <img class="poster" alt="View of ${site.name}" fetchpriority="high">
        <canvas aria-label="3D reconstruction of ${site.name}. Arrow keys rotate and tilt. Use plus and minus to zoom, Home to reset." tabindex="0"></canvas>
        <div id="measureText" role="status" hidden></div>
        <div class="loading" role="status">Loading 3D model…</div>
        <div id="settingNote" hidden>${['kyoto','lalibela','tonga'].includes(id)?'The landscape and planting are less certain.':'The surrounding buildings and landscape are less certain.'}</div>
        <button class="expand" aria-label="Enter full screen" title="Full screen"><svg viewBox="0 0 24 24"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button>
      </div>
      <div class="controls">
        <div class="jumps" role="group" aria-label="Jump to a view">
          <button id="reset" data-pose="home" title="Reset the view (Home)">Full view</button>
          <button data-pose="aerial">Aerial</button>
          <button data-pose="near">${jp?'Pond':'Eye level'}</button>
          ${site.passage?'<button data-pose="passage">Passage</button>':''}
          <button data-pose="figure" title="See the 1.70 m figure up close">Figure</button>
          <button data-pose="close">${site.detail}</button>
          ${site.carving?'<button data-pose="carving">Sculpture</button>':''}
          ${site.approach?'<button data-pose="approach">West pools</button>':''}
          ${site.portal?'<button data-pose="portal">South portal</button>':''}
          ${site.early?'<button data-pose="early">Summit c. 1150</button>':''}
        </div>
        ${id==='moscow'?'<label class="era">Exterior <select id="paint"><option value="1500">1500</option><option value="later">Later frescoes</option></select></label>':''}
        ${id==='istanbul'?'<label class="era">Year <select id="year"><option value="537">537</option><option value="562">562</option><option value="1500" selected>1500</option></select></label>':''}
        <label class="sun" title="Illustrative daylight from sunrise to sunset">Time <input type="range" id="hour" aria-label="Time of day" min="360" max="1080" step="1" value="600"><output for="hour" id="clock">10:00</output></label>
        <div class="options">
          <button id="tape" aria-pressed="false" title="Measure a straight line on the model">Measure</button>
          <button id="controls" aria-expanded="false" aria-controls="pad">Controls</button>
        </div>
      </div>
      <section id="pad" hidden aria-label="View controls">
        <header><h3>Controls</h3><button id="fold" aria-label="Close controls">×</button></header>
        <p>Drag to turn. Scroll or pinch to zoom. Double-click a detail to bring it closer.</p>
        <p>Slide the view with a right drag or two fingers.</p>
        <div class="steer">
          ${[['left','Turn left'],['up','Tilt down'],['in','Zoom in'],['right','Turn right'],['down','Tilt up'],['out','Zoom out']].map(([a,b])=>`<button data-step="${a}">${b}</button>`).join('')}
        </div>
        <p>Hold a button or key to move. Hold Shift to go faster.</p>
        <div class="steer">
          ${[['left','Left','A'],['forward','Forward','W'],['right','Right','D'],['sink','Lower','Q'],['back','Back','S'],['rise','Higher','E']].map(([a,b,k])=>`<button data-move="${a}">${b} <kbd>${k}</kbd></button>`).join('')}
        </div>
        <div class="switches">
          ${id==='jerusalem'||site.isolated?'':'<label><input type="checkbox" id="setting"> Surroundings</label>'}
        </div>
      </section>
    </div>`
 const stage=$('.stage'),frame=$('.view-frame'),notice=$('.loading')
 const poster=stage.querySelector('.poster')
 const adjust=()=>{
   if(signal.aborted)return
   const key=id+formatFor(stage.clientWidth/stage.clientHeight).suffix
   if(poster.dataset.key===key)return
   poster.dataset.key=key
   poster.src='./views/'+key+'.webp'
   const tiny=__SKETCHES__[key]
   if(tiny)stage.style.backgroundImage='url(data:image/webp;base64,'+tiny+')'
 }
 adjust()
 const resizePoster=new ResizeObserver(adjust)
 resizePoster.observe(stage)
 const placeholder=stage.querySelector('canvas')
 const lifetime=new AbortController()
 const downloads=prepare(site,lifetime.signal)
 const canvas=downloads.store.canvas??=placeholder
 if(canvas!==placeholder){
    canvas.className=''
    canvas.setAttribute('aria-label',placeholder.getAttribute('aria-label'))
    placeholder.replaceWith(canvas)
 }
 const poses=[...host.querySelectorAll('[data-pose]')]
 const expand=$('.expand')
 let api,failed=false,requested
 signal.addEventListener('abort',()=>{
    resizePoster.disconnect()
    lifetime.abort()
    // A pooled canvas must not keep the previous controls or scene alive.
    canvas.remove()
    api=null
 },{once:true})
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
 const pad=$('#pad'),toggle=$('#controls')
 function controls(open){
   pad.hidden=!open;toggle.setAttribute('aria-expanded',String(open))
 }
 toggle.onclick=()=>controls(pad.hidden)
 $('#fold').onclick=()=>{controls(false);toggle.focus()}
 frame.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!pad.hidden){e.preventDefault();e.stopPropagation();controls(false);toggle.focus()}
 },{signal})
 function chooseView(name){
   api.view(name)
   if(site.early){
     const banner=$('#settingNote')
     banner.textContent='Cahokia c. 1150 · The roof and walls are conjectural. Choose Full view to return to 1500.'
     banner.hidden=name!=='early'
   }
 }
 for(const b of poses)b.onclick=()=>{
   if(api)chooseView(b.dataset.pose)
   else{
     requested=b.dataset.pose
     notice.textContent='Opening '+b.textContent.toLowerCase()+'…'
   }
   controls(false)
   canvas.focus({preventScroll:true})
 }
 for(const b of host.querySelectorAll('[data-step]'))b.onclick=()=>api?.nudge(b.dataset.step)
 const hour=$('#hour')
 hour.oninput=()=>{
   const time=[Math.floor(hour.value/60),hour.value%60].map(x=>String(x).padStart(2,'0')).join(':')
   $('#clock').value=time
   hour.setAttribute('aria-valuetext',time)
   api?.light(hour.value/60)
 }
 hour.oninput()
 function disabled(state){
   for(const b of host.querySelectorAll('.controls button,.controls select,.controls input,#pad button,#pad input'))b.disabled=state
 }
 disabled(true)
 for(const b of poses)b.disabled=false
 hour.disabled=false
 function error(e){
    if(signal.aborted||failed)return
    failed=true;api=null;lifetime.abort()
    console.warn('Viewer unavailable',e.message)
    stage.setAttribute('aria-busy','false');stage.classList.add('unavailable')
    notice.hidden=false
    if(site.early)$('#settingNote').hidden=true
    notice.textContent='Still view · Interactive 3D could not start in this browser.'
    disabled(true)
    poster.hidden=false
    controls(false)
 }
 canvas.addEventListener('webglcontextlost',()=>error(Error('WebGL context lost')),{signal})
 const report=stats=>{
   if(failed)return
   stage.dataset.drawCalls=stats.calls
   stage.dataset.triangles=stats.triangles
 }
 // Start the selected model and its common maps while the viewer
 // module loads and WebGL starts up. Abandon them together on navigation.
 import('./viewer.js').then(async({createViewer})=>{
   // Let the first still reach the screen before the graphics driver
   // starts up. Subsequent visits can draw into an existing context.
   if(!downloads.store.renderer)await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   if(signal.aborted||failed)return
   api=await createViewer(canvas,site,{show:true,downloads},lifetime.signal,report)
   if(!api||signal.aborted)return
   if(requested)chooseView(requested)
   if(+hour.value!==600)api.light(hour.value/60)
   await new Promise(requestAnimationFrame)
   if(signal.aborted||failed)return
   disabled(false)
   stage.setAttribute('aria-busy','false')
   notice.hidden=true
   resizePoster.disconnect()
   for(const next of neighbours)preview(next.id)
   // While paging in sequence, get the next view ready in the same
   // direction. An individual visit never downloads the rest of the row.
   if(stepDirection&&!matchMedia('(pointer:coarse)').matches){
     const next=neighbours[stepDirection<0?0:1]
     clearTimeout(intent)
     intent=setTimeout(()=>{if(!signal.aborted&&!document.hidden)warm(next)},55)
   }
   const year=$('#year')
   if(year){
     const note=$('#settingNote'),figure=$('[data-pose="figure"]')
     const label={
       537:'537 · The first dome may have been about six metres lower.',
       562:'562 · Isidore the Younger rebuilt the dome with a steeper curve.'
     }
     let last='1500',change=0
     year.onchange=async()=>{
       const value=year.value,token=++change
       const wait=setTimeout(()=>{
         if(token===change&&!signal.aborted){note.hidden=false;note.textContent='Loading the view for '+value+'…'}
       },250)
       try{
         if(!await api.phase(value)||token!==change||signal.aborted)return
         last=value
         host.querySelector('.location p').innerHTML=last==='1500'?'Istanbul <span>·</span> Ottoman Empire':'Constantinople <span>·</span> Eastern Roman Empire'
         figure.disabled=last!=='1500'
         note.textContent=label[value]??''
         note.hidden=!label[value]
         stage.dataset.year=value
       }catch(e){
         if(token!==change||signal.aborted)return
         year.value=last
         note.hidden=false
         note.textContent='Could not load '+value+'. Still showing '+last+'.'
       }finally{clearTimeout(wait)}
     }
   }
   const paint=$('#paint')
   if(paint){
     const note=$('#settingNote')
     note.setAttribute('role','status')
     let last='1500',change=0
     paint.onchange=async()=>{
       const value=paint.value,token=++change
       if(value==='later'){
         note.hidden=false
         note.textContent='Loading the paintings…'
       }
       try{
         if(!await api.paint(value==='later')||token!==change||signal.aborted)return
         stage.dataset.exterior=last=value
         note.textContent='17th-century paintings · conjectural'
         note.hidden=last==='1500'
       }catch{
         if(token!==change||signal.aborted)return
         paint.value=last
         note.hidden=false
         note.textContent='The paintings could not load. Select Later frescoes to retry.'
       }
     }
   }
   const tape=$('#tape')
   tape.onclick=()=>{
      const on=tape.getAttribute('aria-pressed')!=='true'
      marked(tape,on)
      api.measure(on)
      if(on)canvas.focus({preventScroll:true})
   }
   if($('#setting'))$('#setting').onchange=async e=>{
     const box=e.target
     box.disabled=true
     const wait=setTimeout(()=>{notice.textContent='Loading surroundings…';notice.hidden=false},180)
     try{
       await api.setting(box.checked)
       if(signal.aborted)return
       $('#settingNote').hidden=!box.checked
       notice.hidden=true
     }catch(cause){
       if(signal.aborted)return
       console.warn('Setting',cause)
       box.checked=false
       notice.textContent='Surroundings could not load. The monument is still available.'
       notice.hidden=false
     }finally{clearTimeout(wait);box.disabled=false}
   }
 }).catch(error)
}

function route(){
 clearTimeout(intent)
 let mode=location.hash.slice(1)
 if(!Object.hasOwn(siteById,mode)&&mode!=='compare')mode='map'
 if(controller)controller.abort()
 controller=new AbortController()
 const site=siteById[mode]
 if(site){
    const from=sites.indexOf(siteById[current]),to=sites.indexOf(site)
    stepDirection=from===-1?0:to===(from+1)%sites.length?1:to===(from+sites.length-1)%sites.length?-1:0
    lastPin=mode
 }
 else cancelWarm()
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
