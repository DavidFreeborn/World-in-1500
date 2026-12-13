import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {random} from './masonry.js'

// Keep individual survey cells. Interpolate only the vegetation roots.
export function build({mat}){
 const bytes=gunzipSync(readFileSync(new URL('cahokia.u16.gz',import.meta.url)))
 const height=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
 const land=new T.Group(),rand=random(10493),s=291
 const geo=new T.BufferGeometry(),p=[],uv=[],rgb=[],idx=[]
 const col=new T.Color()
 const wave=(x,z)=>Math.sin(.17*x+.05*z)+.6*Math.sin(.14*z-.03*x)+.38*Math.cos(.31*x+.21*z)
 const H=(x,z)=>height[(z+145)*s+x+145]/100
 for(let z=-145;z<=145;z++)for(let x=-145;x<=145;x++){
   const y=H(x,z),j=p.length/3
   const slope=.5*Math.hypot(H(x+1,z)-H(x-1,z),H(x,z-1)-H(x,z+1))||0
   const patch=wave(x,z)
   const dry=T.MathUtils.clamp(.18+.8*slope+.16*patch+.12*rand(),0,1)
   col.setHex(0xf8fff0).lerp(new T.Color(0xffebb9),dry)
   p.push(x,y,z);uv.push(x,z);rgb.push(col.r,col.g,col.b)
   if(x===145||z===145)continue
   const a=y,b=H(x,z+1),c=H(x+1,z),d=H(x+1,z+1)
   if(Math.max(a,b,c,d)>.01)idx.push(j,j+s,j+1,j+1,j+s,j+s+1)
 }
 // Drop unused apron vertices before deriving the measured bounds.
 const active=new Set(idx)
 for(let i=0;i<p.length/3;i++)if(!active.has(i))p[i*3]=p[i*3+2]=0
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 land.add(new T.Mesh(geo,mat('grass_ground',0xffffff,2.51)))
 return land
}
