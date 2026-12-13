// Chrome benchmark on a loopback server, including layout, decoding,
// shader compilation and the first interactive frame after navigation.
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {createReadStream,statSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
import {sites} from '../src/sites.js'
const origin=resolve(process.env.BENCH_ROOT||'dist')
const server=createServer((req,res)=>{
 const path=resolve(origin,new URL(req.url,'http://localhost').pathname.slice(1)||'index.html')
 if(!path.startsWith(origin+sep)||!statSync(path,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
 const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'}
 res.writeHead(200,{'Content-Type':type[extname(path)]||'application/octet-stream','Cache-Control':'public, max-age=600','Content-Length':statSync(path).size})
 createReadStream(path).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
let browser
try{
 browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
 await p.goto('http://127.0.0.1:'+server.address().port)
 await p.evaluate(()=>{performance.setResourceTimingBufferSize(4000);return document.fonts.ready.then(()=>{})})
 await p.waitForTimeout(400)
 const entries=[]
 const list=process.argv.length>2?process.argv.slice(2):[...sites.map(s=>s.id),'pisa','andria','pisa','compare']
 for(const id of list){
   const result=await p.evaluate(async id=>{
     const start=performance.now()
     const frame=()=>new Promise(requestAnimationFrame)
     const selector=id==='compare'?'#plot[aria-busy=false] canvas[data-models]':'.stage[aria-busy=false]:not(.unavailable) canvas'
     const prev=document.querySelector(selector)?.parentElement
     performance.clearMarks()
     location.hash=id
     let canvas
     do{
       await frame()
       canvas=document.querySelector(selector)
       if(performance.now()-start>45000)throw Error('Could not open '+id)
     }while(!canvas||canvas.parentElement===prev)
     const ms=Math.round(performance.now()-start)
     const resources=performance.getEntriesByType('resource').filter(e=>e.startTime>=start)
     const kb=Math.round(resources.reduce((n,e)=>n+e.transferSize,0)/1024)
     const marks=Object.fromEntries(performance.getEntriesByType('mark').map(m=>[m.name,Math.round(m.startTime-start)]))
     canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}))
     await frame()
     await frame()
     return {id,ms,kb,marks,firstTurn:Math.round(performance.now()-start)-ms}
   },id)
   entries.push(result)
   console.log(result.id,result.ms+'ms',result.kb+' KiB',result.firstTurn+'ms',JSON.stringify(result.marks))
   await p.waitForTimeout(Number(process.env.DWELL||220))
 }
 if(errors.length)throw Error(errors.join('\n'))
 mkdirSync('qa',{recursive:true})
 writeFileSync('qa/'+(process.env.RUN||'speed')+'.json',JSON.stringify(entries,null,2))
}finally{await browser?.close();server.closeAllConnections();server.close()}
