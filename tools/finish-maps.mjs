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
 ['bark','bark_brown_02',1536,1.46,1.1,227],
 ['meadow','withered_grass',1536,1.12,.97,180],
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
// Compact layers of photographed earth at three scales. The unbroken
// trowel marks remain visible between pockets of crazing and grit.
const grey=async(name,type='Diffuse')=>sharp(file(name,type)).resize(n,n).greyscale().raw().toBuffer()
const base=await grey('clay_plaster'),cracks=await grey('mud_cracked_dry_03')
const pits=await grey('brown_mud_dry')
const avg=async a=>sharp(a,{raw:{width:n,height:n,channels:1}}).blur(32).greyscale().raw().toBuffer()
const meanC=await avg(cracks),meanB=await avg(base),meanP=await avg(pits)
const relief=Buffer.alloc(n*n*3),clay=Buffer.alloc(n*n)
const p=(x,y)=>clay[(y&2047)*n+(x&2047)]
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const i=y*n+x
 const mask=clamp(132+7*(base[i]-74)-2*(meanP[i]-75))/255
 const k=(y*5%n)*n+x*5%n
 clay[i]=clamp(218+(base[i]-meanB[i])*2.43+.91*(meanB[i]-75)
    +(.21+1.13*mask)*(cracks[i]-meanC[i])+(.54-.21*mask)*(pits[k]-meanP[k]))
}
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const i=y*n+x
 const dx=(p(x-1,y)-p(x+1,y))*.0074+(p(x-3,y)-p(x+3,y))*.004
 const dy=(p(x,y+1)-p(x,y-1))*.0074+(p(x,y+3)-p(x,y-3))*.004
 const scale=127/Math.hypot(dx,dy,1)
 relief[3*i]=clamp(128+dx*scale)
 relief[3*i+1]=clamp(128+dy*scale)
 relief[3*i+2]=clamp(128+scale)
}
await encode('earthwork',clay,n,1,88)
await encode('earthwork-n',relief,n,3,82)
const details=JSON.parse(readFileSync('.cache/textures.json'))
const credits=['clay_floor_001','white_plaster_rough_01','bark_brown_02','clay_plaster','mud_cracked_dry_03','brown_mud_dry'].map(k=>[k,details[k].name,Object.keys(details[k].authors).join(', '),'https://polyhaven.com/a/'+k])
writeFileSync('src/data/detailCredits.js','export default '+JSON.stringify(credits,null,2)+'\n')
