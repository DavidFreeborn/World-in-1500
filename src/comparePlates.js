import {layout,comparisonGuide} from './compareGuide.js'
import {figureId} from './sites.js'
async function read(id,cache,signal){
 if(!cache.has(id)){
   const request=fetch('./plates/'+id+'.json',{signal}).then(response=>{
     if(!response.ok)throw Error('Missing scale for '+id)
     return response.json()
   })
   cache.set(id,request)
   request.catch(()=>{if(cache.get(id)===request)cache.delete(id)})
 }
 return cache.get(id)
}

// Front and plan are orthographic plates made from the same mesh as the
// interactive model. Dimensions refer to each whole image, including its
// overhangs.
export async function drawPlates(plot,list,options,cache,signal){
 const {mode,overlap}=options
 const plan=mode==='plan',humans=options.humans&&!plan
 const view=plan?'plan':'front'
 const n=list.length
 const dimensions=await Promise.all(list.map(async site=>{
   const id=site.id
   const [building,person]=await Promise.all([
     read(id,cache,signal),humans&&read(figureId(site),cache,signal)
   ])
   return {...building[view],person:person?.front}
 }))
 signal.throwIfAborted()
 let left=0
 const items=dimensions.map((d,i)=>{
   const radius=(plan?Math.max(d.width,d.height):d.width)/2
   const item={site:list[i],radius,height:d.height,rings:[radius],x:left+radius,plate:d}
   left+=radius*2+(n>8?29:Math.max(2,Math.min(22,d.width*.35)))
   return item
 })
 const warning=plot.querySelector('.compare-warning').offsetHeight+17
 const viewBox=layout(plot.clientWidth,Math.max(68,plot.clientHeight-warning),items,view)
 const {ppm,mid}=viewBox
 const output=document.createElement('div')
 output.innerHTML=`<div class="comparison-marks" aria-hidden="true" style="top:${warning}px"></div><span class="comparison-ruler" aria-hidden="true"></span>`
 const rows=(overlap?[viewBox.stacked]:viewBox.rows).map(r=>({...r,x:mid-(overlap?0:r.centre)*ppm,y:r.base}))
 comparisonGuide(output)(viewBox,rows,ppm,view,overlap)
 for(const row of rows){
   for(const item of row.entries){
     const {site,plate:m}=item
     const x=overlap?mid:row.x+item.x*ppm
     const y=warning+row.y
     const width=m.width*ppm,height=m.height*ppm
     const layer=overlap?dimensions.filter(d=>d.height>m.height).length+1:2
     const img=new Image()
     img.src='./plates/'+site.id+'-'+view+'.webp'
     img.alt=site.name
     Object.assign(img.style,{left:x-width/2+'px',top:y-height*(plan?.5:1)+'px',height:height+'px',width:width+'px',zIndex:layer,opacity:overlap?.73:1})
     output.append(img)
     if(humans&&(!overlap||item===items.at(-1))){
       const figure=new Image()
       figure.alt=''
       figure.className='little'
       figure.src='./plates/'+figureId(site)+'-front.webp'
       Object.assign(figure.style,{top:y-ppm*1.70+'px',height:ppm*1.70+'px',width:ppm*m.person.width+'px',left:x+width*.12+'px'})
       output.append(figure)
     }
   }
 }
 await Promise.all([...output.querySelectorAll('img')].map(image=>image.decode()))
 return output
}
