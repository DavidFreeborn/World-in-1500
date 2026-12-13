// Hold the full mesh in transit. The first orbit must respond before
// release and the completed scene must retain that same bearing.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {localPage,local} from './local.mjs'
import {mkdirSync} from 'node:fs'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const errors=[]
mkdirSync('qa',{recursive:true})
try{
 const p=await localPage(browser,1390,845)
 p.on('pageerror',err=>errors.push(err.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,270))})
 let resume
 const pause=new Promise(r=>{resume=r})
 await p.route('**/models/borobudur.bin',async r=>{await pause;await r.fallback()})
 await p.goto(local+'#borobudur',{waitUntil:'domcontentloaded'})
 const stage=p.locator('.stage'),canvas=p.locator('.stage canvas')
 await p.waitForSelector('.stage[data-movable]')
 assert.equal(await stage.getAttribute('aria-busy'),'true')
 assert.equal(await canvas.evaluate(c=>getComputedStyle(c).opacity),'0')
 const frame=async()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const shot=async name=>{
   await frame()
   return sharp(await canvas.screenshot({path:'qa/progressive-'+name+'.png'})).resize(360,200,{fit:'fill'}).greyscale().raw().toBuffer()
 }
 const delta=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/a.length
 await canvas.press('ArrowRight')
 await p.waitForSelector('.stage[data-orbit]')
 const a=await shot('first')
 await canvas.press('ArrowRight')
 const b=await shot('turn')
 assert.ok(delta(a,b)>1.2,'preview failed to turn')
 assert.equal(await stage.getAttribute('aria-busy'),'true')
 resume()
 await p.waitForSelector('.stage[aria-busy=false]:not(.unavailable)')
 await p.waitForTimeout(310)
 const c=await shot('full')
 await p.click('[data-pose=home]')
 const d=await shot('home')
 assert.ok(delta(c,d)>1.2,'home replaced the turn')
 await canvas.press('ArrowRight')
 await canvas.press('ArrowRight')
 const e=await shot('reference')
 assert.ok(delta(c,e)<1.7,'bearing changed at handoff')
 console.log('Preview delta',delta(a,b).toFixed(2),'full view delta',delta(c,d).toFixed(2),'handoff vs same turn',delta(c,e).toFixed(2))
 // Feed deterministic refresh times to the active scene. Four idle
 // refreshes between inputs must not count as a single expensive draw.
 const sizes=await canvas.evaluate(async el=>{
   const original=window.requestAnimationFrame
   let step=16,start=performance.now(),last=-1
   window.requestAnimationFrame=fn=>original(t=>{
     if(t!==last){start+=step;last=t}
     fn(start)
   })
   const tick=()=>new Promise(r=>requestAnimationFrame(r))
   const widths=[el.width]
   try{
     for(step of [16,66]){
       for(let i=0;i<7;i++){
         el.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',repeat:true,bubbles:true}))
         await tick()
         if(step===16)for(let j=0;j<4;j++)await tick()
       }
       widths.push(el.width)
     }
   }finally{window.requestAnimationFrame=original}
   await new Promise(r=>setTimeout(r,800))
   await tick()
   widths.push(el.width)
   return widths
 })
 assert.equal(sizes[0],sizes[1],'spaced input mistaken for slow rendering')
 assert.ok(sizes[2]<sizes[0],'no relief during slow frames')
 assert.equal(sizes[3],sizes[0],'lost full resolution after motion')
 console.log('Canvas widths at rest, spaced input, slow refresh and rest',sizes)
 let drop
 const interrupted=new Promise(r=>{drop=r})
 await p.route('**/models/angkor.bin',async r=>{await interrupted;await r.abort().catch(()=>{})})
 await p.evaluate(()=>location.hash='angkor')
 await p.waitForSelector('.stage[data-site=angkor][data-movable]')
 await canvas.hover()
 await p.mouse.wheel(0,-115)
 await p.waitForSelector('.stage[data-site=angkor][data-orbit]')
 await p.evaluate(()=>location.hash='map')
 await p.waitForSelector('.stage',{state:'detached'})
 drop()
 await p.close()
 const metered=await localPage(browser,465,814)
 const requests=[]
 metered.on('request',r=>requests.push(r.url()))
 await metered.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}))
 await metered.goto(local+'#gyantse')
 await metered.waitForSelector('.stage[aria-busy=false]:not(.unavailable)')
 assert.ok(!requests.some(u=>u.includes('scale/gyantse.bin')))
 assert.deepEqual(errors,[])
 console.log('Passed idle poster, early turn, preserved bearing, interrupted zoom and Data Saver')
}finally{await browser.close()}
