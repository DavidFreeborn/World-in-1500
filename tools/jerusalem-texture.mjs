// Run node tools/jerusalem-texture.mjs from the root. Hand-authored ornament.
// All patterns are analogies, no image samples or transcribed inscriptions.
// Pixel rectangles are mirrored in src/models/jerusalem.js.
import { createCanvas } from '@napi-rs/canvas'
import sharp from 'sharp'

const W=2048, canvas=createCanvas(W,W), g=canvas.getContext('2d')
const {PI,sin,cos,max,min,abs,floor,hypot,pow}=Math
let seed=156202
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const sat=u=>min(1,max(0,u))
const mix=(a,b,u)=>a+(b-a)*u
const smooth=u=>u*u*(3-2*u)
const noise=new Float32Array(1024*1024).map(()=>rand()-.5)
function n(x,y) {
 const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j)
 const a=(i&1023),b=((i+1)&1023),h=(j&1023)<<10,k=((j+1)&1023)<<10
 return mix(mix(noise[h+a],noise[h+b],u),mix(noise[k+a],noise[k+b],u),v)
}
function f(x,y) {
 return n(x,y)+.52*n(x*2.09-5,y*2+.37*x)+.28*n(x*3.86+y,4.3*y)+.14*n(x*8.4,y*7.6-2.3*x)+.07*n(x*14+6.8*y,y*18)
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function stroke(c,w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function paint(c,edge,weight){if(c){g.fillStyle=c;g.fill()}if(edge)stroke(edge,weight)}
function ellipse(x,y,w,h,c,edge,weight=4) {
 g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);paint(c,edge,weight)
}
function path(points,c,edge,w=5){
 g.beginPath();g.moveTo(...points[0])
 for(const p of points.slice(1))p.length===2?g.lineTo(...p):g.bezierCurveTo(...p)
 paint(c,edge,w)
}
function around(x,y,r,fn,sx=1,sy=sx) {
 g.save();g.translate(x,y);g.rotate(r);g.scale(sx,sy);fn();g.restore()
}
g.lineJoin='round'
g.lineCap='round'
const ink='#15222c',blue='#214570',viridian='#19504a',spring='#8aa869',
 mint='#6db295',gold='#e0ac54',cream='#ffe5a0',ruby='#883243',ivory='#fdf4d4'

function leaf(r,l,c) {
 around(0,0,r,()=>{
  path([[0,0],[-18,-31,-36,-56,11,-91],[6,-74,32,-47,0,0]],c,ink,5)
  path([[0,-3],[-12,-39,-8,-54,4,-73]],null,cream,5)
  path([[3,-14],[17,-43,7,-54,6,-61]],null,viridian,4)
 },l)
}
function fan(x,y,r,sz,k) {
 around(x,y,r,()=>{
  for(let i=-2;i<=2;i++)leaf(.61*i,1.25-.18*abs(i),(k+abs(i))%2?mint:spring)
  ellipse(0,0,18,18,cream,ink)
  ellipse(0,0,11,11,ruby,viridian)
  ellipse(-3,-4,4,4,ivory)
 },sz)
}
function rosette(x,y,R) {
 around(x,y,0,()=>{
  for(let i=0;i<8;i++)around(0,0,i*PI/4,()=>{
   ellipse(0,31,11,22,ivory,blue,5);ellipse(0,38,5,9,gold)
  })
  ellipse(0,0,20,20,cream,ink)
  ellipse(0,0,11,11,ruby)
 },R/56)
}
function vine(id) {
 const base=id?blue:viridian
 rect(-256,0,512,1152,gold)
 for(const h of [-1,1]){
  around(0,0,0,()=>{
   const d=[[0,997],[6,875,190,824,185,672],[177,559,48,555,40,649],[36,730,142,730,140,662],[139,630,110,623,102,638]]
   const t=[[141,789],[238,659,123,528,96,458],[60,364,156,345,169,392],[197,457,136,465,139,423]]
   const u=[[0,686],[16,537,221,534,191,293],[182,182,68,166,68,269],[68,330,138,324,126,274]]
   for(const l of [d,t,u]){
    path(l,null,ink,22);path(l,null,base,15);path(l,null,mint,6)
   }
   fan(90,821,-.93,.58,id);fan(176,645,.4,.52,id)
   fan(63,571,-.35,.59,id);fan(184,265,.31,.51,id)
   rosette(100,653,32);rosette(137,416,24);rosette(115,263,30)
   leafBorder()
  },h,1)
 }
 function leafBorder(){
  rect(231,0,25,1152,ink);rect(237,0,13,1152,blue)
  for(let k=8;k<1152;k+=22)ellipse(244,k,6,6,ivory)
 }
 path([[0,958],[0,142]],null,ink,20)
 path([[0,958],[0,142]],null,viridian,11)
 for(let j=0;j<3;j++)fan(0,[746,404,199][j],0,j===2?1.46:.85,id)
 rosette(0,302,38)
 for(let h of [-1,1]){
  path([[h*51,948],[h*214,834,h*168,1047,h*50,1018]],null,ink,28)
  path([[h*51,948],[h*214,834,h*168,1047,h*50,1018]],null,cream,14)
 }
 path([[-62,897],[62,897],[15,966,141,985,69,1040],[31,1063,53,1074,93,1099],[-93,1099],[-53,1074,-31,1063,-69,1040],[-141,985,-15,966,-62,897]],base,ink,8)
 for(const y of [894,917,981,1024,1064,1093]){
  const half=y<910?87:y<933?62:y<1044?83:y<1090?51:99
  rect(-half,y,half*2,13,ink);rect(-half+3,y+3,half*2-6,7,cream)
 }
 for(let i=-2;i<=2;i++)ellipse(i*31,1008,10,12,i%2?ivory:ruby,gold)
}
around(256,0,0,()=>vine(0))
// Late medieval visitors identified palms and olive trees. These are fresh
// compositions. Nothing here claims to reproduce a specific lost mosaic.
around(768,0,0,()=>{
 rect(-256,0,512,1152,gold)
 for(const h of [-1,1])around(0,0,0,()=>{
  rect(230,0,24,1152,ink);rect(237,0,13,1152,viridian)
  for(let i=0;i<52;i++)ellipse(244,11+22*i,6,6,cream)
  for(let j=0;j<3;j++){
   const y=1014-j*172
   const pts=[[0,y],[97,y+46,227,y-69,159,y-128],[112,y-166,54,y-108,78,y-77]]
   path(pts,null,ink,24);path(pts,null,viridian,16);path(pts,null,mint,5)
   fan(137,y-49,.89,.46,0);rosette(94,y-81,38)
  }
  fan(107,1038,.22,.87,1)
  ellipse(127,513,47,79,ink)
  for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++)ellipse(127+25*i,513+j*23,10,12,(i+j)%2?cream:ruby)
 },h,1)
 path([[-43,1061],[-9,860,-9,601,-24,356],[24,356],[9,601,9,860,43,1061],[-43,1061]],ink)
 for(let i=0;i<16;i++){
  const y=1024-42*i,w=31-i*.5
  path([[-w,y],[-w,y-32],[0,y-18],[w,y-32],[w,y],[0,y+18],[-w,y]],i%2?viridian:blue,cream,5)
 }
 for(let j=-4;j<=4;j++)around(0,404,j*.49,()=>{
  const L=[325,331,278,201,165][abs(j)]
  for(let h of [-1,1])for(let k=0;k<9;k++)around(0,-.09*L-k*L*.094,.68*h,()=>{
   path([[0,0],[h*26,-13,h*21,-31,h*13,-67],[h*5,-47,h*13,-13,0,0]],(k+j)%2?viridian:spring,ink,4)
  })
  path([[0,0],[0,-L]],null,ink,15)
  path([[0,0],[0,-L]],null,mint,6)
 })
 fan(0,428,0,.88,1)
 rosette(0,1071,55)
})
around(1792,1792,0,()=>{
 rect(-256,-256,512,512,gold)
 for(let i=0;i<6;i++)around(0,0,i*PI/3,()=>{
  const curve=[[0,-44],[147,-88,148,-213,42,-225],[-53,-237,-36,-116,12,-138]]
  path(curve,null,ink,22);path(curve,null,viridian,14);path(curve,null,mint,4)
  ellipse(15,-167,26,28,cream,ink);ellipse(16,-169,15,16,ruby)
  fan(47,-73,1.33,.47,i)
 })
 rosette(0,0,61)
})
for(let band=0;band<3;band++){
 around(0,1152+band*128,0,()=>{
  rect(0,0,W,128,ink)
  rect(0,8,W,112,[blue,viridian,gold][band])
  for(const y of [14,108])rect(0,y,W,6,cream)
  if(!band){
   for(let j=0;j<16;j++){
    const x=j*128+64
    path([[x-79,64],[x,20],[x+79,64],[x,108],[x-79,64]],null,mint,10)
    ellipse(x,64,31,31,cream,ink);ellipse(x,64,19,19,j%2?ruby:viridian,ink)
    ellipse(x-6,58,8,8,ivory)
   }
  }else if(band===1){
   for(let j=0;j<64;j++)ellipse(j*32+16,64,10,13,cream)
   for(let j=0;j<8;j++)rosette(j*256+128,64,52)
  }else{
   for(let j=0;j<16;j++){
    const x=j*128
    path([[x,68],[x+35,-18,x+94,146,x+128,68]],null,ink,17)
    path([[x,68],[x+35,-18,x+94,146,x+128,68]],null,spring,7)
    ellipse(x+46,80,16,18,viridian,ink);ellipse(x+88,46,16,18,blue,ink)
   }
  }
 })
}
// Height image for the hammered copper leaf. A central octagram, rosettes and chased rails.
const g8=v=>'rgb('+[v,v,v].join(',')+')'
rect(1024,0,512,1152,g8(75))
around(1280,576,0,()=>{
 for(const [w,h,l] of [[493,1133,14],[466,1106,5],[441,1080,7],[390,1029,14],[363,1000,5]]){
  g.strokeStyle=g8(207);g.lineWidth=l;g.strokeRect(-w/2,-h/2,w,h)
 }
 for(let i=-6;i<=6;i++)for(const j of [-1,1])ellipse(j*231,i*84,8,8,g8(239))
 for(let i=-18;i<=18;i++)for(const j of [-1,1])ellipse(j*207,i*28,9,9,g8(170))
 for(const y of [-324,0,324])around(0,y,0,()=>{
  for(let i=0;i<8;i++)around(0,0,i*PI/4,()=>{
   ellipse(0,88,22,49,g8(107),g8(183),6)
   ellipse(0,96,10,29,g8(155),g8(205),4)
   ellipse(0,49,9,14,g8(203))
   ellipse(0,146,8,8,g8(167))
   path([[-118,112],[0,143],[118,112]],null,g8(166),6)
  })
  ellipse(0,0,32,32,g8(134),g8(201),12)
  for(const d of [0,PI/4])around(0,0,d,()=>{
   const p=[[-103,-103],[-103,103],[103,103],[103,-103],[-103,-103]]
   path(p,null,g8(54),18);path(p,null,g8(189),11);path(p,null,g8(142),4)
  })
 })
})

const src=g.getImageData(0,0,W,W).data
const colour=Buffer.alloc(W*W*3),normal=Buffer.alloc(W*W*3),height=new Float32Array(W*W)
for(let y=0,i=0;y<W;y++)for(let x=0;x<W;x++,i++){
 let r,b,a,z
 if(y>=1536&&x<1536){
  // Book-match adjacent slabs in the model. Bend bedding lines around several faults.
  const X=x/90,Y=(y-1536)/87,s=Y-X*.7
  const fold=f(X*.5,Y*.57)*1.85+f(1+X*1.24,Y*1.3)*.32
  const line=f(X*.75,s*2+fold*2)+.29*f(X*4,Y*3.6)
  const cut=abs(line+.095)
  const dark=73*sat(1-cut*19)+24*sat(1-cut*6)+47*sat((line-.092)*3)
  const tone=215-dark+27*f(X*.57,Y*.74)+31*line+9*(rand()-.5)
  r=tone+3;a=tone;b=tone-9+.16*dark;z=.004*tone
 }else if(y<1152&&x>=1536){
  const u=x-1536,X=u/56,Y=y/90
  const grain=f(X,Y),rain=f(X*3.5,Y*.58),streak=f(X*11,Y*.56)
  const tone=131+grain*18+rain*20+streak*12+14*(rand()-.5)
  r=tone-9;a=tone+1;b=tone+7+9*grain;z=grain*4+rain*3+streak+rand()*.08
 }else if(y<1152&&x>=1024){
  const tone=src[i*4]/255
  const pat=f(x/45,y/63),green=sat((pat-.37)*3.9)
  const shade=tone*94+pat*20+19*(rand()-.5)
  r=121+shade-green*92;a=76+shade-green*39;b=28+shade-green*7
  z=6.2*tone+.3*rand()+.73*pat
 }else{
  const X=x/75,Y=y/64
  const pitch=3.52
  const vx=x+n(X*2,Y*3)*4.5+n(X*13,Y*9),vy=y+n(X*4,Y*3)*5+n(X*13,Y*13)
  const tx=floor(vx/pitch),ty=floor(vy/pitch)
  const h=noise[ty*1024+tx],k=noise[ty*1024+tx+394]
  const u=(vx/pitch)-tx,v=(vy/pitch)-ty
  const grout=sat(1-min(u,v,1-u,1-v)*6.3)
  const t=4*(max(0,min(2047,x+Math.round((.5-u)*pitch)))+W*max(0,min(2047,y+Math.round((.5-v)*pitch))))
  const crack=f(X,Y)
  const fade=sat((crack+.357+.28*k)*10)
  const sparkle=.994+.26*h+.112*k+.18*crack-.255*grout+rand()*.03
  const mortar=139+42*f(X*8,Y*5)+23*h
  r=mix(mortar+15,src[t],fade)*sparkle
  a=mix(mortar+3,src[t+1],fade)*sparkle
  b=mix(mortar-14,src[t+2],fade)*sparkle
  z=fade*(.54+.19*h+.27*k-.36*grout)+.14*rand()+.02*crack
 }
 colour[3*i]=Math.round(sat(r/255)*255)
 colour[3*i+1]=Math.round(sat(a/255)*255)
 colour[3*i+2]=Math.round(sat(b/255)*255)
 height[i]=z
}
for(let y=0,i=0;y<W;y++)for(let x=0;x<W;x++,i++){
 const nx=height[i-(x>0)]-height[i+(x<W-1)],ny=height[i+(y<W-1)*W]-height[i-(y>0)*W]
 const amp=127/hypot(1.65,nx,ny)
 normal[3*i]=Math.round(128+nx*amp)
 normal[3*i+1]=Math.round(128+ny*amp)
 normal[3*i+2]=Math.round(128+1.65*amp)
}
for(const [buffer,name,quality] of [[colour,'',84],[normal,'-n',66]]){
 const file='public/textures/jerusalem'+name+'.webp'
 const {size}=await sharp(buffer,{raw:{width:W,height:W,channels:3}}).webp({quality,effort:5}).toFile(file)
 console.log(file,size)
}
