import {field as westField,fieldLevel,fieldColour,gardens} from './angkorGarden.js'
import {prairie} from './floodplain.js'
import {meadow,pastureNormal} from './meadow.js'
import {bedFor,contactFor} from './assets.js'
import * as T from 'three'
import {chips,grass,groundShader,shelf,stones} from './ground.js'
import {passageFloor} from './navigation.js'
import {reflectingSurface,pond,pondTerrain,lakebank} from './pond.js'
import {surroundings} from './precinct.js'
import {woodland} from './woodland.js'
import {terrainMaterials} from './data/land.js'
import {random} from './models/masonry.js'

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function field(x,z){
 // Continuous, non-periodic value noise. Vary at physically distinct scales.
 const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j
 const w=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz)
 function sample(i,j){
   let h=Math.imul(i,1597334677)^Math.imul(j,3812015801)
   h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b)
   return (h^(h>>>16))/2147483648
 }
 return (1-v)*(sample(i,j)*(1-w)+sample(i+1,j)*w)+v*(sample(i,j+1)*(1-w)+sample(i+1,j+1)*w)
}
// Smoothed relief in a local tangent plane, sampled on a 32 m grid.
// Keep the modern surface model away from the historical foundations.
export function terrain(site,grid){
 const id=site.id,s=T.MathUtils.smoothstep
 const az={jerusalem:180,tonga:180,lalibela:-90,pisa:-60,giza:0,delhi:0,kyoto:180,chichen:22.5}[id]*Math.PI/180
 const a=Math.cos(az),b=Math.sin(az)
 const reference={jerusalem:740,tonga:13,lalibela:grid[128*258]/4-12,pisa:5,giza:62,delhi:254,kyoto:99,chichen:35}[id]
 function relief(x,z){
    const u=128+clamp((z*b-x*a)/32,-127.999,127.999)
    const v=128+clamp((-z*a-x*b)/32,-127.999,127.999)
    const i=Math.floor(u),j=Math.floor(v),k=i+257*j,p=u-i,q=v-j
    return ((grid[k]*(1-p)+grid[k+1]*p)*(1-q)+(grid[k+257]*(1-p)+grid[k+258]*p)*q)/4-reference
 }
 return (x,z)=>{
   const d=Math.hypot(x,z),height=relief(x,z)
   const rough=field(x*.085,z*.068)*.18+field(x*.032,z*.052)*.21
   if(id==='lalibela')return 12+s(d,38,99)*(height-12+rough)
   if(id==='tonga')return -.008+s(d,15,57)*(Math.max(-4,height)+rough)
   if(id==='kyoto'){
      const garden=pondTerrain(x,z)
      return T.MathUtils.lerp(garden,Math.max(.32,height)+rough,s(d,90,178))
   }
   if(id==='giza'){
     const m=Math.max(Math.abs(x),Math.abs(z))
     const top=Math.max(Math.abs(x-334.41),Math.abs(z+353.86))
     const third=Math.max(Math.abs(x-574.45),Math.abs(z+739.19))
     const eastern=Math.max(Math.abs(x+202)-30,Math.abs(z+93)-89)
     const shelves=field(x*.013,z*.017+.11*field(x*.016,z*.025))
     const platform=Math.max(Math.abs(x)/1.57,Math.abs(z))
     const worn=field(x*.026+.47*shelves,z*.014)
     const seams=1-s(Math.abs(worn),0,.42)
     // Keep the terrace under the three smaller pyramids clear of modern
     // relief. Low ridges and hollows elsewhere suggest eroded rock.
     const natural=-.01+s(eastern,1,36)*(
       s(m,119,178)*(1.72*rough+1.29*shelves+.83*worn-.89*seams)
       +s(platform,142,325)*height
       +s(m,195,392)*(2.1*shelves-1.28*seams+1.46*worn))
     return T.MathUtils.lerp(8.5,T.MathUtils.lerp(6,natural,s(top,116,178)),s(third,65,127))
   }
   const plain=id==='chichen'?318:id==='pisa'?385:242
   // The centre is level. Outer ground takes its profile from the data.
   return -.012+s(d,plain,plain+167)*(height+rough)
 }
}
// A neutral receiver for studying the fabric of each building. The court
// in Lalibela is cut through this surface, which ends beneath its lip.
async function floorMesh(site,res){
 const {own}=res,bed=bedFor(site.id),contact=contactFor(site.id)
 const [stain,shade,map,normalMap,straw]=await Promise.all([res.texture('patina'),contact&&res.texture(contact),
   bed&&res.texture(bed),bed&&res.texture(bed,true),site.terrain&&res.texture('meadow')])
 if(shade)shade.wrapS=shade.wrapT=T.ClampToEdgeWrapping
 const plan=typeof __PLATES__==='undefined'?null:__PLATES__[site.id]?.plan
 const extent=plan?Math.max(Math.abs(plan.left),plan.left+plan.width,Math.abs(plan.top),plan.top+plan.height)*1.3:1
 const radius=site.horizon*12
 const pit=site.id==='lalibela'
 const outline=new T.Shape()
 outline.moveTo(-radius,-radius);outline.lineTo(radius,-radius)
 outline.lineTo(radius,radius);outline.lineTo(-radius,radius);outline.closePath()
 if(pit){
   const hole=new T.Path()
   hole.moveTo(-16,-16);hole.lineTo(-16,16);hole.lineTo(16,16);hole.lineTo(16,-16)
   hole.closePath();outline.holes.push(hole)
 }
 const khmer=site.id==='angkor'
 const geo=own(khmer?westField(radius):new T.ShapeGeometry(outline))
 geo.rotateX(-Math.PI/2)
 const uv=geo.attributes.uv
 const unit=bed==='grass_ground'?2.51:bed==='gravelly_sand'?2.48:2.7
 for(let j=0;j<uv.count;j++)uv.setXY(j,geo.attributes.position.getX(j)/unit,geo.attributes.position.getZ(j)/unit)
 const m=own(new T.MeshStandardMaterial({roughness:.92,color:0xcfcac0,map,normalMap,normalScale:new T.Vector2(.56,.56)}))
 if(site.id==='nanmadol')m.roughness=.93
 m.userData.contactWeight={value:1}
 m.customProgramCacheKey=()=> 'ground'+(khmer?'angkor':pit?'pit':site.id==='nanmadol'?'lagoon':site.terrain?'grass':'court')
 m.onBeforeCompile=s=>{
   s.vertexShader='varying float landY; varying vec2 metres;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n metres=position.xz;landY=position.y;')
   s.fragmentShader=(site.terrain?meadow:stones)+(pit?shelf:'')+'uniform float contactWeight; uniform sampler2D shadeTex; uniform float span; varying float landY; uniform float naturalCover; uniform sampler2D stain; varying vec2 metres;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 q=abs(metres);
      ${pit?'if(abs(metres.x)<1.56 && metres.y>17.97 && metres.y<38.)discard;':''}
      float rim=length(q);
      // A matte display ground. Keep even the finest grain fixed to the
      // surface when the camera moves. Mipmaps filter it into the distance.
      vec2 p=mat2(.819,.574,-.574,.819)*metres;
      float wash=patchwork(stain,p*.023).r;
      float cloud=texture2D(stain,metres*.171+.18*wash).r;
      float grain=texture2D(stain,p*1.29+.19*cloud).r;
      float dust=texture2D(stain,metres*5.71+.11*grain).r;
      float shade=0.;
      ${contact?`
        vec2 atlas=vec2(metres.x,-metres.y)/span*.5+.5;
        shade=contactWeight*texture2D(shadeTex,clamp(atlas,.001,.999)).r;
      `:''}
      ${bed?`
        vec3 textureColour=mix(patchwork(map,vMapUv),patchwork(map,p*.251+.029*cloud),.25);
        textureColour*=vec3(1.03,1.021,.99);
        float pale=dot(textureColour,vec3(.28,.62,.10));
        float farEdge=smoothstep(.8,6.35,rim/span);
        float soft=clamp(.035+farEdge*.86,0.,1.);
        vec3 paper=vec3(.61,.575,.505);
        vec3 court=mix(paper*.48+textureColour*.56,textureColour*vec3(1.,1.12,1.22),naturalCover);
        float relief=.73+.27*wash+.18*cloud+.16*(grain-.45)+.22*(dust-.5);
        court*=relief*(.87+.24*pale);
        float groundMix=patchwork(stain,p*.009).r;
        float grit=texture2D(stain,metres*.67+vec2(.115*cloud,.09*dust)).r;
        court*=.858+.19*groundMix+.132*grit;
        diffuseColor.rgb=mix(court,paper,soft)*(1.-.92*shade);
        ${khmer?fieldColour:''}
        ${site.terrain?'diffuseColor.rgb=mix(pasture(map,stain,metres),vec3(.39,.448,.245),smoothstep(580.,1250.,rim)); diffuseColor.rgb*=mix(vec3(1.),vec3(1.33,1.14,.84),smoothstep(0.,4.,landY)); diffuseColor.rgb*=1.-vec3(.82,.71,.64)*texture2D(canopy,clamp(.5+metres/2048.,.001,.999)).r;':''}
      `:''}
      ${pit?'diffuseColor.rgb=mix(shelfTone(stain,metres),diffuseColor.rgb,smoothstep(23.2,38.+14.*texture2D(stain,metres*.037).r,min(length(metres),16.+length(metres-vec2(0.,clamp(metres.y,0.,37.))))));':''}
      ${site.id==='nanmadol'?`
        vec2 current=vec2(.018*metres.x,.04*metres.y);
        float swell=patchwork(stain,current*.35).r;
        float wave=patchwork(stain,current+vec2(.18*swell,.083*cloud)).r;
        float ripple=patchwork(stain,metres*vec2(.21,1.6)+.25*wave+.21*swell).r;
        float horizon=smoothstep(28.,262.,length(metres));
        diffuseColor.rgb=mix(vec3(.039,.205,.227),vec3(.18,.35,.46),horizon);
        diffuseColor.rgb*=.35+.66*wave+.7*ripple+.26*swell;
        diffuseColor.rgb+=.28*smoothstep(.65,.88,ripple);
      `:''}
   `)
   if(khmer){
     Object.assign(s.uniforms,m.userData.garden)
     s.fragmentShader='uniform sampler2D stands; uniform sampler2D prairie;\n'+s.fragmentShader
   }
   if(straw){
     s.uniforms.straw={value:straw}
     s.uniforms.canopy={value:m.userData.canopy}
     s.fragmentShader='uniform sampler2D canopy;\n'+s.fragmentShader
   }
   if(bed)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',pastureNormal)
   s.uniforms.contactWeight=m.userData.contactWeight
   s.uniforms.shadeTex={value:shade}
   s.uniforms.span={value:site.terrain?310:extent}
   s.uniforms.naturalCover={value:site.terrain?1:bed==='grass_ground'?.54:bed==='gravelly_sand'?.32:0}
   s.uniforms.stain={value:stain}
 }
 const plane=new T.Mesh(geo,m)
 plane.position.y=pit?12:site.id==='nanmadol'?-1.64:-.005;plane.receiveShadow=true
 return plane
}

export async function landscape(scene,site,res,small){
 const jp=site.id==='kyoto',pit=site.id==='lalibela'
 const floor=jp?null:await floorMesh(site,res)
 if(floor)scene.add(floor)
 const surround=new T.Group()
 scene.add(surround)
 let env,loading,enabled=false
 const state={contactWeight:floor?.material.userData.contactWeight,water:null,setting:null,
   terrainHeight(x,z){
     if(site.id==='angkor'&&Math.abs(x)>4.7)return fieldLevel(z)
     if(site.id==='nanmadol'||site.id==='trowulan')return passageFloor(site.id,x,z)
     if(pit&&Math.abs(x)<1.01&&z>10.35&&z<38)return passageFloor(site.id,x,z)
     if(pit&&Math.max(Math.abs(x),Math.abs(z))<11.9)return 0
     return (enabled||jp)&&env?env.terrainHeight(x,z):pit?12:0
   },
   async show(on){
     if(on&&!env){
       try{
         loading??=environment(scene,surround,site,res,small)
         env=await loading
       }catch(e){loading=null;throw e}
     }
     if(on&&jp)await env.garden()
     enabled=on
     if(jp&&env)env.park.value=+on
     if(floor)floor.visible=!on
     surround.visible=on
     env?.setting?.set(on)
     state.setting=on?env?.setting:null
   }
 }
 if(jp){
   env=await environment(scene,surround,site,res,small)
   state.water=env.water
 }
 if(site.id==='nanmadol'){
   const water=res.own(new T.PlaneGeometry(site.horizon*24,site.horizon*24))
   state.water=reflectingSurface(scene,res.own,small,water,[0,-.005,0],await res.texture('patina'),'LAGOON')
 }
 if(site.id==='angkor')state.water=await gardens(scene,site,res,small,floor)
 if(site.terrain)Object.assign(state,await prairie(scene,site,res,small,floor))
 await state.show(false)
 return state
}

async function environment(scene,surround,site,res,small){
 const {own,surface,texture}=res,{id,horizon}=site
 const jp=id==='kyoto',eg=id==='giza'
 const rand=random(1497)
 const {layers,width}=terrainMaterials[id]
 const [ground,patina,rockMat,extra,third,mask,grid]=await Promise.all([
   surface(layers[0]==='grey_plaster'?'plaster':layers[0],{roughness:.98}),
   texture('patina'),
   (jp||eg||id==='chichen')?surface('stone',{color:jp?0x8b8269:eg?0xb2926a:0xd4c3ac},false):null,
   texture(layers[1]),texture(layers[2]),texture(id+'-land'),
   res.bytes('models/'+id+'-relief.bin').then(r=>r.arrayBuffer())
 ])
 const height=terrain(site,new Int16Array(grid))
 const pts=[],idx=[],uv=[],colors=[],bank=[]
 const pit=id==='lalibela'
 const divisions=jp||pit?(small?214:274):(small?158:226),side=divisions+1
 for(let i=0;i<=divisions;i++){
   for(let j=0;j<=divisions;j++){
     // Concentrate resolution near the building.
     const axis=k=>{
        const t=2*k/divisions-1
        return jp||pit?67*t+260*t**5+1280*t**13:eg?382*t+1400*t**3+2220*t**7+3800*t**15:159*t+505*t**3+2660*t**9
     }
     const x=axis(j),z=axis(i),y=height(x,z)
     pts.push(x,y,z)
     if(jp)bank.push(T.MathUtils.smoothstep(-lakebank(x,z),5,22))
     uv.push(x/width[0],z/width[0])
     const tone=.99+.055*field(x*.019,z*.022)+.036*field(x*.125,z*.089)
     const v=jp&&y<-.19?tone*.5:tone
     colors.push(v,v,v)
     const k=i*side+j
     if(i&&j&&!(pit&&Math.max(Math.abs(x),Math.abs(z))<16))idx.push(k-side-1,k-1,k,k-side-1,k,k-side)
   }
 }
 const geo=own(new T.BufferGeometry())
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 if(jp)geo.setAttribute('bank',new T.Float32BufferAttribute(bank,1))
 geo.setIndex(idx);geo.computeVertexNormals()
 const setting=['delhi','giza','pisa','chichen'].includes(id)?await surroundings(scene,site,res,terrainHeight,small):null
 groundShader(ground,site,patina,extra,setting,third,mask)
 if(eg||id==='chichen')chips(surround,own,site,rockMat)
 if(!jp&&!eg&&!pit)grass(surround,own,site,small,mask,terrainHeight)
 // Interpolate the rendered triangles. Sampling the original analytic
 // height outside the level precinct can leave rocks hovering over slopes.
 function terrainHeight(x,z){
   function cell(value){
     let start=0,end=divisions
     while(end-start>1){
       const mid=(start+end)>>1
       if(pts[mid*3]<value)start=mid;else end=mid
     }
     const lower=pts[start*3]
     return [start,(value-lower)/(pts[end*3]-lower)]
   }
   const [j,u]=cell(x),[i,v]=cell(z),k=(i*side+j)*3+1
   return u>v?pts[k]*(1-u)+pts[k+3]*(u-v)+pts[k+3*side+3]*v:
     pts[k]*(1-v)+pts[k+3*side]*(v-u)+pts[k+3*side+3]*u
 }
 const earth=new T.Mesh(geo,ground);earth.receiveShadow=true;(jp?scene:surround).add(earth)
 // The pavilion and pond stand alone in the opening view. Construct the
 // surrounding trees only if the visitor asks to see the garden.
 let planting
 function garden(){
   return planting??=woodland(surround,site,res,terrainHeight,small,setting)
     .catch(error=>{planting=null;throw error})
 }
 if(!eg&&!jp){
   const clusters=await garden()
   const color=geo.getAttribute('color')
   // Diffuse occlusion, integrated into the ground at each stand.
   const cells=Array.from({length:side},(_,i)=>pts[i*3])
   const shade=new Float32Array(side*side).fill(1)
   for(const {x,z,h} of clusters){
     const a=cells.findIndex(v=>v>x-h),b=cells.findIndex(v=>v>z-h)
     if(a<0||b<0)continue
     for(let i=b;i<side&&cells[i]<z+h;i++)for(let j=a;j<side&&cells[j]<x+h;j++){
       const t=Math.hypot(x-cells[j],z-cells[i])/h,k=i*side+j
       shade[k]=Math.max(.22,shade[k]*(.51+.49*T.MathUtils.smoothstep(t,.04,.85)))
     }
   }
   shade.forEach((v,k)=>color.setXYZ(k,color.getX(k)*v,color.getY(k)*v,color.getZ(k)*v))
 }
 if(eg){
   const shape=own(new T.DodecahedronGeometry(1,0))
   const amount=1300
   const rock=new T.InstancedMesh(shape,rockMat,amount),o=new T.Object3D()
   const p=shape.attributes.position
   for(let i=0;i<p.count;i++){
      const a=new T.Vector3().fromBufferAttribute(p,i)
      a.multiplyScalar(1+field(a.x*6+a.y*3,a.z*7)*.19)
      p.setXYZ(i,a.x,a.y,a.z)
   }
   shape.computeVertexNormals()
   for(let i=0;i<amount;i++){
      let x,z,r

         x=(rand()-.5)*464;z=(rand()-.5)*464
         if(Math.abs(x)<115&&Math.abs(z)<115)z=(z<0?-1:1)*(115+rand()*32)
         r=.045+rand()**3*(Math.max(Math.abs(x),Math.abs(z))>162?1.43:.22)
      o.scale.set(r,r*(.26+rand()*.54),r*(.59+rand()*.82))
      o.position.set(x,terrainHeight(x,z)-r*.094,z)
      o.rotation.set(rand()*.4,rand()*5,rand()*.5)
      o.updateMatrix();rock.setMatrixAt(i,o.matrix)
      rock.setColorAt(i,new T.Color().setScalar(.6+rand()*.55))
   }
   rock.receiveShadow=true;rock.castShadow=true;surround.add(rock);own(rock)
 }
 return {garden,setting,park:ground.userData.park,water:jp?pond(scene,own,small,terrainHeight,rockMat):null,terrainHeight}
}
