import {lalibelaStone} from './models/lalibelaStone.js'
import * as T from 'three'
import {stones,shelf} from './ground.js'
import {MeshoptDecoder as codec} from 'meshoptimizer/decoder'

const normalPower={jerusalem:.62,coral:.94,marble:.22,stone:.67,wood:.44,plaster:.38,ashlar:.96,delhi:.78,gold:.55}
const mapKind={tile:'stone',bronze:null,plain:null}
// Fade accumulated dirt up from the ground. Mineral patina is continuous across
// blocks and uses object metres, independent of the stone or carving UVs.
function weather(m,map,strength,frequency,id,kind,retention){
 const mineral=['stone','plaster','marble','tile','coral'].includes(kind)
 const coat=id==='chichen'&&['ashlar','stone','plaster'].includes(kind)
 const ornament=kind==='plaster'
 const rock=kind==='ashlar'
 m.customProgramCacheKey=()=> 'weather'+id+kind+strength+'x'+frequency
 m.onBeforeCompile=s=>{
   s.uniforms.patina={value:map}
   s.uniforms.wear={value:strength}
   s.uniforms.retention=retention
   s.uniforms.invLength={value:frequency}
   // At grazing angles a narrow ledge may cover only one of a pixel's
   // samples. Evaluate the interpolants within the covered triangle.
   for(const stage of ['fragment','vertex']){
     const target=stage+'Shader'
     for(const key of ['color_pars_'+stage,'normal_pars_'+stage]){
       s[target]=s[target].replace('#include <'+key+'>',T.ShaderChunk[key].replaceAll('varying ','centroid varying '))
     }
     s[target]=s[target].replace('varying vec3 vViewPosition;','centroid varying vec3 vViewPosition;')
   }
   s.vertexShader='centroid varying vec3 atMetres;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n atMetres=position;')
   s.fragmentShader=stones+(id==='lalibela-court'?shelf:'')+'\nuniform sampler2D patina; uniform float retention; uniform float wear; uniform float invLength; centroid varying vec3 atMetres;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 local=atMetres*invLength;
     vec2 pair=(mat3(.8,.19,.47,.06,1.,.11,.47,-.3,.94)*local).xy;
     float cloud=texture2D(patina,pair*.057).r;
     float grain=texture2D(patina,pair*1.36+.13*cloud).r;
     float streak=texture2D(patina,vec2(local.x*.48+local.z*.32,local.y*.052)+grain*.018).r;
     float erosion=texture2D(patina,pair*.27+vec2(.032*grain,.013*streak)).r;
     float variation=mix(streak,cloud,.53)*.56+grain*.16+erosion*.28;
     float low=1.-smoothstep(.01,1.82,atMetres.y+cloud*.87);
     float deposit=clamp(1.34-2.25*variation+.51*low,0.,1.);
     float coatAmount=0.;
     ${id==='giza'&&mineral?`
       // Irregular sediment bands span several blocks, while the pits and
       // vein fragments stay tied to the individual face of each stone.
       vec2 drift=vec2((atMetres.x+atMetres.z)*.054,atMetres.y*.36);
       float seam=texture2D(patina,drift+vec2(.17*erosion,.032*grain)).r;
       float pitting=texture2D(patina,vMapUv*1.91+.04*grain).r;
       float relief=smoothstep(.21,.36,pitting*.67+grain*.33);
       diffuseColor.rgb*=mix(vec3(.76,.72,.67),vec3(1.04),relief);
       diffuseColor.rgb*=.77+seam*.48;
     `:''}
     ${coat?`
       float coatGrain=patchwork(patina,vMapUv*2.21).r;
       float condition=variation*.88+.1*coatGrain+.096*grain+.048*streak-.081*low+.211*retention;
       coatAmount=smoothstep(${ornament?'.35,.43':rock?'.416,.549':'.487,.64'},condition);
       coatAmount*=.965*step(-.9,retention);
     `:''}
     ${mineral?`
       vec3 limestone=patchwork(map,vMapUv);
       diffuseColor.rgb*=limestone;
     `:T.ShaderChunk.map_fragment}
     ${id==='tonga'&&kind==='stone'?`
       float bedding=texture2D(patina,pair*vec2(.41,2.28)+.047*erosion).r;
       float holes=smoothstep(.21,.384,texture2D(patina,pair*1.71+.035*grain).r);
       diffuseColor.rgb*=(.73+.49*bedding)*(.68+.37*holes);
     `:''}
     ${kind==='delhi'?`
       // Keep all inscription and moulding coordinates untouched. Soften
       // repeated ashlar colours and break up joints with continuous washes.
       float blocks=step(.215,vMapUv.y)*step(vMapUv.y,.45);
       float pores=patchwork(patina,vec2(local.x-local.z,local.y)*1.64).r;
       float vein=texture2D(patina,pair*vec2(.18,.43)+.15*grain).r;
       vec3 localRed=mix(vec3(.93,.84,.73),vec3(1.055,1.04,1.01),vein);
       diffuseColor.rgb=mix(diffuseColor.rgb,localRed*vColor.rgb*.76,.31*blocks);
       diffuseColor.rgb*=.8+.16*pores+.26*vein;
     `:''}
     ${coat?`
       vec3 plaster=vec3(.89,.824,.735)*(.69+.28*erosion+.22*grain+.24*coatGrain);
       diffuseColor.rgb=mix(diffuseColor.rgb,plaster*pow(max(vec3(.04),vColor.rgb),vec3(.24)),coatAmount);
       diffuseColor.rgb*=mix(.875,1.02,coatAmount);
       diffuseColor.rgb*=1.-.084*(1.-abs(2.*coatAmount-1.));
       ${ornament?`
         // Colour was observed here, but no colour chart survives for 1500.
         float flecks=1.-smoothstep(.351,.397,grain*.46+erosion*.32+streak*.22);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.75,.325,.187),flecks*.85);
       `:''}
     `:''}
     diffuseColor.rgb *= 1.+wear*(.074-.59*deposit+.36*(grain-.5)+.23*(erosion-.5));
     diffuseColor.r *= 1.-.109*deposit*wear;
     // Mineral inclusions in world units. Mip levels suppress the
     // finest detail as the camera pulls away from the surface.
     float grit=texture2D(patina,pair*6.32+.021*grain).r;
     float pits=texture2D(patina,vec2(local.z-local.x,local.y+.18*local.x)*10.82).r;
     float fleck=smoothstep(.24,.46,grit*.4+pits*.6);
     diffuseColor.rgb*=1.+wear*((grit-.5)*.32+.22*(pits-.5)-.24*(1.-fleck));
     ${id.startsWith('lalibela')&&kind==='stone'?lalibelaStone:''}
     ${id==='lalibela-court'?`
       coatAmount=smoothstep(15.,19.7,max(abs(atMetres.x),abs(atMetres.z)));
`:''}
   `).replace('#include <color_fragment>',T.ShaderChunk.color_fragment+(id==='lalibela-court'?`
       diffuseColor.rgb=mix(diffuseColor.rgb,shelfTone(patina,atMetres.xz),coatAmount);`:''))
    .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps
     .replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (1. - '+(id==='lalibela-court'?'1.':'.68')+' * coatAmount);')
     .replaceAll('texture2D( normalMap, vNormalMapUv ).xyz',mineral?'normals(normalMap,vNormalMapUv)':'texture2D( normalMap, vNormalMapUv ).xyz'))
     .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor+wear*(erosion-.46)*.27,.14,1.);
     `)
 }
}
export const url=(file)=>import.meta.env.BASE_URL+file

export function resources(signal,maxAnisotropy=4,textureLimit=Infinity,downloads){
 const retention={value:0}
 const live=new Set(),textures=new Map(),bitmaps=new Set()
 let dead=false
 function own(thing){
   if(dead){thing.dispose();throw new DOMException('Disposed','AbortError')}
   live.add(thing)
   return thing
 }
 async function bytes(file){
   const response=await (downloads?.get(file)??fetch(url(file),{signal}))
   downloads?.delete(file)
   if(!response.ok)throw Error('Could not load '+file)
   return response
 }
 function texture(name,normal=false){
   const key=name+(normal?'-n':'')
   if(!textures.has(key))textures.set(key,(async()=>{
     const response=await bytes('textures/'+key+'.webp')
     const blob=await response.blob()
     let bitmap=await createImageBitmap(blob,{imageOrientation:'flipY',colorSpaceConversion:'none'})
     const factor=textureLimit/Math.max(bitmap.width,bitmap.height)
     if(!dead&&factor<1){
       const original=bitmap
       try{
         bitmap=await createImageBitmap(original,{resizeWidth:Math.max(1,Math.round(bitmap.width*factor)),
           resizeHeight:Math.max(1,Math.round(bitmap.height*factor)),resizeQuality:'high',colorSpaceConversion:'none'})
       }finally{original.close()}
     }
     if(dead){bitmap.close();throw new DOMException('Disposed','AbortError')}
     bitmaps.add(bitmap)
     const t=own(new T.Texture(bitmap))
     t.flipY=false
     t.colorSpace=normal||name==='patina'||name.endsWith('-land')?T.NoColorSpace:T.SRGBColorSpace
     t.wrapS=t.wrapT=T.RepeatWrapping
     t.anisotropy=Math.min(12,maxAnisotropy)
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
 async function model(id,scale=false){
   const response=await bytes((scale&&id!=='giza'?'scale/':'models/')+id+'.bin')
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
     const wear={lalibela:.8,'lalibela-court':.8,jerusalem:.35,tonga:.82,chichen:.92,giza:.89,delhi:.85,pisa:.64,kyoto:.25,miyakami:.25,nanmadol:.82,tulum:.55,uxmal:.96,raqchi:.36,wudang:.21,aksum:.76}[id]??(id.startsWith('person-')?0:.58)
     if(wear&&material.map&&kind!=='gold')weather(material,await texture('patina'),wear,id==='giza'?.55:1,id,kind,retention)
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
 return {own,texture,surface,model,bytes,retention,dispose(){
   dead=true
   live.forEach(t=>t.dispose())
   bitmaps.forEach(x=>x.close())
   live.clear();textures.clear();bitmaps.clear()
 }}
}
