// One world-space row. Each monument has a circular envelope that holds
// it at every rotation. Every distance, including zoom, is shared.
export const tiltAngle=.145
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function interval(min){
 const size=10**Math.floor(Math.log10(min))
 return Number(([1,2,2.5,5,10].find(n=>size*n>=min)*size).toPrecision(6))
}

export function entry(site,plate){
 const {plan,front}=plate
 const half=a=>Math.max(-a[0],a[0]+a[1])
 const radius=Math.hypot(half([plan.left,plan.width]),half([plan.top,plan.height]))
 return {site,plate,height:front.height,radius,angle:0,x:0}
}

export function layout(w,h,items,mode){
 const compact=w<720,short=h<280
 const left=compact?43:55,right=compact?13:26
 const width=Math.max(1,w-left-right),mid=left+width/2
 const title=short?40:compact?63:69,pad=short?8:16
 const height=Math.max(12,h-title-pad)
 const tilt=mode==='plan'?Math.PI/2:mode==='3d'?tiltAngle:0
 const st=Math.sin(tilt),ct=Math.cos(tilt)
 for(const m of items){
   // The pyramids narrow towards the summit. Their top corners cannot
   // reach the back of the base, even when turned through a diagonal.
   const cap=m.site.id==='giza'?.045:m.site.id==='chichen'?.41:1
   m.top=Math.max(m.height*ct+m.radius*st*cap,m.radius*st)
   m.bottom=(m.radius+1.6)*st
 }
 const top=Math.max(...items.map(m=>m.top)),bottom=Math.max(...items.map(m=>m.bottom))
 const range=top+bottom
 const largest=Math.max(...items.map(m=>2*m.radius))
 const count=items.length
 const long=count>=7&&width>=Math.max(760,count*24+5)&&h>=300
 const diagonal=long&&width/count<144
 const dense=diagonal&&width/count<37
 const leader=dense?23:0
 const reserved=diagonal?223+leader:title
 const label=diagonal?(dense?21:clamp(width/count*.465,24,37)):Math.min(127,width/count*(width/count>=135?.77:.42))
 const gap=clamp(width/(count*(diagonal?14:9)),2,22)
 // Fit the widest rotated silhouettes and give every caption a place.
 // Solve a monotone equation in pixels per metre instead of stretching
 // narrow towers or shrinking the pyramid to suit a grid of equal cells.
 const slot=(m,ppm)=>Math.max(label,2*m.radius*ppm+gap)
 const extent=ppm=>items.reduce((sum,m)=>sum+slot(m,ppm),0)
 const margin=count>3?2:0
 let low=0,high=Math.min((h-pad-reserved-margin)/range,width/largest)
 for(let step=0;step<30;step++){
   const mid=(low+high)/2
   if(extent(mid)>width)high=mid
   else low=mid
 }
 const fit=low
 const span=extent(fit)/fit
 const fraction=compact?.68:clamp(1-4*123/width,.44,.54)
 const normal=Math.min(height/range,width*(count<5?1:fraction)/largest)
 const ppm=count<=3?fit:Math.max(fit,normal)
 // At narrow sizes a second set of spacings keeps captions readable
 // while viewing only part of the row. The scale remains identical for
 // all the buildings. Their centres never change during a rotation.
 const caption=compact?106:127
 const view={w,h,items,top,bottom,width,height,mid,left,right,title,pad,tilt,span,fit,ppm,label,caption,gap,leader,
   maxZoom:Math.max(ppm*4,height/3),diagonal,long,reserved}
 space(view,fit)
 return view
}

export function space(view,ppm){
 let cursor=0
 const t=clamp((ppm-view.fit)/(view.ppm>view.fit?view.ppm-view.fit:view.fit*.38),0,1)
 // Captions need a minimum width on screen. Keeping that width in pixels
 // prevents the space between small monuments growing as we zoom in.
 const caption=view.label+(view.caption-view.label)*t
 for(const m of view.items){
   m.slot=Math.max(caption,2*m.radius*ppm+view.gap+6*t)/ppm
   m.x=cursor+m.slot/2
   cursor+=m.slot
 }
 view.span=cursor
 return view
}

export function frame(view,ppm,offset=0,lift=0,overlap=false){
 const {width,left,mid,span,top,bottom,pad}=space(view,ppm)
 const diagonal=view.diagonal&&ppm<=view.fit*1.52
 const height=view.h-pad-(overlap?pad:diagonal?view.reserved:view.title)
 const scroll=overlap?0:Math.max(0,span*ppm-width)
 offset=clamp(offset,0,scroll)
 const x=overlap?mid:scroll>0?left-offset:mid-span*ppm/2
 const total=(top+bottom)*ppm
 const ideal=pad+(height-total)*.5+top*ppm
 // Keep the shared baseline reachable at any zoom.
 const limit=Math.max(0,(total-height)/2)+(ppm>view.ppm+.0001?height*.26:0)
 lift=clamp(lift,-limit,limit)
 const y=ideal+lift
 return {ppm,x,y,scroll,offset,lift,overlap,diagonal,height}
}

export function labels(view,pose){
 if(pose.overlap)return []
 const {left,width,h,items}=view,{x,ppm}=pose
 const short=h<280
 const titles=[]
 let last=0
 for(const m of items){
   const centre=x+m.x*ppm
   if(pose.diagonal){
     if(centre<left||centre>left+width)continue
     titles.push({site:m.site,name:m.site.name,width:0,centre,full:true})
     continue
   }
   const span=m.slot*ppm
   const full=span>=(short?88:84)
   const name=full?m.site.name:m.site.place
   const needed=full?Math.min(span-5,Math.max(92,Math.min(142,name.length*6.4))):Math.max(44,Math.min(108,name.length*6.4+5))
   if(centre<left||centre>left+width)continue
   const anchor=clamp(centre,Math.max(last,2)+needed/2,view.w-needed/2-2)
   if(anchor-needed/2<last-.01||Math.abs(centre-anchor)>(full?16:7))continue
   last=anchor+needed/2+1
   titles.push({site:m.site,name,width:needed,centre:anchor,full})
 }
 if(pose.diagonal){
   // Keep every link at least 24 px wide, even where the smaller towers
   // can stand closer together. Resolve crowding from each end and split
   // the difference. The resulting leader lines keep their original order.
   const pitch=24,head=left+12,tail=left+width-12
   let previous=head-pitch
   for(const [i,title] of titles.entries()){
     const limit=tail-(titles.length-1-i)*pitch
     title.anchor=previous=clamp(title.centre,previous+pitch,limit)
   }
   previous=tail+pitch
   for(let i=titles.length-1;i>=0;i--){
     const title=titles[i]
     previous=clamp(title.centre,head+pitch*i,previous-pitch)
     title.anchor=(title.anchor+previous)/2
   }
 }
 return titles
}

export function ticks(view,pose,mode){
 const {pad,tilt}=view,{ppm,y,height}=pose
 const plan=mode==='plan',dy=ppm*(plan?1:Math.cos(tilt))
 const ordinary=interval(clamp(height/7,32,59)/dy)
 const step=pose.diagonal&&!plan&&dy>=.17?Math.min(100,ordinary):ordinary
 const bottom=height+pad
 const first=Math.max(plan?-Infinity:0,Math.ceil((y-bottom)/(step*dy)))
 const last=Math.floor(Math.min((y-pad)/(step*dy),view.top*ppm/(step*dy)+.72))
 const result=[]
 for(let i=first;i<=last;i++)result.push({y:y-i*step*dy,value:+(i*step).toFixed(4)})
 return result
}

export function comparisonGuide(root){
 const $=s=>root.querySelector(s)
 const lines=$('.comparison-marks'),names=$('.comparison-names'),ruler=$('.comparison-ruler')
 const rail=$('.row-progress'),cursor=$('.row-window'),buttons=root.querySelectorAll('[data-page-row]')
 const caption=$('.row-position'),notches=$('.row-notches')
 let last,previous
 return (view,pose,mode)=>{
   // Rotating a monument leaves the scale and labels unchanged.
   if(previous===pose)return
   previous=pose
   const {width,left,items,span}=view
   const {ppm,offset,scroll,x}=pose
   lines.innerHTML=ticks(view,pose,mode).map(t=>`<div style="top:${t.y}px" class="comparison-tick${t.value?'':' datum'}"><span>${t.value}${t.value?'':' m'}</span></div>`).join('')
   const distance=interval(Math.min(64,width*.102)/ppm)
   ruler.textContent=+(distance.toFixed(4))+' m'
   ruler.style.width=distance*ppm+'px'
   const leader=pose.diagonal?view.leader:0
   names.classList.toggle('guided',!!leader)
   const align=(centre,anchor=centre)=>{
     const dx=anchor-centre
     if(!leader)return '--shift:'+dx+'px'
     const angle=Math.atan2(-leader,-dx)
     return '--shift:'+dx+'px;--angle:'+angle+'rad;--length:'+Math.hypot(dx,leader)+'px'
   }
   names.innerHTML=labels(view,pose).map(({site,name,width,centre,anchor,full})=>
     `<a class="chart-name${full?'':' short'}" href="#${site.id}" data-label="${site.id}" title="Visit ${site.name}, ${site.place}" style="left:${centre}px;width:${width}px;${align(centre,anchor)}"><span class="caption"><span>${name}</span><small>${site.height} m</small></span></a>`
   ).join('')
   if(last!==view||last.lastSpan!==span){
     view.lastSpan=span
     last=view
     notches.innerHTML=items.map(m=>`<i style="left:${100*m.x/span}%"></i>`).join('')
   }
   for(const b of buttons)b.disabled=b.dataset.pageRow==='prev'?offset<.5:offset>=scroll-.5
   const extent=width+scroll
   cursor.style.width=100*width/extent+'%'
   cursor.style.left=100*offset/extent+'%'
   rail.setAttribute('aria-disabled',scroll<.5)
   rail.setAttribute('aria-valuenow',scroll?Math.round(100*offset/scroll):0)
   rail.tabIndex=scroll>.5?0:-1
   const showing=items.filter(m=>x+m.x*ppm>=left&&x+m.x*ppm<=left+width)
   const first=showing[0]?.site.place,lastPlace=showing.at(-1)?.site.place
   caption.textContent=scroll<.5?'All in view':!first?'Scroll along the row':first===lastPlace?first:first+' – '+lastPlace
   rail.setAttribute('aria-valuetext',caption.textContent)
   root.dataset.scrollable=span*ppm>width+.5
   root.dataset.packed=!view.long&&items.length>7&&ppm<=view.fit+.0001
   root.dataset.overview=pose.diagonal
   root.dataset.fitted=ppm<=view.fit+.0001
   root.dataset.short=view.h<280
   names.style.top=leader+clamp(pose.y+view.bottom*ppm+9,view.pad,view.h-(pose.diagonal?view.reserved:view.title)+5)+'px'
 }
}
