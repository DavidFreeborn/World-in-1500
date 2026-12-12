import * as T from 'three'
import {random} from '../models/masonry.js'

// The three royal bases use Petrie's offsets in inches (chapter XIII).
// The course data for Khufu do not apply to the other pyramids. Their
// distant profiles are approximate. See research/settings.md.
export function giza({batch,block,part,terrain}){
 const rand=random(772)
 const course=new T.BoxGeometry(1,1,1)
 const stone=()=>[0xc4a67e,0xc8ad89,0xc6a686,0xcdad89,0xc7ac8e][Math.floor(rand()*5)]
 function pyramid(x,z,datum,width,rise,standing,n,third){
   const h=standing/n
   batch(x,z,0,()=>{
      block(0,-2.1,0,width+.06,4.199,width+.06,0xab8c67)
      for(let i=0;i<n;i++){
         const y=i*h,r=width*.5*(1-y/rise)
         const smooth=!third&&y>109
         const cap=third&&y<15
         const upper=Math.max(.05,r-(smooth?h*width*.5/rise:.09))
         const color=smooth?0xefe0c5:cap?(rand()<.45?0x946856:0xa57361):stone()
         const g=new T.CylinderGeometry(upper*Math.SQRT2,r*Math.SQRT2,h+.005,4)
         // Leave an irregular notch in the north face of the third pyramid.
         // Shorten only the central portion of the affected courses.
         if(third&&y>5&&y<49){
           const gap=Math.min(.38*r,1.38+2.56*Math.sin((y-5)*Math.PI/44)+rand()*.93)
           const d=gap*(.81+.33*rand())
           block(0,y+h/2,-d/2,2*r,h+.007,2*r-d,color)
           for(const s of [-1,1])block(s*(gap+r)*.5,y+h/2,r-d/2,r-gap,h+.008,d,color)
         }else part(g,0,y+h/2,0,1,1,1,color,Math.PI/4)
         // Uneven edges along the surviving mantle.
         if(!third&&Math.abs(y-109)<5.5)for(let j=0;j<32;j++){
            const a=(j%4)*Math.PI/2,u=(rand()-.5)*(2*r-2.5)
            const col=rand()<.68?0xe9d9b8:0xc6ad89
            block(Math.cos(a)*u+Math.sin(a)*r,y+h*.52,Math.cos(a)*r-Math.sin(a)*u,1+rand()*2,h*.88,.11+rand()*.43,col,a)
         }
      }
   },datum)
 }
 pyramid(334.41,-353.86,6,215.25,143.5,136.4,146,false)
 pyramid(574.45,-739.19,8.5,104.6,66.45,61,76,true)

 // Subsidiary pyramids in the Eastern Cemetery. Widths and gaps follow
 // Hawass, sections I.3.1–3. The survivors' broken edges are illustrative.
 for(const [x,z,w,h] of [[-200.92,-39,49.5,11],[-200.92,-98.25,49,16],[-205,-149.67,46.25,21]]){
    batch(x,z,0,()=>{
       const n=Math.ceil(h/.79)
       for(let i=0;i<n;i++){
          const y=i*h/n,r=w*.5-.806*y
          block(0,i?y+h/(2*n):h/(2*n)-1.63,0,2*r,i?h/n+.009:3.26+h/n-.02,2*r,stone())
          for(let j=0;j<4;j++){
             const a=j*Math.PI*.5
             for(let k=0;k<6;k++){
                const u=(rand()-.5)*2*(r-.8)
                const v=r+.25*rand()
                part(course,Math.cos(a)*u+Math.sin(a)*v,y+.26,Math.cos(a)*v-Math.sin(a)*u,1.68,.48+rand()*.53,.41+rand(),stone(),a,rand()*.18,rand()*.16)
             }
          }
       }
    },terrain(x,z))
 }

 // Low mastabas, partly buried, with broken facing blocks. Individual
 // footprints and the amount of wind-blown sand are schematic.
 for(const side of [-1,1]){
   batch(side*184,0,0,()=>{
     for(let i=0;i<6;i++)for(let j=0;j<9;j++){
       const x=side*(i*23-12)+rand()*3,z=(j-4)*26+rand()*6
       const X=x+side*184
       if(side===-1&&(X> -231&&z<4||X> -180||z>44)||rand()<.21)continue
       const h=1+4.82*rand()**1.4,floor=terrain(X,z)
       const w=9+rand()*9,d=13+rand()*9
       const n=Math.ceil(h/.65)
       for(let k=0;k<n;k++){
         block(x+rand()*.19,k===0?floor-1.7:floor-.55+h*k/n,z+rand()*.22,w-k*.29,k===0?3.79:h/n+.031,d-k*.31,rand()<.4?0xa48a6d:0xb79c7d)
       }
       for(let k=0;k<29;k++){
         const a=rand()*Math.PI*2,span=1+rand()**2*.82,r=.17+rand()**2*.9
         const px=x+Math.sin(a)*span*w*.56,pz=z+Math.cos(a)*span*d*.56
         block(px,terrain(px+side*184,pz)-r*.1,pz,1.47*r,r,1.27*r,stone(),rand()*2,rand()*.73,rand()*.59)
       }
     }
   })
 }
}
