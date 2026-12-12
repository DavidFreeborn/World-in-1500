// A smoothed georeferenced height field for the middle distance.
// Mapzen Terrarium. Source attribution and limitations in research/terrain.md.
import fs from 'node:fs'
import sharp from 'sharp'
import {sites} from '../src/sites.js'

const root='.cache/relief/'
fs.mkdirSync(root,{recursive:true})
const pi=Math.PI
const zoom=12,size=256*2**zoom
const get=async(x,y)=>{
 const tile=zoom+'-'+x+'-'+y+'.png',path=root+tile
 if(!fs.existsSync(path)){
   const url='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+zoom+'/'+x+'/'+y+'.png'
   const response=await fetch(url,{signal:AbortSignal.timeout(20000)})
   if(!response.ok)throw Error(url+' '+response.status)
   fs.writeFileSync(path,Buffer.from(await response.arrayBuffer()))
 }
 const rgb=await sharp(path).removeAlpha().raw().toBuffer()
 return Float32Array.from({length:65536},(_,k)=>rgb[3*k]*256+rgb[3*k+1]+rgb[3*k+2]/256-32768)
}
for(const {coords:[lon,lat],id} of sites){
 const cos=Math.cos(lat*pi/180),pixels=size/(40075016.686*cos)
 const x0=(lon+180)/360*size-.5,y0=size*(.5-Math.asinh(Math.tan(lat*pi/180))/(2*pi))-.5
 const grid=new Map(),key=(i,j)=>(i<<16)+j
 const r=128,step=32,margin=10+step*r*pixels
 for(let j=Math.floor((y0-margin)/256);j<=Math.floor((y0+margin)/256);j++){
   for(let i=Math.floor((x0-margin)/256);i<=Math.floor((x0+margin)/256);i++){
     grid.set(key(i,j),await get(i,j))
   }
 }
 const sample=(x,y)=>grid.get(key(x>>8,y>>8))[(x&255)+(y&255)*256]
 const smooth=(x,y)=>{
   let n=0,w=0
   for(let v=Math.ceil(y-3);v<=Math.floor(y+3);v++)for(let u=Math.ceil(x-3);u<=Math.floor(x+3);u++){
     const k=Math.exp(-((u-x)**2+(v-y)**2)/2.8)
     n+=sample(u,v)*k;w+=k
   }
   return n/w
 }
 const data=[]
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)data.push(Math.round(4*smooth(x0+i*pixels*step,y0+j*pixels*step)))
 const at=(i,j)=>data[r*258+i+j*257]/4
 console.log(id,grid.size,'tiles, range',Math.min(...data)/4,Math.max(...data)/4,'m')
 for(const j of [-24,-8,-4,0,4,8,24])console.log([-24,-8,-4,0,4,8,24].map(i=>at(i,j)).join(' '))
 fs.writeFileSync('public/models/'+id+'-relief.bin',Buffer.from(new Int16Array(data).buffer))
}
