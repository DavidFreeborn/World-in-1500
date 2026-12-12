// Tileable noise with a long tail, for tint variation and water marks.
import sharp from 'sharp'
import {random} from '../src/models/masonry.js'
const r=random(829)
const n=768
const f=new Float32Array(n*n)
const samples=Float32Array.from({length:n*n},()=>r()*2-1)
const mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>t*t*(3-2*t)
for(let period=3;period<=n;period*=2){
 const step=period/n
 for(let y=0;y<n;y++){
   const v=y*step,j=Math.floor(v),k=(j+1)%period
   for(let x=0;x<n;x++){
     const u=x*step,i=Math.floor(u),l=(i+1)%period,t=smooth(u-i)
     const noise=mix(mix(samples[j*period+i],samples[j*period+l],t),
       mix(samples[k*period+i],samples[k*period+l],t),smooth(v-j))
     f[y*n+x]+=noise*(3/period)**.38
   }
 }
}
const data=Buffer.from(f.map(x=>Math.max(0,Math.min(255,130+69*x))))
await sharp(data,{raw:{width:n,height:n,channels:1}}).webp({quality:82}).toFile('public/textures/patina.webp')
