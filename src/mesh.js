import {turf} from './meadow.js'
import {lalibelaStone} from './models/lalibelaStone.js'
import * as T from 'three'
import {stones,shelf} from './ground.js'
import {url,imageFor,readMesh,readImage,getFile,resident,cacheModel} from './assets.js'

const normalPower={bark:1.22,granite:.84,cutstone:.77,fired:.94,enamel:.39,earthwork:1.01,jerusalem:.62,coral:.94,marble:.22,stone:.67,wood:.44,plaster:.38,ashlar:.96,delhi:.78,gold:.55}
const styleFor=id=>['chichen','giza','tonga','lalibela','lalibela-court','gao','raqchi','gonbad','trowulan'].includes(id)?id:'base'
// Fade accumulated dirt up from the ground. Mineral patina is continuous across
// blocks and uses object metres, independent of the stone or carving UVs.
function weather(m,map,micro,strength,frequency,id,kind,retention){
 const mineral=['stone','ashlar','plaster','marble','tile','coral'].includes(kind)
 const coat=id==='chichen'&&['ashlar','stone','plaster'].includes(kind)
 const ornament=kind==='plaster'
 const rock=kind==='ashlar'
 const gloss=['tile','bronze','gold','marble'].includes(kind)
 const finish=kind==='delhi'?'inscription':kind==='wood'?'wood':gloss?'polished':mineral?'mineral':'base'
 // Programs depend on shader source, not the colour or roughness of a site.
 m.customProgramCacheKey=()=> 'weather'+styleFor(id)+(styleFor(id)!=='base'?kind:finish+(mineral?'stone':''))
 m.onBeforeCompile=s=>{
   s.uniforms.patina={value:map}
   s.uniforms.detailHeight={value:micro}
   s.uniforms.amplitude={value:gloss?.00021:kind==='wood'?.00045:id==='tonga'||id==='zimbabwe'||id==='gao'?.0017:.00105}
   s.uniforms.wear={value:strength}
   s.uniforms.rockAge={value:({borobudur:.92,uxmal:1,sanchi:.84,angkor:.83,gao:.69,thanjavur:.58,istanbul:.55,zimbabwe:.83,raqchi:.75,tulum:.81,nanmadol:.86,strasbourg:.48})[id]??.34}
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
   s.fragmentShader=stones+(id==='lalibela-court'?shelf:'')+'\nuniform sampler2D patina; uniform sampler2D detailHeight; uniform float amplitude; uniform float rockAge; uniform float retention; uniform float wear; uniform float invLength; centroid varying vec3 atMetres;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 local=atMetres*invLength;
     vec2 pair=(mat3(.8,.19,.47,.06,1.,.11,.47,-.3,.94)*local).xy;
     float cloud=patchwork(patina,pair*.057).r;
     float grain=texture2D(patina,pair*1.36+.13*cloud).r;
     float streak=patchwork(patina,vec2(local.x*.48+local.z*.32,local.y*.052)+grain*.018).r;
     float erosion=texture2D(patina,pair*.27+vec2(.032*grain,.013*streak)).r;
     float variation=mix(streak,cloud,.53)*.56+grain*.16+erosion*.28;
     float low=1.-smoothstep(.01,1.82,atMetres.y+cloud*.87);
     float deposit=clamp(1.34-2.25*variation+.51*low,0.,1.);
     float coatAmount=0.;
     // A metric grain field runs continuously across UV seams. Blend
     // two projections, using the geometric normal to avoid stretching.
     vec3 dxM=dFdx(atMetres),dyM=dFdy(atMetres);
     vec3 faceNormal=abs(cross(dxM,dyM));
     faceNormal/=max(1.e-16,dot(faceNormal,vec3(1.)));

     // Large scale staining crosses the joints. The grains follow the
     // particular slab, even if a modeller reused the same UV island.
     vec2 axisU=vec2(atMetres.x+.7317*atMetres.z,atMetres.y-.347*atMetres.z+.25*atMetres.x);
     vec2 axisV=vec2(atMetres.z-.509*atMetres.x,atMetres.y+.615*atMetres.x+.18*atMetres.z);
     float reliefH=mix(texture2D(detailHeight,axisV*1.081).r,texture2D(detailHeight,axisU*1.47).r,.56);
     float sediment=patchwork(patina,vec2(atMetres.x-.87*atMetres.z,atMetres.y+.046*atMetres.x)*vec2(.143,.16)+cloud*.13+erosion*.05).r;
     float runoff=texture2D(patina,axisU*vec2(.83,.079)+.13*sediment+.059*grain).r;
     float freckles=texture2D(detailHeight,axisV*.288).r;
     // Use the least foreshortened coordinate pair on each face.
     // Summing two oblique axes almost cancelled x on long walls.
     vec2 mineralPlane=faceNormal.y>max(faceNormal.x,faceNormal.z)?atMetres.xz:
                        faceNormal.x>faceNormal.z?atMetres.zy:atMetres.xy;
     float pocket=patchwork(patina,mineralPlane*1.28+vec2(.06*streak,.1*cloud)).r;
     float mottle=.39*sediment+.33*pocket+.15*freckles+.13*runoff;
     float damp=clamp(rockAge*(1.-smoothstep(.19,.475,mottle-.075*low+.08*(reliefH-.5))),0.,1.);
     vec2 stoneUV=vMapUv+axisU*.178+axisV*.067;
     float footprint=max(length(dxM),length(dyM));
     float fine=1.-smoothstep(.009,.047,footprint);
     float gritH=(reliefH-.5)*fine+.33*(freckles-.5)*(1.-smoothstep(.019,.12,footprint));
     diffuseColor.rgb*=1.+gritH*min(.88,amplitude*790.);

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
       vec3 limestone=patchwork(map,stoneUV);
       float chipped=smoothstep(.2,.49,mottle+.12*freckles+.09*reliefH-.12);
       vec3 washes=mix(vec3(.52,.555,.46),vec3(1.22,1.16,1.09),smoothstep(.25,.68,.47*sediment+.28*grain+.25*runoff));
       diffuseColor.rgb*=limestone*mix(vec3(1.),washes,rockAge*.67);
       diffuseColor.rgb*=1.-damp*.32-rockAge*.23*(1.-chipped);
       diffuseColor.rgb*=1.+rockAge*(.43*(pocket-.44)+.29*(freckles-.5));
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.75,.82,.67),damp);
       gritH+=(pocket-.5)*.37*rockAge*(1.-smoothstep(.045,.2,footprint));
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
     diffuseColor.rgb *= 1.+wear*(.04-.31*deposit+.18*(grain-.5)+.14*(erosion-.5));
     diffuseColor.r *= 1.-.067*deposit*wear;
     ${id==='gao'&&kind==='plaster'?`
       float clayFine=texture2D(map,axisU*vec2(.53,.72)+vec2(.12*sediment,.035*streak)).r;
       float breakage=smoothstep(.43,.69,runoff*.48+pocket*.17+.35*sediment);
       float scratch=texture2D(detailHeight,axisV*vec2(2.25,1.7)).r;
       gritH+=.42*(clayFine-.72)+.45*(scratch-.5)*fine;
       diffuseColor.rgb*=1.27+.56*(clayFine-.68)-.26*breakage+.21*(scratch-.5);
       diffuseColor.rgb*=mix(vec3(.81,.75,.68),vec3(1.04,1.02,.95),smoothstep(.1,.85,sediment));
     `:''}
     ${id==='gao'&&kind==='wood'?`
       float knots=texture2D(patina,vMapUv*vec2(1.2,.22)).r;
       diffuseColor.rgb*=vec3(1.43,1.64,1.31)*(1.11+.61*knots);
       gritH+=.37*(texture2D(map,vMapUv).r-.69)*fine;
     `:''}
     // Mineral inclusions in world units. Mip levels suppress the
     // finest detail as the camera pulls away from the surface.
     float grit=texture2D(patina,pair*6.32+.021*grain).r;
     float pits=texture2D(patina,vec2(local.z-local.x,local.y+.18*local.x)*10.82).r;
     float fleck=smoothstep(.24,.46,grit*.4+pits*.6);
     diffuseColor.rgb*=1.+wear*((grit-.5)*.19+.14*(pits-.5)-.14*(1.-fleck));
     ${id==='raqchi'&&kind==='wood'?`
       // Stalks run down each pitch. Finer fibres fade below the size
       // of a pixel, leaving the modelled bundles and their ragged tips.
       float roof=smoothstep(12.36,12.93,atMetres.y+.773*abs(atMetres.x));
       vec2 straw=vec2(atMetres.z*2.6,abs(atMetres.x)*.056);
       float fibres=texture2D(patina,straw+.007*erosion).r;
       float split=texture2D(patina,straw*vec2(5.3,1.79)).r;
       float husk=.52*fibres+.48*split;
       diffuseColor.rgb*=mix(vec3(1.),vec3(.94,1.,1.06)*(.37+1.16*husk),roof);
       gritH+=(split-.5)*roof*fine;
     `:''}
     ${id==='gonbad'||id==='trowulan'?`
       // Fired faces show granular, mottled iron oxides along the bedding.
       vec2 bed=vec2(atMetres.x+atMetres.z,atMetres.y*2.6);
       float kiln=texture2D(patina,bed*.62+.09*erosion).r;
       diffuseColor.rgb*=mix(vec3(.8,.72,.66),vec3(1.13,1.18,1.2),kiln);
     `:''}
     ${id.startsWith('lalibela')&&kind==='stone'?lalibelaStone:''}
     ${id==='lalibela-court'?`
       coatAmount=smoothstep(15.,19.7,max(abs(atMetres.x),abs(atMetres.z)));
`:''}
   `).replace('#include <color_fragment>',T.ShaderChunk.color_fragment+(id==='lalibela-court'?`
       diffuseColor.rgb=mix(diffuseColor.rgb,shelfTone(patina,atMetres.xz),coatAmount);`:''))
    .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps
     .replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (1. - '+(id==='lalibela-court'?'1.':'.68')+' * coatAmount);')
     .replaceAll('texture2D( normalMap, vNormalMapUv ).xyz',mineral?'normals(normalMap,stoneUV)':'texture2D( normalMap, vNormalMapUv ).xyz')+`
       // Surface-gradient bump mapping in the current tangent plane.
       // This preserves the scanned low-frequency normal underneath.
       vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
       vec3 tx=cross(sy,normal),ty=cross(normal,sx);
       float det=dot(sx,tx);
       vec3 dH=dFdx(gritH)*tx+dFdy(gritH)*ty;
       // Limit relief across a silhouette or a discontinuous normal.
       vec3 slopeBump=sign(det)*dH*amplitude/max(abs(det),1.e-10);
       normal=normalize(normal-slopeBump/max(1.,1.26*length(slopeBump)));
     `)
     .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor+wear*(erosion-.46)*.18-gritH*.41-.19*damp,.14,1.);
     `)
 }
}
export {url}
export function resources(signal,maxAnisotropy=4,textureLimit=Infinity,prepared){
 const store=prepared?.store,retention={value:0}
 const live=new Set(),textures=new Map(),bitmaps=new Set()
 let dead=false
 function own(x){
   if(dead){x.dispose();throw new DOMException('Disposed','AbortError')}
   live.add(x)
   return x
 }
 const bytes=file=>getFile(file,signal)
 function texture(name,normal=false){
   const key=name+(normal?'-n':'')
   if(store?.images.has(key))return Promise.resolve(store.images.get(key))
   if(!textures.has(key))textures.set(key,(async()=>{
     const bitmap=await (prepared?.take('tex:'+key)??readImage(key,textureLimit,signal))
     if(dead){bitmap.close();throw new DOMException('Disposed','AbortError')}
     if(store?.images.has(key)){bitmap.close();return store.images.get(key)}
     const t=new T.Texture(bitmap)
     if(store&&resident(key,store.small))store.images.set(key,t)
     else{own(t);bitmaps.add(bitmap)}
     t.flipY=false
     t.colorSpace=normal||name.endsWith('-n')||name==='patina'||name==='micro'||name.endsWith('-contact')||name.endsWith('-land')?T.NoColorSpace:T.SRGBColorSpace
     t.wrapS=t.wrapT=T.RepeatWrapping
     t.anisotropy=Math.min(12,maxAnisotropy)
     t.needsUpdate=true
     return t
   })().catch(e=>{textures.delete(key);throw e}))
   return textures.get(key)
 }
 async function surface(kind,opts,vertexColors=true,id){
   const k=imageFor(kind,id)
   const [map,normalMap]=k?await Promise.all([texture(k),texture(k,true)]):[null,null]
   const n=normalPower[k]??.72
   return own(new T.MeshStandardMaterial({
     vertexColors,roughness:kind==='bronze'?.42:kind==='tile'?.29:kind==='marble'?.57:.81,metalness:kind==='bronze'?.47:0,
     map,normalMap,normalScale:new T.Vector2(n,n),...opts
   }))
 }
 async function finishBatch(id,part,small){
   const {kind,opts}=part
   if(small)return own(new T.MeshStandardMaterial({vertexColors:true,roughness:kind==='bronze'?.51:.87,
      metalness:kind==='bronze'?.37:0,...opts}))
   const k=imageFor(kind,id)
   const reuse=store&&id!=='cahokia'&&(!k||resident(k,store.small))
   const wear={gao:.53,cahokia:0,lalibela:.8,'lalibela-court':.8,jerusalem:.35,tonga:.82,chichen:.92,giza:.89,delhi:.85,pisa:.64,kyoto:.25,miyakami:.25,nanmadol:.82,tulum:.55,uxmal:.96,raqchi:.36,wudang:.21,aksum:.76}[id]??(id.startsWith('person-')?0:.58)
   const key=k+'@'+kind+'@'+(wear?id:'')+'@'+styleFor(id)+'@'+wear+JSON.stringify(opts)
   if(reuse&&store.materials.has(key))return store.materials.get(key)
   const material=await surface(kind,opts,true,id)
   if(id==='cahokia'&&kind==='grass_ground')turf(material,await texture('patina'),await texture('meadow'))
   if(wear&&material.map&&kind!=='grass_ground')weather(material,await texture('patina'),await texture('micro'),wear,id==='giza'?.55:1,id,kind,retention)
   if(reuse&&!dead){
      if(store.materials.has(key))return store.materials.get(key)
      live.delete(material)
      store.materials.set(key,material)
   }
   return material
 }
 function geometry({pos,normal,uv,rgb,index,kind,opts}){
   const g=own(new T.BufferGeometry())
   g.setAttribute('position',new T.BufferAttribute(pos,3))
   if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2))
   g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
   g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
   g.setIndex(new T.BufferAttribute(index,1))
   return {kind,opts,geometry:g}
 }
 async function model(id,scale=false){
   let items
   if(store?.models.has(id)){
     const record=store.models.get(id)
     store.models.delete(id);store.models.set(id,record)
     items=record.items
   }else{
     const parts=await (prepared?.take(id)??readMesh((scale?'scale/':'models/')+id+'.bin',signal))
     signal.throwIfAborted()
     items=parts.map(geometry)
     if(store&&cacheModel(store,id,items))items.forEach(x=>live.delete(x.geometry))
   }
   const group=new T.Group()
   group.name=id
   group.add(...await Promise.all(items.map(async item=>{
     const material=await finishBatch(id,item,scale&&!item.geometry.attributes.uv)
     const obj=new T.Mesh(item.geometry,material)
     obj.castShadow=true;obj.receiveShadow=true
     return obj
   })))
   return group
 }
 return {own,texture,surface,model,bytes,retention,dispose(){
   dead=true
   live.forEach(t=>t.dispose())
   bitmaps.forEach(x=>x.close())
   live.clear();textures.clear();bitmaps.clear()
 }}
}
