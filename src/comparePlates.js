import {fmt} from './sites.js'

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
// overhangs. The cropped plate always spans exactly five vertical metres.
export async function drawPlates(plot,list,options,cache,signal,preview){
 const {mode,overlap,close}=options
 const plan=mode==='plan',humans=options.humans&&!plan&&!preview
 const view=plan?'plan':'front'
 const n=list.length
 const fullWidth=plot.clientWidth
 const pad=fullWidth>560?46:34
 const W=Math.max(1,fullWidth-pad-10)
 const gap=Math.min(32,W*.04,W*.32/n)
 const dimensions=await Promise.all(list.map(async({id})=>{
   const [building,person]=await Promise.all([
     read(id,cache,signal),humans&&read('person-'+id,cache,signal)
   ])
   return {...building[view],base:building.base,person:person?.front}
 }))
 signal.throwIfAborted()
 const widths=dimensions.map(d=>d.width)
 const maxHeight=Math.max(...dimensions.map(d=>d.height))
 const sum=widths.reduce((a,b)=>a+b,0)
 const fit=overlap?W/Math.max(...widths):(W-gap*(n-1))/sum
 const space=plan?70:46
 const available=Math.max(30,plot.clientHeight-space)
 const ppm=close?available/5:Math.min(available/maxHeight,fit)*.952
 const used=sum*ppm+gap*(n-1)
 const showHeights=!close&&!plan&&W>900&&widths.every((v,i)=>!i||(v+widths[i-1])*.5*ppm+gap>65)
 const H=Math.ceil(Math.min(available,Math.max(close?available:maxHeight*ppm,106)))
 const bottom=preview?Math.max(33,(plot.clientHeight-H)/2):space-12
 const extent=overlap&&plan?maxHeight*ppm:0
 const intervals=[.1,.2,.5,1,2,5,10,20,25,50,100,200,250,500,1000]
 const step=intervals.find(t=>t*ppm>30&&t>=H/ppm/9)??1000
 const rows=[]
 for(let j=0;j<=H/ppm+.0001;j+=step){
   rows.push(`<div class="tick" style="bottom:${j*ppm}px;left:${pad}px"><span>${j===0?'0 m':+j.toFixed(2)}</span></div>`)
 }
 const parts=[]
 let x=pad+(W-used)/2
 for(let i=0;i<n;i++){
   const site=list[i],m=dimensions[i],width=m.width*ppm,height=m.height*ppm
   const left=overlap?pad+(W-width)/2:close?pad+i*W/n:x
   const mid=close?left+W/n/2:left+width/2
   const figure=l=>`<img class="little" alt="" src="./plates/person-${site.id}-front.webp" style="height:${ppm*1.70}px;width:${ppm*m.person.width}px;left:${l}px">`
   if(close){
     const baseWidth=m.base.width*ppm
     const offset=humans?Math.max(.36*W/n,Math.min(.5*W/n,.5*ppm*m.person.width)):0
     parts.push(`<div class="slice" style="width:${W/n-1}px;left:${left}px;height:${H}px"><img src="./plates/${site.id}-base.webp" style="height:${H}px;width:${baseWidth}px;left:${(W/n-baseWidth)/2}px" alt="${site.name}">${humans?figure(offset-ppm*m.person.width/2):''}</div>`)
   }else{
     // Stack the smallest footprint last so it is still visible.
     const layer=overlap?dimensions.filter(d=>d.height>m.height).length+1:2
     parts.push(`<img src="./plates/${site.id}-${view}.webp" alt="${site.name}" style="left:${left}px;bottom:${extent?(extent-height)/2:0}px;height:${height}px;width:${width}px;z-index:${layer};opacity:${overlap?.73:1}">`)
     if(humans&&(!overlap||i===n-1))parts.push(figure(left+width*.61))
   }
   if(!overlap)parts.push(`<span class="plot-label" style="left:${mid}px">${showHeights?fmt(site.height):site.number}</span>`)
   x+=gap+width
 }
 const length=intervals.find(t=>t*ppm>=W*.1)??1000
 const output=document.createElement('div')
 output.innerHTML=`<div class="elevations" style="bottom:${bottom}px">${rows.join('')}${parts.join('')}</div>
    ${plan?`<div class="distance" style="left:${pad+5}px;width:${length*ppm}px">${length} m</div>`:''}`
 await Promise.all([...output.querySelectorAll('img')].map(image=>image.decode()))
 output.height=H+space
 return output
}
