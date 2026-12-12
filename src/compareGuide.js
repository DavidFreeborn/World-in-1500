import {fmt} from './sites.js'

function interval(min){
 const size=10**Math.floor(Math.log10(min))
 return Number(([1,2,2.5,5,10].find(n=>size*n>=min)*size).toPrecision(6))
}
function number(value){
 return +value.toFixed(4)
}

// In a parallel projection a horizontal metre stays one metre wide. The
// vertical guide is on the plane of the centres, foreshortened by the tilt.
export function comparisonGuide(room){
 const grid=room.querySelector('.comparison-grid')
 const lines=room.querySelector('.comparison-ticks')
 const labels=room.querySelector('.comparison-labels')
 const rule=room.querySelector('.comparison-ruler')
 return ({w,h,x0,y0,ppm,tilt,items})=>{
   const py=ppm*Math.cos(tilt),pz=ppm*Math.sin(tilt)
   const step=interval((w<500?24:Math.max(34,h/11))/py)
   const ticks=[]
   if(tilt<1.21){
     const first=Math.max(0,Math.ceil((y0-h+16)/(step*py)))
     const last=Math.floor((y0-14)/(step*py))
     for(let i=first;i<=last;i++){
       const top=Math.round(y0-i*step*py)
       ticks.push(`<div style="top:${top}px" class="${i===0?'datum':''}"><span>${i===first?number(i*step)+' m':number(i*step)}</span></div>`)
     }
   }
   lines.innerHTML=ticks.join('')
   const distance=interval(Math.min(76,w*.12)/ppm)
   const unit=Math.round(ppm*distance*100)/100
   rule.textContent=number(distance)+' m'
   rule.style.width=unit+'px'
   // Thin ground lines below the centre plane give the forecourt depth.
   // Keep them sparse as the tilt approaches a straight-on elevation.
   const stride=interval(Math.max(12/pz,35/ppm))
   grid.style.backgroundSize=`${stride*ppm}px ${stride*pz}px`
   grid.style.backgroundPosition=`${x0}px ${y0}px`
   grid.style.clipPath=`inset(${Math.max(0,y0)}px 0 0 0)`
   grid.hidden=pz<.015
   const visible=[]
   for(const m of items){
     const x=x0+m.x*ppm
     const y=y0-m.top*ppm-8
     if(x<11||x>w-10||y<24||y>h-16)continue
     visible.push({x,y,m,rise:0})
   }
   // Stagger neighbouring labels when a pair of narrow towers is close.
   // Keep the layout indexed when even staggered names would cover a model.
   let compact=w<740&&items.length>=3
   for(let i=visible.length-1;i>=0;i--){
     const a=visible[i]
     for(const b of visible.slice(i+1)){
       const gap=b.x-a.x
       if(gap<122)a.rise=Math.max(a.rise,a.y-b.y+b.rise+47)
       if(gap<67)compact=true
     }
     if(a.x<95||a.x>w-66||a.y-a.rise<46||a.rise>40)compact=true
   }
   const names=[]
   let lastX=-100,lastY=-100
   for(const {x,y,m,rise} of visible){
     if(x-lastX<15&&Math.abs(y-lastY)<22)continue
     const name=compact?m.site.number:`${m.site.name}<small>${fmt(m.site.height)}</small>`
     const offset=compact?0:rise
     names.push(`<span data-label="${m.site.id}" class="${compact?'compact-name':''}" style="left:${x}px;top:${y-offset}px;--stem:${offset}px">${name}</span>`)
     lastX=x;lastY=y
   }
   labels.innerHTML=names.join('')
 }
}
