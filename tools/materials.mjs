// Compile the linear-light sky probes and tiled surfaces into bounded web assets.
import {readFileSync,writeFileSync} from 'node:fs'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {FloatType} from 'three'
import sharp from 'sharp'

const sources={
  stone:'sandstone_cracks',marble:'marble_rock_01',wood:'fine_grained_wood',plaster:'grey_plaster',
  trail:'grass_path_2',sand:'sandy_gravel',paving:'red_sandstone_pavement',
  grass:'sparse_grass',ashlar:'white_sandstone_blocks_02',
  clear:'qwantani_afternoon_puresky',clouds:'kloofendal_38d_partly_cloudy_puresky',sunset:'qwantani_sunset_puresky'
}
const credits=[]
for(const [name,source] of Object.entries(sources)){
 const sky=source.endsWith('puresky')
 const {authors,name:title}=JSON.parse(readFileSync('.cache/'+(sky?'sky':'textures')+'.json'))[source]
 credits.push([name,title,Object.keys(authors).join(', '),'https://polyhaven.com/a/'+source])
 const file='public/textures/'+name
 if(sky){
   const raw=readFileSync('.cache/'+source+'.hdr')
   const {height,width,data}=new HDRLoader().setDataType(FloatType).parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
   const h=height/2+16, skyPixels=Buffer.alloc(width*h*3)
   const exposure={clear:3.35,clouds:1.85,sunset:.56}[name]
   for(let i=0;i<width*h;i++){
     for(let c=0;c<3;c++){
       let v=Math.max(0,data[4*i+c]*exposure)
       // log highlight rolloff. Bake LDR plate for display, not direct illumination.
       const tone=v<.64?v:.64+.36*(1-Math.exp(-2.77*(v-.64)))
       skyPixels[3*i+c]=Math.min(255,Math.round(255*tone**(1/2.2)))
     }
   }
   await sharp(skyPixels,{raw:{height:h,width,channels:3}}).webp({quality:90}).toFile(file+'.webp')
   continue
 }
 for(const [suffix,s] of [['Diffuse',''],['nor_gl','-n']]){
   const sourceMap=sharp('.cache/'+source+'-'+suffix+'.jpg')
   const {data,info}=await sourceMap.removeAlpha().raw().toBuffer({resolveWithObject:true})
   if(!s && ['stone','marble','wood','plaster','ashlar'].includes(name)){
     const mean=data.reduce((s,n)=>s+n,0)/data.length
     const contrast={stone:1.14,marble:.28,wood:1.4,plaster:.95,ashlar:1.42}[name]
     for(let i=0;i<data.length;i+=3){
       const gray=(data[i]+data[i+1]+data[i+2])/3
       for(let j=0;j<3;j++)data[i+j]=Math.max(20,Math.min(255,222+contrast*(gray-mean)+.4*(data[i+j]-gray)))
     }
   }
   await sharp(data,{raw:info}).webp({quality:s?84:87,smartSubsample:true}).toFile(file+s+'.webp')
 }
}
writeFileSync('src/data/credits.js','export default '+JSON.stringify(credits,null,2)+'\n')
