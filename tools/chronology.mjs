// The separately dated summit must never be mistaken for a view of 1500.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {local,localPage} from './local.mjs'
const live=process.argv.includes('--published')
const origin=live?'https://davidfreeborn.github.io/World-in-1500/':local
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height] of [[320,640],[390,844],[768,1024],[1440,900]]){
   const options={hasTouch:width<800}
   const p=live?await browser.newPage({viewport:{width,height},...options}):await localPage(browser,width,height,options)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
   await p.goto(origin+'#cahokia')
   await p.waitForSelector('.stage[data-site=cahokia][aria-busy=false]:not(.unavailable)')
   const pose=async name=>{
     const button=p.locator('[data-pose='+name+']')
     if(options.hasTouch)await button.tap()
     else await button.click()
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   }
   assert.equal(await p.locator('#setting').count(),0)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow at '+width)
   const note=p.locator('#settingNote')
   const c=p.locator('.stage canvas')
   assert.equal(await note.isVisible(),false)
   await pose('early')
   assert.ok(await note.isVisible())
   assert.match(await note.textContent(),/1150/)
   await c.press('ArrowRight')
   assert.ok(await note.isVisible())
   await p.screenshot({path:'qa/'+(live?'public-':'')+'early-'+width+'.png'})
   await c.press('Home')
   assert.equal(await note.isVisible(),false)
   for(const name of ['aerial','figure','close']){
     await pose('early')
     assert.ok(await note.isVisible())
     await pose(name)
     assert.equal(await note.isVisible(),false)
   }
   assert.equal(await c.evaluate(c=>c.getContext('webgl2').getError()),0)
   assert.deepEqual(errors,[])
   console.log(width,'period, rotation, reset, aerial, figure and south ramp passed')
   await p.close()
 }
}finally{await browser.close()}
