import {regionNote} from './regionNotes.js'
import './polities.css'

const palette=['#cb623e','#519483','#8b79a6','#ce9531','#588ab1']
// Keep the map coordinate fixed. Solve collisions between pictures in
// screen pixels so small clusters can open out as the reader zooms in.
function arrange(pins,span){
 const height=span*701/1440
 const distance=span<620?26:31
 const edge=distance/2
 const positions=pins.map(({p:[x,y]})=>({x:x*span/1440,y:y*span/1440}))
 const clamp=p=>{
   p.x=Math.max(edge,Math.min(span-edge,p.x))
   p.y=Math.max(edge,Math.min(height-edge,p.y))
 }
 for(let pass=0;pass<90;pass++){
   let worst=0
   for(let i=0;i<positions.length;i++){
     const a=positions[i]
     clamp(a)
     for(let j=0;j<i;j++){
       const b=positions[j],x=a.x-b.x,y=a.y-b.y,d=Math.hypot(x,y)
       if(d>=distance)continue
       const amount=(distance-d)*.505
       worst=Math.max(worst,amount)
       const dx=amount*(d?x/d:1),dy=amount*(d?y/d:0)
       a.x+=dx;a.y+=dy;b.x-=dx;b.y-=dy
       clamp(a);clamp(b)
     }
   }
   if(worst<.015)break
 }
 // Swap displaced seals whenever that shortens the leaders. In particular,
 // two crossing straight leaders can always be replaced by shorter ones.
 function length(i,p){return Math.hypot(p.x-pins[i].p[0]*span/1440,p.y-pins[i].p[1]*span/1440)}
 for(let pass=0;pass<pins.length;pass++){
   let changed=false
   for(let i=0;i<pins.length;i++)for(let j=0;j<i;j++){
     const a=positions[i],b=positions[j]
     if(length(i,a)+length(j,b)>length(i,b)+length(j,a)+.01){
       positions[i]=b;positions[j]=a;changed=true
     }
   }
   if(!changed)break
 }
 return positions
}

const $=s=>document.querySelector(s)
export function politicalLayer({project,sites,locate}){
 const ink=$('#boundaries')
 const marks=document.querySelectorAll('.pin>g'),leaders=document.querySelectorAll('#pinLeaders>g>g')
 const pins=sites.map((s,i)=>({p:project(s.coords),g:marks[i],leader:leaders[i]}))
 // Nearby positions are considered only when the anchor is occupied
 // by a pin or higher-priority type. Distances are screen pixels.
 const offsets={
   1:[[28,12],[31,-5],[42,0]],
   23:[[-18,-8],[-22,-13]],37:[[-26,8]],41:[[-19,18],[-22,25]],
   44:[[-19,23],[-39,8]],61:[[6,7]],63:[[24,-21],[2,-25],[-18,28]],
   65:[[10,-5]],70:[[10,9]],75:[[0,22],[0,32],[10,39],[-38,25]],
   78:[[-32,-9],[-25,-23]],80:[[18,19]],
   81:[[0,25],[-18,30],[-36,0],[-22,23]],
   200:[[-8,-7]],204:[[0,9]],225:[[0,-8],[-10,-13]]
 }
 const at={78:910,23:1000,63:970,70:940,1:900,44:930,200:1120,204:1070,80:1050,37:1170}
 const places=[],measure=document.createElement('canvas').getContext('2d')
 let selected,last,layout,lastSpan
 function clear(){
   if(!selected)return
   selected.shape.classList.remove('active')
   selected.shape.setAttribute('aria-pressed','false')
   selected.text.classList.remove('chosen')
   selected.text.textContent=selected.label
   selected=null
   if(last)draw(...last)
 }
 function show(id,focus=false){
   const r=places.find(p=>p.id===id)
   if(!r)return
   if(!focus&&r===selected){clear();return}
   clear()
   selected=r
   r.shape.classList.add('active')
   r.shape.setAttribute('aria-pressed','true')
   r.text.classList.add('chosen')
   r.text.textContent=r.name
   if(focus)locate(r.x,r.y,Math.max(r.min,2140,r.focus?19000/r.focus[0]:0))
   else if(last)draw(...last)
 }
 window.addEventListener('keydown',e=>{
   if(selected&&e.key==='Escape'&&!$('#map').hidden&&!$('#methodology').open){clear();e.preventDefault()}
 })
 // Regions can be reached directly by mouse, touch or keyboard. Keep
 // a single tab stop amongst the 177 areas and navigate by name.
 const names=[]
 let current=0
 ink.addEventListener('keydown',e=>{
   if(!names.length)return
   const n={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
   const initial=/^[a-z]$/i.test(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey
   if(!n&&!initial&&![' ','Enter'].includes(e.key))return
   e.preventDefault();e.stopPropagation()
   names[current].shape.setAttribute('tabindex',-1)
   const focused=names.findIndex(p=>p.shape===e.target)
   if(focused>=0)current=focused
   if(n)current=(current+n+names.length)%names.length
   else if(initial)for(let j=1;j<=names.length;j++){
     const next=(current+j)%names.length
     if(names[next].name.toLowerCase().startsWith(e.key.toLowerCase())){current=next;break}
   }
   const area=names[current]
   area.shape.setAttribute('tabindex',0)
   area.shape.focus({preventScroll:true})
   show(area.id,true)
 })
 const tip=$('#pinName')
 function label(pin,site,on){
   tip.hidden=!on
   if(!on)return
   tip.textContent=site.name+' · '+site.place
   const b=pin.querySelector('.badge').getBoundingClientRect(),chart=tip.parentNode.getBoundingClientRect()
   const cx=b.x+b.width/2-chart.x,y=b.y-chart.y
   if(cx<0||cx>chart.width||y+b.height<0||y>chart.height){tip.hidden=true;return}
   tip.style.left=Math.max(2,Math.min(chart.width-tip.offsetWidth-2,cx-tip.offsetWidth/2))+'px'
   tip.style.top=(y>tip.offsetHeight+5?y-tip.offsetHeight-4:y+b.height+4)+'px'
 }
 $('#index').querySelectorAll('a').forEach((a,i)=>{
   const pin=pins[i].g.parentNode
   for(const name of ['mouseenter','mouseleave','focus','blur']){
     const on=name==='mouseenter'||name==='focus'
     a.addEventListener(name,()=>pin.classList.toggle('lit',on))
     pin.addEventListener(name,()=>{a.classList.toggle('lit',on);label(pin,sites[i],on)})
   }
 })
 function draw(w,h,scale,dx,dy){
   tip.hidden=true
   last=[w,h,scale,dx,dy]
   const span=w*scale,k=span/1440,sx=w*.5-720*k+dx,sy=h*.5-350.5*k+dy
   const used=[]
   $('#cultural').setAttribute('patternTransform','rotate(33) scale('+(.92/k)+')')
   if(span!==lastSpan){
     lastSpan=span
     layout=arrange(pins,span)
     pins.forEach(({p:[x,y],g,leader},i)=>{
       const a=layout[i].x-x*k,b=layout[i].y-y*k
       g.setAttribute('transform','scale('+1/k+')')
       leader.setAttribute('transform','scale('+1/k+')')
       for(const line of leader.querySelectorAll('path'))line.setAttribute('d','M0 0L'+a+' '+b)
       leader.querySelector('.anchor').style.display=Math.hypot(a,b)>12?'':'none'
       g.querySelector('.badge').setAttribute('transform','translate('+a+' '+b+')')
       g.querySelector('.target').setAttribute('r',span<620?13:15)
       g.querySelector('.seal').setAttribute('r',span<620?12:14.4)
     })
   }
   for(const [i,{x,y}] of layout.entries()){
     used.push([sx+x,sy+y,15,15])
     const [ax,ay]=pins[i].p
     const d=Math.hypot(x-ax*k,y-ay*k)
     for(let f=0;f<d-13;f+=8){
       used.push([sx+ax*k+(x-ax*k)*f/d,sy+ay*k+(y-ay*k)*f/d,4,4])
     }
   }
   const priority=selected?[selected,...places.filter(r=>r!==selected)]:places
   for(const r of priority){
     const x=sx+r.x*k,y=sy+r.y*k
     const chosen=selected===r
     if(chosen)measure.font=getComputedStyle(r.text).font
     const hw=chosen?Math.min(w/2-3,measure.measureText(r.name).width/2+5):r.width/2+3
     let printed=false
     if((chosen||span>=Math.max(600,at[r.id]??r.min))&&x>=0&&x<w&&y>=0&&y<h){
       const tiny=r.focus&&r.focus[0]*k<18
       const positions=tiny?[[0,-26],[0,26],...offsets[r.id]||[]]:[[0,0],...offsets[r.id]||[]]
       if(r===selected||[75,41,63,44].includes(r.id)){
         positions.push([0,-27],[0,27],[-hw-16,0],[hw+16,0])
       }
       if(chosen){
         for(let dy=0;dy<h;dy+=20)for(const sy of [1,-1]){
           const py=y+dy*sy
           if(py<11||py>h-11)continue
           for(const dx of [0,-hw-17,hw+17])positions.push([Math.max(hw,Math.min(w-hw,x+dx))-x,dy*sy])
         }
       }
       for(const [ox,oy] of positions){
         const tx=x+ox,ty=y+oy
         if(tx<hw||tx>w-hw||ty<10||ty>h-10)continue
         if(used.some(([u,v,a,b])=>Math.abs(u-tx)<a+hw&&Math.abs(v-ty)<b+9))continue
         used.push([tx,ty,hw,9])
         r.text.style.left=tx+'px';r.text.style.top=ty+'px'
         if(ox||oy){
           const ex=tx-Math.sign(ox)*Math.min(Math.abs(ox),hw-6)
           const ey=ty-Math.sign(oy)*Math.min(Math.abs(oy),8)
           r.leader.setAttribute('d','M'+r.x+' '+r.y+'l'+(ex-x)/k+' '+(ey-y)/k)
         }else r.leader.removeAttribute('d')
         printed=true;break
       }
     }
     r.text.hidden=!printed
     if(!printed)r.leader.removeAttribute('d')
   }
 }
 fetch(import.meta.env.BASE_URL+'atlas/regions.json').then(r=>r.json()).then(rows=>{
   for(const r of rows){
     const {name,label,c,id,d}=r
     const shape=document.createElementNS(ink.namespaceURI,'path')
     shape.dataset.region=id
     shape.setAttribute('fill',c==null?'url(#cultural)':palette[c])
     shape.setAttribute('d',d)
     if(r.focus){
       const [a,b]=r.focus
       const fill='centre-'+id
       $('#ink defs').insertAdjacentHTML('beforeend',`<radialGradient id="${fill}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${r.x} ${r.y}) scale(${a} ${b})"><stop offset=".42" stop-color="${palette[c]}"/><stop offset="1" stop-color="${palette[c]}" stop-opacity="0"/></radialGradient><clipPath id="cut-${id}"><ellipse cx="${r.x}" cy="${r.y}" rx="${a}" ry="${b}"/></clipPath>`)
       shape.setAttribute('clip-path','url(#cut-'+id+')')
       shape.setAttribute('fill','url(#'+fill+')')
       shape.style.stroke='none'
     }
     shape.classList.add(c==null?'culture':'state')
     shape.setAttribute('role','button')
     shape.setAttribute('aria-pressed','false')
     shape.setAttribute('aria-label',name)
     shape.setAttribute('tabindex','-1')
     shape.onclick=()=>show(id)
     ink.append(shape)
     const text=document.createElement('span')
     text.dataset.region=id
     text.onclick=()=>show(id)
     text.textContent=label;text.className=c==null?'people':'realm'
     const leader=document.createElementNS(ink.namespaceURI,'path')
     $('#pinLeaders').prepend(leader)
     $('#lettering').append(text)
     places.push({...r,text,leader,shape,width:label.length*7.6})
   }
   places.sort((a,b)=>(at[a.id]??a.min)-(at[b.id]??b.min))
   names.push(...[...places].sort((a,b)=>a.name.localeCompare(b.name)))
   names[0].shape.setAttribute('tabindex',0)
   // The atlas keeps the regional essays and source links in the notes.
   const index=$('#regionIndex')
   index?.addEventListener('toggle',()=>{
     if(!index.open||index.querySelector('p'))return
     for(const r of names){
       const info=regionNote(r)
       const text=document.createElement('p')
       const name=document.createElement('b')
       name.textContent=r.name
       text.append(name,' · ',info.text,' ')
       for(const [source,url] of [[info.source,info.url],...(info.also?[info.also]:[])]){
         text.append(Object.assign(document.createElement('a'),{href:url,textContent:source,target:'_blank',rel:'noopener noreferrer'}),' ')
       }
       index.append(text)
     }
   })
   if(last)draw(...last)
   document.fonts.ready.then(()=>{
     for(const r of places){
       measure.font=getComputedStyle(r.text).font
       r.width=Math.ceil(measure.measureText(r.label).width)+3
     }
     if(last)draw(...last)
   })
 }).catch(()=>{ink.setAttribute('aria-label','Regions unavailable')})
 return {draw,clear}
}
