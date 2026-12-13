import {chromium} from 'playwright-core'
import {localPage,local} from './local.mjs'
import {sites} from '../src/sites.js'
import sharp from 'sharp'
import fs from 'node:fs'
import assert from 'node:assert/strict'
// Run against dist after building. These deliberately long journeys exercise
// the camera limits. Review the images in qa/travel for visual defects.
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const dir='qa/travel/'
fs.mkdirSync(dir,{recursive:true})
try{
 const p=await localPage(browser,1440,900)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 await p.goto(local)
 const c=p.locator('canvas')
 for(const {id} of sites){
   if(process.argv.length>2&&!process.argv.includes(id))continue
   await p.evaluate(id=>location.hash=id,id)
   await p.waitForSelector('.stage[data-draw-calls]')
   await c.focus()
   const box=await c.boundingBox()
   async function snap(n){
      await p.waitForTimeout(95)
      const image=await c.screenshot()
      await sharp(image).resize(720).jpeg({quality:90}).toFile(dir+id+'-'+n+'.jpg')
      return image
   }
   async function travel(key,count){
      await p.evaluate(({key,count})=>{
         for(let j=0;j<count;j++){
           window.dispatchEvent(new KeyboardEvent('keydown',{key,code:key}))
           window.dispatchEvent(new KeyboardEvent('keyup',{key,code:key}))
         }
      },{key,count})
   }
   await travel('w',240)
   await snap('front')
   await travel('a',12)
   await travel('q',500)
   await snap('ground')
   await travel('s',440)
   const still=await snap('back')
   await p.mouse.move(box.x+box.width*.6,box.y+box.height*.6)
   await p.mouse.down()
   await p.mouse.move(box.x+box.width*.34,box.y+box.height*.55,{steps:12})
   await p.mouse.up()
   const look=await snap('look')
   assert(!look.equals(still))
   await p.mouse.wheel(0,-170)
   const wheel=await snap('wheel')
   assert(!wheel.equals(look))
   await travel('e',550)
   for(let k=0;k<13;k++)await c.press('ArrowUp')
   await snap('sky')
   await p.click('[data-pose=near]')
   await travel('w',100)
   await snap('feet')
   console.log(id,'ok')
 }
 assert.equal(errors.length,0,errors.join(' '))
}finally{await browser.close()}
