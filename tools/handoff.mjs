// Hold the selected binary until the browser has painted the still.
// Compare the composition before and after decoding, including narrow
// frames. Small differences are expected from mip levels, shadow quality,
// anti-aliasing and WebP compression. A changed camera is much more visible.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import sharp from 'sharp'
import {local,localPage} from './local.mjs'

const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 for(const [w,h,id] of [[1440,900,'angkor'],[1280,720,'pisa'],[820,900,'gyantse'],[390,844,'giza'],[393,852,'strasbourg'],[360,910,'uxmal'],[768,1024,'istanbul']]){
   const p=await localPage(browser,w,h)
   let resume
   const pause=new Promise(r=>{resume=r})
   await p.route('**/models/'+id+'.bin',async route=>{await pause;await route.fallback()})
   await p.goto(local+'#'+id,{waitUntil:'domcontentloaded'})
   await p.addStyleTag({content:'.stage .loading,.stage .expand{visibility:hidden!important}'})
   const poster=p.locator('.poster'),stage=p.locator('.stage')
   await p.evaluate(()=>document.fonts.ready)
   await p.waitForTimeout(100)
   await poster.evaluate(p=>p.decode())
   assert.equal(await stage.getAttribute('aria-busy'),'true')
   assert.ok(await stage.evaluate(s=>getComputedStyle(s).backgroundImage.startsWith('url("data:image/webp;')))
   const first=await stage.boundingBox()
   const sample=async()=>sharp(await stage.screenshot()).resize(200,120,{fit:'fill'}).greyscale().blur(1.5).raw().toBuffer()
   const before=await sample()
   resume()
   await p.waitForSelector('.stage[aria-busy=false]:not(.unavailable)')
   await p.waitForTimeout(320)
   assert.deepEqual(await stage.boundingBox(),first)
   const next=await sample()
   const luma=before.reduce((s,c,i)=>s+Math.abs(c-next[i]),0)/before.length
   console.log(id,w+'×'+h,await poster.getAttribute('data-key'),luma.toFixed(2),'mean grey levels')
   assert.ok(luma<6,'Check the framing of '+id+' at '+w)
   await p.close()
 }
}finally{await browser.close()}
