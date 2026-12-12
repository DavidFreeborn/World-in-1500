import * as T from 'three'
import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'

const normalPower={marble:.115,stone:.67,wood:.44,plaster:.38,ashlar:.96,delhi:.78,gold:.55}
const mapKind={tile:'stone',bronze:null,plain:null}
// Fade accumulated dirt up from the ground. Mineral patina is continuous across
// blocks and uses object metres, independent of the stone or carving UVs.
function weather(m,map,strength,frequency){
 m.customProgramCacheKey=()=> 'weather'+strength+'x'+frequency
 m.onBeforeCompile=s=>{
   s.uniforms.patina={value:map}
   s.uniforms.wear={value:strength}
   s.uniforms.invLength={value:frequency}
   s.vertexShader='varying vec3 atMetres;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n atMetres=position;')
   s.fragmentShader='uniform sampler2D patina; uniform float wear; uniform float invLength; varying vec3 atMetres;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 local=atMetres*invLength;
     vec2 pair=(mat3(.8,.19,.47,.06,1.,.11,.47,-.3,.94)*local).xy;
     float streak=texture2D(patina,vec2(local.x*.48+local.z*.32,local.y*.052)).r;
     float cloud=texture2D(patina,pair*.13).r;
     float grit=texture2D(patina,pair*1.41).r;
     float variegation=mix(streak,cloud,.47)*.79+grit*.21;
     float low=1.-smoothstep(.01,1.82,atMetres.y+cloud*.87);
     float deposit=clamp(1.25-2.15*variegation+.53*low,0.,1.);
     diffuseColor.rgb *= 1.+wear*(.088-.64*deposit+.30*(grit-.5));
     diffuseColor.r *= 1.-.092*deposit*wear;
   `)
 }
}
export const url=(file)=>import.meta.env.BASE_URL+file

export function resources(signal,maxAnisotropy=4){
 const live=new Set(),textures=new Map(),bitmaps=new Set()
 let dead=false
 function own(thing){
   if(dead){thing.dispose();throw new DOMException('Disposed','AbortError')}
   live.add(thing)
   return thing
 }
 async function bytes(file){
   const response=await fetch(url(file),{signal})
   if(!response.ok)throw Error('Could not load '+file)
   return response
 }
 function texture(name,normal=false){
   const key=name+(normal?'-n':'')
   if(!textures.has(key))textures.set(key,(async()=>{
     const response=await bytes('textures/'+key+'.webp')
     const blob=await response.blob()
     const bitmap=await createImageBitmap(blob,{imageOrientation:'flipY',colorSpaceConversion:'none'})
     if(dead){bitmap.close();throw new DOMException('Disposed','AbortError')}
     bitmaps.add(bitmap)
     const t=own(new T.Texture(bitmap))
     t.flipY=false
     t.colorSpace=normal||name==='patina'?T.NoColorSpace:T.SRGBColorSpace
     t.wrapS=t.wrapT=T.RepeatWrapping
     t.anisotropy=Math.min(6,maxAnisotropy)
     t.needsUpdate=true
     return t
   })())
   return textures.get(key)
 }
 async function surface(kind,opts,vertexColors=true){
   const k=Object.hasOwn(mapKind,kind)?mapKind[kind]:kind
   const [map,normalMap]=k?await Promise.all([texture(k),texture(k,true)]):[null,null]
   const n=normalPower[k]??.72
   return own(new T.MeshStandardMaterial({
     vertexColors,roughness:kind==='bronze'?.51:.87,metalness:kind==='bronze'?.37:0,
     map,normalMap,normalScale:new T.Vector2(n,n),...opts
   }))
 }
 async function model(id){
   const response=await bytes('models/'+id+'.bin')
   const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
   const raw=new Uint8Array(await new Response(stream).arrayBuffer())
   const end=raw.indexOf(10)
   const {parts,min,size}=JSON.parse(new TextDecoder().decode(raw.subarray(0,end)))
   await codec.ready
   let offset=end+1
   const group=new T.Group()
   group.name=id
   const items=parts.map(async({kind,step,opts,count,triangles,bytes:[a,b]})=>{
     const start=offset;offset+=a+b
     const material=await surface(kind,opts)
     const wear={chichen:.92,giza:.89,delhi:.49,pisa:.45,kyoto:.25,miyakami:.25}[id]
     if(wear&&kind!=='plain'&&kind!=='gold')weather(material,await texture('patina'),wear,id==='giza'?.48:1)
     const data=new Uint8Array(count*16), indices=new Uint32Array(triangles*3)
     codec.decodeVertexBuffer(data,count,16,raw.subarray(start,start+a))
     codec.decodeIndexBuffer(new Uint8Array(indices.buffer),indices.length,4,raw.subarray(start+a,start+a+b))
     const pos=new Float32Array(count*3),uv=new Float32Array(count*2)
     const normal=new Int8Array(count*3),rgb=new Uint8Array(count*3)
     const u16=new Uint16Array(data.buffer),i16=new Int16Array(data.buffer),i8=new Int8Array(data.buffer)
     const lut=new Uint8Array(256)
     for(let i=0;i<256;i++)lut[i]=Math.round(255*(i/255)**2.2)
     for(let i=0;i<count;i++){
       for(let c=0;c<3;c++){
         pos[i*3+c]=min[c]+u16[8*i+c]*size[c]/65535
         normal[i*3+c]=i8[i*16+10+c]
         rgb[i*3+c]=lut[data[i*16+13+c]]
       }
       uv[2*i]=i16[8*i+3]/step;uv[2*i+1]=i16[8*i+4]/step
     }
     const geom=own(new T.BufferGeometry())
     geom.setAttribute('position',new T.BufferAttribute(pos,3))
     geom.setAttribute('uv',new T.BufferAttribute(uv,2))
     geom.setAttribute('color',new T.BufferAttribute(rgb,3,true))
     geom.setAttribute('normal',new T.BufferAttribute(normal,3,true))
     geom.setIndex(new T.BufferAttribute(indices,1))
     const obj=new T.Mesh(geom,material)
     obj.castShadow=true;obj.receiveShadow=true
     return obj
   })
   group.add(...await Promise.all(items))
   return group
 }
 return {own,texture,surface,model,dispose(){
   dead=true
   live.forEach(t=>t.dispose())
   bitmaps.forEach(x=>x.close())
   live.clear();textures.clear();bitmaps.clear()
 }}
}
