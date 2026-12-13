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
 const blades=[],colours=[],normals=[]
 for(let i=0;i<21100;i++){
   const x0=rand()*253-126,z0=rand()*253-127
   if(H(Math.floor(x0),Math.floor(z0))>29.7||H(Math.floor(x0),Math.floor(z0))<.1||wave(x0,z0)<-.6)continue
   const tint=col.setHex(0x778345).lerp(new T.Color(0xc7aa64),rand())
   const len=.066+rand()**2*.205
   for(let k=0;k<5;k++){
     const x=x0+.5*rand(),z=z0+.5*rand(),a=Math.floor(x),b=Math.floor(z)
     const u=x-a,v=z-b
     const y=(H(a,b)*(1-u)+H(a+1,b)*u)*(1-v)+(H(a,b+1)*(1-u)+H(a+1,b+1)*u)*v
     const t=rand()*6.28,w=.015+rand()*.016,d=Math.cos(t)*w,f=Math.sin(t)*w
     blades.push(x-d,y-.025,z-f,x+d,y-.025,z+f,x+f*3+.045,y+len*(.63+rand()*.46),z-d*3)
     for(const bright of [.62,.65,1.18]){
       colours.push(tint.r*bright,tint.g*bright,tint.b*bright)
       normals.push(.5*Math.cos(t),.866,.5*Math.sin(t))
     }
   }
 }
 const g=new T.BufferGeometry()
 for(const [key,data] of [['position',blades],['normal',normals],['color',colours]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
 land.add(new T.Mesh(g,mat('plain',0xffffff,1,{side:T.DoubleSide})))
 return land
}
