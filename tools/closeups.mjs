// Exercise the reader-facing buttons at both ends of the layout range.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {localPage,local} from './local.mjs'
const live=process.argv.includes('--published')
const url=live?'https://davidfreeborn.github.io/World-in-1500/':local
const dir='qa/'+(live?'online':'local')
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height] of [[1440,900],[320,568],[390,844]]){
   const p=live?await browser.newPage({viewport:{width,height},hasTouch:width<500}):await localPage(browser,width,height,{hasTouch:width<500})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,650))})
   await p.goto(url)
   for(const id of ['trowulan','uxmal','wudang','sanchi','tulum','kaifeng','thanjavur','borobudur','strasbourg','angkor']){
     await p.evaluate(id=>location.hash=id,id)
     await p.waitForSelector('.stage[data-site="'+id+'"][aria-busy=false]')
     const pose=id==='angkor'?'approach':'carving'
     const button=p.locator('[data-pose="'+pose+'"]')
     const r=await button.boundingBox()
     assert.ok(r&&r.x>=0&&r.x+r.width<=width+1,id+' button outside layout')
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id)
     if(width<500)await button.tap()
     else await button.click()
     await p.waitForTimeout(650)
     const stem=dir+'/'+id+'-'+pose+'-'+width
     await p.screenshot({path:stem+'.png',fullPage:width<500})
     assert.deepEqual(errors,[])
     console.log(id,pose,width)
     await p.click('[data-pose=home]')
   }
   await p.close()
 }
}finally{await browser.close()}
