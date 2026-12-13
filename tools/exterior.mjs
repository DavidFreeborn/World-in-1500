// Exercise the optional paintings in the actual WebGL viewer. A change of
// label alone must not pass. Compare decoded pixels from the same camera.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import sharp from 'sharp'
import {local,localPage} from './local.mjs'
import {mkdirSync} from 'node:fs'

const live=process.argv.includes('--published')
const url=(live?'https://davidfreeborn.github.io/World-in-1500/':local)+'#moscow'
const out='qa/exterior/'+(live?'live':'local')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height] of [[320,640],[390,844],[1440,920]]){
   const options={hasTouch:width<600,reducedMotion:'reduce'}
   const p=live?await browser.newPage({viewport:{width,height},...options}):await localPage(browser,width,height,options)
   p.setDefaultTimeout(45000)
   const errors=[],images=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,460))})
   let release
   const gate=new Promise(r=>{release=r})
   await p.route('**/models/moscow-paint.bin',async route=>{await gate;await route.fallback()})
   p.on('request',req=>{if(/moscow-paint|fresco/.test(req.url()))images.push(req.url())})
   await p.goto(url)
   await p.waitForSelector('.stage[data-site=moscow][aria-busy=false]')
   const paint=p.locator('#paint')
   const stage=p.locator('.stage')
   const snap=async name=>{
     await p.waitForTimeout(340)
     await p.screenshot({path:out+'/'+width+'-'+name+'.png'})
     return sharp(await stage.screenshot()).resize(480).removeAlpha().raw().toBuffer()
   }
   await p.click('[data-pose=portal]')
   assert.equal(await paint.inputValue(),'1500')
   const old=await snap('plain')
   assert.equal(images.length,0)
   await paint.selectOption('later')
   await paint.selectOption('1500')
   release()
   await p.waitForSelector('.stage[data-exterior="1500"]')
   await paint.selectOption('later')
   await p.waitForSelector('.stage[data-exterior=later]')
   const later=await snap('paint')
   assert.equal(images.filter(x=>x.endsWith('moscow-paint.bin')).length,1)
   assert(await p.isVisible('#settingNote'))
   const dimensions=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight])
   assert.ok(Math.max(...dimensions)<=1,JSON.stringify(dimensions))
   await paint.selectOption('1500')
   await p.waitForSelector('.stage[data-exterior="1500"]')
   const again=await snap('restored')
   assert(!await p.isVisible('#settingNote'))
   const changed=buf=>{
     assert.equal(buf.length,old.length)
     return buf.reduce((n,v,i)=>n+(Math.abs(v-old[i])>15?1:0),0)
   }
   assert(changed(later)>old.length*.009)
   assert(changed(again)<old.length*.001)
   await p.evaluate(()=>location.hash='angkor')
   await p.waitForSelector('.stage[data-site=angkor][aria-busy=false]')
   assert.equal(await paint.count(),0)
   assert.deepEqual(errors,[])
   console.log(width,'changed channels',changed(later),'restored difference',changed(again),'overflow',dimensions)
   await p.close()
 }
}finally{await browser.close()}
