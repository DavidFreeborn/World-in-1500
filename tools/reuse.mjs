// Lifecycle checks over the built atlas. Page routing deliberately disables
// the HTTP cache, so a second request cannot hide behind the browser cache.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {local,localPage} from './local.mjs'

const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const errors=[],requests=[]
try{
 const p=await localPage(browser,1440,900)
 p.on('pageerror',error=>errors.push(error.message))
 p.on('request',r=>requests.push(r.url().slice(local.length)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
 const map=()=>p.evaluate(()=>{location.hash='map'})
 const route=async id=>{
   await p.evaluate(id=>{location.hash=id},id)
   await p.waitForFunction(id=>location.hash==='#'+id&&document.querySelector('.stage')?.dataset.site===id,id)
 }
 const ready=async id=>{
   await route(id)
   await p.waitForSelector('.stage[data-draw-calls][aria-busy=false]')
   assert.equal(await p.locator('.stage canvas').count(),1)
   assert.equal(await p.locator('.stage canvas').evaluate(c=>c.getContext('webgl2').getError()),0)
 }
 await p.goto(local)
 await ready('aksum')
 await p.evaluate(()=>{window.initial=document.querySelector('.stage canvas')})
 await p.click('#tape')
 await ready('wudang')
 await ready('aksum')
 assert.equal(await p.evaluate(()=>window.initial===document.querySelector('.stage canvas')),true)
 assert.equal(await p.locator('.stage .measuring').count(),0)
 for(const file of ['models/aksum.bin','models/person-reference.bin','textures/clouds.webp','textures/stone.webp','textures/patina.webp']){
   assert.equal(requests.filter(x=>x===file).length,1,file)
 }
 await map()
 await p.waitForSelector('#map:visible')
 assert.equal(await p.evaluate(()=>window.initial.parentElement),null)
 // Abandon a pending request and let it finish out of order.
 let resume
 const delay=new Promise(resolve=>{resume=resolve})
 await p.route('**/models/lalibela-court.bin',async r=>{await delay;await r.fallback()},{times:1})
 await Promise.all([p.waitForRequest('**/models/lalibela-court.bin'),route('lalibela')])
 try{await ready('wudang')}finally{resume()}
 await p.waitForTimeout(160)
 assert.equal(await p.locator('.stage').getAttribute('data-site'),'wudang')
 for(const id of ['lalibela','pisa','giza','delhi','kyoto','pisa','lalibela'])await route(id)
 await ready('aksum')
 assert.equal(await p.evaluate(()=>window.initial===document.querySelector('.stage canvas')),true)
 await p.click('#controls')
 await p.uncheck('#show')
 await p.click('[data-pose=figure]')
 assert.equal(await p.isChecked('#show'),true)
 await p.setViewportSize({width:390,height:844})
 await ready('pisa')
 assert.equal(await p.evaluate(()=>window.initial!==document.querySelector('.stage canvas')),true)
 await p.close()
 // A blocked worker must still permit both layouts to decode locally.
 const fallback=await localPage(browser,1280,800)
 fallback.on('pageerror',e=>errors.push(e.message))
 await fallback.addInitScript(()=>{window.Worker=class{constructor(){throw Error('Worker blocked')}}})
 await fallback.goto(local+'#lalibela')
 await fallback.waitForSelector('.stage[data-draw-calls][aria-busy=false]')
 await fallback.click('#compareLink')
 await fallback.waitForSelector('#plot[aria-busy=false] canvas[data-models]')
 await fallback.close()
 assert.deepEqual(errors,[])
 console.log('Passed canvas reuse, shared requests, measurement reset, detached controls, interrupted downloads, viewport transition and worker fallback.')
}finally{await browser.close()}
