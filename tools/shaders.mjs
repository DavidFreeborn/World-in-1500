// Build first. In Chrome with KHR_parallel_shader_compile, hold the
// program status pending while a different visit takes over. Deleting
// a program before the final completion query causes GL_INVALID_VALUE.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {localPage,local} from './local.mjs'
const browser=await chromium.launch({channel:'chrome'})
async function test(phase){
 const p=await localPage(browser,1440,900)
 p.setDefaultTimeout(50000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|context lost/i.test(m.text()))errors.push(m.text().slice(0,210))})
 await p.addInitScript(isCold=>{
   const gl=WebGL2RenderingContext.prototype
   const {getProgramParameter,deleteProgram}=gl
   const waiting=new Set()
   const probe=window.primeTest={waiting,armed:isCold,triggered:false,held:0,deleted:0,early:0,lost:0}
   addEventListener('webglcontextlost',()=>probe.lost++,true)
   gl.getProgramParameter=function(program,prop){
     const result=getProgramParameter.call(this,program,prop)
     if(prop===0x91b1){ // COMPLETION_STATUS_KHR
       if(probe.armed){
         waiting.add(program)
         probe.held++
         if(!probe.triggered){
           probe.triggered=true
           setTimeout(()=>location.hash=isCold?'wudang':'map',0)
         }
         return false
       }
       if(result)waiting.delete(program)
     }
     return result
   }
   gl.deleteProgram=function(program){
     if(probe.triggered)probe.deleted++
     if(waiting.has(program))probe.early++
     return deleteProgram.call(this,program)
   }
 },phase==='cold')
 const ready=id=>p.waitForSelector('.stage[data-site="'+id+'"][data-draw-calls][aria-busy=false]')
 await p.goto(local+(phase==='cold'?'#lalibela':'#aksum'))
 if(phase==='prime'){
   await ready('aksum')
   await p.evaluate(()=>window.primeTest.armed=true)
   await p.locator('.steps a').last().hover()
   await p.waitForSelector('#map:visible')
 }else await p.waitForSelector('.stage[data-site=wudang]')
 await p.waitForTimeout(120)
 const held=await p.evaluate(()=>{
   const v=window.primeTest
   v.armed=false
   return [v.held,v.early,v.waiting.size]
 })
 console.log(phase,'held',held)
 assert.ok(held[0]>1)
 assert.equal(held[1],0)
 if(phase==='prime')await p.evaluate(()=>location.hash='wudang')
 await ready('wudang')
 await p.waitForFunction(()=>window.primeTest.waiting.size===0)
 await p.waitForTimeout(160)
 const stats=await p.evaluate(()=>{
   const v=window.primeTest
   return {early:v.early,lost:v.lost,deleted:v.deleted,error:document.querySelector('.stage canvas').getContext('webgl2').getError()}
 })
 console.log(phase,stats,errors)
 assert.equal(stats.error+stats.early+stats.lost,0)
 if(phase==='cold')assert.ok(stats.deleted>0)
 assert.deepEqual(errors,[])
 await p.close()
}
try{for(const phase of ['cold','prime'])await test(phase)}finally{await browser.close()}
