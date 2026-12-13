// From the repository root: node tools/delhi-texture.mjs <path to NotoNaskhArabic[wght].ttf>
// This optional authoring step draws the local ornament and relief maps from scratch.
// The checked-in web textures do not need the font at run time.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import sharp from 'sharp'
import { existsSync } from 'node:fs'

const font = process.argv[2] || 'qa/delhi/NotoNaskhArabic.ttf'
if (!existsSync(font) || !GlobalFonts.registerFromPath(font, 'MinarNaskh')) {
  throw Error('Pass a local copy of Noto Naskh Arabic. See research/delhi.md.')
}

// Horizontal strips tile along the circumference. Each row is used by name in delhi.js.
const scaleAtlas=1.5
let W = 2048, H = 1952, startStone = 1072, endStone = 1536, endScript = 1696
const canvas = createCanvas(W*scaleAtlas,H*scaleAtlas), g = canvas.getContext('2d')
g.scale(scaleAtlas,scaleAtlas)
const {sin,cos,PI,abs,floor,hypot,min,max} = Math
let seed = 779
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
const grey = n => 'rgb(' + [n,n,n].join(',') + ')'
const background = 49
g.fillStyle = grey(background)
g.fillRect(0,0,W,H)
g.lineJoin = 'round'

function line(d,c=195,weight=5,close=false) {
  g.beginPath()
  g.moveTo(...d[0])
  for (const p of d.slice(1)) {
    if (p.length===2) g.lineTo(...p)
    if (p.length===4) g.quadraticCurveTo(...p)
    if (p.length===6) g.bezierCurveTo(...p)
  }
  if (close) g.closePath()
  g.strokeStyle = grey(c)
  g.lineWidth = weight
  g.stroke()
}
function dot(x,y,r,b=218) {
  g.beginPath()
  g.arc(x,y,r,0,2*PI)
  g.fillStyle = grey(b)
  g.fill()
}
function copy(x,y,turn,scale,f) {
  g.save()
  g.translate(x,y)
  g.rotate(turn)
  g.scale(scale,scale)
  f()
  g.restore()
}
function wheel(n,f) {
  for(let j=0;j<n;j++) copy(0,0,j*2*PI/n,1,f)
}
function lotus() {
  dot(0,0,60,174)
  dot(0,0,55,205)
  dot(0,0,50,48)
  wheel(12,()=>{
    line([[0,14],[13,24,10,42,0,49],[-10,38,-10,32,0,14]],171,4.5)
    line([[0,12],[0,37]],220,3.5)
    dot(0,39,2.6)
    dot(0,56,2.3,233)
  })
  dot(0,0,16)
  dot(0,0,11,93)
  dot(0,0,8,222)
}
function garland() {
  for(const [y,w,b] of [[34,11,151],[26,4.5,211],[17,5,174]]) {
    line([[-64,-36],[-32,y+39,32,y+39,64,-36]],b,w)
  }
  for(let i=-10;i<=10;i++) {
    const t=i/10
    dot(60*t,53-70*t*t,3.7,223)
  }
  line([[-42,-29],[0,5],[42,-29]],175,6)
  line([[-36,-18],[0,14],[36,-18]],210,4)
  copy(0,-18,0,.29,lotus)
  dot(0,20,5,215)
  line([[-64,-39],[64,-39]],217,4)
}
function braid() {
  for (const s of [1,-1]) {
    const d=[[-64,0],[0,s*69,64,0]]
    line(d,135,16)
    line(d,193,10)
  }
  for(const s of [-1,0,1]) {
    dot(s*31,0,14,135)
    dot(s*31,0,10,222)
    dot(s*31,0,5,168)
  }
}
function lace() {
  const p=[]
  for(let i=0;i<16;i++){
    const r=i%2?38:65
    p.push([r*cos(PI*i/8),r*sin(PI*i/8)])
  }
  line(p,183,7,true)
  wheel(8,()=>{
    line([[18,0],[47,0],[63,22],[93,22],[112,0]],143,6)
    line([[45,0],[65,-25],[89,-25],[111,0]],187,5)
    line([[49,0],[66,10],[76,0],[66,-10],[49,0]],215,2.7)
    line([[10,28],[22,22],[29,33],[31,15]],201,3)
    dot(55,0,3,218)
  })
  copy(0,0,0,.5,lotus)
}
function tendrils() {
  for(const side of [1,-1]) {
    g.save()
    g.scale(side,1)
    line([[0,57],[0,22,72,-3,62,-38],[59,-62,26,-66,22,-43],
      [17,-25,42,-14,46,-32],[47,-38,39,-45,36,-37]],176,8)
    line([[0,57],[7,24,72,0,62,-38]],210,3)
    line([[16,30],[38,-2,77,10,82,35],[85,59,60,65,52,46],[43,28,70,24,69,42]],179,7)
    line([[2,-47],[11,-71,25,-65,34,-68],[26,-59,17,-42,2,-47]],189,5)
    line([[8,57],[37,8,49,29,43,44],[38,56,20,54,26,43]],164,4.5)
    line([[15,54],[29,65,50,68,45,51],[35,55,25,54,15,54]],207,4)
    line([[31,-2],[67,-5,75,-44,52,-64],[86,-51,91,-11,49,1]],174,5)
    dot(22,-42,3,223)
    dot(69,42,4,222)
    dot(74,-23,3,225)
    g.restore()
  }
  copy(0,-16,0,.36,lotus)
  line([[0,71],[0,55],[-16,24],[0,9],[16,24],[0,55]],214,4)
}
for(let i=0;i<=16;i++){
  copy(i*128,64,0,1,lotus)
  copy(i*128,176,0,.97,braid)
  copy(i*128,272,0,.78,garland)
}
for(let i=0;i<=12;i++) copy(i*W/12,416,0,.95,lace)
for(let i=0;i<=10;i++) copy(i*W/10,592,0,1,tendrils)

// Selected unbroken portions from Page, The Qutb: Delhi, Appendix II(a), pp. 30–33.
// They describe rulers and their titles. Gaps and unattributed passages use distinct
// floral relief. Neither the letterforms nor their angular placement are facsimiles.
const texts = [
  ['مولى ملوك العرب والعجم اعدل السلاطين في العالم معز الدنيا والدين','الملوك والسلاطين باسط العدل والاحسان'],
  ['السلطان المعظم شاهنشاه الاعظم مالك رقاب الامم مولى ملوك العرب والعجم سلطان السلاطين في العالم غياث الدنيا والدين'],
  ['السلطان الاعظم شاهنشاه المعظم مالك رقاب الامم مفخر ملوك العرب والعجم','شمس الدنيا والدين غياث الاسلام والمسلمين تاج الملوك والسلاطين'],
  ['السلطان المعظم شاهنشاه الاعظم مالك رقاب الامم مولى ملوك العرب والعجم سلطان السلاطين في العالم','باسط العدل و الرأفة'],
  ['امر بهذه العمارة في ايام الدولة السلطان الاعظم شاهنشاه المعظم مالك رقاب الامم مولى ملوك الترك والعرب والعجم'],
  ['الراعي لعباد الله الحامي لبلاد الله','المنصور على الاعداء','سلطان البر والبحر','ابو المظفر محمد بن سام'],
  ['معز الاسلام والمسلمين محيي العدل في العالمين','شهاب الخلافة باسط الاحسان','الراعي لعباد الله محرز ممالك الدنيا']
]
g.direction='rtl'
g.font='60px MinarNaskh'
g.textAlign='center'
for(let i=0;i<texts.length;i++) {
  const base=i<5?672+i*80:endStone+(i-5)*80, spans=texts[i]
  const metrics=spans.map(s=>g.measureText(s))
  const total=metrics.reduce((sum,m)=>sum+m.width,0)
  const gap=74
  const scale=(W-spans.length*gap)/total
  let right=W-gap/2
  copy(0,base+40,0,.46,lotus)
  for(let j=0;j<spans.length;j++){
    const m=metrics[j], width=m.width*scale
    const ascent=m.actualBoundingBoxAscent, descent=m.actualBoundingBoxDescent
    const sy=65/(ascent+descent)
    copy(right+gap/2,base+40,0,.46,lotus)
    g.save()
    g.translate(right-width/2,base+40+(ascent-descent)*sy/2)
    g.scale(scale,sy)
    g.strokeStyle=grey(172)
    g.fillStyle=grey(221)
    g.lineWidth=2.68
    g.strokeText(spans[j],0,0)
    g.fillText(spans[j],0,0)
    g.restore()
    right-=width+gap
  }
}

// The stone courses have irregular lengths, thin sunken joints and a range of tones.
W*=scaleAtlas;H*=scaleAtlas;startStone*=scaleAtlas;endStone*=scaleAtlas;endScript*=scaleAtlas
const baseRGB = new Float32Array(W*H*3)
const relief = new Float32Array(W*H)
const field = g.getImageData(0,0,W,H).data
for(let i=0;i<endScript*W;i++){
  if(i>=startStone*W&&i<endStone*W)continue
  const value=field[i*4]/255
  relief[i]=value
  baseRGB[i*3]=baseRGB[i*3+1]=baseRGB[i*3+2]=117+146*value
}
const rows=10
let top=startStone
for(let j=0;j<rows;j++){
  const height=(j===rows-1 ? endStone : Math.round(startStone+(endStone-startStone)/rows*(j+1)+(random()-.5)*12))-top
  const offset=Math.floor(random()*W)
  const count=15+Math.floor(random()*7)
  let left=0
  for(let k=0;k<count;k++) {
    const right=k===count-1?W:Math.floor((k+1)*W/count+(random()-.5)*W/count*.68)
    const f=random()
    const tone=random()*.17+.805
    const light=f>.82?1.185:f<.18?.86:1
    const v=(random()-.5)*.13+.81
    for(let y=0;y<height;y++) for(let x=left;x<right;x++){
      const i=(top+y)*W+((offset+x)%W)
      const m=max(0,1-min(y+.5,x-left+.5,right-x-.5,height-y-.5)/(1.83*scaleAtlas))
      relief[i]=v-m*.39
      const a=tone*(1-m*.36)
      baseRGB[3*i]=245*a*light**.46
      baseRGB[3*i+1]=238*a*light**1.04
      baseRGB[3*i+2]=229*a*light**1.09
    }
    left=right
  }
  top+=height
}

// Disturb the cut edges a little and add mineral grain at several length scales.
const fractal=new Float32Array(W*H)
for(const s of [2,4,8,16,32,64,128]) {
  const stride=W/s+1
  const grid=Float32Array.from({length:stride*(Math.ceil(H/s)+1)},()=>random()-.5)
  for(let y=0;y<=H/s;y++) grid[y*stride+W/s]=grid[y*stride]
  const weight=s**.19
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const j=floor(y/s)*stride+floor(x/s)
    const u=(x%s)/s, v=(y%s)/s
    fractal[y*W+x]+=weight*((grid[j]*(1-u)+grid[j+1]*u)*(1-v)+(grid[j+stride]*(1-u)+grid[j+stride+1]*u)*v)
  }
}
const clip=x=>min(255,max(0,Math.round(x)))
const albedo=Buffer.alloc(W*H*3), normal=Buffer.alloc(W*H*3)
const sculpt=new Float32Array(W*H)
// The same CC0 sandstone as the rest of the atlas supplies mineral texture.
// Small variations give adjacent blocks different grain and erosion.
const grainMap = async suffix=>sharp('public/textures/stone'+suffix+'.webp')
  .removeAlpha().resize(1024,1024).raw().toBuffer()
const [stone,stoneNormal]=await Promise.all([grainMap(''),grainMap('-n')])
const grainPixel=(x,y)=>((x%1024)+(y%1024)*1024)*3
const isMasonry=y=>y>=startStone&&y<endStone
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x
  const m=isMasonry(y)
  const warp=m?.57:.255
  const j=max(0,min(W*H-1,i+Math.round(warp*fractal[(i+95175)%(W*H)])*W+Math.round(warp*fractal[i])))
  const grain=random()-.5
  const rough=grainPixel(x,y)
  const patina=8*fractal[i]+9*grain-8*max(0,abs(fractal[(i+3078)%(W*H)])-1)
    +(m?.77:.49)*(stone[rough+1]-222)
  const inclusion=m&&stone[rough+2]<183?-12:0
  for(let c=0;c<3;c++) albedo[i*3+c]=clip((y>=endScript?217:baseRGB[j*3+c])+patina+inclusion)
  sculpt[i]=.73*relief[i]+.27*relief[j]+.012*fractal[i]+.014*grain
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x
  const rough=grainPixel(x,y)
  const factor=isMasonry(y)||y>=endScript?.62:.21
  const dx=sculpt[x===0?i+W-1:i-1]-sculpt[x===W-1?i-W+1:i+1]+factor*(stoneNormal[rough]-128)/292
  const dy=sculpt[min(W*H-1,i+W)]-sculpt[max(0,i-W)]+factor*(stoneNormal[rough+1]-128)/292
  const dz=isMasonry(y)||y>=endScript?.392:.162
  const k=127/hypot(dx,dy,dz)
  normal[3*i]=clip(128+dx*k)
  normal[3*i+1]=clip(128+dy*k)
  normal[3*i+2]=clip(128+dz*k)
}
for(const [raw,suffix] of [[albedo,''],[normal,'-n']]){
  await sharp(raw,{raw:{width:W,height:H,channels:3}}).webp({quality:suffix?73:82,effort:5,smartSubsample:true})
    .toFile('public/textures/delhi'+suffix+'.webp')
}
