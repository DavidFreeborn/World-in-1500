import {chromium} from 'playwright-core'
import {localPage,local} from './local.mjs'
import {sites} from '../src/sites.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const errors=[],log=[]
const published=process.argv.includes('--published')
const site=published?'https://davidfreeborn.github.io/World-in-1500/':local
const root='qa/'+(published?'online':'local')+'/'
mkdirSync(root,{recursive:true})
const record=(...items)=>{console.log(...items);log.push(items)}
const open=async(w,h,options={})=>{
 const p=published?await browser.newPage({viewport:{width:w,height:h},...options}):await localPage(browser,w,h,options)
 p.setDefaultTimeout(18000)
 p.on('pageerror',error=>errors.push(error.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('WebGL context'))errors.push(m.text().slice(0,190))})
 await p.goto(site)
 await p.evaluate(()=>document.fonts.ready)
 return p
}
const untilReady=async(p,id)=>{
 await p.waitForURL('**/#'+id)
 await p.waitForSelector('.stage[data-draw-calls][aria-busy="false"]')
 await p.evaluate(()=>document.fonts.ready)
}
async function snap(p,name){
 await p.waitForTimeout(80)
 if(await p.locator('#compare').isVisible()){
   await p.waitForFunction(()=>{
     const el=document.querySelector('#plot'),images=Array.from(el.querySelectorAll('img'))
     if(el.getAttribute('aria-busy')!=='false')return false
     if(el.querySelector('canvas[data-models]'))return true
     return images.length&&images.every(i=>i.complete&&i.naturalWidth>0)
   })
   const spatial=await p.locator('#plot canvas').isVisible()
   if(spatial){
     assert.equal(await p.locator('#plot canvas').evaluate(c=>c.getContext('webgl2').getError()),0,name)
   }
   assert.ok(await p.locator('#compare-key').evaluate(key=>key.getBoundingClientRect().bottom+scrollY<=innerHeight+2),name+' must fit the viewport')
   const names=spatial?Number(await p.locator('#plot canvas').getAttribute('data-models')):await p.locator('#plot img:not(.little)').count()
   assert.equal(names,await p.locator('#selection input:checked').count())
   assert.equal(names,await p.locator('#compare-key li').count())
   const key=await p.locator('#compare-key li').evaluateAll(items=>items.map(row=>[
     row.querySelector('a').hash.slice(1),Number(row.querySelector('.compare-number').textContent)
   ]))
   for(const [id,n] of key)assert.equal(sites[n-1]?.id,id,'Use the same number as the map')
   if(spatial&&await p.locator('#plot').getAttribute('data-overlay')==='false'){
     const labels=await p.locator('#plot [data-label]').evaluateAll(markers=>markers.map(marker=>{
       const box=marker.getBoundingClientRect(),plot=marker.closest('#plot').getBoundingClientRect()
       return [marker.dataset.label,Number(marker.textContent),box.left>=plot.left&&box.right<=plot.right&&box.top>=plot.top&&box.bottom<=plot.bottom]
     }))
     assert.deepEqual(labels,key.map(pair=>[...pair,true]),name+' must identify each building inside the plot')
   }
 }
 const metrics=await p.evaluate(()=>({w:innerWidth,box:document.documentElement.clientWidth,content:document.documentElement.scrollWidth,top:scrollY}))
 assert.ok(metrics.box>=metrics.content-1,JSON.stringify(metrics))
 await p.screenshot({path:root+name+'.png',fullPage:true})
}
async function axe(p,name){
 if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
 const violations=await p.evaluate(async()=>{
   const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
   return r.violations.map(x=>[x.id,x.nodes.slice(0,4).map(n=>n.target+' '+n.failureSummary.slice(0,240))])
 })
 record('axe '+name,JSON.stringify(violations))
 if(violations.length)errors.push(name+' accessibility '+JSON.stringify(violations))
}
async function digest(p){
 await p.waitForTimeout(80)
 return createHash('sha256').update(await p.locator('canvas:visible').screenshot()).digest('hex').slice(0,10)
}
async function comparisons(p){
 const count=Math.min(5,sites.length)
 const turn=p.locator('[data-camera=right]')
 const click=option=>p.click('[data-option='+option+']')
 const ready=async n=>p.waitForSelector('#plot[aria-busy="false"] canvas[data-models="'+n+'"]')
 const canvas=p.locator('#plot canvas')
 const scale=()=>canvas.evaluate(c=>({
   ppm:+c.dataset.ppm,
   ticks:[...document.querySelectorAll('.comparison-tick')].map(t=>[t.style.top,t.textContent]),
   ruler:document.querySelector('.comparison-ruler').outerHTML
 }))
 const pressed=async(option,on)=>assert.equal(await p.locator('[data-option='+option+']').getAttribute('aria-pressed'),String(on))
 await p.click('#compareLink')
 await ready(count)
 const original=await canvas.elementHandle()
 const stable=async()=>{
   assert.ok(await original.evaluate(c=>c.isConnected&&c===document.querySelector('#plot canvas')))
   assert.equal(await p.locator('#plot img').count(),0)
   assert.equal(await p.locator('#plot').getAttribute('aria-busy'),'false')
 }
 await snap(p,'comparison')
 await axe(p,'comparison')
 const names=await p.locator('#compare-key a').allTextContents()
 assert.equal(names.length,count)
 await pressed('human',true)
 await pressed('overlay',false)
 const before=await scale()
 // A diagonal gesture used to change the scale as well as the angle.
 const b=await canvas.boundingBox()
 const start=await canvas.getAttribute('data-yaw')
 await p.mouse.move(b.x+b.width*.23,b.y+b.height*.26)
 await p.mouse.down()
 await p.mouse.move(b.x+b.width*.72,b.y+b.height*.75,{steps:7})
 await p.mouse.up()
 await p.waitForFunction(y=>document.querySelector('#plot canvas').dataset.yaw!==y,start)
 assert.deepEqual(await scale(),before)
 await p.click('[data-camera=in]')
 await p.waitForFunction(n=>+document.querySelector('#plot canvas').dataset.ppm>n,before.ppm)
 await p.click('[data-camera=fit]')
 await p.waitForFunction(n=>+document.querySelector('#plot canvas').dataset.ppm===n,before.ppm)
 // Pan to the far right at high magnification. The overlay should still
 // open centred, and closing it should recover the exact previous frame.
 for(let i=0;i<4;i++)await p.click('[data-camera=in]')
 await click('overlay')
 const stack=await digest(p)
 await click('overlay')
 const centre=await digest(p)
 await p.keyboard.down('Shift')
 try{
   for(let i=0;i<2;i++){
     await p.mouse.move(b.x+b.width*.94,b.y+b.height*.5)
     await p.mouse.down()
     await p.mouse.move(b.x+b.width*.16,b.y+b.height*.5,{steps:3})
     await p.mouse.up()
   }
 }finally{await p.keyboard.up('Shift')}
 // Shift-drag leaves the canvas's keyboard focus ring visible. Put focus
 // on the same control for both screenshots to compare every plot pixel.
 await p.locator('[data-option=overlay]').focus()
 const end=await digest(p),zoomed=await scale()
 assert.notEqual(end,centre)
 await click('overlay')
 assert.equal(await digest(p),stack,'The stack must stay centred after panning the row')
 assert.equal((await scale()).ppm,zoomed.ppm)
 await click('overlay')
 assert.equal(await digest(p),end,'Closing overlay must restore the panned row')
 await p.click('[data-camera=fit]')
 await click('choose')
 assert.equal(await p.locator('#selection input').count(),sites.length)
 for(const id of ['giza','pisa','delhi'])await p.uncheck('#selection input[value='+id+']')
 await p.keyboard.press('Escape')
 assert.ok(!await p.locator('#selection').isVisible())
 await ready(2)
 await snap(p,'compare-pair')
 const pair=await digest(p)
 await click('human')
 await pressed('human',false)
 await stable()
 assert.notEqual(pair,await digest(p))
 await click('all')
 await ready(count)
 for(const [mode,name] of [['3d','angled'],['front','front'],['plan','plan'],['detail','scale-detail']]){
   const button=p.locator(mode==='detail'?'[data-option=detail]':'[data-mode="'+mode+'"]')
   await button.click()
   assert.equal(await button.getAttribute('aria-pressed'),'true')
   assert.equal(await p.locator('#plot').getAttribute('data-view'),mode)
   await stable()
   await snap(p,name)
   if(mode==='front')await axe(p,'front comparison')
   const ruler=await scale()
   const image=await digest(p)
   await turn.click()
   // Playwright captures the toolbar over the canvas. Exclude button hover
   // from both the rotation and exact frame restoration comparisons.
   await p.mouse.move(0,0)
   const turned=await digest(p)
   assert.notEqual(image,turned)
   assert.deepEqual(await scale(),ruler)
   assert.deepEqual(await p.locator('#compare-key a').allTextContents(),names)
   const view=await canvas.getAttribute('data-yaw')
   const option=mode==='detail'?'human':'overlay'
   if(mode==='detail'){
     assert.ok(ruler.ppm>before.ppm*5)
     const first=ruler.ticks[0],last=ruler.ticks.at(-1)
     assert.equal(first[1],'0 m')
     assert.equal(last[1],'5')
     assert.ok(Math.abs(parseFloat(first[0])-parseFloat(last[0])-5*ruler.ppm)<.1)
     assert.equal(await canvas.getAttribute('data-people'),String(count))
   }
   await click(option)
   await pressed(option,mode!=='detail')
   await stable()
   assert.deepEqual(await scale(),ruler)
   assert.equal(await canvas.getAttribute('data-yaw'),view)
   await snap(p,mode==='detail'?'scale-no-people':'overlay-'+name)
   await click(option)
   await pressed(option,mode==='detail')
   await stable()
   assert.equal(await digest(p),turned,mode+' toggle must restore the prior frame')
 }
 await click('all')
 await click('choose')
 for(const {id} of sites.slice(count))await p.check('#selection input[value='+id+']')
 await click('choose')
 await ready(sites.length)
 await snap(p,'compare-all')
 await stable()
 // In the five-metre view the ground clip and the crop could disagree
 // about coverage on a single line after a turn. Check both the one-row
 // and two-row layouts, with all the figures present.
 const viewport=p.viewportSize()
 for(const [width,height] of [[1920,1080],[390,844]]){
   await p.setViewportSize({width,height})
   await p.click('[data-mode=plan]')
   await click('detail')
   await snap(p,'strips-'+width)
   await turn.click()
   await p.mouse.move(0,0)
   const pixels=async()=>{
     await p.waitForTimeout(100)
     return sharp(await canvas.screenshot()).raw().toBuffer()
   }
   const initial=await pixels()
   await click('human')
   assert.ok(!(await pixels()).equals(initial),'All figures should disappear')
   await click('human')
   const restored=await pixels()
   assert.equal(restored.length,initial.length)
   // A GPU may round the last bit of a colour channel differently.
   assert.ok(restored.every((v,i)=>Math.abs(v-initial[i])<=1),'Unstable five-metre view at '+width)
 }
 await p.setViewportSize(viewport)
 await click('all')
 await ready(count)
 await p.click('#mapLink')
 await p.waitForSelector('#map:visible')
 assert.equal(await canvas.count(),0)
 record('Comparison rotation, ruler, people, overlay, selection and live canvas passed')
}
try{
 const p=await open(1440,900)
 record('browser',await browser.version(),await p.evaluate(()=>{
   const gl=document.createElement('canvas').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 }))
 await snap(p,'map')
 await axe(p,'map')
 assert.equal(await p.locator('#ink a.pin').count(),sites.length)
 assert.equal(await p.locator('#index a').count(),sites.length)
 assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/models/'))),false)
 for(const id of ['states','cultures']){
   const box=p.locator('#'+id)
   assert.equal(await box.isChecked(),true)
   await box.uncheck()
   assert.equal(await box.isChecked(),false)
   await box.check()
 }
 await snap(p,'political')
 await p.selectOption('#regionSelect','75')
 await p.waitForSelector('#placeCard:visible')
 assert.match(await p.locator('#placeName').textContent(),/Ming/i)
 assert.ok(await p.locator('#boundaries path[data-region="75"]').count())
 await snap(p,'region')
 await axe(p,'political regions')
 await p.click('#closePlace')
 await p.waitForSelector('#placeCard',{state:'hidden'})
 if(await p.locator('[data-scale=fit]').isEnabled())await p.click('[data-scale=fit]')
 await p.click('[data-scale=in]')
 await p.locator('#viewport').press('ArrowRight')
 await snap(p,'zoom')
 await p.click('[data-scale=fit]')
 await p.click('#methodsJump')
 await p.waitForSelector('#methodology[open]')
 await p.locator('#notes-giza summary').click()
 await snap(p,'notes')
 await axe(p,'notes')
 await p.click('#closeNotes')
 await p.waitForSelector('#methodology',{state:'hidden'})
 for(const {id} of sites){
   const start=Date.now()
   await p.locator('#ink a.pin[href="#'+id+'"] .badge').click()
   await untilReady(p,id)
   const ms=Date.now()-start
   const canvas=p.locator('canvas')
   await snap(p,'visit-'+id)
   if(id==='kyoto')await axe(p,'kyoto')
   const first=await digest(p)
   await canvas.focus()
   // Frame timings include requestAnimationFrame scheduling and keyboard events.
   const frames=await p.evaluate(async()=>{
     let a=performance.now();const samples=[]
     const c=document.querySelector('canvas')
     for(let i=0;i<52;i++){
       c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
       await new Promise(requestAnimationFrame)
       const t=performance.now();if(i>=4)samples.push(t-a);a=t
     }
     samples.sort((a,b)=>a-b)
     return [samples[24],samples[45]].map(t=>+t.toFixed(2))
   })
   record(id,'open ms',ms,'frame ms median and p95',frames)
   assert.notEqual(await digest(p),first)
   await p.click('[data-pose=aerial]')
   assert.notEqual(await digest(p),first)
   await snap(p,'aerial-'+id)
   await p.click('[data-pose=home]')
   assert.equal(await p.locator('#show').isChecked(),true)
   if(id!=='jerusalem'){
     assert.equal(await p.locator('#setting').isChecked(),false)
     assert.equal(await p.locator('#settingNote').isVisible(),false)
     const scene=await digest(p)
     await p.check('#setting')
     await p.waitForSelector('#settingNote:visible')
     await p.waitForSelector('.loading',{state:'hidden'})
     if(id!=='chichen')assert.notEqual(scene,await digest(p))
     await snap(p,'setting-'+id)
     await p.click('[data-pose=aerial]')
     await p.waitForTimeout(120)
     await canvas.screenshot({path:root+'setting-aerial-'+id+'.png'})
     await p.uncheck('#setting')
     await p.waitForSelector('#settingNote',{state:'hidden'})
     await p.waitForSelector('.loading',{state:'hidden'})
     const restored=await digest(p)
     await p.click('[data-pose=aerial]')
     assert.equal(await digest(p),restored,id+' should reframe when surroundings change in Aerial')
     await p.click('[data-pose=home]')
   }else assert.equal(await p.locator('#setting').count(),0)
   if(id==='chichen'){
     const worn=await digest(p)
     await p.selectOption('#stucco','1')
     const fresh=await digest(p)
     assert.notEqual(worn,fresh)
     await snap(p,'stucco')
     await p.selectOption('#stucco','-1')
     assert.notEqual(fresh,await digest(p))
     await p.selectOption('#stucco','0')
   }
   await canvas.focus()
   const fullView=await digest(p)
   await p.keyboard.down('w')
   await p.waitForTimeout(380)
   await p.keyboard.up('w')
   const after=await digest(p)
   assert.notEqual(after,fullView)
   assert.equal(await p.locator('[data-pose=fly]').getAttribute('aria-pressed'),'true')
   await p.keyboard.down('e')
   await p.waitForTimeout(300)
   await p.keyboard.up('e')
   assert.notEqual(after,await digest(p))
   await snap(p,'flight-'+id)
   await p.click('[data-pose=orbit]')
   assert.equal(await p.locator('[data-pose=orbit]').getAttribute('aria-pressed'),'true')
   assert.equal(await p.locator('.walk').isVisible(),false)
   await p.click('[data-pose=home]')
   for(let k=0;k<16;k++)await canvas.press('-')
   await snap(p,'wide-'+id)
   await p.click('[data-pose=near]')
   await snap(p,'near-'+id)
   if(id==='pisa'){
     await axe(p,'ground controls')
     const view=await digest(p)
     await p.click('[data-walk=left]')
     const left=await digest(p)
     assert.notEqual(view,left)
     assert.ok(await canvas.evaluate(el=>el===document.activeElement))
     await p.keyboard.down('w')
     await p.waitForTimeout(340)
     await p.keyboard.up('w')
     assert.notEqual(left,await digest(p))
     for(let k=0;k<12;k++)await canvas.press('ArrowUp')
     await snap(p,'look-up')
     await p.click('[data-pose=near]')
   }
   const withPerson=await digest(p)
   await p.uncheck('#show')
   assert.notEqual(await digest(p),withPerson)
   await p.check('#show')
   await p.click('[data-pose=close]')
   await snap(p,'close-'+id)
   const day=await digest(p)
   await p.check('#dusk')
   await p.waitForSelector('.loading',{state:'hidden'})
   assert.notEqual(await digest(p),day)
   if(id==='kyoto'){
     const before=await digest(p)
     await p.selectOption('#alt','miyakami')
     await p.waitForSelector('.loading',{state:'hidden'})
     assert.notEqual(before,await digest(p))
     await p.click('#reset')
     await p.check('#setting')
     await p.waitForSelector('.loading',{state:'hidden'})
     await p.check('#ripple')
     const ripple=await digest(p)
     assert.notEqual(ripple,await digest(p))
     await p.uncheck('#ripple')
     await snap(p,'miyakami')
   }
   if(id==='pisa'){
     await p.click('#reset')
     await p.click('#tape')
     const b=await canvas.boundingBox()
     for(const fy of [.31,.74])await canvas.click({position:{x:b.width*.5,y:b.height*fy}})
     assert.match(await p.locator('#measureText').innerText(),/m in the model/)
     await snap(p,'ruler')
     await canvas.press('Escape')
     assert.equal(await p.locator('#tape').getAttribute('aria-pressed'),'false')
     await p.locator('.expand').click()
     await p.waitForFunction(()=>document.fullscreenElement||document.querySelector('.fit'))
     await snap(p,'full')
     await p.locator('.expand').click()
   }
   await p.click('#evidence')
   await p.waitForSelector('#methodology[open]')
   assert.ok(await p.locator('#notes-'+id).evaluate(node=>node.open))
   await p.click('#closeNotes')
   await p.waitForSelector('#methodology',{state:'hidden'})
   await p.click('#mapLink')
   await p.waitForSelector('#map:visible')
 }
 await comparisons(p)
 for(const [w,h] of [[900,900],[1366,600],[720,500],[390,844],[320,700]]){
    await p.setViewportSize({width:w,height:h})
    await snap(p,'map-'+w)
    await p.click('#compareLink')
    await snap(p,'compare-'+w)
    await p.click('[data-option=detail]')
    await snap(p,'details-'+w)
    assert.equal(await p.locator('#plot[data-view=detail] canvas').getAttribute('data-people'),'5')
    await p.click('[data-option=all]')
    await p.click('#mapLink')
 }
 await p.close()
 const phone=await open(390,844,{isMobile:true,deviceScaleFactor:2,hasTouch:true,reducedMotion:'reduce'})
 await axe(phone,'mobile map')
 await phone.selectOption('#regionSelect','75')
 await phone.waitForSelector('#placeCard:visible')
 await snap(phone,'phone-centre')
 await axe(phone,'mobile regions')
 await phone.tap('#closePlace')
 if(await phone.locator('[data-scale=fit]').isEnabled())await phone.tap('[data-scale=fit]')
 for(const {id} of sites){
   await phone.tap('#index a[href="#'+id+'"]')
   await untilReady(phone,id)
   await snap(phone,'phone-'+id)
   if(id==='giza'){
     await phone.tap('[data-pose=near]')
     const still=await digest(phone)
     await phone.tap('[data-walk=right]')
     assert.notEqual(still,await digest(phone))
     await snap(phone,'phone-ground')
     await phone.tap('[data-pose=fly]')
     const atEyeLevel=await digest(phone)
     await phone.tap('[data-walk=rise]')
     assert.notEqual(atEyeLevel,await digest(phone))
     await snap(phone,'phone-fly')
   }
   if(id==='kyoto'){
     assert.equal(await phone.locator('#ripple').isVisible(),false)
     await axe(phone,'mobile visit')
   }
   await phone.tap('#mapLink')
   await phone.waitForSelector('#index:visible')
 }
 await phone.tap('#compareLink')
 await phone.waitForSelector('#plot canvas[data-models="5"]')
 await snap(phone,'mobile-3d')
 await axe(phone,'mobile 3D')
 await phone.tap('[data-camera=right]')
 await phone.tap('[data-camera=in]')
 await phone.tap('[data-camera=fit]')
 await phone.close()
 if(!published){
   const off=await open(920,840)
   await off.evaluate(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:get.call(this,type,...args)}})
   await off.locator('#ink a.pin[href="#pisa"]').press('Enter')
   await off.waitForSelector('.stage.unavailable')
   await snap(off,'fallback')
   await off.click('#compareLink')
   await off.waitForSelector('#plot[data-view="front"][aria-busy="false"] img')
   await snap(off,'fallback-compare')
   const firstPlate=off.locator('#plot[aria-busy="false"] img[src$="/giza-front.webp"]')
   const plateWidth=await firstPlate.evaluate(img=>img.style.width)
   await off.click('[data-option=overlay]')
   assert.equal(await firstPlate.evaluate(img=>img.style.width),plateWidth,'Static overlay must keep the same scale')
   // The static fallback still supports close crops and plan views.
   await off.click('[data-option=detail]')
   await off.waitForSelector('#plot[aria-busy="false"] .slice')
   assert.equal(await off.locator('#plot .slice img.little').count(),5)
   await off.click('[data-mode=plan]')
   await off.waitForSelector('#plot[aria-busy="false"] img[src$="-plan.webp"]')
   assert.equal(await off.locator('#plot img[src$="-plan.webp"]').count(),5)
   assert.equal(await off.locator('[data-option=human]').getAttribute('aria-pressed'),'false')
   await off.close()
   // Hold one mesh while switching views. An earlier request must never
   // replace the most recent choice or mount a second canvas.
   const slow=await localPage(browser,1440,850)
   let release
   const wait=new Promise(resolve=>{release=resolve})
   const fetched=slow.waitForRequest('**/models/giza.bin',{timeout:12000})
   await slow.route('**/models/giza.bin',async route=>{
     await wait
     await route.fallback()
   })
   await Promise.all([fetched,slow.goto(local+'#compare',{waitUntil:'domcontentloaded'})])
   await slow.waitForSelector('#plot canvas',{state:'attached'})
   try{
     assert.equal(await slow.evaluate(()=>scrollY),0)
     await slow.click('[data-option=detail]')
     for(const mode of ['plan','front','plan','front'])await slow.click('[data-mode='+mode+']')
     assert.equal(await slow.locator('#plot img').count(),0)
     assert.equal(await slow.locator('#plot').getAttribute('aria-busy'),'true')
   }finally{release()}
   await slow.waitForSelector('#plot[data-view="front"][aria-busy="false"] canvas[data-models="5"]')
   assert.equal(await slow.locator('#plot canvas').count(),1)
   await slow.click('[data-option=detail]')
   await slow.waitForSelector('#plot[data-view="detail"][aria-busy="false"] canvas[data-people="5"]')
   await slow.close()
   record('Delayed model and rapid switches passed')
 }
}finally{
 await browser.close()
 writeFileSync(root+'summary.json',JSON.stringify({log,errors},null,2))
 record('errors',errors)
}
if(errors.length)process.exitCode=1
