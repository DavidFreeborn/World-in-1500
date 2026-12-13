// Offline preparation of the additional MakeHuman hm08 face shapes.
// Same topology as tools/people-assets.mjs. Put the seven new CC0 targets
// listed in extra in qa/figures/ and the other inputs in qa/people/.
// Source https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data/targets/macrodetails
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {Vector3, Matrix4} from 'three'

const extra=['asian-female-young','caucasian-female-young','african-female-young',
  'asian-female-old','caucasian-female-old','african-female-old','african-male-old']
const read=path=>readFileSync(path,'utf8').split(/\r?\n/)
const p=[],t=[],groups={}
let group
for(const line of read('qa/people/base.obj')){
  const [k,...a]=line.split(/\s+/)
  if(k==='v')p.push(new Vector3(...a.map(Number)))
  if(k==='vt')t.push(a.map(Number))
  if(k==='g')group=groups[a[0]]??=[]
  if(k==='f')group.push(a.map(pair=>pair.split('/').map(i=>i-1)))
}
function shape(name,weight=1){
  const folder=extra.includes(name)?'qa/figures/':'qa/people/'
  const copy=p.map(v=>v.clone())
  for(const line of read(folder+name+'.target')){
    if(!/^\d/.test(line))continue
    const [i,x,y,z]=line.split(/\s+/).map(Number)
    copy[i].addScaledVector(new Vector3(x,y,z),weight)
  }
  return copy
}
const neutral=shape('caucasian-male-young')
shape('universal-male-young-maxmuscle-averageweight',.26).forEach((v,i)=>neutral[i].add(v.sub(p[i])))
const centre=(v,list)=>list.reduce((a,[i])=>a.add(v[i]),new Vector3()).divideScalar(list.length)
const eye=points=>centre(points,groups['joint-l-eye'].flat())
const line=eye(neutral).y-1.95
const vertices=new Set()
for(const poly of groups.body){
   const c=centre(neutral,poly),u=t[poly[0][1]]
   if(c.y>line&&Math.abs(c.x)<1.02&&u[0]>.21&&!(u[1]<.119&&u[0]>.72)){
     for(const [i] of poly)vertices.add(i)
   }
}
const base=JSON.parse(gunzipSync(readFileSync(new URL('people-parts.json.gz',import.meta.url))))
if(vertices.size*3!==base.head.positions.giza.length)throw Error('Incompatible base topology')
const raw={eyes:{},positions:{}}
const quantise=point=>point.toArray().map(n=>Math.round(n*9800))
for(const name of extra){
  const points=shape(name),e=eye(points)
  raw.eyes[name]=quantise(new Vector3(e.x,0,.72))
  raw.positions[name]=[...vertices].flatMap(i=>quantise(points[i].clone().sub(new Vector3(0,e.y,e.z-.72))))
}
// Keep the torso, hands and both arms as a single connected surface. A
// shared set of coordinates at the shoulder avoids any gap when posing.
const joint=k=>centre(neutral,groups['joint-l-'+k].flat())
const hand=joint('hand')
const dir=joint('finger-3-1').sub(hand).normalize()
const lateral=joint('finger-2-1').sub(joint('finger-5-1'))
const out=lateral.cross(dir).normalize(),forward=new Vector3().crossVectors(dir,out)
const frame=new Matrix4().makeBasis(out,dir.clone().negate(),forward).transpose()
const upper=raw.upper={positions:[],arm:[],quads:[]}
const index=new Map()
for(const poly of groups.body){
  const c=centre(neutral,poly)
  if(c.y<.412||c.y>6.946)continue
  for(const [i] of poly){
    if(!index.has(i)){
      index.set(i,index.size)
      const v=neutral[i].clone()
      upper.positions.push(...v.toArray().map(x=>Math.round(x*9700)))
      v.x=Math.abs(v.x)
      upper.arm.push(...v.sub(hand).applyMatrix4(frame).toArray().map(x=>Math.round(x*9700)))
    }
    upper.quads.push(index.get(i))
  }
}
writeFileSync(new URL('adult-parts.json.gz',import.meta.url),gzipSync(JSON.stringify(raw),{level:9}))
