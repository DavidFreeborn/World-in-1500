function interval(min){
 const size=10**Math.floor(Math.log10(min))
 return Number(([1,2,2.5,5,10].find(n=>size*n>=min)*size).toPrecision(6))
}

// Reserve the width and height of every possible horizontal rotation.
// The only things that can change the scale are choosing a different view,
// resizing the window, changing the selection or deliberately zooming.
export function layout(w,h,items,mode){
 const topView=mode==='plan'
 const tilt=topView?Math.PI/2:mode==='3d'?Math.PI/14:0
 const c=Math.cos(tilt),s=Math.sin(tilt)
 const left=w>=730?59:39,right=w>=730?27:9
 const width=Math.max(1,w-left-right),mid=left+width/2
 const gap=h<300?23:w<600?31:42
 const height=Math.max(30,h-(w<600?49:53))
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
 // Test ordered partitions. For any proposed scale, keep the least
 // vertical space needed for each prefix and the start of its final row.
 function fit(ppm){
   const sums=[0],ends=[]
   for(let i=1;i<=items.length;i++){
     sums[i]=Infinity
     const last=items[i-1]
     let top=0,bottom=0
     for(let j=i-1;j>=0;j--){
       const first=items[j]
       if((last.x+last.radius-first.x+first.radius)*ppm>width)break
       top=Math.max(top,first.top)
       bottom=Math.max(bottom,first.bottom)
       const candidate=sums[j]+gap+(top+bottom)*ppm
       if(candidate<sums[i]){sums[i]=candidate;ends[i]=j}
     }
   }
   if(sums.at(-1)>height)return
   const rows=[]
   for(let i=items.length;i>0;i=ends[i])rows.unshift(row(items.slice(ends[i],i)))
   let y=(height-sums.at(-1))/2
   for(const r of rows){
     r.base=y+r.top*ppm+6
     y=r.base+r.bottom*ppm+gap-6
   }
   return rows
 }
 const stacked=row(items)
 let lo=0,hi=width/(2*Math.max(...items.map(m=>m.radius)))
 for(let i=0;i<22;i++){
   const mid=(lo+hi)/2
   if(fit(mid))lo=mid
   else hi=mid
 }
 const ppm=lo||Math.max(.0001,Math.min(width/stacked.span,Math.max(2,height-4)/(stacked.top+stacked.bottom)))
 stacked.base=(height+(stacked.top-stacked.bottom)*ppm)/2
 return {rows:fit(ppm)??[stacked],ppm,tilt,left,width,height,mid,stacked}
}

const shortNames={marrakesh:'Kutubiyya',trowulan:'Bajang',wudang:'Wudang',gonbad:'Gonbad',zimbabwe:'Zimbabwe',tonga:'Tongatapu',nanmadol:'Nan Madol',chichen:'Chichén',raqchi:'Raqchi'}

export function comparisonGuide(room){
 const marks=room.querySelector('.comparison-marks')
 const rule=room.querySelector('.comparison-ruler')
 return ({left,width,height,tilt},rows,ppm,mode,overlap)=>{
   const plan=mode==='plan'
   const dy=plan?ppm:ppm*Math.cos(tilt)
   const distance=interval(Math.min(66,width*.14)/ppm)
   rule.textContent=+(distance.toFixed(4))+' m'
   rule.style.width=distance*ppm+'px'
   const ticks=[],keys=[]
   for(let index=0;index<rows.length;index++){
     const r=rows[index],n=r.entries.length
     const step=interval(Math.max(30,height/12)/dy)
     const end=rows[index+1],previous=rows[index-1]
     const upper=previous?Math.max(10,previous.y+previous.bottom*ppm+(width<630?22:35)):10
     const lower=end?Math.min(height,(r.y+r.bottom*ppm+end.y-end.top*ppm)/2):height
     const first=Math.max(plan?-Infinity:0,Math.ceil((r.y-lower)/(step*dy)))
     const last=Math.floor((r.y-upper)/(step*dy))
     for(let i=first;i<=last;i++){
       const y=r.y-i*step*dy
       const value=+(i*step).toFixed(4)
       ticks.push(`<div style="top:${y.toFixed(2)}px;left:${left}px" class="comparison-tick ${!i?'datum':''}"><span>${value}${!i?' m':''}</span></div>`)
     }
     if(overlap)continue
     // Place labels along the actual projected base. Never stretch
     // small buildings to make the corresponding text fit.
     const y=r.y+r.bottom*ppm+5
     const compact=width<630
     const points=r.entries.map(m=>r.x+m.x*ppm)
     let prev=left-12
     for(let i=0;i<n;i++){
       const {site}=r.entries[i],x=points[i]
       if(x<left-6||x>left+width+4||y<0||y>height+6)continue
       const next=i===n-1?left+width+12:(x+points[i+1])/2
       const label=shortNames[site.id]||site.place
       const size=compact?11:12
       const visible=site.name.length*size*.56<next-prev-12?site.name:label
       const wide=visible.length*size*.54+6
       if(wide>next-prev||height<138)continue
       const pos=Math.min(next-wide/2,Math.max(prev+wide/2,x))
       if(Math.abs(pos-x)>Math.max(wide*.38,10))continue
       prev=pos+wide/2+2
       keys.push('<span class="chart-name" data-label="'+site.id+'" style="left:'+pos+'px;top:'+y+'px;font-size:'+size+'px">'+visible+(compact||height<250?'':'<small>'+site.height+' m</small>')+'</span>')
     }
   }
   marks.innerHTML=ticks.join('')+keys.join('')
 }
}
