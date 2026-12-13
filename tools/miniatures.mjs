// Reuse surveyed coordinates and the same PBR maps for the scale chart.
// Preserve position extrema, normals and colour seams. Only the comparison
// uses this coarser tessellation. The viewer loads the full surfaces.
import {MeshoptEncoder as encoder} from 'meshoptimizer/encoder'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'
import {MeshoptSimplifier as reducer} from 'meshoptimizer/simplifier'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {sites,figureId} from '../src/sites.js'
await Promise.all([encoder.ready,decoder.ready,reducer.ready])
mkdirSync('public/scale',{recursive:true})
for(const name of process.argv.length>2?process.argv.slice(2):new Set(sites.flatMap(s=>[s.id,figureId(s)]))){
 // The exposed pyramid courses need the full mesh even in the chart.
 if(name==='giza')continue
 const raw=gunzipSync(readFileSync('public/models/'+name+'.bin'))
 let start=raw.indexOf(10)+1
 const header=JSON.parse(raw.subarray(0,start)),chunks=[]
 const total=header.parts.reduce((a,b)=>a+b.triangles,0)
 const goal=name.startsWith('person-')?3500:44000
 for(const b of header.parts){
   const {count,triangles,bytes:[nv,ni]}=b
   const vertices=new Uint8Array(count*16),indices=new Uint32Array(triangles*3)
   decoder.decodeVertexBuffer(vertices,count,16,raw.subarray(start,start+nv))
   decoder.decodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4,raw.subarray(start+nv,start+nv+ni))
   start+=nv+ni
   const coordinates=new Float32Array(count*3),features=new Float32Array(count*6)
   const locked=new Uint8Array(count)
   const u16=new Uint16Array(vertices.buffer),i8=new Int8Array(vertices.buffer)
   for(let i=0;i<count;i++)for(let j=0;j<3;j++){
     const v=u16[i*8+j]
     coordinates[i*3+j]=v*header.size[j]/65535
     if(v===0||v===65535)locked[i]=1
     features[i*6+j]=i8[i*16+j+10]/127
     features[i*6+j+3]=vertices[i*16+j+13]/255
   }
   const desired=Math.min(triangles,Math.max(250,Math.floor(triangles*goal/total)))
   const [index]=desired===triangles?[indices]:reducer.simplifyWithAttributes(indices,coordinates,3,features,6,[.001,.001,.001,.002,.002,.002],locked,desired*3,.0025,['Permissive','Prune'])
   const [remap,n]=encoder.reorderMesh(index,true,true)
   const small=new Uint8Array(n*16)
   for(let i=0;i<count;i++)if(remap[i]!==0xffffffff)small.set(vertices.subarray(i*16,i*16+16),remap[i]*16)
   const a=encoder.encodeVertexBuffer(small,n,16),c=encoder.encodeIndexBuffer(new Uint8Array(index.buffer),index.length,4)
   b.count=n;b.triangles=index.length/3;b.bytes=[a.length,c.length]
   chunks.push(a,c)
 }
 const data=gzipSync(Buffer.concat([Buffer.from(JSON.stringify(header)+'\n'),...chunks]),{level:8})
 writeFileSync('public/scale/'+name+'.bin',data)
 console.log(name,total,'→',header.parts.reduce((a,b)=>a+b.triangles,0),data.length)
}
