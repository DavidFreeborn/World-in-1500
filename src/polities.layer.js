import {regions,centres} from './polities.js'
import './polities.css'

const dirs={e:[1,0],w:[-1,0],n:[0,-1],s:[0,1],ne:[1,-1],sw:[-1,1],nw:[-1,-1],se:[1,1]}
const shorter={
 'Aztec Empire':'Aztecs','Inca Empire':'Inca','Ming China':'Ming',
 'Delhi Sultanate':'Delhi','Tuʻi Tonga':'Tonga','Ashikaga Japan':'Ashikaga'
}
const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
const rect=(x,y,w,h,pad=0)=>({left:x-pad,right:x+w+pad,top:y-pad,bottom:y+h+pad})
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))

// Try nearby positions for the name, keeping every visible marker clear. Most
// names stay on their preferred side. When space runs out, omit the smaller line
// first. At no point does the underlying location move to make room for a label.
function placeName(point,occupied,view){
 const {x,y,entry,width,extended,shortWidth}=point
 const directions=[entry.side,...Object.keys(dirs).filter(s=>s!==entry.side)]
 const options=[]
 if(view.mapWidth>1590&&extended)options.push({w:extended,detail:true})
 if(view.mapWidth>=540||!shortWidth)options.push({w:width})
 if(shortWidth)options.push({w:shortWidth,brief:true})
 for(const option of options){
   const {detail=false,brief=false}=option
   const w=option.w,h=detail?39:22
   for(const side of directions){
     const [a,b]=dirs[side]
     const left=a>0?13:a<0?-13-w:-w/2
     const top=b>0?9:b<0?-9-h:-h/2
     const box=rect(x+left,y+top,w,h,3)
     if(box.left<1||box.top<1||box.right>view.w-1||box.bottom>view.h-1)continue
     if(occupied.some(r=>r!==point.hit&&intersects(r,box)))continue
     occupied.push(box)
     return {left,top,detail,brief,w,align:a>0?'left':a<0?'right':'center'}
   }
 }
}

export function politicalLayer({project,sites,locate}){
 const pick=id=>document.getElementById(id)
 const map=pick('map'),layer=pick('centres'),ink=pick('ink'),hint=pick('mapHint')
 const monument=pick('monumentMode'),political=pick('politicalMode')
 const select=pick('centreSelect'),originalHint=hint.textContent
 const card=pick('placeCard'),detail=pick('placeDetails'),close=pick('closePlace')
 let active=false,selected=null,metricsReady=false,lastView
 const items=centres.map((entry,index)=>{
   const [u,v]=project(entry.coords),label=entry.label||entry.name
   const button=document.createElement('button')
   button.type='button'
   button.className='place'
   button.setAttribute('aria-expanded','false')
   button.setAttribute('aria-controls','placeCard')
   button.innerHTML=`<span class="seal"></span><span class="placeLabel">${label} <i>${entry.seat}</i></span>`
   const item={entry,index,u,v,label,button,title:button.lastChild,seat:button.lastChild.lastChild}
   button.addEventListener('click',e=>{
     if(selected===item){clear();return}
     open(item,false)
     if(e.detail===0)close.focus({preventScroll:true})
   })
   layer.append(button)
   return item
 })
 select.add(new Option(`Browse all ${items.length} centres`,''))
 for(const [name,list] of regions){
   const group=document.createElement('optgroup')
   group.label=name
   for(const entry of list){
     const title=entry.name.includes(entry.seat)?entry.name:entry.name+' · '+entry.seat
     group.append(new Option(title,String(centres.indexOf(entry))))
   }
   select.append(group)
 }
 const priority=items.slice().sort((a,b)=>a.entry.at-b.entry.at)
 function measure(){
   const c=document.createElement('canvas').getContext('2d')
   for(const item of items){
     c.font='600 17px "EB Garamond", Georgia, serif'
     item.width=Math.ceil(c.measureText(item.label).width)+2
     if(shorter[item.label])item.shortWidth=Math.ceil(c.measureText(shorter[item.label]).width)+2
     c.font='italic 16px "EB Garamond", Georgia, serif'
     const city=item.entry.seat.split(',')[0]
     item.seat.textContent=city
     item.extended=city===item.label?0:Math.max(item.width,Math.ceil(c.measureText(city).width)+2)
   }
   metricsReady=true
 }
 function refresh(){
   if(active&&lastView)draw(...lastView)
 }
 document.fonts?.ready.then(()=>{metricsReady=false;refresh()})
 function clear(){
   if(!selected)return
   selected.button.setAttribute('aria-expanded','false')
   selected=null
   card.hidden=true
   select.value=''
   refresh()
 }
 function dismiss(){
   const previous=selected?.button
   clear()
   const target=previous&&!previous.hidden?previous:select
   target.focus({preventScroll:true})
 }
 close.onclick=dismiss
 window.addEventListener('hashchange',()=>{
   // If a visitor follows a 3D link and comes back, the original monument
   // pins are still hidden. Return keyboard focus to the visible map instead.
   if(active)requestAnimationFrame(()=>{
     if(!map.hidden)(selected?.button||select).focus({preventScroll:true})
   })
 })
 map.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&selected){e.preventDefault();dismiss()}
 })
 function open(item,centre){
   selected?.button.setAttribute('aria-expanded','false')
   selected=item
   const {entry,index,u,v,button}=item
   button.setAttribute('aria-expanded','true')
   select.value=String(index)
   const site=sites.find(s=>s.id===entry.site)
   detail.innerHTML=`<h2 id="placeName">${entry.name}</h2>
     <p class="seat">${entry.seat}</p>
     <p>${entry.text}</p>
     ${site?`<p class="related"><a href="#${site.id}">Explore the ${site.name} in 3D →</a></p>`:''}
     <p class="reference">${[[entry.source,entry.url],...(entry.also?[entry.also]:[])]
       .map(([name,url])=>`<a target="_blank" rel="noopener" href="${url}">${name} ↗</a>`).join(' · ')}</p>`
   card.hidden=false
   if(centre)locate(u,v,Math.max(2050,entry.at+1120))
   else refresh()
 }
 select.onchange=()=>select.value===''?clear():open(items[Number(select.value)],true)

 function setView(enabled){
   if(enabled===active)return
   clear()
   active=enabled
   map.classList.toggle('political',active)
   political.setAttribute('aria-pressed',String(active))
   monument.setAttribute('aria-pressed',String(!active))
   layer.hidden=select.hidden=!active
   pick('index').hidden=active
   ink.style.display=active?'none':''
   hint.textContent=active?'Choose a centre. Zoom in for more names.':originalHint
   locate()
 }
 monument.onclick=()=>setView(false)
 political.onclick=()=>setView(true)

 function draw(w,h,zoom,dx,dy){
   lastView=[w,h,zoom,dx,dy]
   if(!metricsReady)measure()
   const unit=w*zoom/1440,left=w/2+dx,top=h/2+dy
   const visible=[],occupied=[]
   const small=matchMedia('(max-width:780px)').matches
   if(!small)occupied.push(rect(w-152,h-37,152,37))
   if(selected){
     if(small)card.style.cssText=''
     else {
       // Keep the selected marker in view. Reserve the whole area so no
       // other button can receive keyboard focus behind the caption.
       const x=left+(selected.u-720)*unit,y=top+(selected.v-350.5)*unit
       const width=card.offsetWidth,height=card.offsetHeight
       const px=x>w/2?x-24-width:x+24
       const py=clamp(y-height*.32,3,h-height-45)
       card.style.cssText=`left:${px}px;top:${py}px`
       occupied.push(rect(px,py,width,height,4))
     }
   }
   for(const item of selected?[selected,...priority.filter(i=>i!==selected)]:priority){
     const {u,v,button,entry}=item
     const x=left+(u-720)*unit,y=top+(v-350.5)*unit
     const hit=rect(x-13,y-13,26,26)
     const offscreen=x<7||y<7||x>w-7||y>h-7
     if(offscreen||item!==selected&&(w*zoom<entry.at||occupied.some(r=>intersects(r,hit)))){
       button.hidden=true
       continue
     }
     occupied.push(hit)
     button.hidden=false
     item.x=x;item.y=y;item.hit=hit
     button.style.transform=`translate(${x}px,${y}px)`
     visible.push(item)
   }
   for(const item of visible){
     const {entry,button,title,seat}=item
     const pos=placeName(item,occupied,{w,h,mapWidth:w*zoom})
     const label=pos?.brief?shorter[item.label]:item.label
     if(pos?.detail)button.removeAttribute('aria-label')
     else button.setAttribute('aria-label',label===entry.seat?entry.name:label+' · '+entry.seat)
     title.hidden=!pos
     if(pos){
       if(item.brief!==pos.brief){
         title.firstChild.nodeValue=label+' '
         item.brief=pos.brief
       }
       seat.hidden=!pos.detail
       title.style.cssText=`left:${13+pos.left}px;top:${13+pos.top}px;width:${pos.w}px;text-align:${pos.align}`
       button.removeAttribute('title')
     }else button.title=entry.name+' · '+entry.seat
   }
   if(selected?.button.hidden)clear()
 }
 return {get active(){return active},draw,clear}
}
