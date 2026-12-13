import {decode,primeDecoder} from './decoder.js'
import {figureId} from './sites.js'

export const url=file=>import.meta.env.BASE_URL+file
const rock={
 zimbabwe:'granite',raqchi:'granite',aksum:'granite',nanmadol:'granite',thanjavur:'granite',
 sanchi:'cutstone',uxmal:'cutstone',andria:'cutstone',borobudur:'granite',
 strasbourg:'cutstone',angkor:'cutstone',trowulan:'fired',gonbad:'fired',
 marrakesh:'fired',gao:'earthwork',moscow:'cutstone',istanbul:'fired'
}
export function imageFor(k,id){
 if(id?.startsWith('istanbul-'))id='istanbul'
 if(k==='byzantine')return 'fired'
 if(k==='lead')return 'enamel'
 if(k==='ashlar')return 'cutstone' // courses follow the structure, never a rotated wall photograph
 if(k==='wood'&&id==='gao')return 'bark'
 if(k==='plain')return null
 if(k==='tile'||k==='bronze')return 'enamel'
 if(k==='stone'&&rock[id]||id==='gao'&&k==='plaster')return rock[id]
 return k
}
export const bedFor=id=>['kyoto','lalibela','nanmadol'].includes(id)?null:
 ['cahokia','tonga','pisa','zimbabwe','borobudur'].includes(id)?'grass_ground':
 ['gao','giza','aksum','trowulan','raqchi','sanchi','angkor','chichen'].includes(id)?'gravelly_sand':'rough_plaster_03'
export const contactFor=id=>!['kyoto','lalibela','cahokia'].includes(id)?id+'-contact':null
export const materials=typeof __MATERIALS__==='undefined'?{}:__MATERIALS__

// Only the most common finishes remain resident. Large site-specific scans,
// secondary scenes and their relief are released as soon as the visitor leaves.
const common=new Set(['stone','wood','plaster','marble','ashlar','twill','visitor-young','visitor-older',
  'patina','micro','cutstone','enamel','granite','fired','grass_ground','gravelly_sand','rough_plaster_03','clear','clouds','sunset'])
const mobileCommon=new Set(['patina','micro','visitor-young','visitor-older','twill','clear','clouds','sunset','plaster'])
export const resident=(k,small=false)=>(small?mobileCommon:common).has(k.replace(/-n$/,''))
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
 if(pending?.store===store)cancelWarm()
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
   const candidate=Array.from(store.models.entries()).find(([k])=>!store.pinned.has(k)&&!store.reserved?.includes(k))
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

export async function getFile(file,signal,priority='auto'){
 const response=await fetch(url(file),{signal,priority})
 if(!response.ok)throw Error('Could not load '+file)
 return response
}
export async function readMesh(file,signal,priority){
 const bytes=await (await getFile(file,signal,priority)).arrayBuffer()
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
// Start one likely destination only after a deliberate hover or touch.
// A click adopts the pending decode, including one already in progress.
let pending
export function cancelWarm(){
 if(!pending)return
 clearTimeout(pending.timer)
 pending.controller.abort()
 pending=null
}
export function warm(site){
 if(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType))return
 if(pending?.id===site.id||pool?.pinned.has(site.id))return
 cancelWarm()
 const controller=new AbortController()
 const store=pool??{images:new Map(),models:new Map(),small:narrow()}
 const request=fetchSet(site,controller.signal,store)
 pending={id:site.id,controller,request,store,timer:setTimeout(cancelWarm,15000)}
 if(store.prime&&!store.small){
   store.reserved=request.ids
   controller.signal.addEventListener('abort',()=>{
     if(store.reserved===request.ids)store.reserved=null
   },{once:true})
   request.draft=store.prime({store,take:request.take},site,controller.signal)
   request.draft.loaded.catch(()=>{if(pending?.request===request)cancelWarm()})
 }
}
export function prepare(site,signal){
 const store=storeForViewer()
 primeDecoder()
 let request
 if(pending?.id===site.id&&pending.request.small===store.small){
   const saved=pending
   clearTimeout(saved.timer)
   pending=null
   signal.addEventListener('abort',()=>saved.controller.abort(),{once:true})
   request=saved.request
   if(!store.models.has(site.id))request.orbit()
   store.reserved=null
 }else{
   cancelWarm()
   request=fetchSet(site,signal,store,true)
 }
 store.pinned=new Set(request.ids)
 signal.addEventListener('abort',()=>{
   store.pinned.clear()
   releaseLater(store)
 },{once:true})
 return {store,take:request.take,draft:request.draft}
}
function fetchSet(site,signal,store,active=false){
 const jobs=new Map(),images=new Set(['patina','micro',site.sky,'sunset'])
 const bed=bedFor(site.id),contact=contactFor(site.id)
 if(bed){images.add(bed);images.add(bed+'-n')}
 if(contact)images.add(contact)
 if(site.id==='angkor')for(const key of ['sprigs','grass_ground','cutstone','cutstone-n'])images.add(key)
 if(site.terrain)for(const key of ['meadow','sprigs','meadow-n','rough_plaster_03','wood'])images.add(key)
 const ids=[site.id,figureId(site)]
 if(site.id==='lalibela')ids.push('lalibela-court')
 function always(key,task){
   jobs.set(key,task)
   task.catch(()=>{}) // an early exit may precede the viewer's await
 }
 // Only the foreground visit may request the small rotatable mesh.
 // Skip this extra transfer on metered links and on cache hits.
 function orbit(){
   if(store.models.has(site.id)||navigator.connection?.saveData||
      /2g/.test(navigator.connection?.effectiveType)||site.id==='cahokia')return
   always('orbit',readMesh('scale/'+site.id+'.bin',signal,'high'))
 }
 if(active)orbit()
 for(const id of ids){
   if(!store.models.has(id))always(id,readMesh('models/'+id+'.bin',signal))
   for(const k of materials[id]||[]){
     const name=imageFor(k,id)
     if(name){images.add(name);images.add(name+'-n')}
   }
 }
 for(const key of images)if(!store.images.has(key)){
   always('tex:'+key,readImage(key,store.small?2048:Infinity,signal))
 }
 signal.addEventListener('abort',()=>{
   for(const [key,job] of jobs)if(key.startsWith('tex:'))job.then(b=>b.close(),()=>{})
   jobs.clear()
 },{once:true})
 function take(key){
   const job=jobs.get(key)
   jobs.delete(key)
   return job
 }
 return {ids,small:store.small,take,orbit}
}
