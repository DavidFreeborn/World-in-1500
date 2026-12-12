// Optional, offline preparation of the pieces needed by src/models/people.js.
// The prepared data and maps are versioned. No network access during baking.
//
// Source geometry: MakeHuman hm08, CC0. See the licence for bundled assets at
// https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md
// Original artists and rights holders include Manuel Bastioni, Joel Palmius,
// Jonas Hauquier and Data Collection AB. Only the head, arm and lower leg
// patches and a small number of adult shape targets are retained.
//
// To rebuild, put the following original files in qa/people/ and run this file.
// https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data
//   3dobjs/base.obj and targets/macrodetails/{names below}.target
// https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html
//   skins/young_caucasian_male/young_lightskinned_male_diffuse.png -> young_caucasian_male.png
//   skins/middleage_asian_male/middleage_lightskinned_male_diffuse2.png -> middleage_asian_male.png
// Geometry names below are those used by MakeHuman. The mixes and poses describe
// fictional individuals, and are not estimates of the features of any population.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import sharp from 'sharp'
import {Vector3 as V,Matrix4} from 'three'

const input='qa/people/',dest='public/textures/'
const read=(name)=>readFileSync(input+name,'utf8').split(/\r?\n/)
const p=[],t=[],groups={}
let group
for (const line of read('base.obj')){
  const [k,...a]=line.split(/\s+/)
  if (k==='v') p.push(new V(...a.map(Number)))
  if (k==='vt') t.push(a.map(Number))
  if (k==='g') group=groups[a[0]]??=[]
  if (k==='f') group.push(a.map(ref=>ref.split('/').map(x=>x-1)))
}
const variants=[
 'caucasian-male-young','asian-male-young','african-male-young',
 'caucasian-male-old','asian-male-old','universal-male-young-maxmuscle-averageweight'
]
const morphs=variants.map(name=>{
  const offsets=new Map()
  for (const line of read(name+'.target')){
    if (!/^\d/.test(line)) continue
    const [k,x,y,z]=line.trim().split(/\s+/).map(Number)
    offsets.set(k,new V(x,y,z))
  }
  return offsets
})
function blend(mix){
  return p.map((v,i)=>{
    const cur=v.clone()
    mix.forEach((w,j)=>{const d=morphs[j].get(i);if(d&&w)cur.addScaledVector(d,w)})
    return cur
  })
}
const centre=(v,list)=>list.reduce((a,[i])=>a.add(v[i]),new V()).divideScalar(list.length)
const joint=(v,key)=>centre(v,groups['joint-'+key].flat())
const neutral=blend([1,0,0,0,0,.26])
const eye=joint(neutral,'l-eye')
const pick=fn=>{
 const index=new Map(),vertices=[],quads=[]
 for(const poly of groups.body){
   const c=centre(neutral,poly),u=t[poly[0][1]]
   if (!fn(c,u)) continue
   quads.push(...poly.map(([i,j])=>{
     if(!index.has(i)){
       index.set(i,vertices.length)
       vertices.push({i,uv:t[j]})
     }
     return index.get(i)
   }))
 }
 return {vertices,quads}
}
const quantise=v=>v.toArray().map(x=>Math.round(x*1e5))
const profiles={
  chichen:[.32,.52,.16,0,0],kyoto:[.12,.35,.03,.04,.46],
  delhi:[.52,.12,.21,.15,0],giza:[.27,.01,.31,.41,0],pisa:[.79,.05,.01,.15,0]
}
const selected=pick(({x,y},uv)=>y>eye.y-1.95&&Math.abs(x)<1.02&&uv[0]>.21&&!(uv[1]<.119&&uv[0]>.72))
const head={quads:selected.quads,positions:{},eyes:{},uv:selected.vertices.flatMap(({uv})=>uv.map(x=>Math.round(x*65535)))}
for(const [name,mix] of Object.entries(profiles)){
  const points=blend(mix)
  const e=joint(points,'l-eye')
  head.positions[name]=selected.vertices.flatMap(({i})=>{
    const v=points[i].clone()
    v.y-=e.y
    v.z+=.72-e.z
    return quantise(v.multiplyScalar(.098))
  })
  head.eyes[name]=quantise(new V(e.x,0,.72).multiplyScalar(.098))
}
const hand=joint(neutral,'l-hand')
const dir=joint(neutral,'l-finger-3-1').sub(hand).normalize()
const lateral=joint(neutral,'l-finger-2-1').sub(joint(neutral,'l-finger-5-1'))
const out=lateral.cross(dir).normalize(),forward=new V().crossVectors(dir,out)
const frame=new Matrix4().makeBasis(out,dir.clone().negate(),forward).transpose()
const local=v=>v.clone().sub(hand).applyMatrix4(frame).multiplyScalar(.097)
const leg=pick(({x,y})=>x>0&&y<.16)
const arm=pick(({x,y})=>x>1.68&&y>1.12&&y<6.35)
const ankle=joint(neutral,'l-ankle'),knee=joint(neutral,'l-knee')
const sole=Math.min(...leg.vertices.map(({i})=>neutral[i].y))
const data={
 head,
 arm:{quads:arm.quads,positions:arm.vertices.flatMap(({i})=>quantise(local(neutral[i]))),
      elbow:quantise(local(joint(neutral,'l-elbow'))),shoulder:quantise(local(joint(neutral,'l-shoulder')))},
 leg:{quads:leg.quads,positions:leg.vertices.flatMap(({i})=>{
   const p=neutral[i].clone()
   p.x-=ankle.x+(knee.x-ankle.x)*Math.max(0,(p.y-ankle.y)/(knee.y-ankle.y))
   p.y-=sole
   p.z-=ankle.z
   return quantise(p.multiplyScalar(.097))
 })}
}
const clamp=x=>Math.min(255,Math.max(0,Math.round(x)))
const srgb=(a)=>a.map(x=>clamp(x))
let seed=978645
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
async function texture(name,w,h,colour,height,gain){
 const nx=Buffer.alloc(w*h*3)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=(x,y)=>height[(x+w)%w+(y+h)%h*w]
   const dx=(a(x-1,y)-a(x+1,y))*gain
   const dy=(a(x,y+1)-a(x,y-1))*gain
   const z=127/Math.hypot(1,dx,dy),i=(y*w+x)*3
   nx[i]=clamp(128+dx*z);nx[i+1]=clamp(128+dy*z);nx[i+2]=clamp(128+z)
 }
 const encode=(pixels,suffix,quality)=>sharp(pixels,{raw:{width:w,height:h,channels:3}}).webp({quality,effort:5}).toFile(dest+name+suffix+'.webp')
 await encode(colour,'',87)
 await encode(nx,'-n',77)
}
// Crop to the face, retaining the original UV projection. Beyond the face
// the model uses per-vertex colour, including the skin of the hands and feet.
for (const age of ['young','older']){
 const name=age==='young'?'young_caucasian_male':'middleage_asian_male'
 const source=await sharp(input+name+'.png').removeAlpha().raw().toBuffer()
 const w=560,h=1072,L=1488,Y=516
 const pixels=Buffer.alloc(w*h*3),height=new Float32Array(w*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,j=(2048*(Y+y)+L+x)*3
    const noise=rand()+rand()-1
    const strength=t=>Math.max(0,Math.min(1,t))**2*(3-2*Math.max(0,Math.min(1,t)))
    const fade=Math.min(strength((x-89)/95),strength((w-x)/65),strength((y-155)/124),strength((h-y-155)/124))
    // The rest of the head uses the same untextured edge colour.
    for(let k=0;k<3;k++){
      const base=[227,183,153][k]
      pixels[i*3+k]=clamp(base+fade*(source[j+k]+noise*5-base))
    }
    height[i]=pixels[i*3+1]+noise*4.2
 }
 // Texture painting in the UV island: individual hairs, light at the outer
 // ends of the brows. The vertical axis of the face runs along the image x.
 for(const s of [-1,1]){
   const g=(x,y)=>Math.exp(-x*x-y*y)
   for(let k=0;k<500;k++){
     const u=rand(),a=rand()-.5,b=rand()
     const t=1-2*Math.abs(u-.55)
     const X=204-7*u-7*Math.sin(Math.PI*u)+Math.max(0,u-.66)*44+(7+6*t)*a
     const C=544
     const Y0=C-s*(24+98*u)
     for(let l=0;l<14;l++){
       const j=l/14
       const x=Math.round(X-j*(3+7*b-12*u)+.5*Math.sin(j*4))
       const y=Math.round(Y0-s*j*(6+6*b))
       const at=y*w+x
       const v=(.108+.15*b)*(1-.8*j*j)*g(a*.7,.72*(u-.4))
       for(let c=0;c<3;c++)pixels[at*3+c]=clamp(pixels[at*3+c]*(1-v)+[46,33,27][c]*v)
       height[at]+=v*6
     }
   }
 }
 await texture('visitor-'+age,w,h,pixels,height,.009)
 if(age==='young') {
    const colour=([u,v])=>{
       const i=(Math.floor((1-v)*2048)*2048+Math.floor(u*2048))*3
       return srgb([source[i],source[i+1],source[i+2]])
    }
    for(const [part,src] of [[data.arm,arm],[data.leg,leg],[head,selected]]) part.rgb=src.vertices.flatMap(({uv})=>colour(uv))
 }
}
writeFileSync('src/models/people-parts.json.gz',gzipSync(JSON.stringify(data),{level:9}))
// Seamless, slightly irregular yarns. A diagonal 2/2 weave catches the light
// at the scale of the cloth, independent of the geometry of the folds.
{
 const w=384,h=w
 const pixels=Buffer.alloc(w*w*3),height=new Float32Array(w*w)
 const yarn=Array.from({length:96},()=>rand()-.5)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=w*y+x
   const a=x/4+.071*Math.sin(y*Math.PI/48)+.025*rand()
   const b=y/4+.048*Math.cos(x*Math.PI/96)+.02*rand()
   const warp=Math.sin((a+b)*Math.PI/2)>0
   const k=warp?a:b
   const depth=.65*Math.cos(2*Math.PI*k)+.15*Math.sin(Math.PI*(a+b))+.45*(rand()-.5)
   const grain=yarn[(Math.floor(k+.5)+96)%96]*10
   const n=rand()+rand()-1,shade=clamp(239+depth*14+grain+n*16)
   pixels.fill(shade,i*3,i*3+3)
   height[i]=depth+.09*n
 }
 await texture('twill',w,h,pixels,height,.26)
}
