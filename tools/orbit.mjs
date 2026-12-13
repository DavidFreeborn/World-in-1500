// Capture full turns through the two most crowded precincts. Check static
// redraws separately so that animation, cropping and lighting are controlled.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import sharp from 'sharp'
import {local,localPage} from './local.mjs'

const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const dir='qa/orbits'
mkdirSync(dir,{recursive:true})
try{
 const p=await localPage(browser,1200,790)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,220))})
 await p.goto(local)
 const c=p.locator('.stage canvas')
 const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 // The browser focus ring can overlap the last pixel of a fractional
 // canvas edge. Compare only the interior, excluding the focus outline.
 const capture=async()=>{
   await frame()
   const image=sharp(await c.screenshot())
   const {width,height}=await image.metadata()
   return image.extract({left:2,top:2,width:width-4,height:height-4}).png().toBuffer()
 }
 for(const id of ['pisa','delhi']){
   await p.evaluate(id=>location.hash=id,id)
   await p.waitForSelector('.stage[data-draw-calls]')
   await p.click('#controls');await p.check('#setting');await p.click('#fold')
   await p.waitForSelector('#settingNote')
   const images=[]
   for(let j=0;j<32;j++){
     await c.focus()
     const picture=await capture()
     const input=await sharp(picture).resize(275,134).jpeg().toBuffer()
     assert.ok((await sharp(input).stats()).channels[0].stdev>10,id+' blank frame '+j)
     images.push({input,left:(j%4)*275,top:Math.floor(j/4)*134})
     if(j%6===0){
       await p.click('#controls');await p.uncheck('#setting');await frame();await p.check('#setting');await p.click('#fold')
       await c.focus()
       const after=await capture()
       if(!after.equals(picture)){
         await sharp(picture).png().toFile(dir+'/'+id+'-a.png')
         await sharp(after).png().toFile(dir+'/'+id+'-b.png')
         const a=await sharp(picture).raw().toBuffer(),b=await sharp(after).raw().toBuffer()
         const difference=a.map((v,k)=>Math.abs(v-b[k]))
         console.log(id,j,'difference',difference.filter(d=>d>0).length,difference.filter(d=>d>6).length)
         assert.ok(difference.filter(d=>d>0).length===0,id+' static re-render '+j)
       }
     }
     await c.press('ArrowRight')
   }
   await sharp({create:{width:1100,height:1072,channels:3,background:'#fff'}})
     .composite(images).jpeg({quality:92}).toFile(dir+'/'+id+'.jpg')
   await p.click('[data-pose=home]')
   for(let i=0;i<27;i++)await c.press('+')
   const contact=await capture()
   await c.press('-')
   assert.ok(!(await capture()).equals(contact),id+' first zoom step at wall')
   await p.click('[data-pose=home]')
   const initial=await capture()
   await c.press('Control+-')
   assert.ok((await capture()).equals(initial),id+' browser shortcut changed camera')
   console.log(id,'32 orbital positions, six static redraws, zoom at contact and shortcut passed')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
