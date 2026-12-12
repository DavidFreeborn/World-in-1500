import {chromium} from 'playwright-core'
import {localPage,local} from './local.mjs'
import {sites} from '../src/sites.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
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
     if(el.dataset.view==='3d')return !!el.querySelector('canvas[data-models]')
     return images.length&&images.every(i=>i.complete&&i.naturalWidth>0)
   })
   const spatial=await p.locator('#plot').getAttribute('data-view')==='3d'
   const names=spatial?Number(await p.locator('#plot canvas').getAttribute('data-models')):await p.locator('#plot img:not(.little)').count()
   assert.equal(names,await p.locator('#selection input:checked').count())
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
try{
 const p=await open(1440,900)
 record('browser',await browser.version(),await p.evaluate(()=>{
   const gl=document.createElement('canvas').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 }))
 await snap(p,'map')
 await axe(p,'map')
 await p.click('#politicalMode')
 assert.equal(await p.locator('#centres button').count(),35)
 await snap(p,'political')
 await p.selectOption('#centreSelect','0')
 await p.waitForSelector('#placeCard:visible')
 await snap(p,'centre')
 await axe(p,'political centres')
 await p.click('#closePlace')
 await p.click('#monumentMode')
 if(await p.locator('[data-scale=fit]').isEnabled())await p.click('[data-scale=fit]')
 assert.equal(await p.locator('.pin').count(),5)
 assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/models/'))),false)
 await p.click('[data-scale=in]')
 await p.locator('#viewport').press('ArrowRight')
 await snap(p,'zoom')
 await p.click('[data-scale=fit]')
 await p.locator('#methodsJump').click()
 await p.locator('#notes-giza summary').click()
 await snap(p,'notes')
 await axe(p,'notes')
 await p.click('#methodology summary')
 for(const {id} of sites){
   const start=Date.now()
   await p.locator('a.pin[href="#'+id+'"] .monument').click()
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
   if(id!=='kyoto'){
     const scene=await digest(p)
     await p.uncheck('#setting')
     if(id!=='chichen')assert.notEqual(scene,await digest(p))
     await p.check('#setting')
   }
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
   assert.ok(await p.locator('#notes-'+id).evaluate(node=>node.open))
   await p.click('#mapLink')
   await p.waitForSelector('#map:visible')
 }
 await p.click('#compareLink')
 await p.waitForSelector('#plot[data-view="3d"][aria-busy="false"] canvas[data-models="5"]')
 await snap(p,'comparison')
 await axe(p,'comparison')
 const compareView=await digest(p)
 await p.click('[data-camera=right]')
 assert.notEqual(compareView,await digest(p))
 await p.click('[data-camera=in]')
 await p.click('[data-camera=fit]')
 for(const which of ['giza','pisa','delhi'])await p.uncheck('#selection input[value='+which+']')
 await snap(p,'compare-pair')
 const pair=await digest(p)
 await p.click('[data-option=human]')
 await p.waitForSelector('#plot[aria-busy="false"]')
 assert.notEqual(pair,await digest(p))
 await p.click('[data-option=all]')
 await p.waitForSelector('#plot canvas[data-models="5"]')
 await p.click('[data-mode=front]')
 await snap(p,'front')
 await axe(p,'front comparison')
 for(const action of ['detail','human','human','detail','overlay']){
   await p.click('[data-option='+action+']')
   if(action==='detail'&&await p.locator('[data-option=detail]').getAttribute('aria-pressed')==='false')continue
   await snap(p,'scale-'+action)
 }
 await p.click('[data-mode=plan]')
 await snap(p,'overhead')
 assert.equal(await p.locator('#plot img[src$="-plan.webp"]').count(),5)
 await p.click('[data-option=overlay]')
 await p.uncheck('input[value=giza]')
 await p.uncheck('input[value=chichen]')
 await snap(p,'plan')
 await p.click('[data-mode=front]')
 await p.click('[data-option=all]')
 await p.click('#mapLink')
 for(const [w,h] of [[900,900],[1366,600],[720,500],[390,844],[320,700]]){
    await p.setViewportSize({width:w,height:h})
    await snap(p,'map-'+w)
    await p.click('#compareLink')
    await snap(p,'compare-'+w)
    await p.click('[data-option=detail]')
    await snap(p,'details-'+w)
    assert.equal(await p.locator('#plot .slice img.little').count(),5)
    await p.click('[data-option=all]')
    await p.click('#mapLink')
 }
 await p.close()
 const phone=await open(390,844,{isMobile:true,deviceScaleFactor:2,hasTouch:true,reducedMotion:'reduce'})
 await axe(phone,'mobile map')
 await phone.tap('#politicalMode')
 await phone.selectOption('#centreSelect','3')
 await phone.waitForSelector('#placeCard:visible')
 await snap(phone,'phone-centre')
 await axe(phone,'mobile political centres')
 await phone.tap('#monumentMode')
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
   await off.click('a.pin[href="#pisa"] .monument')
   await off.waitForSelector('.stage.unavailable')
   await snap(off,'fallback')
   await off.click('#compareLink')
   await off.waitForSelector('#plot[data-view="front"][aria-busy="false"] img')
   await snap(off,'fallback-compare')
   await off.close()
   // Delay one print. Never show a partial group or replace the newest
   // comparison with the result of an earlier request.
   const slow=await localPage(browser,1440,850)
   for(const [file,delay] of [['delhi-base',1250],['kyoto-plan',700]]){
     await slow.route('**/plates/'+file+'.webp',async route=>{
       await new Promise(resolve=>setTimeout(resolve,delay))
       await route.fallback()
     })
   }
   await slow.goto(local+'#compare')
   await slow.waitForSelector('#plot[data-view="3d"][aria-busy="false"] canvas[data-models]')
   assert.equal(await slow.evaluate(()=>scrollY),0)
   await slow.click('[data-option=detail]')
   await slow.waitForTimeout(430)
   assert.equal(await slow.locator('#plot img').count(),0)
   assert.equal(await slow.locator('#plot').getAttribute('aria-busy'),'true')
   await slow.waitForSelector('#plot .slice')
   assert.equal(await slow.locator('#plot .slice').count(),5)
   for(const mode of ['plan','front','plan','front'])await slow.click('[data-mode='+mode+']')
   await slow.waitForTimeout(1280)
   assert.equal(await slow.locator('#plot img:not(.little)').count(),5)
   assert.equal(await slow.locator('#plot img[src$="-plan.webp"]').count(),0)
   await slow.close()
   record('Delayed drawing and rapid switches passed')
 }
}finally{
 await browser.close()
 writeFileSync(root+'summary.json',JSON.stringify({log,errors},null,2))
 record('errors',errors)
}
if(errors.length)process.exitCode=1
