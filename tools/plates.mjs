// Orthographic prints. Project the same vertices used by the viewer, at a
// constant metre scale. A plan is a roof view, not a ground footprint.
import * as T from 'three'
import sharp from 'sharp'
import fs from 'node:fs'
const out='public/plates'
fs.mkdirSync(out,{recursive:true})

async function plate(batches,name,mode,angle,elevation,res){
 const d=new T.Vector3(Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation))
 const right=new T.Vector3(Math.cos(angle),0,-Math.sin(angle))
 const up=new T.Vector3().crossVectors(d,right)
 const light=new T.Vector3(-.72,.7,.47).normalize()
 const lo=[Infinity,Infinity],hi=[-Infinity,-Infinity]
 for(const b of batches){
   // For UV atlases the tint is painted into the scan, not the mesh.
   // Approximate its mean tone for these small untextured etchings.
   const tint=b.kind==='jerusalem'?({'.59':[.23,.25,.26],'.46':[.59,.36,.13],'.65':[.73,.70,.63]})[String(b.opts.roughness).replace(/^0/,'')]:null
   const v=new T.Vector3()
   b.plate=new Float32Array(b.pos.length)
   b.pixels=new Float32Array(b.pos.length)
   for(let i=0;i<b.pos.length;i+=3){
     v.fromArray(b.pos,i)
     const x=v.dot(right), y=-v.dot(up)
     b.plate.set([x,y,v.dot(d)],i)
     lo[0]=Math.min(lo[0],x);lo[1]=Math.min(lo[1],y)
     hi[0]=Math.max(hi[0],x);hi[1]=Math.max(hi[1],y)
     const n=v.fromArray(b.normal,i)
     const intensity=(.52+.21*n.y+.99*Math.max(n.dot(light),0))*(b.kind==='gold'?1.4:1)
     for(let j=i;j<i+3;j++)b.pixels[j]=Math.pow(Math.max(0,b.rgb[j]*(tint?.[j%3]??1))*intensity,.48)*249
   }
 }
 if(mode==='front')hi[1]=0
 if(mode==='base'){
   lo[0]=Math.max(-13,lo[0]);hi[0]=Math.min(13,hi[0])
   lo[1]=-5;hi[1]=0
 }
 const width=hi[0]-lo[0],height=hi[1]-lo[1]
 const sc=res*2/Math.max(width,height)
 const w=Math.ceil(width*sc),h=Math.ceil(height*sc)
 const depth=new Float32Array(w*h).fill(-Infinity)
 const rgba=new Uint8ClampedArray(w*h*4)
 for(const b of batches){
   const {plate:p,index:t,pixels:c}=b
   for(let i=0;i<p.length;i+=3){
     p[i]=(p[i]-lo[0])*sc-.5;p[i+1]=(p[i+1]-lo[1])*sc-.5
   }
   for(let k=0;k<t.length;k+=3){
     const A=t[k]*3,B=t[k+1]*3,C=t[k+2]*3
     const x=p[A],y=p[A+1],z=p[A+2],bx=p[B],by=p[B+1],cx=p[C],cy=p[C+1]
     let u=bx-x,v=by-y,s=cx-x,a=cy-y
     const det=u*a-v*s
     if(Math.abs(det)<1e-6)continue
     const x0=Math.max(0,Math.ceil(Math.min(x,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(x,bx,cx)))
     const y0=Math.max(0,Math.ceil(Math.min(y,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(y,by,cy)))
     u/=det;v/=det;s/=det;a/=det
     for(let py=y0;py<=y1;py++){
       let f=(x0-x)*a-(py-y)*s,g=(py-y)*u-(x0-x)*v
       for(let px=x0,i=py*w+x0;px<=x1;px++,i++,f+=a,g-=v){
         if(f<0||g<0||f+g>1)continue
         const r=1-f-g, value=z*r+p[B+2]*f+p[C+2]*g
         if(depth[i]>=value)continue
         depth[i]=value
         for(let j=0;j<3;j++)rgba[4*i+j]=c[A+j]*r+c[B+j]*f+c[C+j]*g
         rgba[i*4+3]=255
       }
     }
   }
 }
 let seed=203
 for(let i=0;i<depth.length;i++){
   if(rgba[i*4+3]===0)continue
   const delta=Math.max(Math.abs(depth[i]-depth[i-1]),Math.abs(depth[i]-depth[i-w]))*sc
   const edge=delta>4?.65:delta>2?.85:1
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const grain=9*(seed/4294967296-.5)
   const hatch=((i%w+Math.floor(i/w)*2)%8===0?-.18:.025)
   for(let j=0;j<3;j++){
      const value=rgba[4*i+j]
      rgba[4*i+j]=mode==='small'?Math.max(16,(value-108)*1.24+83+grain+(2-j)*7)*edge*(1+hatch):value*edge+grain
   }
 }
 await sharp(rgba,{raw:{width:w,height:h,channels:4}}).resize({width:res,height:res,fit:'inside'}).webp({quality:90,alphaQuality:95}).toFile(out+'/'+name+'-'+mode+'.webp')
 return {width,height,left:lo[0],top:lo[1]}
}
export async function plates(name,list){
 const meta={}
 meta.front=await plate(list,name,'front',0,0,name.startsWith('person-')?420:1152)
 if(!name.startsWith('person-'))meta.plan=await plate(list,name,'plan',0,Math.PI/2,800)
 if(!name.startsWith('person-'))meta.base=await plate(list,name,'base',0,0,2240)
 const a={lalibela:.64,tonga:-.31,jerusalem:.21,kyoto:-.44,miyakami:-.44,chichen:-.57,giza:.55,delhi:.39,pisa:.36}[name]??0
 if(!name.startsWith('person-'))meta.small=await plate(list,name,'small',a,name==='lalibela'?.48:.19,400)
 fs.writeFileSync(out+'/'+name+'.json',JSON.stringify(meta))
}
