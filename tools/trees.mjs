// Distant canopy cutouts. Render twigs and clusters of individually shaded leaves
// at build time, for use beyond the near field of the camera.
import {createCanvas} from '@napi-rs/canvas'
import {random} from '../src/models/masonry.js'
import sharp from 'sharp'
const rand=random(862)
const atlas=createCanvas(2048,2048),ctx=atlas.getContext('2d')
function leaf(x,y,rx,ry,color){
 ctx.fillStyle=color
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,rand()-.5,0,Math.PI*2);ctx.fill()
}
function branch(x,y,a,d,t){
 const mid=[x+Math.sin(a+.19)*d*.45,y-Math.cos(a+.19)*d*.45]
 const end=[x+Math.sin(a)*d,y-Math.cos(a)*d]
 ctx.lineCap='round';ctx.strokeStyle='#392f23';ctx.lineWidth=t
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...mid);ctx.lineTo(...end);ctx.stroke()
 ctx.lineWidth=t*.32;ctx.strokeStyle='#746048'
 ctx.beginPath();ctx.moveTo(x-t*.24,y);ctx.lineTo(mid[0]-t*.24,mid[1]);ctx.lineTo(end[0]-.24*t,end[1]);ctx.stroke()
 return end
}
function crown(x,y,rx,ry,brite,warm){
 const colors=[]
 for(let i=0;i<80;i++){
   const t=i/80+.1
   colors.push('rgb('+[Math.round((warm?136:107)*t),Math.round((warm?138:132)*t),Math.round(19+46*t)].join(',')+')')
 }
 const parts=[]
 for(let i=0;i<65;i++){
   const a=rand()*Math.PI*2,r=Math.sqrt(rand())
   const u=r*Math.cos(a),v=r*Math.sin(a)
   parts.push([x+rx*u,y+ry*v,brite-.23*v-.12*u+rand()*.22-.115])
 }
 for(const [u,v,b] of parts.sort((a,b)=>a[2]-b[2])){
   const h=ry*.31,w=rx*.34
   leaf(u,v,w*.8,h*.84,colors[Math.max(0,Math.round(b*30))])
   for(let i=0;i<112;i++){
     const a=rand()*Math.PI*2,r=Math.sqrt(rand())*1.29
     const x=r*Math.cos(a),y=r*Math.sin(a)
     const hue=Math.min(79,Math.max(0,Math.round((b-y*.17-x*.12+rand()*.29-.143)*75)))
     leaf(u+x*w,v+y*h,1.6+rand()*3.4,1.1+rand()*2.6,colors[hue])
   }
 }
}
for(let variant=0;variant<4;variant++){
 ctx.save()
 ctx.translate((variant%2)*1024,Math.floor(variant/2)*1024)
 ctx.beginPath();ctx.rect(0,0,1024,1024);ctx.clip()
 const tops=[]
 let x=516,y=1020
 const pine=variant===1,cypress=variant===2
 for(let i=0;i<13;i++){
   const t=i/13
   ;[x,y]=branch(x,y,(rand()-.5)*(pine?.56:.16),57,(1.09-t)*(pine?30:42))
   if(i<(pine?4:cypress?1:3))continue
   for(let j=0;j<4;j++){
     const sign=j%2?1:-1
     const spread=cypress?87:pine?280:280
     const length=spread*(.54+.48*rand())*(1-Math.pow(t,5))
     const [bx,by]=branch(x,y,sign*(.92+rand()*.66),length,(1.16-t)*16)
     for(let k=0;k<3;k++){
        const [ex,ey]=branch(bx,by,sign*(rand()*2.45-1),cypress?28:54,5)
        const size=cypress?43:pine?100:84
        tops.push([ex,ey,size*(.51+rand()*.51),size*(pine?.24+rand()*.19:.71+rand()*.35),.19+rand()*.34+t*.26,variant===3])
     }
   }
 }
 for(const args of tops.sort((a,b)=>a[4]-b[4]))crown(...args)
 ctx.restore()
}
await sharp(atlas.toBuffer('image/png')).webp({quality:80,alphaQuality:85}).toFile('public/textures/trees.webp')
