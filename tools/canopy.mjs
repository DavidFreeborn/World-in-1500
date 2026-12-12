// Prepare foliage coverage for distant tree belts from CC0 radiance probes.
// Use only the parts with a continuous natural horizon, above the undergrowth.
import sharp from 'sharp'
import {readFileSync} from 'node:fs'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {FloatType} from 'three'

const bound=x=>Math.min(1,Math.max(0,x))
const probes={grove:['epping_forest_02',.053,.573,1.45],open:['belfast_open_field',.014,.774,.97]}
for(const [name,[src,start,end,intensity]] of Object.entries(probes)){
 const raw=readFileSync('.cache/'+src+'.hdr')
 const {width,height,data}=new HDRLoader().setDataType(FloatType).parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
 const w=Math.floor(width*(end-start)),h=577,rgba=Buffer.alloc(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const xp=Math.floor(start*width+x)
   const yp=Math.round(height/2+(name==='open'?44:74)-(h-y))
   const k=4*(xp+yp*width)
   const j=4*(x+y*w)
   let r=data[k]*intensity,g=data[k+1]*intensity,b=data[k+2]*intensity
   const sky=bound((b-.27)*4.1)*bound((b/g-.71)*4.5)
   // Blend the margins into overlapping pieces of canopy.
   const edge=bound(9*Math.min(x,w-1-x)/w)
   // An overhanging branch enters the very top of the cropped forest
   // photograph from the side. Drop the disconnected tips above the horizon.
   const stray=name==='grove'&&x<w*.19&&y<h*.47
   const alpha=stray?0:bound(1-sky)*edge
   for(let i=0;i<3;i++){
      const v=[r,g,b][i]
      rgba[j+i]=Math.round(255*(v/(1+v))**.45)
   }
   rgba[j+3]=Math.round(alpha*255)
 }
 await sharp(rgba,{raw:{width:w,height:h,channels:4}}).webp({quality:87,alphaQuality:92}).toFile('public/textures/'+name+'.webp')
}
