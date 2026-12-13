import {byzantine,leadSheet} from './fabric.js'
import {turf} from './meadow.js'
import {lalibelaStone} from './models/lalibelaStone.js'
import * as T from 'three'
import {stones,shelf} from './ground.js'
import {url,imageFor,readMesh,readImage,getFile,resident,cacheModel} from './assets.js'

// A horizontal stone bed persists round a batter and across the edges of
// UV islands. Only a vertical return receives course joints. Use finite
// joint width in metres and fade the relief before it goes sub-pixel.
const bedding=`
  vec2 wall=vec2(faceNormal.x>faceNormal.z?atMetres.z:atMetres.x,atMetres.y);
  float noiseEdge=(pocket-.5)*.013+(reliefH-.5)*.009+(sediment-.47)*.028;
  float courseY=(wall.y+noiseEdge)/.267;
  float row=floor(courseY);
  vec2 coursing=slip(vec2(row,.2));
  float span=.46+.32*coursing.y;
  float courseX=(wall.x+noiseEdge+.86*coursing.x+.06*sin(4.1*wall.x+row*13.72))/span;
  float stone=floor(courseX);
  vec2 variationStone=slip(vec2(stone,row));
  float edge=min(abs(fract(courseX+.5)-.5)*span,abs(fract(courseY+.5)-.5)*.267);
  float filterWidth=max(.00065,footprint*.64);
  float jointW=.0027+.0017*pocket;
  float bevelW=.005+.009*runoff;
  float inside=1.-smoothstep(jointW-filterWidth,jointW+filterWidth,edge);
  float bevel=1.-smoothstep(jointW,jointW+bevelW+filterWidth,edge);
  float onWall=(1.-smoothstep(.13,.65,faceNormal.y))*(1.-smoothstep(.014,.073,footprint));
  float joint=onWall*inside;
  diffuseColor.rgb*=1.+onWall*(variationStone.x-.5)*.1;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.73,.7,.65)*(.87+.32*grain),joint);
  diffuseColor.rgb*=1.-.11*onWall*bevel;
  gritH-=onWall*bevel*1.35+joint*.47;
`
const ceramic=`
  // Grain in the glaze and a fine network of crazing in sheltered areas.
  vec2 glazePlane=mineralPlane*58.+vec2(.22*grain,.13*freckles);
  vec2 lattice=floor(glazePlane),betweenTiles=fract(glazePlane);
  float nearest=4.,second=4.;
  if(footprint<.006){
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
      vec2 corner=vec2(float(x),float(y));
      vec2 spread=corner+slip(lattice+corner)*.84+.08-betweenTiles;
      float d2=dot(spread,spread);
      second=min(second,max(nearest,d2));
      nearest=min(nearest,d2);
    }
  }
  float crack=(1.-smoothstep(.001,.0056,footprint))*(1.-smoothstep(.001,.042,second-nearest));
  crack*=smoothstep(.36,.57,sediment*.5+grain*.5);
  diffuseColor.rgb*=1.-crack*.25;
  gritH-=crack*.34;
  float bake=.39*freckles+.32*grain+.29*sediment;
  float bloom=smoothstep(.48,.68,bake);
  float flecksGlass=texture2D(detailHeight,axisU*5.42).r;
  float oxide=smoothstep(.66,.91,flecksGlass)*fine;
  diffuseColor.rgb*=mix(vec3(.78,.86,.83),vec3(1.16,1.07,1.08),bloom);
  diffuseColor.rgb*=1.-.63*oxide;
  gritH+=fine*(.42*(flecksGlass-.5)-.62*oxide)+.49*(sediment-.47);
`
const normalPower={fresco:.25,timurid:.72,girih:.86,banai:.85,votive:.94,song:.91,bark:1.22,granite:.84,cutstone:.77,fired:.94,enamel:.19,earthwork:1.01,jerusalem:.62,coral:.94,marble:.22,stone:.67,wood:.44,plaster:.38,ashlar:.96,delhi:.78,gold:.23}
const styleFor=id=>['istanbul','chichen','marrakesh','zimbabwe','wudang','giza','tonga','lalibela','lalibela-court','gao','raqchi','gonbad','trowulan','nanmadol'].includes(id)?id:'base'
// Fade accumulated dirt up from the ground. Mineral patina is continuous across
// blocks and uses object metres, independent of the stone or carving UVs.
function weather(m,map,micro,strength,frequency,id,kind,retention){
 const mineral=['byzantine','stone','ashlar','plaster','marble','tile','coral'].includes(kind)
 const coat=id==='chichen'&&['ashlar','stone','plaster'].includes(kind)
 const ornament=kind==='plaster'
 const rock=kind==='ashlar'
 const glazed=['tile','timurid','song','girih','banai','votive'].includes(kind)
 const gloss=glazed||['lead','bronze','gold','marble'].includes(kind)
 const finish=glazed?'glazed':rock?'coursed':kind==='delhi'?'inscription':kind==='wood'?'wood':gloss?'polished':mineral?'mineral':'base'
 // Programs depend on shader source, not the colour or roughness of a site.
 m.customProgramCacheKey=()=> 'weather'+styleFor(id)+(rock?'ashlar':'')+(styleFor(id)!=='base'?kind:finish+(mineral?'stone':''))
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
     '#include <begin_vertex>\n #ifdef USE_INSTANCING\n atMetres=(instanceMatrix * vec4(position,1.)).xyz;\n#else\n atMetres=position;\n#endif\n')
   s.fragmentShader=stones+(id==='lalibela-court'?shelf:'')+'\nuniform sampler2D patina; uniform sampler2D detailHeight; uniform float amplitude; uniform float rockAge; uniform float retention; uniform float wear; uniform float invLength; centroid varying vec3 atMetres;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 local=atMetres*invLength;
     vec3 dxM=dFdx(atMetres),dyM=dFdy(atMetres);
     vec3 faceNormal=abs(cross(dxM,dyM));
     faceNormal/=max(1.e-16,dot(faceNormal,vec3(1.)));
     // A vertical runoff coordinate collapses to a line on a terrace.
     // Give paving its own full-rank projections in the horizontal plane.
     bool paving=faceNormal.y>.82;
     vec2 pair=paving?mat2(.84,.54,-.54,.84)*local.xz:(mat3(.8,.19,.47,.06,1.,.11,.47,-.3,.94)*local).xy;
     float cloud=patchwork(patina,pair*.057).r;
     float grain=texture2D(patina,pair*1.36+.13*cloud).r;
     float streak=patchwork(patina,paving?local.xz*.29+cloud*.38:vec2(local.x*.48+local.z*.32,local.y*.052)+grain*.018).r;
     float erosion=texture2D(patina,pair*.27+vec2(.032*grain,.013*streak)).r;
     float variation=mix(streak,cloud,.53)*.56+grain*.16+erosion*.28;
     float low=1.-smoothstep(.01,1.82,atMetres.y+cloud*.87);
     float deposit=clamp(1.34-2.25*variation+.51*low,0.,1.);
     float coatAmount=0.;
     // Large scale staining crosses the joints. The grains follow the
     // particular slab, even if a modeller reused the same UV island.
     vec2 axisU=vec2(atMetres.x+.7317*atMetres.z,atMetres.y-.347*atMetres.z+.25*atMetres.x);
     vec2 axisV=vec2(atMetres.z-.509*atMetres.x,atMetres.y+.615*atMetres.x+.18*atMetres.z);
     float reliefH=mix(texture2D(detailHeight,axisV*1.081).r,texture2D(detailHeight,axisU*1.47).r,.56);
     vec2 seamPlane=paving?atMetres.xz:vec2(atMetres.x-.87*atMetres.z,atMetres.y+.046*atMetres.x);
     float sediment=patchwork(patina,seamPlane*vec2(.143,.16)+cloud*.13+erosion*.05).r;
     vec2 water=paving?(.35*pair+.1*seamPlane):axisU*vec2(.83,.079);
     float runoff=texture2D(patina,water+.13*sediment+.059*grain).r;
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

     ${kind==='byzantine'?byzantine:kind==='lead'?leadSheet:''}
     ${rock?bedding:''}
     ${glazed?ceramic:''}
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
       // Close range: sparse chipped grains, cross-bedding and iron
       // inclusions. Hold the scale in metres across capitals and walls.
       vec2 bedUV=mineralPlane*vec2(1.13,4.66)+vec2(.044*sediment,.16*erosion);
       float veinDust=texture2D(patina,bedUV+.026*reliefH).r;
       float saltsFine=texture2D(detailHeight,mineralPlane*3.91+.003*sediment).r;
       float pock=(1.-smoothstep(.197,.356,saltsFine*.7+veinDust*.3))*fine;
       float depositEdge=smoothstep(.54,.73,veinDust*.37+freckles*.3+grain*.33);
       diffuseColor.rgb*=1.+fine*(.52*(saltsFine-.5)+.24*(veinDust-.49)-.32*pock);
       diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,1.11,1.02),depositEdge*rockAge);
       gritH+=fine*(.36*(saltsFine-.5)+.21*(veinDust-.5)-.47*pock);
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
     ${id==='wudang'&&kind==='bronze'?`
       // Small losses in the gilding expose a duller coppery surface.
       // Concentrate the wear along runoff paths, not uniform dark spots.
       float metalGrain=texture2D(detailHeight,mineralPlane*2.73+vec2(.012*grain)).r;
       float oxidation=smoothstep(.564,.711,.29*sediment+.264*runoff+.203*metalGrain+.243*pocket);
       float loss=smoothstep(.553,.68,.47*oxidation+.28*grain+.25*metalGrain);
       diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.379,.31),loss*.7);
       diffuseColor.rgb*=.907+.16*erosion+fine*(.365*(metalGrain-.5));
       gritH+=fine*(.26*(metalGrain-.5)-.48*loss);
     `:''}
     ${id==='raqchi'&&kind==='stone'?`
       float scoria=texture2D(detailHeight,stoneUV*2.56+.008*freckles).r;
       float vein=texture2D(patina,axisU*vec2(.84,2.46)+.19*pocket).r;
       float pore=1.-smoothstep(.254,.37,.66*scoria+.34*vein);
       float feldspar=smoothstep(.593,.714,vein*.52+scoria*.48);
       diffuseColor.rgb*=1.+.14*runoff+.38*(vein-.5)-.46*fine*pore;
       diffuseColor.rgb+=vec3(.048,.041,.032)*feldspar*fine;
       gritH+=.8*fine*(scoria-.5-pore);
     `:''}
     // Mineral inclusions in world units. Mip levels suppress the
     // finest detail as the camera pulls away from the surface.
     float grit=texture2D(patina,pair*6.32+.021*grain).r;
     float pits=texture2D(patina,vec2(local.z-local.x,local.y+.18*local.x)*10.82).r;
     float fleck=smoothstep(.24,.46,grit*.4+pits*.6);
     diffuseColor.rgb*=1.+wear*((grit-.5)*.19+.14*(pits-.5)-.14*(1.-fleck));
     ${id==='nanmadol'&&mineral?`
       // Broken, pale crusts on the faces exposed above the tide line.
       float spray=patchwork(patina,mineralPlane*4.12+vec2(.18*grain,.075*runoff)).r;
       float spore=smoothstep(.579,.642,spray*.41+freckles*.15+pocket*.23+grit*.21);
       float crust=spore*smoothstep(.48,1.87,atMetres.y+.29*streak);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.441,.358)*(.7+.63*grain),.57*crust);
       gritH+=.39*fine*crust;
     `:''}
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
     ${id==='gonbad'||id==='trowulan'||id==='marrakesh'?`
       // Fired faces show granular, mottled iron oxides along the bedding.
       vec3 firedBase=diffuseColor.rgb;
       vec2 bed=vec2(atMetres.x+atMetres.z,atMetres.y*2.6);
       float kiln=texture2D(patina,bed*.62+.09*erosion).r;
       diffuseColor.rgb*=mix(vec3(.8,.72,.66),vec3(1.13,1.18,1.2),kiln);
       vec2 brickPlane=mineralPlane+vec2(0.,.021*erosion);
       float firing=patchwork(patina,brickPlane*vec2(1.71,2.75)+.019*grain).r;
       float flake=smoothstep(.45,.61,firing*.36+erosion*.3+reliefH*.26+.08*grain);
       float mineralGrain=texture2D(detailHeight,brickPlane*2.83+.014*grain).r;
       float salts=smoothstep(.49,.66,grain*.27+pocket*.34+.23*kiln+.16*freckles);
       float speckle=fine*smoothstep(.58,.8,grit*.35+pits*.13+mineralGrain*.52);
       diffuseColor.rgb*=mix(vec3(.78,.731,.66),vec3(1.13,1.11,1.05),flake)*(.82+.43*firing);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.556,.445,.319),salts*.355);
       diffuseColor.rgb*=1.-.53*speckle;
       gritH+=fine*(.71*(mineralGrain-.5)-.55*speckle)+.17*(flake-.5);
       diffuseColor.rgb=mix(firedBase,diffuseColor.rgb,${id==='marrakesh'?'.41':'.84'});

     `:''}
     ${id.startsWith('lalibela')&&kind==='stone'?lalibelaStone:''}
     ${id==='lalibela-court'?`
       coatAmount=smoothstep(15.,19.7,max(abs(atMetres.x),abs(atMetres.z)))*smoothstep(11.65,11.98,atMetres.y);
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
       // Keep dielectric highlights broad, even on the crests of relief.
       // Dirt breaks up specular reflections in the recesses.
       roughnessFactor=clamp(roughnessFactor+.16*wear*(erosion-.46)
          -.16*gritH+.08*damp+.047*deposit,${glazed?'.48':gloss?'.46':'.63'},1.);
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
     t.anisotropy=Math.min(['micro','patina'].includes(key)?2:normal?4:8,maxAnisotropy)
     t.needsUpdate=true
     return t
   })().catch(e=>{textures.delete(key);throw e}))
   return textures.get(key)
 }
 async function surface(kind,opts,vertexColors=true,id){
   const k=imageFor(kind,id)
   const [map,normalMap]=k?await Promise.all([texture(k),texture(k,true)]):[null,null]
   const n=kind==='bronze'?.094:normalPower[k]??.72
   return own(new T.MeshStandardMaterial({
     vertexColors,roughness:kind==='bronze'?.42:kind==='tile'?.29:kind==='marble'?.57:.81,metalness:kind==='bronze'?.47:0,
     map,normalMap,normalScale:new T.Vector2(n,n),...opts,
     ...(kind==='bronze'?{roughness:Math.max(.53,opts?.roughness??0)}:{}),
     ...(kind==='tile'?{roughness:Math.max(.51,opts?.roughness??0),metalness:.012}:{})
   }))
 }
 async function finishBatch(id,part,small){
   if(id.startsWith('istanbul-'))id='istanbul'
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
   if(wear&&kind!=='fresco'&&material.map&&kind!=='grass_ground')weather(material,await texture('patina'),await texture('micro'),wear,id==='giza'?.55:1,id,kind,retention)
   if(reuse&&!dead){
      if(store.materials.has(key))return store.materials.get(key)
      live.delete(material)
      store.materials.set(key,material)
   }
   return material
 }
 // The program depends on the presence of maps and vertex colours.
 // Compile with placeholders while the actual bitmaps are in flight.
 // These meshes are detached before a draw and never upload a texel.
 function palette(id,shape){
   const list=typeof __SURFACES__==='undefined'?[]:__SURFACES__[id]??[]
   const map=own(new T.Texture()),normal=own(new T.Texture())
   map.colorSpace=T.SRGBColorSpace
   return list.map(entry=>{
     const back=entry.endsWith('*'),kind=back?entry.slice(0,-1):entry
     const mapped=!!imageFor(kind,id)
     const material=own(new T.MeshStandardMaterial({
       vertexColors:true,side:back?T.DoubleSide:T.FrontSide,
       map:mapped?map:null,normalMap:mapped?normal:null
     }))
     if(mapped&&kind!=='grass_ground'&&id!=='cahokia'&&!id.startsWith('person-')){
       weather(material,normal,normal,1,1,id,kind,retention)
     }
     return new T.Mesh(shape,material)
   })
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
     if(store&&id!=='moscow-paint'&&!id.startsWith('istanbul-')&&cacheModel(store,id,items))items.forEach(x=>live.delete(x.geometry))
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
 return {own,texture,surface,model,bytes,retention,palette,dispose(){
   dead=true
   live.forEach(t=>t.dispose())
   bitmaps.forEach(x=>x.close())
   live.clear();textures.clear();bitmaps.clear()
 }}
}
