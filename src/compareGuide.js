function interval(min){
 const size=10**Math.floor(Math.log10(min))
 return Number(([1,2,2.5,5,10].find(n=>size*n>=min)*size).toPrecision(6))
}

// Reserve the width and height of every possible horizontal rotation.
// The only things that can change the scale are choosing a different view,
// resizing the window, changing the selection or deliberately zooming.
export function layout(w,h,items,mode){
 const topView=mode==='plan',detail=mode==='detail'
 const tilt=topView?Math.PI/2:mode==='3d'?Math.PI/14:0
 const c=Math.cos(tilt),s=Math.sin(tilt)
 const left=w>=730?59:39,right=w>=730?27:9
 const width=Math.max(1,w-left-right),mid=left+width/2
 // Allow the full 18-pixel marker plus clearance above the topmost roof.
 // With only 24 pixels the marker sat on its culling threshold and could
 // disappear from a fitted view through floating-point rounding.
 const gap=h<300?28:34
 const height=h-gap-(w<600?21:14)
 if(detail){
   // On phones wrap the strips to a second row, so the five-metre crop
   // can still include the entire figure in each opening.
   const n=items.length
   const count=n>2&&width/n<(height-gap)*.19&&height>300?2:1
   const cols=Math.ceil(n/count),pane=width/cols
   const ppm=Math.max(.01,Math.min((height/count-gap-8)/5,(pane-5)/.85))
   const step=ppm*5+gap+8
   const rows=[]
   for(let i=0;i<count;i++){
     const entries=items.slice(i*cols,(i+1)*cols)
     const base=(height-count*step)/2+(i+1)*step-5
     rows.push({entries,base,mid,pane:width/entries.length,top:5,bottom:0})
   }
   return {rows,ppm,tilt,left,width,height,mid}
 }
 for(const m of items){
   m.top=0
   for(let j=0;j<m.rings.length;j++)if(m.rings[j]){
     m.top=Math.max(m.top,(j+1)/m.rings.length*m.height*c+m.rings[j]*s)
   }
   m.bottom=(m.radius+1.5)*s
 }
 function row(entries){
   const first=entries[0],last=entries[entries.length-1]
   const a=first.x-first.radius,b=last.x+last.radius
   const top=Math.max(...entries.map(m=>m.top)),bottom=Math.max(...entries.map(m=>m.bottom))
   return {entries,top,bottom,centre:(a+b)/2,span:b-a}
 }
 function fit(rows){
   const rise=rows.reduce((sum,m)=>sum+m.top+m.bottom,0)
   const span=Math.max(...rows.map(m=>m.span))
   const ppm=Math.max(.01,Math.min(width/span,(height-gap*rows.length)/rise))
   let y=(height-rise*ppm-gap*rows.length)/2
   for(const r of rows){
     r.base=y+gap+r.top*ppm-3
     y=r.base+r.bottom*ppm+3
   }
   return {rows,ppm}
 }
 const single=fit([row(items)])
 let best=single
 // Two measured baselines use a portrait screen more efficiently than
 // one very small strip. Both rows always share exactly the same scale.
 if(h>w*.77&&items.length>2){
   for(let i=1;i<items.length;i++){
     const trial=fit([row(items.slice(0,i)),row(items.slice(i))])
     if(trial.ppm>single.ppm*1.18&&trial.ppm>best.ppm)best=trial
   }
 }
 const stacked=single.rows[0]
 if(best!==single)stacked.base=(height+gap+(stacked.top-stacked.bottom)*best.ppm)/2-3
 return {...best,tilt,left,width,height,mid,stacked}
}

export function comparisonGuide(room){
 const marks=room.querySelector('.comparison-marks')
 const rule=room.querySelector('.comparison-ruler')
 return ({left,width,height,tilt},rows,ppm,mode,overlap)=>{
   const detail=mode==='detail',plan=mode==='plan'
   const dy=plan?ppm:ppm*Math.cos(tilt)
   const compact=height<130
   const markerWidth=compact?10:19,markerHeight=compact?16:20
   const distance=interval(Math.min(66,width*.14)/ppm)
   rule.textContent=+(distance.toFixed(4))+' m'
   rule.style.width=distance*ppm+'px'
   const ticks=[],keys=[]
   for(let index=0;index<rows.length;index++){
     const r=rows[index],n=r.entries.length
     const step=detail?1:interval(Math.max(30,height/12)/dy)
     const end=rows[index+1],previous=rows[index-1]
     const upper=previous?Math.max(10,(previous.y+previous.bottom*ppm+r.y-r.top*ppm)/2):10
     const lower=end?Math.min(height,(r.y+r.bottom*ppm+end.y-end.top*ppm)/2):height
     const first=detail?0:Math.max(plan?-Infinity:0,Math.ceil((r.y-lower)/(step*dy)))
     const last=detail?5:Math.floor((r.y-upper)/(step*dy))
     for(let i=first;i<=last;i++){
       if(detail&&dy<20&&i!==0&&i!==5)continue
       const y=r.y-i*step*dy
       const value=+(i*step).toFixed(4)
       ticks.push(`<div style="top:${y.toFixed(2)}px;left:${left}px" class="comparison-tick ${!i?'datum':''}"><span>${value}${!i?' m':''}</span></div>`)
     }
     if(overlap)continue
     const placed=[]
     for(let i=0;i<n;i++){
       const m=r.entries[i]
       const x=detail?left+(i+.5)*r.pane:r.x+m.x*ppm
       const offset=detail?5:m.top
       let y=r.y-offset*ppm-5
       if(detail&&i)keys.push(`<i style="left:${left+i*r.pane}px;top:${r.y-ppm*5}px;height:${ppm*5}px"></i>`)
       if(x<8||x>room.clientWidth-8||y<16||y>height)continue
       for(const p of placed)if(Math.abs(p.x-x)<markerWidth&&Math.abs(p.y-y)<markerHeight)y=p.y-markerHeight
       placed.push({x,y})
       keys.push(`<span class="compare-number${compact?' compact':''}" data-label="${m.site.id}" style="left:${x}px;top:${y}px">${m.site.number}</span>`)
     }
   }
   marks.innerHTML=ticks.join('')+keys.join('')
 }
}
