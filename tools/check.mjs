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
 p.setDefaultTimeout(55000)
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
   assert.equal(await p.locator('#turn,[data-option=human],.compare-rotation').count(),0)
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
 const count=sites.length,canvas=p.locator('#plot canvas')
 const click=o=>p.click('[data-option='+o+']')
 const ready=n=>p.waitForSelector('#plot[aria-busy="false"] canvas[data-models="'+n+'"]')
 await p.click('#compareLink')
 await ready(count)
 const metrics=()=>canvas.evaluate(c=>({ppm:c.dataset.ppm,yaw:c.dataset.yaw,angles:JSON.parse(c.dataset.angles),people:+c.dataset.people}))
 await snap(p,'compare-all')
 await axe(p,'comparison')
 assert.equal(await p.locator('.compare-number,[data-option=detail]').count(),0)
 const start=await metrics()
 assert.equal(start.people,count)
 const names=[...sites].sort((a,b)=>b.height-a.height)
 for(let i=0;i<=names.findIndex(s=>s.id==='pisa');i++)await canvas.press('ArrowDown')
 assert.equal(await p.locator('#visitSelected').getAttribute('href'),'#pisa')
 await canvas.press('ArrowRight')
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#plot canvas').dataset.angles).pisa!==0)
 const one=await metrics()
 assert.equal(one.ppm,start.ppm)
 assert.equal(one.yaw,start.yaw)
 assert.deepEqual(Object.keys(one.angles).filter(id=>one.angles[id]!==0),['pisa'])
 await canvas.press('ArrowLeft')
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#plot canvas').dataset.angles).pisa===0)
 assert.deepEqual((await metrics()).angles,start.angles)
 const box=await canvas.boundingBox()
 const x=box.x+await p.locator('[data-label=giza]').evaluate(a=>parseFloat(a.style.left))
 const y=box.y+await p.locator('.comparison-tick.datum').evaluate(a=>parseFloat(a.style.top))-65*+start.ppm
 await p.mouse.move(x,y)
 await p.mouse.down()
 await p.mouse.move(x+80,y,{steps:4})
 await p.mouse.up()
 assert.equal(await p.locator('#visitSelected').getAttribute('href'),'#giza')
 assert.notEqual((await metrics()).angles.giza,0)
 await p.click('[data-camera=in]')
 await p.waitForFunction(ppm=>+document.querySelector('#plot canvas').dataset.ppm>ppm,+start.ppm)
 await p.click('[data-camera=fit]')
 assert.equal((await metrics()).people,count)
 await click('choose')
 await p.click('[data-only=pisa]')
 await ready(1)
 for(const name of ['chichen','andria'])await p.check('#selection input[value='+name+']')
 await p.click('#chosen')
 await ready(3)
 for(const mode of ['front','plan','3d']){
   await p.click('[data-mode="'+mode+'"]')
   const a=await metrics()
   await snap(p,'comparison-'+mode)
   await click('overlay')
   assert.equal((await metrics()).ppm,a.ppm)
   await snap(p,'overlay-'+mode)
   await click('overlay')
   assert.equal((await metrics()).ppm,a.ppm)
 }
 await click('all')
 await ready(count)
 await p.click('#mapLink')
 await canvas.waitFor({state:'detached'})
 assert.equal(await canvas.count(),0)
 record('Shared scale, direct and keyboard rotation, people, overlay, zoom, selection and reset passed')
}
async function visit(p,s){
 const {id}=s
 const t=Date.now()
 await p.evaluate(id=>location.hash=id,id)
 await untilReady(p,id)
 const c=p.locator('.stage canvas')
 const pose=name=>p.click('[data-pose='+name+']')
 const b=await c.boundingBox()
 const before=await p.locator('.stage').evaluate(e=>[e.clientWidth,e.clientHeight,e.dataset.triangles])
 record('ready',id,Date.now()-t,...before)
 assert.equal(await p.locator('#dusk,#alt,#stucco,[data-pose=fly],[data-pose=orbit]').count(),0)
 await p.locator('.poster').evaluate(p=>p.decode())
 await p.waitForFunction(()=>getComputedStyle(document.querySelector('.poster')).opacity==='0')
 assert.ok(await p.locator('.poster').evaluate(p=>p.naturalWidth>0&&+getComputedStyle(p).opacity===0))
 await snap(p,'visit-'+id)
 if(['pisa','lalibela','uxmal'].includes(id))await axe(p,'viewer '+id)
 if(!published||id==='lalibela'){
   await pose('near')
   await snap(p,'near-'+id)
   await pose('aerial')
   await snap(p,'aerial-'+id)
 }
 if(s.passage){
   await pose('passage')
   await snap(p,'passage')
   const inside=await digest(p)
   await c.evaluate(el=>{
     for(let k=0;k<21;k++)for(const type of ['keydown','keyup'])el.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',key:'w',bubbles:true}))
   })
   assert.notEqual(inside,await digest(p))
   await snap(p,'through-passage')
 }
 if(!s.isolated&&id!=='jerusalem'){
   await pose('aerial')
   await p.click('#controls')
   await p.check('#setting')
   await p.waitForSelector('#settingNote')
   await p.click('#fold')
   await snap(p,'setting-'+id)
   await p.click('#controls')
   await p.uncheck('#setting')
   await p.click('#fold')
 }else assert.equal(await p.locator('#setting').count(),0)
 await pose('figure')
 await snap(p,'figure-'+id)
 await pose('close')
 await snap(p,'close-'+id)
 if(['pisa','giza','lalibela','nanmadol','kyoto','andria'].includes(id)){
   await pose('home')
   const first=await digest(p)
   await p.mouse.move(b.x+b.width/2,b.y+b.height/2)
   await p.mouse.wheel(0,-160)
   assert.notEqual(first,await digest(p),id+' wheel')
   await pose('home')
   await c.press('ArrowRight')
   assert.notEqual(first,await digest(p),id+' turn')
   await pose('near')
   const ground=await digest(p)
   await c.press('d')
   assert.notEqual(ground,await digest(p),id+' sidestep')
   await p.click('#controls')
   assert.equal(await p.locator('#show').count(),0)
   await p.click('[data-move=rise]')
   await p.click('[data-step=out]')
   if(id==='pisa'){await snap(p,'controls');await axe(p,'controls')}
   await p.click('#fold')
   await pose('home')
   const pictures=new Set()
   for(const minutes of [380,600,792,940,1060]){
     await p.locator('#hour').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},minutes)
     pictures.add(await digest(p))
   }
   assert.equal(pictures.size,5)
   assert.equal(await p.locator('#clock').textContent(),'17:40')
   await snap(p,'evening-'+id)
 }
 if(id==='pisa'){
   await pose('home')
   await p.click('#tape')
   for(const fy of [.31,.74])await c.click({position:{x:b.width*.5,y:b.height*fy}})
   assert.match(await p.locator('#measureText').innerText(),/m in the model/)
   await snap(p,'ruler')
   await c.press('Escape')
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
}
try{
 const p=await open(1440,900)
 record('browser',await browser.version())
 await p.waitForSelector('#boundaries path[data-region="75"]',{state:'attached'})
 await snap(p,'map')
 await axe(p,'map')
 assert.equal(await p.locator('#ink a.pin').count(),sites.length)
 assert.equal(await p.locator('#index a').count(),sites.length)
 assert.equal(await p.locator('#states,#cultures').count(),0)
 assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/models/'))),false)
 await p.locator('#boundaries path[data-region="75"]').press('Enter')
 await p.waitForSelector('#lettering .chosen:visible')
 assert.match(await p.locator('#lettering .chosen').textContent(),/Ming/i)
 await snap(p,'region')
 await axe(p,'regions')
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('#placeCard,#lettering .chosen').count(),0)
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
 if(!process.env.VISITS)await comparisons(p)
 for(const s of sites)if(!process.env.VISITS||process.env.VISITS.split(' ').includes(s.id))await visit(p,s)
 await p.close()
 const phone=await open(390,844,{isMobile:true,deviceScaleFactor:2,hasTouch:true,reducedMotion:'reduce'})
 await snap(phone,'mobile-map')
 await axe(phone,'mobile map')
 for(const id of ['lalibela','kyoto','tulum','raqchi']){
   await phone.evaluate(id=>location.hash=id,id)
   await untilReady(phone,id)
   await phone.tap('[data-pose=near]')
   const still=await digest(phone)
   await phone.tap('#controls')
   await phone.tap('[data-move=right]')
   await phone.tap('#fold')
   assert.notEqual(still,await digest(phone))
   await snap(phone,'mobile-'+id)
   if(id==='lalibela')await axe(phone,'mobile viewer')
 }
 await phone.tap('#compareLink')
 await phone.waitForSelector('#plot canvas[data-models="'+sites.length+'"]')
 await snap(phone,'mobile-3d')
 await axe(phone,'mobile comparison')
 assert.equal(await phone.locator('.compare-rotation').count(),0)
 await phone.tap('[data-camera=in]')
 await phone.tap('[data-camera=fit]')
 await phone.close()
 if(!published){
   for(const [width,height] of [[1440,900],[390,844]]){
     const waitPage=await localPage(browser,width,height)
     let resume
     const pause=new Promise(resolve=>{resume=resolve})
     await waitPage.route('**/models/lalibela.bin',async r=>{await pause;await r.fallback()})
     await waitPage.goto(local+'#lalibela',{waitUntil:'domcontentloaded'})
     const container=waitPage.locator('.stage')
     await waitPage.locator('.poster').evaluate(img=>img.decode())
     await waitPage.evaluate(()=>document.fonts.ready)
     await waitPage.waitForTimeout(200)
     const first=await container.boundingBox()
     assert.deepEqual(await waitPage.locator('.poster').boundingBox(),first)
     assert.equal(await container.getAttribute('aria-busy'),'true')
     await snap(waitPage,'opening-'+width)
     resume()
     await untilReady(waitPage,'lalibela')
     assert.deepEqual(await container.boundingBox(),first)
     assert.deepEqual(await waitPage.locator('.stage canvas').boundingBox(),first)
     await waitPage.close()
   }
   record('Loading image and WebGL canvas keep the same frame on desktop and phone')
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
   await off.click('[data-mode=plan]')
   await off.waitForSelector('#plot[aria-busy="false"] img[src$="-plan.webp"]')
   assert.equal(await off.locator('#plot img[src$="-plan.webp"]').count(),sites.length)
   assert.equal(await off.locator('[data-option=human]').count(),0)
   await off.close()
   // Hold one mesh while switching views. An earlier request must never
   // replace the most recent choice or mount a second canvas.
   const slow=await localPage(browser,1440,850)
   let release
   const wait=new Promise(resolve=>{release=resolve})
   const fetched=slow.waitForRequest('**/scale/giza.bin',{timeout:12000})
   await slow.route('**/scale/giza.bin',async route=>{
     await wait
     await route.fallback()
   })
   await Promise.all([fetched,slow.goto(local+'#compare',{waitUntil:'domcontentloaded'})])
   await slow.waitForSelector('#plot canvas',{state:'attached'})
   try{
     assert.equal(await slow.evaluate(()=>scrollY),0)
     for(const mode of ['plan','front','plan','front'])await slow.click('[data-mode='+mode+']')
     assert.equal(await slow.locator('#plot img:not(.little)').count(),sites.length)
     assert.equal(await slow.locator('#plot').getAttribute('aria-busy'),'true')
   }finally{release()}
   await slow.waitForSelector('#plot[data-view="front"][aria-busy="false"] canvas[data-models="'+sites.length+'"]')
   assert.equal(await slow.locator('#plot canvas').count(),1)
   await slow.close()
   record('Delayed model and rapid switches passed')
 }
}finally{
 await browser.close()
 writeFileSync(root+'summary.json',JSON.stringify({log,errors},null,2))
 record('errors',errors)
}
if(errors.length)process.exitCode=1
