// Verify the map after selecting regions, including on narrow touch screens.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {local,localPage} from './local.mjs'
import {sites} from '../src/sites.js'

const published=process.argv.includes('--published')
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const dir=published?'qa/regions-live':'qa/regions'
mkdirSync(dir,{recursive:true})
try{
 const page=published?await browser.newPage():await localPage(browser)
 await page.emulateMedia({reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(published?'https://davidfreeborn.github.io/World-in-1500/':local)
 await page.waitForSelector('#boundaries path[data-region="75"]',{state:'attached'})
 await page.evaluate(()=>document.fonts.ready)
 const select=page.locator('#viewport')
 const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 const ids=await page.locator('#boundaries path').evaluateAll(paths=>paths.map(o=>o.dataset.region))
 assert.equal(await page.locator('#regionSelect,#mapCount,.key,.limits,.badge text').count(),0)
 assert.equal(await page.locator('.badge image').count(),sites.length)
 assert.ok(ids.length>=150)
 assert.equal(await page.locator('#map input[type=checkbox]').count(),0)
 assert.equal(await page.locator('#boundaries path').count(),ids.length)
 assert.equal(await page.locator('#index a').count(),sites.length)
 assert.equal(await page.locator('#ink .badge').count(),sites.length)
 for(const [width,height] of [[1440,900],[1280,720],[1024,768],[900,700],[768,1024],[720,500],[844,390],[390,844],[320,568]]){
   await page.setViewportSize({width,height})
   await frame()
   const miss=await page.evaluate(()=>{
     const seals=[...document.querySelectorAll('#ink .pin .seal')],bad=[]
     const centres=seals.map(s=>{
       const b=s.getBoundingClientRect()
       return [b.x+b.width/2,b.y+b.height/2]
     })
     for(const [i,[x,y]] of centres.entries()){
       if(document.elementFromPoint(x,y)?.closest('.pin')!==seals[i].closest('.pin'))bad.push('pin '+(i+1))
       for(let j=0;j<i;j++){
         const [u,v]=centres[j]
         if(Math.hypot(x-u,y-v)<24)bad.push('collision '+(j+1)+'/'+(i+1))
       }
     }
     return bad
   })
   assert.deepEqual(miss,[],width+'×'+height+' '+miss)
   await page.screenshot({path:dir+'/'+width+'-map.png'})
   const next=page.getByRole('button',{name:'Next monuments'})
   const prev=page.getByRole('button',{name:'Previous monuments'})
   const count=()=>page.locator('#index').evaluate(el=>Math.round(el.scrollTop+el.scrollLeft))
   const start=await count()
   for(let i=0;i<sites.length&&await next.isEnabled();i++){
     const before=await count()
     await next.click()
     await frame()
     assert.notEqual(await count(),before,'Gallery stalled at '+width+'×'+height)
   }
   assert.ok(await next.isDisabled())
   assert.ok(await page.locator('#index a:last-child').evaluate(a=>{
     const b=a.getBoundingClientRect(),v=a.parentNode.getBoundingClientRect()
     return b.right<=v.right+1&&b.bottom<=v.bottom+1
   }))
   for(let i=0;i<sites.length&&await prev.isEnabled();i++){
     await prev.click()
     await frame()
   }
   assert.equal(await count(),start)
   for(const id of (width===390?ids:['75','34','78','223','169','256'])){
     await page.locator('#boundaries path[data-region="'+id+'"]').press('Enter')
     await frame()
     const issues=await page.evaluate(id=>{
       const out=[]
       const box=s=>document.querySelector(s).getBoundingClientRect()
       const frame=box('#viewport')
       if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)out.push('document overflow')
       if(!document.querySelector('#boundaries path.active[data-region="'+id+'"]'))out.push('wrong outline')
       const active=document.querySelector('#boundaries path.active')
       if(active){
         const css=getComputedStyle(active)
         if(css.outlineStyle!=='none'||css.boxShadow!=='none')out.push('rectangular focus indicator')
         if(css.stroke==='none'||parseFloat(css.strokeWidth)<1.5)out.push('missing geographic focus indicator')
       }
       if(document.querySelector('#placeCard')||!document.querySelector('#mapGallery').offsetHeight)out.push('gallery obscured')
       const name=document.querySelector('#lettering .chosen')
       if(!name||name.hidden||name.dataset.region!==id||name.textContent!==document.querySelector('#boundaries path.active').getAttribute('aria-label'))out.push('missing direct label')
       for(const s of ['[data-scale=fit]','[data-scale=in]']){
         const b=box(s)
         if(!document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest(s))out.push(s+' obscured')
       }
       return out
     },id)
     assert.deepEqual(issues,[],width+'×'+height+' in region '+id+': '+issues)
     if(id==='75'||id==='78')await page.screenshot({path:dir+'/'+width+'-'+id+'.png'})
     await page.keyboard.press('Escape')
     await select.focus()
     assert.ok(await select.evaluate(s=>s===document.activeElement))
     assert.ok(await page.locator('#index').isVisible())
     await page.click('[data-scale=fit]')
   }
   console.log(width,height,'pin spacing, gallery, region selection, controls and reset passed')
 }
 await page.click('#methodsJump')
 await page.locator('#regionIndex summary').click()
 await page.waitForSelector('#regionIndex p')
 assert.equal(await page.locator('#regionIndex p a:first-of-type').count(),ids.length)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
