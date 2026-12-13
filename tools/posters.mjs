import {chromium} from 'playwright-core'
import sharp from 'sharp'
import {mkdirSync} from 'node:fs'
import {formats} from '../src/homeFit.js'
import {sites} from '../src/sites.js'
import {local,localPage} from './local.mjs'
process.env.POSTERS='1'
mkdirSync('public/views',{recursive:true})
mkdirSync('qa',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const format of (process.env.FORMATS==='all'?formats:[formats[process.env.TALL==='1'?2:0]])){
 const {width,height,suffix}=format
 const tall=width<1000
 const p=await localPage(browser,Math.max(360,width),height+282)
 const baseStyle='.stage{position:fixed!important;top:0;left:0;z-index:20;flex:none!important;width:'+width+'px!important;height:'+height+'px!important}.scene-tools,.stage .expand{display:none!important}'
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,580))})
 p.on('pageerror',e=>console.error(e.message))
 for(const {id} of sites){
   if(process.argv.length>2&&!process.argv.includes(id))continue
   if(!p.url().startsWith(local)){
     await p.goto(local)
     await p.addStyleTag({content:baseStyle})
   }
   await p.evaluate(id=>location.hash=id,id)

   await p.waitForSelector('.stage[data-site="'+id+'"][aria-busy="false"]:not(.unavailable)',{timeout:35000})
   const canvas=p.locator('canvas')
   for(const pose of (process.env.POSES||'home').split(' ')){
     if(pose==='dusk')await p.locator('#hour').evaluate(i=>{i.value=1060;i.dispatchEvent(new Event('input'))})
     else if(pose==='reverse'){
       await p.locator('[data-pose=home]').evaluate(b=>b.click())
       for(let k=0;k<15;k++)await p.keyboard.press('ArrowRight')
     }
     else await p.locator('[data-pose='+pose+']').evaluate(b=>b.click())
     await p.waitForTimeout(230)
     const img=await canvas.screenshot()
     if(errors.length)throw Error(errors.join('\n'))
     if(pose==='home')await sharp(img).webp({quality:84,effort:5}).toFile('public/views/'+id+suffix+'.webp')
     if(pose==='home')await sharp(img).resize({height:32}).webp({quality:40}).toFile('src/data/sketches/'+id+suffix+'.webp')
     await sharp(img).resize(800).jpeg({quality:91}).toFile('qa/'+id+suffix+'-'+pose+'.jpg')
     console.log(id,pose)
     await canvas.focus()
   }
 }
 await p.close()
 }
}finally{await browser.close()}
