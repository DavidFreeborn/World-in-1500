import {figureId} from './sites.js'

// Vite injects the dimensions at build time. The independent JSON files
// remain usable when serving the source outside the normal build.
const data=typeof __PLATES__!=='undefined'?__PLATES__:{}

export function dimensions(id){return data[id]}

export async function ensurePlates(sites,signal){
 const missing=[...new Set(sites.flatMap(s=>[s.id,figureId(s)]))].filter(id=>!data[id])
 await Promise.all(missing.map(async id=>{
   const response=await fetch('./plates/'+id+'.json',{signal})
   if(!response.ok)throw Error('Missing plate dimensions for '+id)
   data[id]=await response.json()
 }))
}

// Show the pre-rendered images immediately. The ruler, names, scrollbar and
// camera remain interactive while the independent WebGL module starts up.
export function previews(layer){
 let key='',nodes=[]
 function clear(){
   layer.replaceChildren()
   nodes=[]
   key=''
 }
 function paint(view,pose,options){
   const {items}=view,{x,y,ppm,overlap}=pose
   const mode=options.mode==='3d'?'small':options.mode
   const figures=options.humans&&mode!=='plan'
   const ids=mode+':'+figures+':'+items.map(m=>m.site.id).join(',')
   if(ids!==key){
     clear()
     key=ids
     for(const m of items){
       const img=new Image(),id=m.site.id
       img.alt=''
       img.decoding='async'
       img.draggable=false
       img.src='./plates/'+id+'-'+mode+'.webp'
       layer.append(img)
       let figure
       if(figures){
         figure=new Image()
         figure.alt=''
         figure.className='little'
         figure.src='./plates/'+figureId(m.site)+'-front.webp'
         layer.append(figure)
       }
       nodes.push({img,figure,m})
     }
   }
   for(const [i,{img,figure,m}] of nodes.entries()){
     const plate=m.plate[mode]
     const centre=x+(overlap?0:m.x*ppm)
     const place=(image,l,t,w,h)=>Object.assign(image.style,{
       transform:'translate3d('+(centre+l*ppm)+'px,'+(y+t*ppm)+'px,0)',
       width:ppm*w+'px',height:ppm*h+'px'
     })
     place(img,plate.left,plate.top,plate.width,plate.height)
     img.style.opacity=overlap?.77:1
     img.style.zIndex=overlap?1+items.filter(a=>a.height>m.height).length:1
     if(figure){
       figure.hidden=overlap&&i!==nodes.length-1
       const {width,height}=dimensions(figureId(m.site)).front
       place(figure,-width*.5,-height+(mode==='small'?(m.radius+.85)*Math.sin(view.tilt):0),width,height)
     }
   }
 }
 return {paint,clear}
}
