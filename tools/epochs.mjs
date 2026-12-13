// Run after building the atlas with node tools/epochs.mjs [--published].
// Compare the visible WebGL geometry with the index counts in the actual
// responses. A changing date label on an unchanged model must fail.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {chromium} from 'playwright-core'
import {local,localPage} from './local.mjs'

const published=process.argv.includes('--published')
const base=published?'https://davidfreeborn.github.io/World-in-1500/':local
const output='qa/'+(published?'online':'local')
const years=['537','562','1500']
const model=year=>year==='1500'?'istanbul':'istanbul-'+year

function observe(){
 const probe=window.epochProbe={lost:0,draws:[],decoded:[]}
 addEventListener('webglcontextlost',()=>probe.lost++,true)
 // A late network response can still be waiting on the decoder. Wait for
 // that completion before checking which phase won the race.
 const send=Worker.prototype.postMessage
 Worker.prototype.postMessage=function(message,...args){
   if(message?.bytes)this.addEventListener('message',({data})=>{
     if(data.parts)probe.decoded.push(Math.max(...data.parts.map(part=>part.index.length)))
   },{once:true})
   return send.call(this,message,...args)
 }
 const gl=WebGL2RenderingContext.prototype
 const {getUniformLocation,useProgram,uniformMatrix4fv,drawElements}=gl
 const locations=new WeakMap(),programs=new WeakMap(),current=new WeakMap()
 gl.getUniformLocation=function(program,name){
   const loc=getUniformLocation.call(this,program,name)
   if(loc&&(name==='projectionMatrix'||name==='viewMatrix'))locations.set(loc,{program,name})
   return loc
 }
 gl.useProgram=function(program){
   current.set(this,program)
   return useProgram.call(this,program)
 }
 gl.uniformMatrix4fv=function(loc,transpose,value,...rest){
   const entry=locations.get(loc)
   if(entry){
     const {program,name}=entry
     if(!programs.has(program))programs.set(program,{})
     programs.get(program)[name]=Array.from(value)
   }
   return uniformMatrix4fv.call(this,loc,transpose,value,...rest)
 }
 gl.drawElements=function(mode,count,...rest){
   const state=programs.get(current.get(this))
   // Discard the orthographic shadow pass, sky probes and screen effects.
   if(this.canvas.matches?.('.stage canvas')&&state?.projectionMatrix?.[11]===-1&&state.viewMatrix){
     probe.draws.push({count,eye:state.viewMatrix,projection:state.projectionMatrix})
   }
   return drawElements.call(this,mode,count,...rest)
 }
}

async function geometry(response){
 const raw=gunzipSync(await response.body())
 const {name,parts,min,size}=JSON.parse(raw.subarray(0,raw.indexOf(10)).toString())
 const counts=parts.map(part=>3*part.triangles)
 return {name,largest:Math.max(...counts),height:min[1]+size[1]}
}

async function run(browser,width,height){
 const options=width<600?{isMobile:true,hasTouch:true,deviceScaleFactor:2}:{}
 const p=published?await browser.newPage({viewport:{width,height},...options}):await localPage(browser,width,height,options)
 const errors=[],meshes=new Map()
 p.setDefaultTimeout(50000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{
   if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY|context lost|viewer unavailable/i.test(m.text()))errors.push(m.text().slice(0,280))
 })
 p.on('response',response=>{
   if(response.status()>=400)errors.push(response.status()+' '+response.url())
   const name=response.url().match(/\/models\/((?:person-)?istanbul(?:-537|-562)?)\.bin(?:\?|$)/)?.[1]
   if(name&&!meshes.has(name))meshes.set(name,geometry(response).catch(error=>({error:error.message})))
 })
 await p.addInitScript(observe)
 const select=p.locator('#year')
 const stage=p.locator('.stage')
 const reset=()=>p.evaluate(()=>{window.epochProbe.draws=[]})
 const settled=()=>p.evaluate(async()=>{
   await document.fonts.ready
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
 })
 const ready=async id=>{
   await p.waitForSelector('.stage[data-site="'+id+'"][aria-busy="false"]')
   assert.equal(await p.locator('.stage:not(.unavailable) canvas:visible').count(),1,id+' missing viewer')
   await settled()
 }
 async function inspect(year,step,{snap=false,initial=false}={}){
   const label=width+'px '+step+' '+year
   if(!initial)await p.waitForFunction(value=>{
     const stage=document.querySelector('.stage')
     return stage.dataset.year===value||stage.classList.contains('unavailable')||
       document.querySelector('#settingNote').textContent.includes('Could not load')
   },year)
   await settled()
   const state=await p.evaluate(()=>{
     const $=selector=>document.querySelector(selector)
     const stage=$('.stage'),canvas=$('.stage canvas'),note=$('#settingNote')
     const gl=canvas.getContext('webgl2')
     const issues=[]
     const box=stage.getBoundingClientRect()
     if(document.documentElement.scrollWidth>innerWidth+1)issues.push('horizontal scroll')
     const inside=(el,parent)=>{
       const {left,right,top,bottom}=el.getBoundingClientRect()
       if(left<parent.left-1||right>parent.right+1||top<parent.top-1||bottom>parent.bottom+1)
         issues.push(el.id||el.className||el.textContent)
     }
     for(const el of document.querySelectorAll('.stage,.controls button,.controls label,.controls select,.controls input')){
       if(el.getClientRects().length)inside(el,{left:0,top:0,right:innerWidth,bottom:innerHeight})
     }
     if(!note.hidden)inside(note,box)
     return {
       year:$('#year').value,date:stage.dataset.year,figure:!$('[data-pose=figure]').disabled,
       place:$('.location p').textContent,box:box.toJSON(),banner:note.getBoundingClientRect().toJSON(),
       note:note.innerText,visible:note.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),
       count:document.querySelectorAll('.stage canvas').length,issues,
       lost:window.epochProbe.lost||gl.isContextLost(),error:gl.getError(),
       draws:window.epochProbe.draws
     }
   })
   assert.deepEqual(errors,[],label)
   assert.equal(state.year,year,label+' selected year')
   assert.equal(state.date??(initial?'1500':''),year,label+' loaded year')
   assert.match(state.place,year==='1500'?/Istanbul.*Ottoman/:/Constantinople.*(Eastern Roman|Byzantine)/,label+' place and period')
   assert.equal(state.figure,year==='1500',label+' period figure')
   assert.equal(state.visible,year!=='1500',label+' note visibility')
   if(year!=='1500'){
     assert.match(state.note,new RegExp('^'+year+'\\b'),label+' note date')
     assert.match(state.note,year==='537'?/Justinian|first|lower|original/i:/Isidore|rebuilt|steeper|higher/i,label+' historical note')
   }
   assert.deepEqual(state.issues,[],label+' overflow')
   assert.equal(state.count,1,label+' canvas count')
   assert.ok(!state.lost&&!state.error,label+' WebGL errors')
   const expected=await meshes.get(model(year)),figure=await meshes.get('person-istanbul')
   assert.equal(expected?.name,model(year),label+' mesh response '+(expected?.error||''))
   assert.ok(figure?.largest,label+' missing figure mesh')
   const seen=state.draws.map(d=>d.count)
   assert.equal(seen.includes(figure.largest),year==='1500',label+' rendered visitor')
   const largest=Math.max(...seen)
   assert.equal(largest,expected.largest,label+' rendered geometry')
   for(const other of years)if(other!==year&&meshes.has(model(other))){
     assert.ok(!seen.includes((await meshes.get(model(other))).largest),label+' stale geometry from '+other)
   }
   const {eye,projection}=state.draws.find(d=>d.count===largest)
   assert.ok(eye.every(Number.isFinite),label+' invalid view')
   if(state.visible){
     // Both early crosses sit on the central axis. Project their tips to
     // CSS pixels and make sure the banner leaves the skyline visible.
     const {box,banner}=state
     const view=i=>eye[4+i]*expected.height+eye[12+i]
     const x=box.left+box.width*(1-projection[0]*view(0)/view(2))/2
     const y=box.top+box.height*(1+projection[5]*view(1)/view(2))/2
     assert.ok(x<banner.left||x>banner.right||y<banner.top||y>banner.bottom,label+' banner covers cross')
   }
   if(baseline)assert.ok(eye.every((v,i)=>Math.abs(v-baseline[i])<.0001),label+' camera moved')
   else baseline=eye
   if(snap)await p.screenshot({path:output+'/epochs-'+width+'-'+year+'.png'})
 }
 let baseline,release
 try{
   await p.goto(base+'#istanbul',{waitUntil:'domcontentloaded'})
   await ready('istanbul')
   assert.deepEqual(await select.locator('option').evaluateAll(list=>list.map(o=>o.value)),years)
   await reset()
   await p.locator('[data-pose=home]').click()
   await inspect('1500','initial',{initial:true})

   // Force the older request to finish after the newer selection.
   const delayed='**/models/istanbul-537.bin'
   const hold=new Promise(resolve=>{release=resolve})
   await p.route(delayed,async route=>{await hold;await route.fallback()},{times:1})
   await reset()
   await Promise.all([p.waitForRequest(delayed),select.selectOption('537')])
   await select.selectOption('562')
   await inspect('562','overtake')
   const arrived=p.waitForResponse(delayed)
   release()
   await (await arrived).finished()
   await p.waitForFunction(n=>window.epochProbe.decoded.includes(n),(await meshes.get(model('537'))).largest)
   await inspect('562','late response')

   for(const year of years){
     await reset()
     await select.selectOption(year)
     await inspect(year,'ordered',{snap:true})
   }
   await reset()
   await select.evaluate(el=>{
     for(const year of ['537','562','1500','562','537','1500','537']){
       el.value=year
       el.dispatchEvent(new Event('change',{bubbles:true}))
     }
   })
   await inspect('537','rapid')
   const next=await p.locator('.steps a').last().getAttribute('href')
   await p.locator('.steps a').last().click()
   await ready(next.slice(1))
   assert.equal(await select.count(),0,'year control leaked into '+next)
   assert.ok(!await p.locator('#settingNote').isVisible(),'note leaked into '+next)
   assert.equal(await stage.getAttribute('data-year'),null,'year leaked into '+next)
   await p.goBack()
   await ready('istanbul')
   await reset()
   await p.locator('[data-pose=home]').click()
   await inspect('1500','return',{initial:true})

   // The first phase of a fresh visit is still in flight when we leave.
   // Releasing it must not repopulate the map or affect a later visit.
   const pending=new Promise(resolve=>{release=resolve})
   await p.route(delayed,async route=>{await pending;await route.fallback()},{times:1})
   await Promise.all([p.waitForRequest(delayed),select.selectOption('537')])
   await p.locator('#mapLink').click()
   await p.waitForSelector('#map:visible')
   release()
   await settled()
   assert.equal(await p.locator('#year,.stage,#settingNote').count(),0,'viewer survived map navigation')
   await p.goBack()
   await ready('istanbul')
   await reset()
   await p.locator('[data-pose=home]').click()
   await inspect('1500','after cancelled request',{initial:true})
   assert.deepEqual(errors,[])
   console.log(width+'×'+height+' passed, 537 / 562 / 1500, delayed response, rapid switching and navigation')
 }catch(error){
   await p.screenshot({path:output+'/epochs-'+width+'-failure.png'}).catch(()=>{})
   throw error
 }finally{release?.();await p.close()}
}

await mkdir(output,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 for(const [w,h] of [[1440,900],[320,568]])await run(browser,w,h)
}finally{await browser.close()}
