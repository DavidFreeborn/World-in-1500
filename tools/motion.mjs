// Chrome benchmark on a loopback server, including layout, decoding,
// shader compilation and the first interactive frame after navigation.
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {createReadStream,statSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
mkdirSync('qa',{recursive:true})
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
 const connection=await p.context().newCDPSession(p)
 const rate=Number(process.env.MBPS??40)
 if(rate)await connection.send('Network.emulateNetworkConditions',{offline:false,downloadThroughput:rate*125000,uploadThroughput:2e6,latency:52})
 const list=process.argv.length>2?process.argv.slice(2):['borobudur','pisa','angkor','uxmal','kaifeng','giza','strasbourg']
 for(const id of list){
   const result=await p.evaluate(async id=>{
     const frame=()=>new Promise(requestAnimationFrame)
     performance.clearMarks();performance.clearResourceTimings()
     const start=performance.now()
     location.hash=id
     const stage=()=>document.querySelector('.stage')
     let c,first=0
     while(!stage()||stage().getAttribute('aria-busy')!=='false'){
       await frame()
       if(stage()?.dataset.movable&&!c){
         c=stage().querySelector('canvas')
         c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}))
       }
       if(stage()?.dataset.orbit&&!first)first=performance.now()-start
       if(performance.now()-start>60000)throw Error('Timeout on '+id)
     }
     if(stage().classList.contains('unavailable'))throw Error(id+' unavailable')
     const ms=Math.round(performance.now()-start)
     c=stage().querySelector('canvas')
     const kb=Math.round(performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0)/1024)
     const marks=Object.fromEntries(performance.getEntriesByType('mark').map(m=>[m.name.slice(6),Math.round(m.startTime-start)]))
     await new Promise(r=>setTimeout(r,600))
     const deltas=[]
     let x=await frame()
     for(let i=0;i<42;i++){
       c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true,repeat:i>0}))
       const y=await frame();deltas.push(Math.round(y-x));x=y
     }
     await frame();await frame()
     return {id,ms,kb,first:Math.round(first||ms),marks,deltas}
   },id)
   entries.push(result)
   const med=result.deltas.slice().sort((a,b)=>a-b)
   console.log(id,result.first,result.ms,result.kb,med[21],med[37],JSON.stringify(result.marks))
   await p.evaluate(()=>{location.hash='map'})
   await p.waitForTimeout(420)
 }
 if(errors.length)throw Error(errors.join('\n'))
 writeFileSync('qa/'+(process.env.RUN||'motion')+'.json',JSON.stringify(entries,null,2))
}finally{await browser?.close();server.closeAllConnections();server.close()}
