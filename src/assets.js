import {decode} from './decoder.js'
import {figureId} from './sites.js'

export const url=file=>import.meta.env.BASE_URL+file
export const imageFor=k=>k==='tile'?'stone':k==='plain'||k==='bronze'?null:k
const materials=typeof __MATERIALS__==='undefined'?{}:__MATERIALS__

// Only the most common finishes remain resident. Large site-specific scans,
// secondary scenes and their relief are released as soon as the visitor leaves.
const common=new Set(['stone','wood','plaster','marble','ashlar','twill','visitor-young','visitor-older',
  'patina','clear','clouds','sunset'])
export const resident=k=>common.has(k.replace(/-n$/,''))
const narrow=()=>matchMedia('(max-width:730px)').matches
let pool
function storeForViewer(){
 const small=narrow()
 if(pool&&pool.small!==small)forget(pool)
 if(!pool)pool={images:new Map(),materials:new Map(),models:new Map(),weight:0,
    keep:new Set(),probes:new Map(),small,pinned:new Set()}
 clearTimeout(pool.timer)
 return pool
}
export function forget(store){
 if(!store||pool!==store)return
 pool=null
 clearTimeout(store.timer)
 for(const m of store.materials.values())m.dispose()
 for(const t of store.images.values()){t.dispose();t.image.close()}
 for(const {items} of store.models.values())items.forEach(x=>x.geometry.dispose())
 store.keep.forEach(x=>x.dispose())
 store.destroy?.()
}
function releaseLater(store){
 if(!store||pool!==store)return
 clearTimeout(store.timer)
 store.timer=setTimeout(()=>forget(store),store.small?18000:60000)
}

export function cacheModel(store,name,items){
 const cost=items.reduce((n,{geometry:g})=>n+g.index.array.byteLength+
    Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0),0)
 const limit=(store.small?23:76)*1024*1024
 if(cost>limit)return false
 while(store.weight+cost>limit){
   const candidate=Array.from(store.models.entries()).find(([k])=>!store.pinned.has(k))
   if(!candidate)return false
   const [id,value]=candidate
   value.items.forEach(x=>x.geometry.dispose())
   store.models.delete(id)
   store.weight-=value.cost
 }
 store.models.set(name,{items,cost})
 store.weight+=cost
 return true
}

export async function getFile(file,signal){
 const response=await fetch(url(file),{signal})
 if(!response.ok)throw Error('Could not load '+file)
 return response
}
export async function readMesh(file,signal){
 const bytes=await (await getFile(file,signal)).arrayBuffer()
 signal.throwIfAborted()
 return decode(bytes,signal)
}
export async function readImage(key,limit,signal){
 const blob=await (await getFile('textures/'+key+'.webp',signal)).blob()
 signal.throwIfAborted()
 let bitmap=await createImageBitmap(blob,{imageOrientation:'flipY',colorSpaceConversion:'none'})
 const factor=limit/Math.max(bitmap.width,bitmap.height)
 if(!signal.aborted&&factor<1){
   const original=bitmap
   try{
     bitmap=await createImageBitmap(original,{resizeWidth:Math.max(1,Math.round(bitmap.width*factor)),
       resizeHeight:Math.max(1,Math.round(bitmap.height*factor)),resizeQuality:'high',colorSpaceConversion:'none'})
   }finally{original.close()}
 }
 if(signal.aborted){bitmap.close();signal.throwIfAborted()}
 return bitmap
}
export function prepare(site,signal){
 const store=storeForViewer()
 const jobs=new Map(),images=new Set(['patina',site.sky,'sunset'])
 const ids=[site.id,figureId(site)]
 if(site.id==='lalibela')ids.push('lalibela-court')
 store.pinned=new Set(ids)
 function always(key,task){
   jobs.set(key,task)
   task.catch(()=>{}) // an early exit may precede the viewer's await
 }
 for(const id of ids){
   if(!store.models.has(id))always(id,readMesh('models/'+id+'.bin',signal))
   for(const k of materials[id]||[]){
     const name=imageFor(k)
     if(name){images.add(name);images.add(name+'-n')}
   }
 }
 for(const key of images)if(!store.images.has(key)){
   always('tex:'+key,readImage(key,store.small?2048:Infinity,signal))
 }
 signal.addEventListener('abort',()=>{
   for(const [key,job] of jobs)if(key.startsWith('tex:'))job.then(b=>b.close(),()=>{})
   jobs.clear()
   releaseLater(store)
 },{once:true})
 function take(key){
   const job=jobs.get(key)
   jobs.delete(key)
   return job
 }
 return {store,take}
}
