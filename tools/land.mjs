// Site-specific masks in local metres. Their colours, traffic and wear
// reflect possible use, not surveyed historic surfaces.
import {terrainMaterials} from '../src/data/land.js'
import {random} from '../src/models/masonry.js'
import sharp from 'sharp'
import fs from 'node:fs'
const {max,min,abs,floor,hypot,sin}=Math
const clamp=t=>min(1,max(t,0))
const smooth=t=>t*t*(3-2*t)
const S=(x,a,b)=>smooth(clamp((x-a)/(b-a)))
const mix=(x,y,t)=>x+(y-x)*t
const rand=random(742)
const lut=Float32Array.from({length:1024*1024},()=>2*rand()-1)
const value=(i,j)=>lut[((i&1023)<<10)+(j&1023)]
function noise(x,y){
 const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j)
 return mix(mix(value(i,j),value(i+1,j),u),mix(value(i,j+1),value(i+1,j+1),u),v)
}
function f(x,y,n=5){
 let z=0,a=.65
 while(n--){
    z+=a*noise(x,y)
    const u=1.672*x-1.224*y+73.71
    y=1.224*x+1.672*y+38.7;x=u;a*=.58
 }
 return z
}
function segment(x,y,a,b,c,d){
 const u=c-a,v=d-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v))
 return hypot(x-a-t*u,y-b-t*v)
}
const box=(x,z,a,b,c,d)=>max(a-x,x-b,c-z,z-d)
function field(id,x,z){
 const eg=id==='giza'
 const s=eg?2.9:1
 const i=x/s,j=z/s
 const wave=f(i*.026+5,j*.026,4)
 const a=i+8.2*wave+2.6*f(i*.078,j*.078,4)
 const b=j+6.2*f(i*.019,j*.019)+3.8*f(i*.08,j*.08,4)
 const vein=f(.058*a,.054*b,5)
 const patch=f(.29*i+1.51*vein,.26*j+wave,4)
 const field=f(.0095*a,.0095*b)
 const h=max(abs(x),abs(z)),d=hypot(x,z)
 let dust,edge,pattern=.48+.22*wave+.15*patch+.13*field+.14*vein
 if(id==='pisa'){
    const w=.5*x+.8660254*z,n=-.8660254*x+.5*z
    const u=w+.56*patch+1.37*vein,v=n+.63*patch+1.47*wave
    const path=min(segment(u,v,6,3,44,5),segment(u,v,42,5,59,-1),segment(u,v,59,-1,141,0),segment(u,v,141,0,152,25),segment(u,v,119,28,179,28),segment(u,v,154,25,170,85),segment(u,v,154,39,118,81),segment(u,v,77,-2,63,-58),segment(u,v,84,-2,96,-54),segment(u,v,-11,-14,7,3),segment(u,v,174,28,208,16),segment(u,v,209,16,296,65))
    const worn=1-S(path+patch*.59+wave*.43,.12,2.78)
    const around=1-S(d+patch,8.12,10.32)
    const traffic=max(worn,around*.72)
    dust=clamp(.09+.18*vein+.16*wave+.23*patch+(.39+.17*patch+.21*field)*traffic)
    edge=clamp(.23+.32*wave+.42*field+.31*vein+.12*patch+.27*S(d,122,217))*(1-traffic)
 }else if(id==='chichen'){
    const out=min(box(x,z,-102,125,-90,129),box(x,z,94,249,7,173),
      box(x,z,-222,-92,41,101),box(x,z,-112,-82,-77,57))+11*vein+4*patch
    edge=S(out,-12,41)
    const flank=min(abs(abs(x)-27.6)+max(0,abs(z)-28),abs(abs(z)-27.6)+max(0,abs(x)-28))
    const cracks=1-S(abs(vein+.22*patch),0,.119)
    dust=clamp(.12+.28*patch+.34*vein+.21*wave+.26*cracks+.24*(1-S(flank,0,4))+.39*edge)
    pattern=clamp(.6+.35*patch+.28*field+.43*vein+.1*wave)
 }else if(id==='delhi'){
    const reach=min(box(x,z,-14,71,-17,98),box(x,z,-64,-9,-34,2),box(x,z,76,91,83,104),box(x,z,73,125,-70,23))
    const outside=S(reach+1.3*patch+.57*wave,-1.6,3.8)
    dust=clamp(.07+.09*patch+.14*vein+.11*wave+outside)
    edge=clamp(.37+.25*wave+.2*vein+.21*patch+.29*field)*outside
 }else if(id==='tonga'){
    dust=clamp(.19+.21*vein+.37*patch+.25*wave+.37*(1-S(d,1,4)))
    edge=clamp(.2+.28*wave+.37*field+.4*patch+.25*vein)
 }else if(id==='lalibela'){
    dust=clamp(.43+.21*vein+.3*patch+.3*wave)
    edge=clamp(.51+.21*wave+.42*field+.41*patch+.21*vein)*S(d,21,33)
 }else if(id==='kyoto'){
    dust=clamp(.43+.38*vein+.42*patch+.23*field+.28*wave)
    edge=clamp(.15+.25*wave+.33*field+.39*patch+.27*vein)
 }else{
    const saddle=f(.013*a,.038*b)
    const rip=1-S(abs(vein+.31*patch+.3*saddle),.043,.21)
    const scree=(1-S(h+2*vein+patch,115,130))*.48
    dust=clamp(.23+.36*patch+.28*saddle+.29*wave+.13*rip+scree)
    edge=clamp(.19+.43*vein+.27*patch+.32*field+.26*wave+.42*S(h,118,205))
    pattern=.57+.17*patch+.16*vein+.18*wave+.17*saddle+.23*field
 }
 return [dust,edge,pattern]
}
const credits=[]
const details=JSON.parse(fs.readFileSync('.cache/textures.json'))
const textures=new Set(Object.values(terrainMaterials).flatMap(config=>config.layers))
for(const name of textures){
 const {authors,name:title}=details[name]
 if(name==='grey_plaster')continue
 credits.push([name,title,Object.keys(authors).join(', '),'https://polyhaven.com/a/'+name])
 const normal=Object.values(terrainMaterials).some(({layers})=>layers[0]===name)
 for(const suffix of normal?['Diffuse','nor_gl']:['Diffuse']){
   const s=suffix==='Diffuse'?'':'-n'
   const size=normal?1024:896
   await sharp('.cache/'+name+'-'+suffix+'.jpg').resize(size).webp({quality:s?79:84}).toFile('public/textures/'+name+s+'.webp')
 }
}
fs.writeFileSync('src/data/groundCredits.js','export default '+JSON.stringify(credits,null,2)+'\n')
for(const [id,{span}] of Object.entries(terrainMaterials)){
 const size=id==='giza'||id==='chichen'?1280:1024
 const rgb=Buffer.alloc(size*size*3)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const result=field(id,((i+.5)/size-.5)*span,(.5-(j+.5)/size)*span)
   for(let c=0;c<3;c++)rgb[3*(j*size+i)+c]=Math.round(255*clamp(result[c]))
 }
 await sharp(rgb,{raw:{width:size,height:size,channels:3}}).webp({quality:88,smartSubsample:true}).toFile('public/textures/'+id+'-land.webp')
 console.log(id)
}
