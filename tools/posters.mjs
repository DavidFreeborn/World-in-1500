import {chromium} from 'playwright-core'
import sharp from 'sharp'
import {mkdirSync} from 'node:fs'
import {sites} from '../src/sites.js'
import {local,localPage} from './local.mjs'
process.env.POSTERS='1'
mkdirSync('public/views',{recursive:true})
mkdirSync('qa',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const tall=process.env.TALL==='1'
 const p=await localPage(browser,tall?560:1720,tall?980:1024)
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,580))})
 p.on('pageerror',e=>console.error(e.message))
 for(const {id} of sites){
   if(process.argv.length>2&&!process.argv.includes(id))continue
   await p.goto(local+'#'+id)
   await p.addStyleTag({content:'.stage{flex:none!important;height:'+(tall?750:660)+'px!important}.scene-tools,.stage .expand{display:none!important}'})
   await p.waitForSelector('.stage[aria-busy="false"]:not(.unavailable)',{timeout:35000})
   const canvas=p.locator('canvas')
   for(const pose of (process.env.POSES||'home').split(' ')){
     if(pose==='dusk')await p.locator('#hour').evaluate(i=>{i.value=1060;i.dispatchEvent(new Event('input'))})
     else if(pose==='reverse'){
       await p.locator('[data-pose=home]').click()
       for(let k=0;k<15;k++)await p.keyboard.press('ArrowRight')
     }
     else await p.locator('[data-pose='+pose+']').click()
     await p.waitForTimeout(230)
     const img=await canvas.screenshot()
     if(errors.length)throw Error(errors.join('\n'))
     if(pose==='home')await sharp(img).webp({quality:91}).toFile('public/views/'+id+(tall?'-tall':'')+'.webp')
     await sharp(img).resize(800).jpeg({quality:91}).toFile('qa/'+id+(tall?'-tall':'')+'-'+pose+'.jpg')
     console.log(id,pose)
     await canvas.focus()
   }
 }
}finally{await browser.close()}
