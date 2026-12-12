// Compare the public release to the local build without executing page scripts.
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'

const origin='https://davidfreeborn.github.io/World-in-1500/'
const queue=readdirSync('dist',{recursive:true,withFileTypes:true})
 .filter(x=>x.isFile()&&!x.name.startsWith('.'))
 .map(x=>(x.parentPath+'/'+x.name).replaceAll('\\','/').slice(5))
const hash=b=>createHash('sha256').update(b).digest('hex')
let failures=0,count=0,bytes=0
async function check(file){
 const local=readFileSync('dist/'+file)
 const url=new URL(file==='index.html'?'':file,origin)
 for(let i=0;i<3;i++){
   try{
     const r=await fetch(url,{signal:AbortSignal.timeout(30000),cache:'no-cache'})
     if(!r.ok)throw Error('HTTP '+r.status)
     const remote=Buffer.from(await r.arrayBuffer())
     if(hash(local)!==hash(remote))throw Error('Different SHA-256')
     count++;bytes+=local.length
     return
   }catch(e){
     if(i===2){failures++;console.error(file,e.message,e.cause?.code||'')}
     else await wait(1400*(i+1))
   }
 }
}
async function worker(){
 while(queue.length)await check(queue.shift())
}
await Promise.all(Array.from({length:4},worker))
console.log({matched:count,bytes,failures})
if(failures)process.exitCode=1
