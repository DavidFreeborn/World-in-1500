// Bake the surface colours into a compact, UV-free copy for the comparison.
// The visitor sees the full-resolution geometry, maps and lighting at each site.
import sharp from 'sharp'
import {shell} from './stupa.mjs'
import {courses} from './pyramid.mjs'
import {MeshoptEncoder as encoder} from 'meshoptimizer/encoder'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'
import {MeshoptSimplifier as reducer} from 'meshoptimizer/simplifier'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {sites,figureId} from '../src/sites.js'
await Promise.all([encoder.ready,decoder.ready,reducer.ready])
mkdirSync('public/scale',{recursive:true})
const textures=new Map()
async function tone(kind){
 const key=({tile:'stone',lead:'enamel',byzantine:'fired'})[kind]??kind
 if(key==='plain'||key==='bronze')return null
 if(textures.has(key))return textures.get(key)
 const size=['delhi','jerusalem'].includes(key)?384:key.startsWith('visitor-')?96:1
 const data=await sharp('public/textures/'+key+'.webp').removeAlpha().resize(size,size,{fit:'fill'}).raw().toBuffer()
 const sample=(u,v)=>{
    const x=Math.floor((u-Math.floor(u))*size),y=size-1-Math.floor((v-Math.floor(v))*size)
    return (y*size+x)*3
 }
 const result={data,sample}
 textures.set(key,result)
 return result
}

for(const name of process.argv.length>2?process.argv.slice(2):new Set(sites.flatMap(s=>[s.id,figureId(s)]))){
 const raw=gunzipSync(readFileSync('public/models/'+name+'.bin'))
 let start=raw.indexOf(10)+1
 const header=JSON.parse(raw.subarray(0,start)),chunks=[]
 const total=header.parts.reduce((a,b)=>a+b.triangles,0)
 header.stride=12
 const goal=name.startsWith('person-')?2600:({kyoto:22600,jerusalem:25900,pisa:24000,delhi:22000,aksum:11600,
    giza:1700,tonga:8000,nanmadol:25000,raqchi:22500,sanchi:23600,kaifeng:23800}[name]??17900)
 for(const b of header.parts){
   let {count,triangles,bytes:[nv,ni]}=b
   let vertices=new Uint8Array(count*16),indices=new Uint32Array(triangles*3)
   decoder.decodeVertexBuffer(vertices,count,16,raw.subarray(start,start+nv))
   decoder.decodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4,raw.subarray(start+nv,start+nv+ni))
   start+=nv+ni
   let scatter
   if(name==='giza'||name==='sanchi'&&b.kind==='stone'){
     const chart=(name==='giza'?courses:shell)(vertices,indices,header)
     ;({vertices,indices,scatter}=chart)
     count=vertices.length/16
     triangles=scatter/3
   }
   const coordinates=new Float32Array(count*3),features=new Float32Array(count*6)
   const locked=new Uint8Array(count),fixed=new Set()
   const u16=new Uint16Array(vertices.buffer),i8=new Int8Array(vertices.buffer)
   for(let i=0;i<count;i++)for(let j=0;j<3;j++){
     const v=u16[i*8+j]
     coordinates[i*3+j]=v*header.size[j]/65535
     if(v===0||v===65535){
       const k=j*65536+v
       if(!fixed.has(k)){locked[i]=1;fixed.add(k)}
     }
     features[i*6+j]=i8[i*16+j+10]/127
     features[i*6+j+3]=vertices[i*16+j+13]/255
   }
   // Protect a face at each extreme, including small detached finials.
   for(let i=0;i<indices.length;i+=3){
     const a=indices[i],b=indices[i+1],c=indices[i+2]
     if(locked[a]===1||locked[b]===1||locked[c]===1){
       locked[a]=locked[b]=locked[c]=3
     }
   }
   const desired=name==='sanchi'&&b.kind==='plaster'?triangles:Math.min(triangles,Math.max(250,scatter?goal:Math.floor(triangles*goal/total)))
   const [simplified]=desired===triangles?[indices.subarray(0,scatter)]:reducer.simplifyWithAttributes(scatter?indices.subarray(0,scatter):indices,coordinates,3,features,6,[.001,.001,.001,.002,.002,.002],locked,desired*3,.005,['Permissive'])
   const index=scatter?new Uint32Array([...simplified,...indices.subarray(scatter)]):simplified
   const [remap,n]=encoder.reorderMesh(index,true,true)
   const small=new Uint8Array(n*12),signed=new Int16Array(vertices.buffer)
   const colour=await tone(b.kind)
   for(let i=0;i<count;i++)if(remap[i]!==0xffffffff){
     const offset=i*16,dst=remap[i]*12
     const q=colour?.sample(signed[8*i+3]/b.step,signed[8*i+4]/b.step)
     for(let j=0;j<6;j++)small[dst+j]=vertices[offset+j]
     for(let j=0;j<3;j++){
       const normal=i8[offset+10+j]
       small[dst+6+j]=Math.min(127,Math.round(normal/2)*2)
       const tint=vertices[offset+13+j]*(colour?colour.data[q+j]/255:1)
       small[dst+9+j]=Math.min(255,Math.round(tint/4)*4)
     }
   }
   const a=encoder.encodeVertexBuffer(small,n,12),c=encoder.encodeIndexBuffer(new Uint8Array(index.buffer),index.length,4)
   b.count=n;b.triangles=index.length/3;b.bytes=[a.length,c.length]
   chunks.push(a,c)
 }
 const data=gzipSync(Buffer.concat([Buffer.from(JSON.stringify(header)+'\n'),...chunks]),{level:8})
 writeFileSync('public/scale/'+name+'.bin',data)
 console.log(name,total,'→',header.parts.reduce((a,b)=>a+b.triangles,0),data.length)
}
