import {sites} from './sites.js'
import {geoEqualEarth} from 'd3-geo'
import {politicalLayer} from './polities.layer.js'

const p=geoEqualEarth().fitWidth(1440,{type:'Sphere'})
const label=[
 ['PACIFIC',156,326,1],['OCEAN',156,351,1],['ATLANTIC',638,464,1],['OCEAN',638,489,1],
 ['INDIAN',1007,469,1],['OCEAN',1007,494,1],['PACIFIC',1314,237,1],['OCEAN',1314,262,1],
 ['NORTH',346,127],['AMERICA',349,153],['SOUTH',459,412],['AMERICA',459,436],
 ['AFRICA',793,374],['EUROPE',797,99],['ASIA',1022,117],['AUSTRALIA',1205,473],['ANTARCTICA',720,684]
]
function compass(){
 return `<svg viewBox="-68 -68 136 136" fill="none" stroke="currentColor" stroke-width=".8">
 <circle r="46"/><circle r="41"/><circle r="35"/>
 ${Array.from({length:64},(_,i)=>`<path transform="rotate(${i*5.625})" d="M0 41v${i%4?2:5}"/>`).join('')}
 ${[45,135,225,315,0,90,180,270].map(a=>`<g transform="rotate(${a}) scale(${a%90?.64:1})"><path fill="var(--paper)" d="M0 0L-7 7 0 50 7 7Z"/><path fill="${a===180?'#8b361f':'currentColor'}" d="M0 0L-7 7 0 50Z"/></g>`).join('')}
 <circle r="5" fill="var(--paper)"/><circle r="2" fill="currentColor"/>
 <g fill="currentColor" text-anchor="middle" stroke="none" style="font:16px var(--tool-serif)"><text y="-51">N</text><text x="58" y="5">E</text><text y="65">S</text><text x="-58" y="5">W</text></g></svg>`
}
function setupGallery(){
 const index=document.querySelector('#index')
 const buttons=[...document.querySelectorAll('#mapGallery button')]
 index.innerHTML=sites.map((s,i)=>`<a href="#${s.id}"><span class="key">${i+1}</span><img alt="" src="./plates/${s.id}-small.webp"><span>${s.name}<em>${s.place}</em></span></a>`).join('')
 const links=[...index.children]
 function vertical(){return index.scrollHeight>index.clientHeight+1}
 function visible(){
   const b=index.getBoundingClientRect(),column=vertical()
   return links.filter(a=>{
     const p=a.getBoundingClientRect()
     return column?p.y+p.height/2>=b.top&&p.y+p.height/2<=b.bottom:p.x+p.width/2>=b.left&&p.x+p.width/2<=b.right
   })
 }
 function update(){
   if(!index.clientWidth)return
   const list=visible()
   const a=links.indexOf(list[0])+1,b=links.indexOf(list.at(-1))+1
   document.querySelector('#mapCount').textContent=(a===b?a:a+'–'+b)+' of '+sites.length
   const y=vertical(),start=y?index.scrollTop:index.scrollLeft
   const total=y?index.scrollHeight-index.clientHeight:index.scrollWidth-index.clientWidth
   buttons[0].disabled=start<1
   buttons[1].disabled=start>total-1
 }
 for(const button of buttons)button.onclick=()=>{
   const list=visible(),step=Number(button.dataset.page)
   const target=links[Math.max(0,Math.min(links.length-1,links.indexOf(list[0])+step*list.length))]
   const b=index.getBoundingClientRect(),t=target.getBoundingClientRect()
   index.scrollBy({top:vertical()?t.y-b.y:0,left:vertical()?0:t.x-b.x,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 index.addEventListener('scroll',update,{passive:true})
 new ResizeObserver(update).observe(index)
 update()
}

export function setupMap(){
 const frame=document.querySelector('#viewport'),paper=document.querySelector('#paper')
 const svg=document.querySelector('#ink')
 document.querySelector('#rose').innerHTML=compass()
 const project=s=>p(s.coords).map(x=>Number(x.toFixed(4)))
 svg.innerHTML=`<defs>
 <pattern id="cultural" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(33)"><rect width="6" height="6" fill="#94704f" opacity=".1"/><path d="M0 0V6" stroke="#704722" stroke-width="1.55" opacity=".5"/></pattern>
 </defs><g class="labels" aria-hidden="true">${label.map(([text,x,y,o])=>`<text class="${o?'ocean':'land'}" x="${x}" y="${y}">${text}</text>`).join('')}</g><g id="boundaries"></g>
 <g id="pinLeaders" aria-hidden="true" pointer-events="none">${sites.map(s=>{
   const [x,y]=project(s)
   return `<g transform="translate(${x} ${y})"><g><path stroke="#fffadf" stroke-width="3"/><path stroke="#692d1a" stroke-width="1.35"/><circle class="anchor" r="2.8"/></g></g>`
 }).join('')}</g>`+
 sites.map((s,i)=>{
   const [x,y]=project(s)
   return `<a class="pin" href="#${s.id}" aria-label="${i+1} Explore ${s.name}, ${s.place} in 3D" transform="translate(${x} ${y})">
      <title>${s.name} · ${s.place}</title>
      <g>
      <g class="badge"><circle class="target" r="15"/><circle class="seal" r="11.6"/><text y="4.45">${i+1}</text></g></g>
   </a>`
 }).join('')
 setupGallery()
 const bigger=document.querySelector('[data-scale=in]'),smaller=document.querySelector('[data-scale=out]'),fit=document.querySelector('[data-scale=fit]')
 let scale=1,dx=0,dy=0,moved=false,loaded=false
 const layer=politicalLayer({
   project:p,sites,
   locate(x=720,y=350.5,requestedWidth=0){
     const w=frame.clientWidth
     scale=requestedWidth?Math.min(limit(),Math.max(1,requestedWidth/w)):1
     dx=(720-x)*scale*w/1440
     dy=(350.5-y)*scale*w/1440
     render()
   }
 })
 // At the highest detail, phones can see the same names as a wide screen.
 function limit(){return Math.max(5,5800/Math.max(270,frame.clientWidth))}
 function render(){
   const width=frame.clientWidth
   if(!width)return
   scale=Math.min(scale,limit())
   const compact=matchMedia('(max-height:530px) and (orientation: landscape)').matches
   const taller=width<675&&scale>1&&!compact&&matchMedia('(max-width:900px)').matches
   const naturalHeight=width*701/1440
   // A little more room for names when zooming on phones. The paper always
   // keeps its natural aspect ratio, even while the visible window grows taller.
   const space=innerHeight-frame.getBoundingClientRect().top-scrollY-225
   frame.style.height=taller?Math.min(Math.max(naturalHeight,Math.min(innerHeight*.34,330,space)),naturalHeight*scale)+'px':''
   const h=frame.clientHeight
   paper.style.height=taller?naturalHeight+'px':''
   paper.style.top=taller?(h-naturalHeight)/2+'px':''
   const maxX=width*(scale-1)/2,maxY=taller?Math.max(0,(naturalHeight*scale-h)/2):h*(scale-1)/2
   dx=Math.max(-maxX,Math.min(maxX,dx));dy=Math.max(-maxY,Math.min(maxY,dy))
   paper.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')'
   frame.classList.toggle('enlarged',scale>1)
   svg.style.setProperty('--line',1/scale+'px')
   bigger.disabled=scale>=limit();smaller.disabled=scale<=1;fit.disabled=scale===1
   layer.draw(width,h,scale,dx,dy)
   if(!loaded&&scale>1.26){loaded=true;paper.querySelector('img').src='./earth-large.webp'}
 }
 function zoom(s,cx=0,cy=0){
   const next=Math.max(1,Math.min(limit(),s))
   dx=cx+(dx-cx)*next/scale;dy=cy+(dy-cy)*next/scale;scale=next
   render()
 }
 bigger.onclick=()=>zoom(scale*1.5)
 smaller.onclick=()=>zoom(scale/1.5)
 fit.onclick=()=>{layer.clear();zoom(1)}
 frame.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return
   if(e.target.closest('button')&&e.key===' ')return
   switch(e.key){
     case 'Home':layer.clear();zoom(1);break
     case '+':case '=':zoom(scale*1.5);break
     case '-':zoom(scale/1.5);break
     case 'ArrowLeft':dx+=65;break
     case 'ArrowRight':dx-=65;break
     case 'ArrowUp':dy+=65;break
     case 'ArrowDown':dy-=65;break
     case ' ':if(e.target.closest('a'))location.hash=e.target.closest('a').getAttribute('href');break
     default:return
   }
   e.preventDefault();render()
 })
 frame.addEventListener('focusin',e=>{
   if(!e.target.closest('a')||!e.target.matches(':focus-visible')||scale===1)return
   frame.scrollTop=frame.scrollLeft=0
   const box=frame.getBoundingClientRect(),b=e.target.closest('a').getBoundingClientRect()
   dx+=box.x+box.width/2-b.x-b.width/2;dy+=box.y+box.height/2-b.y-b.height/2;render()
 })
 const touches=new Map()
 function midpoint(){
   const [a,b]=[...touches.values()]
   return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]:[a.x,a.y,0]
 }
 frame.addEventListener('pointerdown',e=>{
   if(e.button!==0)return
   if(touches.size===0)moved=false
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(!e.target.closest('a,button,[data-region]'))frame.setPointerCapture(e.pointerId)
 })
 frame.addEventListener('pointermove',e=>{
   if(!touches.has(e.pointerId))return
   const [x,y,d]=midpoint()
   if(!moved&&Math.hypot(x-e.clientX,y-e.clientY)<5&&!d)return
   moved=true
   if(!frame.hasPointerCapture(e.pointerId))frame.setPointerCapture(e.pointerId)
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const [xx,yy,dist]=midpoint(),b=frame.getBoundingClientRect()
   dx+=xx-x;dy+=yy-y
   if(d&&dist)zoom(scale*dist/d,xx-b.x-b.width/2,yy-b.y-b.height/2)
   else render()
 })
 for(const action of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(action,e=>touches.delete(e.pointerId))
 frame.addEventListener('click',e=>{
   if(moved&&e.detail){e.preventDefault();e.stopPropagation();moved=false;return}
   if(!e.target.closest('a,button,[data-region]'))layer.clear()
 },true)
 frame.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.metaKey||scale===1&&document.documentElement.scrollHeight>innerHeight+2)return
   e.preventDefault()
   const b=frame.getBoundingClientRect()
   zoom(scale*Math.exp(-e.deltaY*.0025),e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)
 },{passive:false})
 new ResizeObserver(render).observe(frame)
 render()
}
