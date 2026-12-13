import {sites as catalogue,figureId} from '../src/sites.js'
import * as T from 'three'
import {MeshoptEncoder as codec} from 'meshoptimizer/encoder'
import {existsSync,writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {bakeLight} from './occlusion.mjs'
import {contactMap} from './contact.mjs'
import {dress} from './arris.mjs'
import {plates} from './plates.mjs'

const out='public/models'
mkdirSync(out,{recursive:true})
await codec.ready
const instances=new Map()
function mat(kind,hex=0xffffff,period=2,opts={}){
 const key=JSON.stringify([kind,hex,period,opts])
 if(!instances.has(key)){
   const m=new T.MeshStandardMaterial({color:hex,...opts})
   m.userData={kind,period,opts}
   instances.set(key,m)
 }
 return instances.get(key)
}

function compile(group,name){
 const batches=new Map()
 group.updateMatrixWorld(true)
 const box=new T.Box3()
 group.traverseVisible(object=>{
    if(!object.isMesh)return
    const {geometry:g,material:m}=object
    if(Array.isArray(m)||!m.userData.kind)throw new Error('Unsupported material '+object.name)
    if(!g.attributes.normal)g.computeVertexNormals()
    const {kind,period,opts}=m.userData
    const key=JSON.stringify([kind,opts])
    if(!batches.has(key))batches.set(key,{kind,opts,pos:[],normal:[],uv:[],rgb:[],index:[]})
    const b=batches.get(key)
    const {position:p,uv,normal:n,color}=g.attributes
    const count=b.pos.length/3
    const matrix=object.matrixWorld,normalMatrix=new T.Matrix3().getNormalMatrix(matrix)
    const v=new T.Vector3(),norm=new T.Vector3(),tint=new T.Color()
    const mirrored=matrix.determinant()<0
    let uvScale
    if(g.type==='BoxGeometry'&&!g.userData.metric){
      const {width:w,height:h,depth:d}=g.parameters
      uvScale=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]
    }
    const append=(transform,normalTransform,tone,offset)=>{
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(transform)
        norm.fromBufferAttribute(n,i).applyNormalMatrix(normalTransform)
        box.expandByPoint(v)
        b.pos.push(v.x,v.y,v.z)
        b.normal.push(norm.x,norm.y,norm.z)
        const scale=uvScale?.[Math.floor(i/4)]
        b.uv.push((uv?uv.getX(i)*(scale?.[0]||1):v.x+v.z)/period,(uv?uv.getY(i)*(scale?.[1]||1):v.y)/period)
        tint.copy(tone)
        if(color)tint.multiply(new T.Color().fromBufferAttribute(color,i))
        b.rgb.push(tint.r,tint.g,tint.b)
      }
      const idx=g.index?.array
      for(let i=0;i<(idx?.length||p.count);i+=3){
        const A=idx?idx[i]:i,B=idx?idx[i+1]:i+1,C=idx?idx[i+2]:i+2
        b.index.push(offset+A,offset+(mirrored?C:B),offset+(mirrored?B:C))
      }
    }
    if(!object.isInstancedMesh)append(matrix,normalMatrix,m.color,count)
    else for(let i=0;i<object.count;i++){
      const a=new T.Matrix4(),c=new T.Color()
      object.getMatrixAt(i,a);a.premultiply(matrix)
      if(object.instanceColor)object.getColorAt(i,c)
      append(a,new T.Matrix3().getNormalMatrix(a),c.multiply(m.color),count+i*p.count)
    }
 })
 const list=[...batches.values()]
 dress(name,list)
 // A raised brick lip may extend a few millimetres beyond the rough block.
 if(name==='trowulan'||name==='gonbad')for(const b of list)for(let j=0;j<b.pos.length;j+=3)box.expandByPoint(new T.Vector3().fromArray(b.pos,j))
 for(const b of list){
    for(const key of ['pos','normal','uv','rgb','index']){
      if(!b[key].every(Number.isFinite))throw Error('Nonfinite '+key+' in '+b.kind)
      b[key]=key==='index'?new Uint32Array(b[key]):new Float32Array(b[key])
    }
    if(b.index.some(k=>k>=b.pos.length/3))throw Error('bad index')
 }
 return {list,box}
}
function pack(list,box,name){
 const size=box.getSize(new T.Vector3()),min=box.min
 const header={name,min:min.toArray(),size:size.toArray(),parts:[]}
 const blocks=[]
 for(const b of list){
   const {pos,uv,normal,rgb,kind,opts}=b
   const index=b.index.slice()
   const [remap,count]=codec.reorderMesh(index,true,true)
   // xyz uint16, uv int16 in tile units, normal int8, sRGB colour bytes
   const vertices=new Uint8Array(count*16)
   const u16=new Uint16Array(vertices.buffer)
   let lim=0
   for(let i=0;i<uv.length;i++)lim=Math.max(lim,Math.abs(uv[i]))
   const step=Math.min(8192,Math.floor(32767/Math.max(lim,1)))
   if(!step)throw Error('UV range too large')
   for(let j=0;j<remap.length;j++){
     const k=remap[j]
     if(k===0xffffffff) continue
     for(let i=0;i<3;i++){
       const v=j*3+i
       u16[k*8+i]=Math.round((pos[v]-header.min[i])/header.size[i]*65535)
       vertices[k*16+10+i]=Math.round(normal[v]*127)
       vertices[k*16+13+i]=Math.round(Math.max(0,Math.min(1,rgb[v]))**(1/2.2)*255)
     }
     u16[k*8+3]=Math.round(uv[j*2]*step)
     u16[k*8+4]=Math.round(uv[j*2+1]*step)
   }
   const a=codec.encodeVertexBuffer(vertices,count,16)
   const indices=codec.encodeIndexBuffer(new Uint8Array(index.buffer),index.length,4)
   header.parts.push({kind,opts,step,count,triangles:index.length/3,bytes:[a.length,indices.length]})
   blocks.push(a,indices)
 }
 const json=Buffer.from(JSON.stringify(header)+'\n')
 const result=gzipSync(Buffer.concat([json,...blocks]),{level:8})
 writeFileSync(out+'/'+name+'.bin',result)
 console.log(header.parts.length,'batches',header.parts.reduce((s,x)=>s+x.triangles,0),'triangles',result.length,'bytes',JSON.stringify(header.size.map(n=>+n.toFixed(3))))
}
const names=process.argv.length>2?process.argv.slice(2):new Set([...catalogue.map(s=>s.id),'lalibela-court','moscow-paint','miyakami','istanbul-537','istanbul-562',...catalogue.map(figureId)])
for(const name of names){
 console.time(name)
 const phase=/^istanbul-(537|562)$/.test(name)
 const file=phase?'istanbul':name==='person-reference'?'reference':name==='lalibela-court'?'lalibela':name==='miyakami'?'kyoto':name.startsWith('person-')?'people':name
 const {build}=await import('../src/models/'+file+'.js')
 const group=build({mat,variant:name})
 const {box,list}=compile(group,name)
 const extent=box.getSize(new T.Vector3()).length()
 bakeLight(list,extent,box.getCenter(new T.Vector3()),name==='giza'?28:52)
 pack(list,box,name)
 if(!phase&&name!=='moscow-paint')await contactMap(name,list,box)
 if(!phase&&name!=='moscow-paint'&&name!=='lalibela-court')await plates(name,list,box)
 console.timeEnd(name)
}
