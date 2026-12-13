// A bounded pool keeps the main thread available for the controls. One job
// runs per worker. Superseded jobs still in the queue can be dropped cheaply.
const queue=[],pool=[]
const limit=typeof navigator==='object'&&navigator.hardwareConcurrency>=6?2:1
let next=0,disabled=false
async function local(job){
 try{job.resolve(await (await import('./decode.js')).unpack(job.bytes))}
 catch(e){job.reject(e)}
}
function finish(slot){
 slot.job=null
 slot.timer=setTimeout(()=>{
   slot.worker.terminate()
   pool.splice(pool.indexOf(slot),1)
 },30000)
 pump()
}
function start(){
 const worker=new Worker(new URL('./decoder.worker.js',import.meta.url),{type:'module'})
 const slot={worker}
 worker.onmessage=({data:{parts,key,error}})=>{
   const job=slot.job
   if(!job||job.key!==key)return
   if(error)job.reject(Error(error))
   else job.resolve(parts)
   finish(slot)
 }
 worker.onerror=event=>{
   event.preventDefault()
   disabled=true
   const job=slot.job
   clearTimeout(slot.timer)
   worker.terminate()
   pool.splice(pool.indexOf(slot),1)
   if(job)local(job)
   pump()
 }
 pool.push(slot)
 return slot
}
function pump(){
 while(queue.length){
   const job=queue[0]
   if(job.signal.aborted){queue.shift();job.reject(job.signal.reason);continue}
   if(disabled){local(queue.shift());continue}
   let slot=pool.find(item=>!item.job)
   if(!slot){
     if(pool.length>=limit)return
     try{slot=start()}catch{disabled=true;continue}
   }
   clearTimeout(slot.timer)
   slot.job=queue.shift()
   // Keep the compressed bytes for the main-thread fallback on worker failure.
   slot.worker.postMessage({key:job.key,bytes:job.bytes})
 }
}
// Overlap fetching the first decoder module with the first model.
export function primeDecoder(){
 if(disabled||pool.length)return
 try{finish(start())}catch{disabled=true}
}
export function decode(bytes,signal){
 return new Promise((resolve,reject)=>{
   queue.push({key:next++,bytes,signal,resolve,reject})
   pump()
 })
}
