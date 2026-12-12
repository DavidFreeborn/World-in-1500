// Verify the map after selecting regions, including on narrow touch screens.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {local,localPage} from './local.mjs'

const published=process.argv.includes('--published')
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const dir=published?'qa/regions-live':'qa/regions'
mkdirSync(dir,{recursive:true})
try{
 const page=published?await browser.newPage():await localPage(browser)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(published?'https://davidfreeborn.github.io/World-in-1500/':local)
 await page.waitForSelector('#regionSelect option[value="75"]',{state:'attached'})
 await page.evaluate(()=>document.fonts.ready)
 const select=page.locator('#regionSelect')
 const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 const ids=await select.locator('option[value]:not([value=""])').evaluateAll(options=>options.map(o=>o.value))
 assert.ok(ids.length>=60)
 for(const [width,height] of [[1440,900],[900,700],[768,1024],[720,500],[844,390],[390,844],[320,568]]){
   await page.setViewportSize({width,height})
   await frame()
   for(const id of (width===390?ids:['75','34','78','223'])){
     await select.selectOption(id)
     await frame()
     const issues=await page.evaluate(id=>{
       const out=[]
       const box=s=>document.querySelector(s).getBoundingClientRect()
       const frame=box('#viewport'),card=box('#placeCard')
       if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)out.push('document overflow')
       if(!document.querySelector('#boundaries path.active[data-region="'+id+'"]'))out.push('wrong outline')
       if(!document.querySelector('#placeName').textContent)out.push('missing title')
       if(!document.querySelector('#placeDetails a[href^="https://"]'))out.push('missing source')
       if(innerWidth<=780||innerHeight<=530){
         if(card.top<frame.bottom-1&&card.left<frame.right-1)out.push('map obscured')
       }
       if(card.height<98||card.bottom>innerHeight+1)out.push('details clipped')
       for(const s of ['#closePlace','#regionSelect','[data-scale=fit]','[data-scale=in]']){
         const b=box(s)
         if(!document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest(s))out.push(s+' obscured')
       }
       return out
     },id)
     assert.deepEqual(issues,[],width+'×'+height+' in region '+id+': '+issues)
     if(id==='75'||id==='78')await page.screenshot({path:dir+'/'+width+'-'+id+'.png'})
     await page.click('#closePlace')
     assert.ok(await select.evaluate(s=>s===document.activeElement))
     assert.ok(await page.locator('#index').isVisible())
     await page.click('[data-scale=fit]')
   }
   console.log(width,height,'region selection, controls and reset passed')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
