import {profile} from '../src/models/sanchi.js'
import {random} from '../src/models/masonry.js'

// Keep the stairs, gateways, railing and remnants of plaster from the bake.
// At chart scale individual rubble joints shrink below one pixel. Fit a
// continuous surface through the same profile so they cannot open into gaps.
export function shell(vertices,indices,header){
 const {height,terrace}=profile,rand=random(1819)
 const u=new Uint16Array(vertices.buffer)
 const read=(i,d)=>u[i*8+d]*header.size[d]/65535+header.min[d]
 const drum=profile.at(terrace)+1.753+.2*terrace
 function onWall(i){
   const y=read(i,1),r=Math.hypot(read(i,0),read(i,2))
   return y<=terrace+.001&&Math.abs(r-(drum-.2*y))<.055||
     y>=terrace-.001&&y<=height+.001&&Math.abs(r-profile.at(y))<.055
 }
 const idx=[]
 for(let i=0;i<indices.length;i+=3){
   const a=indices[i],b=indices[i+1],c=indices[i+2]
   if(!onWall(a)||!onWall(b)||!onWall(c))idx.push(a,b,c)
 }
 const scatter=idx.length
 const out=[],n=144
 function surface(bottom,top,count,radius){
   for(let i=0;i<=count;i++){
     const y=bottom+(top-bottom)*i/count
     const r=radius(y)+.012
     const slope=(radius(y-.001)-radius(y+.001))/.002
     const f=127/Math.hypot(1,slope)
     const tint=.965+rand()*.075
     const start=(vertices.length+out.length)/16
     for(let j=0;j<n;j++){
       const angle=2*Math.PI*j/n
       const x=Math.sin(angle),z=Math.cos(angle)
       for(const [d,v] of [x*r,y,z*r].entries()){
         const q=Math.round((v-header.min[d])*65535/header.size[d])
         out.push(q&255,q>>8)
       }
       const tone=tint*(.91+rand()*.18)
       out.push(0,0,0,0,...[x,slope,z].map(v=>Math.round(v*f)),...[132,110,100].map(v=>Math.round(v*tone)))
       if(i){
         const a=start+j,b=start+(j+1)%n
         idx.push(a-n,b-n,b,b,a,a-n)
       }
     }
   }
 }
 surface(.007,terrace,12,y=>drum-.2*y)
 surface(terrace,height,32,y=>profile.at(y))
 const data=new Uint8Array(vertices.length+out.length)
 data.set(vertices);data.set(out,vertices.length)
 return {vertices:data,indices:new Uint32Array(idx),scatter}
}
