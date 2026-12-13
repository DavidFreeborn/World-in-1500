// Separate the colour of a stone from the microrelief on a cut face.
// Keep scanner normals in OpenGL orientation throughout.
import sharp from 'sharp'
import {readFileSync,writeFileSync} from 'node:fs'
const file=(source,type)=>'.cache/'+source+'-'+type+'-2k.jpg'
const encode=(name,data,size,channels,quality)=>sharp(data,{raw:{width:size,height:size,channels}})
  .webp({quality,effort:5,smartSubsample:true}).toFile('public/textures/'+name+'.webp')
const clamp=x=>Math.max(0,Math.min(255,Math.round(x)))
const sources=[
 // output, CC0 scan, texels, colour contrast, relief contrast, value
 ['granite','rock_face_04',1024,.52,.65,218],
 ['cutstone','sandstone_cracks',1024,.61,.65,227],
 ['fired','clay_floor_001',1024,.73,1,226],
 ['earthwork','clay_floor_001',1536,1.03,1.27,219],
 ['enamel','white_plaster_rough_01',768,.23,.58,241],
 ['stone','sandstone_cracks',1280,.91,.93,222]
]
for(const [name,source,size,contrast,power,level] of sources){
 const albedo=sharp(file(source,'Diffuse')).resize(size,size).greyscale()
 const luminance=await albedo.clone().raw().toBuffer()
 const average=await albedo.clone().blur(19).raw().toBuffer()
 const normal=await sharp(file(source,'nor_gl')).resize(size,size).removeAlpha().raw().toBuffer()
 const mean=luminance.reduce((n,x)=>n+x,0)/luminance.length
 for(let i=0;i<luminance.length;i++){
   luminance[i]=clamp(level+contrast*(luminance[i]-.63*average[i]-.37*mean))
   let x=(normal[3*i]-127.5)*power/127.5,y=(normal[3*i+1]-127.5)*power/127.5
   const z=Math.max(.25,normal[3*i+2]/127.5-1),scale=127.5/Math.hypot(x,y,z)
   normal[3*i]=clamp(127.5+x*scale)
   normal[3*i+1]=clamp(127.5+y*scale)
   normal[3*i+2]=clamp(127.5+z*scale)
 }
 await encode(name,luminance,size,1,82)
 await encode(name+'-n',normal,size,3,83)
}
// Height, not screen noise. Fine plaster pores and larger stone chips are
// filtered independently, then added in object metres at runtime.
const n=2048,micro=Buffer.alloc(n*n,128)
for(const [source,amount,radius] of [['white_plaster_rough_01',1.3,4],['sandstone_cracks',1.12,12]]){
 const h=sharp(file(source,'Displacement')).resize(n,n).greyscale()
 const a=await h.clone().raw().toBuffer(),b=await h.clone().blur(radius).raw().toBuffer()
 for(let i=0;i<micro.length;i++)micro[i]=clamp(micro[i]+amount*(a[i]-b[i]))
}
await encode('micro',micro,n,1,74)
const details=JSON.parse(readFileSync('.cache/textures.json'))
const credits=['clay_floor_001','white_plaster_rough_01'].map(k=>[k,details[k].name,Object.keys(details[k].authors).join(', '),'https://polyhaven.com/a/'+k])
writeFileSync('src/data/detailCredits.js','export default '+JSON.stringify(credits,null,2)+'\n')
