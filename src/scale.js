import {siteById,fmt} from './sites.js'
const order=['giza','delhi','pisa','chichen','kyoto']
export function setupScale(host){
 const active=new Set(order)
 let plan=false,overlap=false,humans=true,detail=false,ready=false
 const meta={}
 let generation=0
 const firstImages=[]
 async function drawTogether(markup){
   const version=++generation
   const drawing=document.createElement('div')
   drawing.innerHTML=markup
   plot.setAttribute('aria-busy','true')
   // Avoid a partly drawn comparison while the larger prints arrive.
   const delay=setTimeout(()=>{
     if(version===generation)plot.innerHTML='<p role="status">Loading drawings…</p>'
   },120)
   try{
     await Promise.all([...drawing.querySelectorAll('img')].map(image=>image.decode()))
     if(version===generation)plot.replaceChildren(...drawing.children)
   }catch{
     if(version===generation)plot.innerHTML='<p role="status">A drawing did not load. Check your connection and select Reset to try again.</p>'
   }finally{
     clearTimeout(delay)
     if(version===generation)plot.setAttribute('aria-busy','false')
   }
 }
 host.innerHTML=`<div class="compare-title">
   <h2>Monuments at the same scale</h2>
   <div class="cluster" role="group" aria-label="Direction">
     <button data-mode="front" aria-pressed="true">Front</button><button data-mode="plan" aria-pressed="false">From above</button>
   </div>
 </div>
 <div id="selection">${order.map(id=>`<label><input type="checkbox" value="${id}" checked> ${siteById[id].name}</label>`).join('')}</div>
 <figure id="plot" aria-label="Monuments projected on a common scale in metres"></figure>
 <div class="scale-controls">
   <div class="cluster"><button data-option="overlay" aria-pressed="false">Overlay</button><button data-option="human" aria-pressed="true">People</button><button data-option="detail" aria-pressed="false">First 5 metres</button></div>
   <button data-option="all">Reset</button>
 </div>
 <p id="reading" aria-live="polite"></p>
 <div id="scaleKey"></div>`
 const plot=host.querySelector('#plot'),reading=host.querySelector('#reading')
 const overlay=host.querySelector('[data-option=overlay]'),human=host.querySelector('[data-option=human]'),focus=host.querySelector('[data-option=detail]')
 const boxes=[...host.querySelectorAll('input')]
 const pressed=(b,s)=>b.setAttribute('aria-pressed',s)
 const button=mode=>host.querySelector('[data-mode='+mode+']')
 function redraw(){
   if(!ready||host.hidden)return
   const ids=order.filter(id=>active.has(id))
   const n=ids.length
   const stack=overlap&&n>1
   const pad=plot.clientWidth>560?53:37
   const W=plot.clientWidth-pad-9
   if(W<1)return
   pressed(button('front'),!plan);pressed(button('plan'),plan)
   pressed(overlay,stack);pressed(human,humans);pressed(focus,detail)
   overlay.disabled=n===1||detail
   human.hidden=plan;focus.hidden=plan
   for(const b of boxes){b.checked=active.has(b.value);b.disabled=n===1&&b.checked}
   const mode=plan?'plan':'front'
   const dims=ids.map(id=>meta[id][mode])
   const heights=dims.map(a=>a.height),widths=dims.map(a=>a.width)
   const gap=Math.max(8,Math.min(32,W*.042))
   const wLimit=stack?W/Math.max(...widths):(W-gap*(n-1))/widths.reduce((a,b)=>a+b,0)
   const desired=detail?400:Math.max(...heights)*wLimit
   plot.style.height='min(var(--plot-height),'+Math.max(162,Math.ceil(desired)+65)+'px)'
   const H=plot.clientHeight-(plan?72:48)
   const ppm=detail?H/5:Math.min(H/Math.max(...heights),wLimit)*.958
   const used=widths.reduce((a,b)=>a+b,0)*ppm+gap*(n-1)
   const inner=detail?H:Math.min(H,Math.max(...heights)*ppm)
   const base=H+9
   const span=inner/ppm
   const step=[.5,1,2,5,10,20,25,50,100,200].find(t=>t*ppm>31&&t>=span/9)??250
   const rows=[]
   const label=(y,html)=>`<div class="tick" style="bottom:${y}px;left:${pad}px"><span>${html}</span></div>`
   for(let j=0;j<=H/ppm+.0001;j+=step)rows.push(label(j*ppm,j===0?'0 m':j))
   const elements=[]
   let x=pad+(W-used)/2
   for(let i=0;i<n;i++){
     const id=ids[i],m=siteById[id],d=dims[i],width=d.width*ppm,height=d.height*ppm
     const left=stack?pad+(W-width)/2:detail?pad+i*W/n:x
     const bottom=plan&&stack?(inner-height)/2:0
     const mid=detail?left+W/n/2:left+width/2
     const number=order.indexOf(id)+1
     const text=fmt(m.height)
     const man=meta['person-'+id].front
     const person=(l)=>`<img class="little" alt="" src="./plates/person-${id}-front.webp" style="height:${ppm*1.70}px;width:${ppm*man.width}px;left:${l}px">`
     if(detail){
       const baseView=meta[id].base
       const baseWidth=baseView.width*ppm
       elements.push(`<div class="slice" style="width:${W/n-2}px;left:${left}px;height:${H}px"><img src="./plates/${id}-base.webp" style="height:${H}px;width:${baseWidth}px;left:${(W/n-baseWidth)/2}px" alt="${m.name}">${humans?person(Math.max(0,W/n*.4-man.width*ppm/2)):''}</div>`)
     }else{
       elements.push(`<img src="./plates/${id}-${mode}.webp" alt="${m.name}" style="left:${left}px;bottom:${bottom}px;height:${height}px;width:${width}px;z-index:${stack?Math.round(4000-height):2};opacity:${stack?.71:1}">`)
       if(humans&&!plan&&(!stack||i===n-1))elements.push(person(left+width*.61))
     }
     if(!stack)elements.push(`<span class="plot-label" style="left:${mid}px">${(!detail&&!plan&&W>980)?text:number}</span>`)
     x+=gap+width
   }
   let length=[.25,.5,1,2,5,10,20,50,100,200].find(t=>t*ppm>=W*.1)??100
   drawTogether(`<div class="elevations" style="bottom:${plot.clientHeight-base}px;">${rows.join('')}${elements.join('')}</div>
      ${plan?`<div class="distance" style="left:${pad+5}px;width:${length*ppm}px">${length} m</div>`:''}`)
   reading.textContent=detail?'The bottom five metres of each elevation are shown at the same magnification. '+(humans?'Each figure measures 1.70 m including headwear.':''):
     (plan?'Roof views include projecting eaves, stairs and any landings. The main entrance faces the bottom of each drawing.':
     'Heights are approximate.'+(humans?' Each figure is 1.70 m tall. Select “First 5 metres” for a closer look.':''))+
     (stack?' The views overlap at their centres.':'')
   host.querySelector('#scaleKey').innerHTML=ids.map(id=>{
     const m=siteById[id]
     return `<a href="#${id}"><span class="key">${order.indexOf(id)+1}</span><div>${m.name}<small>${plan?m.width+' m · '+m.breadth:fmt(m.height)+' high'}</small></div></a>`
   }).join('')
 }
 boxes.forEach(b=>b.onchange=()=>{if(b.checked)active.add(b.value);else active.delete(b.value);redraw()})
 button('front').onclick=()=>{plan=false;redraw()}
 button('plan').onclick=()=>{plan=true;detail=false;redraw()}
 overlay.onclick=()=>{overlap=!overlap;redraw()}
 human.onclick=()=>{humans=!humans;redraw()}
 focus.onclick=()=>{detail=!detail;overlap=false;if(detail)humans=true;redraw()}
 host.querySelector('[data-option=all]').onclick=()=>{order.forEach(id=>active.add(id));overlap=detail=plan=false;humans=true;redraw()}
 new ResizeObserver(redraw).observe(plot)
 return async()=>{
    if(!ready){
      plot.setAttribute('aria-busy','true')
      plot.innerHTML='<p>Preparing drawings…</p>'
      if(!firstImages.length){
        for(const id of order){
          const image=new Image()
          image.src='./plates/'+id+'-front.webp'
          firstImages.push(image)
        }
      }
      try{
        await Promise.all([...order,...order.map(id=>'person-'+id)].map(async id=>{
          const r=await fetch('./plates/'+id+'.json')
          meta[id]=await r.json()
        }))
        ready=true;firstImages.length=0
      }catch{plot.setAttribute('aria-busy','false');plot.innerHTML='<p>The scale data could not load. Check your connection and reopen the comparison.</p>';return}
    }
    redraw()
 }
}
