import {centres} from './polities.js'
import './polities.css'

const commentary={
  34:['Brothers ruled the two territories separately in 1500. John Albert was king of Poland while Alexander was grand duke of Lithuania. The source gives only their combined outer limit.','Polish constitutional history','https://bip.brpo.gov.pl/pliki/12289971420.pdf#page=73'],
  44:['The churches of Lalibela had already been standing for centuries when the Portuguese embassy reached the Ethiopian highlands in the 1520s.','Francisco Álvares','https://www.gutenberg.org/files/72622/72622-h/72622-h.htm#Page_129'],
  47:['Khami was the centre of Torwa power. The Mutapa state lay closer to the Zambezi. The hatching marks a broad region containing several political traditions.','Metropolitan Museum of Art','https://www.metmuseum.org/ko/toah/ht/08/afa.html'],
  64:['Husain Shah ruled an independent Bengal from 1494 to 1519. The shading covers part of the lower Ganges region.','India c. 1500','https://themaparchive.com/product/india-c-1500/'],
  65:['The Tibetan plateau and the Himalayan valleys were home to many polities. In central Tibet the Gelug school of Buddhism was gaining influence.','Metropolitan Museum of Art','https://www.metmuseum.org/fr/toah/ht/08/ssh.html'],
  78:['The Triple Alliance demanded tribute from cities across central Mexico. Its lands were discontinuous. Even Tlaxcala, close to the Valley of Mexico, remained independent. The colour marks the heartland.','Metropolitan Museum of Art','https://www.metmuseum.org/de/toah/ht/08/canm.html'],
  211:['Ayutthaya lay on the river plain of the Chao Phraya. Farther north, the kings of Lanna ruled from Chiang Mai. The two kingdoms repeatedly went to war.','UNESCO','https://whc.unesco.org/en/tentativelists/6003/']
}
const palette=['#cb623e','#519483','#8b79a6','#ce9531','#588ab1']
const $=s=>document.querySelector(s)
const source='https://github.com/aourednik/historical-basemaps/tree/2bc211ee968eef5706857a171e68c199ae47c80f'
export function politicalLayer({project,sites,locate}){
 const card=$('#placeCard'),select=$('#regionSelect'),ink=$('#boundaries')
 const pins=sites.map((s,i)=>({p:project(s.coords),id:s.id,g:document.querySelectorAll('.pin>g')[i]}))
 // Nearby positions are considered only when the anchor is occupied
 // by a pin or higher-priority type. Distances are screen pixels.
 const offsets={225:[[0,-8],[-10,-13]],41:[[-19,18],[-22,25]],44:[[-19,23],[-39,8]],78:[[-32,-9],[-25,-23]],1:[[28,12],[31,-5]],63:[[24,-21],[2,-25]],70:[[10,9]],23:[[-18,-8],[-22,-13]],200:[[-8,-7]],65:[[10,-5]],204:[[0,9]],80:[[18,19]],37:[[-26,8]],61:[[6,7]]}
 const at={78:910,23:1000,63:970,70:940,1:900,44:930,200:1120,204:1070,80:1050,37:1170}
 const places=[],measure=document.createElement('canvas').getContext('2d')
 let selected,last
 const states=$('#states'),cultures=$('#cultures')
 function clear(){
   selected?.shape.classList.remove('active')
   card.hidden=true;selected=null;select.value=''
 }
 function show(id,focus=false){
    clear()
    const r=places.find(p=>p.id===id)
    if(!r)return
    selected=r
    const [text,sourceName,url]=commentary[r.id]||[]
    const info=text?{text,source:sourceName,url}:centres[r.entry]
    const label=r.c==null?'Cultural region':r.focus?'Political heartland':'Political geography'
    r.toggle.checked=true
    r.shape.classList.add('active')
    select.value=id
    $('#placeDetails').innerHTML=`<small>${label} · c. 1500</small><h3 id="placeName">${r.name}</h3>`+
       (info?`<p>${info.text}</p><a href="${info.url}" target="_blank" rel="noopener">${info.source} ↗</a>`:
       `<p>${r.c==null?'The hatching groups communities across a broad area. They could speak different languages and govern themselves independently.':'The tint shows an approximate extent of political power. Authority could be shared, disputed or exercised through local rulers.'}</p><a href="${source}" target="_blank" rel="noopener">Historical basemaps ↗</a>`)
    card.hidden=false
    if(focus)locate(r.x,r.y,Math.max(r.min,2140))
    if(last)draw(...last)
 }
 $('#closePlace').onclick=()=>{clear();select.focus({preventScroll:true})}
 window.addEventListener('keydown',e=>{
   if(!card.hidden&&e.key==='Escape'&&!$('#map').hidden&&!$('#methodology').open){clear();e.preventDefault()}
 })
 select.onchange=()=>show(Number(select.value),true)
 for(const t of [states,cultures])t.onchange=()=>{if(selected?.toggle===t)clear();if(last)draw(...last)}
 $('#index').querySelectorAll('a').forEach((a,i)=>{
   for(const name of ['mouseenter','mouseleave','focus','blur'])a.addEventListener(name,()=>pins[i].g.parentNode.classList.toggle('lit',name==='mouseenter'||name==='focus'))
 })
 function draw(w,h,scale,dx,dy){
   last=[w,h,scale,dx,dy]
   const span=w*scale,k=span/1440,sx=w*.5-720*k+dx,sy=h*.5-350.5*k+dy
   const used=[]
   const allOff=!states.checked&&!cultures.checked
   $('#ink').classList.toggle('physical',allOff)
   $('#cultural').setAttribute('patternTransform','rotate(33) scale('+(.86/k)+')')
   const giza=pins.find(m=>m.id==='giza').p,holy=pins.find(m=>m.id==='jerusalem').p
   const gap=Math.max(0,35-Math.hypot(giza[0]-holy[0],giza[1]-holy[1])*k)*.55
   for(const {p:[x,y],id,g} of pins){
     let a=id==='giza'?-gap:id==='jerusalem'?gap:0,b=-a*.8
     if(id==='tonga')a=Math.max(0,15-x*k)
     g.setAttribute('transform','scale('+1/k+')')
     g.querySelector('path').setAttribute('d','M0 0L'+a+' '+b)
     g.querySelector('.badge').setAttribute('transform','translate('+a+' '+b+')')
     used.push([sx+k*x+a,sy+k*y+b,15,15])
   }
   for(const r of places){
     const on=r.toggle.checked
     r.shape.style.display=on?'':'none'
     const x=sx+r.x*k,y=sy+r.y*k
     const hw=r.width/2+3
     let printed=false
     if(on&&span>=Math.max(600,at[r.id]??r.min)&&x>=0&&x<w&&y>=0&&y<h){
       for(const [ox,oy] of [[0,0],...offsets[r.id]||[]]){
         const tx=x+ox,ty=y+oy
         if(tx<hw||tx>w-hw||ty<10||ty>h-10)continue
         if(used.some(([u,v,a,b])=>Math.abs(u-tx)<a+hw&&Math.abs(v-ty)<b+9))continue
         used.push([tx,ty,hw,9])
         r.text.style.left=tx+'px';r.text.style.top=ty+'px'
         if(ox||oy){
           const ex=tx-Math.sign(ox)*Math.min(Math.abs(ox),hw-6)
           const ey=ty-Math.sign(oy)*Math.min(Math.abs(oy),8)
           r.leader.hidden=false
           r.leader.style.cssText='left:'+x+'px;top:'+y+'px;width:'+Math.hypot(ex-x,ey-y)+'px;transform:rotate('+Math.atan2(ey-y,ex-x)+'rad)'
         }else r.leader.hidden=true
         printed=true;break
       }
     }
     r.text.hidden=!printed
     if(!printed)r.leader.hidden=true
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
     const title=document.createElementNS(ink.namespaceURI,'title')
     title.textContent=name;shape.append(title)
     shape.classList.add(c==null?'culture':'state')
     shape.onclick=()=>show(id)
     ink.append(shape)
     const text=document.createElement('span')
     text.dataset.region=id
     text.onclick=()=>show(id)
     text.textContent=label;text.className=c==null?'people':'realm'
     const leader=document.createElement('i')
     leader.hidden=true
     $('#lettering').append(text,leader)
     places.push({...r,text,leader,shape,toggle:c==null?cultures:states,width:label.length*7.6})
   }
   places.sort((a,b)=>(at[a.id]??a.min)-(at[b.id]??b.min))
   for(const r of [...rows].sort((a,b)=>a.name.localeCompare(b.name)))select.add(new Option(r.name,r.id))
   if(last)draw(...last)
   document.fonts.ready.then(()=>{
     for(const r of places){
       measure.font=getComputedStyle(r.text).font
       r.width=Math.ceil(measure.measureText(r.label).width)+3
     }
     if(last)draw(...last)
   })
 }).catch(()=>{select.options[0].textContent='Regions unavailable';select.disabled=true})
 return {draw,clear}
}
