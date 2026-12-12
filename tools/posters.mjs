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
 const p=await localPage(browser,1720,1024)
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,580))})
 p.on('pageerror',e=>console.error(e.message))
 for(const {id} of sites){
   if(process.argv.length>2&&!process.argv.includes(id))continue
   await p.goto(local+'#'+id)
   await p.addStyleTag({content:'.stage{height:850px!important}.scene-tools,.stage .expand{display:none!important}'})
   await p.waitForSelector('.stage[aria-busy="false"]:not(.unavailable)',{timeout:12000})
   const canvas=p.locator('canvas')
   for(const pose of (process.env.POSES||'home').split(' ')){
     if(pose==='dusk')await p.locator('#dusk').check()
     else if(pose==='reverse'){
       await p.locator('[data-pose=home]').click()
       for(let k=0;k<15;k++)await p.keyboard.press('ArrowRight')
     }
     else await p.locator('[data-pose='+pose+']').click()
     await p.waitForTimeout(150)
     const img=await canvas.screenshot()
     if(errors.length)throw Error(errors.join('\n'))
     if(pose==='home')await sharp(img).webp({quality:87}).toFile('public/views/'+id+'.webp')
     await sharp(img).resize(800).jpeg({quality:91}).toFile('qa/'+id+'-'+pose+'.jpg')
     console.log(id,pose)
     await canvas.focus()
   }
 }
}finally{await browser.close()}
