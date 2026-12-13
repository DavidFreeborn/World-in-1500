import {levels} from '../src/data/courses.js'
import {random} from '../src/models/masonry.js'

// Mesh simplification across the risers turns successive courses into long
// spurious diagonals. Build all 203 levels directly at chart scale. Keep
// the opening stones and a reduced sample of the rubble from the full bake.
export function courses(vertices,indices,header){
 const out=[],idx=[],rand=random(2589)
 const old=new Uint16Array(vertices.buffer)
 const read=(i,d)=>old[i*8+d]*header.size[d]/65535+header.min[d]
 const used=new Map()
 for(let i=0;i<indices.length;i+=3){
   const a=indices[i],b=indices[i+1],c=indices[i+2]
   const mid=d=>(read(a,d)+read(b,d)+read(c,d))/3
   const x=mid(0),y=mid(1),z=mid(2)
   const portal=z>92&&z<109.5&&((y>13&&y<23.3&&Math.abs(x+7.29)<5.6)||(y>6.9&&y<10&&Math.abs(x)<1.52))
   if(!portal&&!(y<1.25&&Math.max(Math.abs(x),Math.abs(z))>114.84))continue
   for(const k of [a,b,c]){
     if(!used.has(k)){
       used.set(k,out.length/16)
       out.push(...vertices.subarray(k*16,k*16+16))
     }
     idx.push(used.get(k))
   }
 }
 const scatter=idx.length
 const slope=115.17/146.59
 const radius=i=>i===203?0:115.17-levels[i]*slope-(i?1.04:.45)
 for(let side=0;side<4;side++){
   const sin=[0,1,0,-1][side],cos=[1,0,-1,0][side]
   function quad(points,up,tint){
     const n=out.length/16
     for(const [x,y,z] of points){
       const p=[cos*x+sin*z,y,cos*z-sin*x]
       for(let j=0;j<3;j++){
         const q=Math.round((p[j]-header.min[j])*65535/header.size[j])
         out.push(q&255,q>>8)
       }
       const a=up?52:115
       out.push(0,0,0,0,sin*a,up?116:54,cos*a,...[190,162,134].map(v=>Math.round(v*tint)))
     }
     idx.push(n,n+1,n+2,n,n+2,n+3)
   }
   for(let i=0;i<203;i++){
     const r=radius(i),t=radius(i+1),y=levels[i],Y=levels[i+1]
     const cut=side?null:i>=17&&i<29?[-12.47,-2.11,93.73]:i>=6&&i<9?[-1.29,1.29,107.78]:null
     const tint=.89+rand()*.135
     const wall=(a,b,z,v)=>quad([[a,y,z],[b,y,z],[b,Y,z],[a,Y,z]],false,v)
     for(const [a,b] of cut?[[-r,cut[0]],[cut[1],r]]:[[-r,r]]){
       const count=Math.max(1,Math.round((b-a)/25))
       let l=a
       for(let k=1;k<=count;k++){
         const x=k===count?b:a+(b-a)*(k+rand()*.5-.25)/count
         wall(l,x,r,tint*(.92+rand()*.12))
         l=x
       }
       quad([[a,Y,r],[b,Y,r],[b===r?t:b,Y,t],[a===-r?-t:a,Y,t]],true,tint)
     }
     if(cut)wall(...cut,.48)
   }
 }
 return {vertices:new Uint8Array(out),indices:new Uint32Array(idx),scatter}
}
