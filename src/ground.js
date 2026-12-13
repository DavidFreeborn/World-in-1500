import * as T from 'three'
import {terrainMaterials} from './data/land.js'
import {random} from './models/masonry.js'

// Rotate each scan around the lattice vertex, undo the rotation on normals.
// This avoids a repeated stone, crack or leaf at exact UV offsets. Gradients keep
// the mip choice continuous at cell boundaries, even at grazing angles.
export const shelf=`
 vec3 shelfTone(sampler2D tex,vec2 q){
   float dust=texture2D(tex,q*.09).r;
   float pit=texture2D(tex,q*vec2(.47,.36)+.086*dust).r;
   return vec3(.228,.124,.086)*(.48+.43*dust+.55*pit);
 }
`
export const stones=`
 vec2 slip(vec2 p) {
   vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
   h+=dot(h,h.yzx+19.19);
   return fract((h.xx+h.yz)*h.zy);
 }
 vec3 sampleStone(sampler2D tex,vec2 coord,vec2 g,vec2 dx,vec2 dy,bool bump){
   vec2 jitter=slip(g+vec2(.53,.23));
   vec2 axis=normalize(jitter-.5+vec2(.00013,0));
   mat2 rotate=mat2(axis.x,axis.y,-axis.y,axis.x);
   float scale=.87+.26*jitter.y;
   vec3 v=textureGrad(tex,rotate*(coord*scale)+jitter,rotate*(dx*scale),rotate*(dy*scale)).rgb;
   if(bump)v.xy=(v.xy-.5)*rotate+.5;
   return v;
 }
 vec3 stoneMix(sampler2D tex,vec2 coord,bool bump) {
   vec2 cell=mat2(1.,0.,-.5773503,1.154701)*coord*1.3;
   vec2 g=floor(cell),f=fract(cell);
   float z=1.-f.x-f.y;
   vec3 w=z>=0.?vec3(z,f.x,f.y):vec3(-z,1.-f.y,1.-f.x);
   w=w*w*w;w/=dot(w,vec3(1.));
   vec2 a=dFdx(coord),b=dFdy(coord);
   vec3 x=sampleStone(tex,coord,g+(z>=0.?0.:1.),a,b,bump);
   vec3 y=sampleStone(tex,coord,g+vec2(1.,0.),a,b,bump);
   vec3 v=sampleStone(tex,coord,g+vec2(0.,1.),a,b,bump);
   return w.x*x+w.y*y+w.z*v;
 }
 vec3 patchwork(sampler2D tex,vec2 coord){return stoneMix(tex,coord,false);}
 vec3 normals(sampler2D tex,vec2 coord){return stoneMix(tex,coord,true);}`
// Each surface has one unique, ground-registered mask. Its channels carry
// the amounts of worn ground, secondary cover, and large scale variations.
// Blend independent scans, with stable mip levels for the finest detail.
export function groundShader(ground,site,patina,extra,setting,third,mask){
 const {id}=site
 const {span,width}=terrainMaterials[id]
 const park=ground.userData.park={value:1}
 const egypt=id==='giza',maya=id==='chichen',kyoto=id==='kyoto',india=id==='delhi'
 const centre=kyoto||id==='tonga'||id==='lalibela'?0:egypt?114.62:maya?27.8:id==='pisa'?8.15:7.12
 ground.onBeforeCompile=s=>{
   if(setting){Object.assign(s.uniforms,setting.uniforms);setting.light.shade(s,true)}
   const u=s.uniforms
   u.park=park
   if(kyoto)s.vertexShader='uniform float park; attribute float bank; varying float distanceFromPond;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
     distanceFromPond=bank;
     float flatness=(1.-park)*bank;
     objectNormal=normalize(mix(objectNormal,vec3(0.,1.,0.),flatness));`).replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.y=mix(mix(position.y,.58,bank),position.y,park);`)
   u.stepWidth={value:new T.Vector3(...width)}
   u.wall={value:centre};u.stain={value:patina};u.other={value:extra}
   u.cover={value:third};u.track={value:mask};u.zone={value:span}
   s.fragmentShader=stones+(kyoto?'varying float distanceFromPond;':'')+(id==='lalibela'?shelf:'')+(setting?'\nuniform sampler2D siteShadow; uniform float extent,nearby;':'')+'\nuniform float park;uniform vec3 stepWidth; uniform float wall,zone; uniform sampler2D stain,other,cover,track;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec2 p=vMapUv*stepWidth.x;
     float edge=${egypt||maya?'max(abs(p.x),abs(p.y))':'length(p)'};
     float occlusion=${kyoto?'1.':'1.-.59*exp(-max(edge-wall,0.)*1.8)'};
     vec2 maskPoint=p/zone;
     float reach=length(p);
     float borderDistance=max(abs(maskPoint.x),abs(maskPoint.y));
     float broad=texture2D(stain,p*.00223).r;
     float grit=texture2D(stain,p*.176+.136*broad).r;
     float grain=texture2D(stain,p*1.36+.093*grit).r;
     vec2 uvMix=maskPoint+.5+vec2(grit-.5,grain-.5)*(.37/zone);
     vec3 field=texture2D(track,clamp(uvMix,.001,.999)).rgb;
     float vein=texture2D(stain,p*.013+vec2(.37,.51)+broad*.16).r;
     field=mix(field,vec3(vein,${egypt?'.72':'.84'},.56*vein+.44*broad),smoothstep(.414,.499,borderDistance));
     float nearDetail=1.-smoothstep(35.,129.,reach);
     float wear=field.r+.29*(grit-.48)+.19*(grain-.48);
     float veil=field.g+.27*(grit-.47)+.23*(grain-.5);
     vec3 primary=patchwork(map,vMapUv);
     vec3 secondary=patchwork(other,mat2(.83,.557,-.557,.83)*p/stepWidth.y);
     vec3 remote=patchwork(cover,mat2(.47,.8826,-.8826,.47)*p/stepWidth.z);
     vec3 base;
     float relief=1.;
     ${maya?`
       // Surviving lime, scattered ochre, breaks and weeds at the margin.
       vec3 lime=primary*vec3(1.65,1.82,2.05);
       float trace=(1.-smoothstep(6.,31.,length(p-vec2(-30.,-1.))));
       float red=trace*(1.-smoothstep(.18,.53,field.b+.62*(grain-.48)+.16*(grit-.52)));
       lime*=mix(vec3(1.),vec3(.68,.274,.177),red*.65);
       float exposed=smoothstep(.47,.79,wear);
       base=mix(lime,secondary*vec3(1.78,1.81,2.13),exposed);
       base=mix(base,remote*vec3(1.18,1.6,1.19),smoothstep(.13,.78,veil));
       relief=.56+.44*exposed;
     `:india?`
       // The stone joints and each slab's tone are defined in metres.
       // Change phase and length by row rather than repeating a tiled photo.
       float row=floor(p.y/.71);
       vec2 shift=slip(vec2(row,row-41.));
       vec2 slab=vec2(p.x/(.73+.65*shift.y)+shift.x,p.y/.71);
       vec2 px=fwidth(p)*vec2(.94,1.4);
       vec2 f=fract(slab+vec2(.005,.008)*(grain-.48));
       vec2 gap=.5-abs(f-.5);
       vec2 line=(1.-smoothstep(vec2(.002),.013+.61*px,gap))*(1.-smoothstep(.003,.21,px));
       float joint=max(line.x,line.y);
       float cut=slip(floor(slab)).x;
       cut=mix(cut,.53,smoothstep(.12,.66,px.x+px.y));
       vec3 slabColor=primary*mix(vec3(.66,.495,.357),vec3(.821,.663,.53),cut);
       slabColor*=.84+.25*vein+.12*grit;
       float soil=smoothstep(.3,.87,wear);
       base=mix(slabColor*(1.-.33*joint),secondary*vec3(1.29,1.86,1.7),soil);
       base=mix(base,remote*vec3(.62,.86,.58),smoothstep(.03,.92,veil)*soil);
       relief=.67;
     `:egypt?`
       float chips=smoothstep(.28,.72,wear);
       base=mix(primary*vec3(1.37,1.69,1.97),secondary*vec3(1.16,1.43,1.71),chips);
       vec3 plateau=remote*vec3(1.39,1.32,1.07);
       base=mix(base,plateau,smoothstep(.14,.73,veil)*.68);
       // Read the long, broken streaks of exposed rock in site coordinates.
       // The outer ground loses its small-scale gravel in aerial views.
       vec2 warp=vec2(broad-.51,vein-.48);
       vec2 q=vec2(dot(p,vec2(.96,.28)),dot(p,vec2(-.28,.96)))+warp*19.;
       q+=vec2(34.*vein,36.*broad)+vec2(.81,-.43)*grit;
       float outcrop=texture2D(stain,q*vec2(.00173,.00212)+warp*.12).r;
       float bed=texture2D(stain,q*vec2(.0031,.0069)+.2*outcrop).r;
       vec3 outer=patchwork(cover,p/168.3+warp*.22+vec2(.37,.48));
       float dark=1.-smoothstep(.28,.6,outcrop*.51+bed*.31+.18*field.b);
       float ledge=1.-smoothstep(.013,.113,abs(.36*bed+.52*vein+.12*grit-.49));
       vec3 wash=mix(vec3(.577,.392,.253),vec3(.365,.228,.142),dark*.86);
       wash*=.84+outer.r*.74+grit*.16-.16*ledge;
       base=mix(base,wash,smoothstep(113.,349.,edge)*.81);
       base*=1.+(bed-.5)*.51-(dark-.5)*.17+.17*(outcrop-.5);
       relief=1.21;
     `:id==='lalibela'?`
       base=mix(primary*vec3(2.1,1.46,1.26),secondary*vec3(.77,.59,.57),smoothstep(.19,.86,wear));
       base=mix(base,remote*vec3(.82,1.15,1.08),smoothstep(.14,.85,veil));
     `:kyoto?`
       base=mix(primary*vec3(.72,1.05,.8),secondary*vec3(1.8,2.31,1.44),smoothstep(.32,.68,wear));
       base=mix(base,remote*vec3(.72,1.21,.95),smoothstep(.19,.68,veil));
     `:`
       float trackWear=smoothstep(.2,.74,wear+.16*(primary.g-.14));
       base=mix(primary*vec3(.98,1.56,1.14),secondary*vec3(.73,.955,1.13),trackWear);
       base=mix(base,remote*vec3(.94,1.4,1.75),smoothstep(.1,.91,veil)*.74);
       relief=1.24-.81*trackWear;
     `}
     ${setting?'vec2 maskUv=p/extent+.5; float border=max(abs(maskUv.x-.5),abs(maskUv.y-.5)); occlusion*=mix(textureLod(siteShadow,maskUv,.47).r,1.,smoothstep(.465,.498,border));':''}
     float tint=clamp(.61+.45*field.b+.24*vein+.28*(grit-.5)+.17*(grain-.5),.57,1.32);
     diffuseColor.rgb*=base*tint*occlusion;
     ${id==='lalibela'?`
       if(abs(p.x)<1.56 && p.y>17.97 && p.y<38.)discard;
       float transition=smoothstep(20.06,25.+3.*grit,max(abs(p.x),abs(p.y)));
       diffuseColor.rgb=mix(shelfTone(stain,p),diffuseColor.rgb,transition);
       relief*=transition;`:''}
     ${kyoto?`float quiet=(1.-park)*distanceFromPond;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.65,.574,.456),quiet);
       relief*=1.-quiet;`:''}
   `).replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps
     .replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*relief*(.2+.8*nearDetail);'+(india?'mapN.xy-=line*sign(f-.5)*.41*(1.-soil);':''))
     .replaceAll('texture2D( normalMap, vNormalMapUv ).xyz','normals(normalMap,vNormalMapUv)'))
 }
}

// Near-field fragments. A single instanced draw covers the four faces and
// the loose clusters on the approach to the north entrance.
export function chips(scene,own,site,stone){
 const rand=random(36)
 const maya=site.id==='chichen'
 const count=maya?910:2610
 const geometry=own(new T.IcosahedronGeometry(1,0))
 const rubble=own(new T.InstancedMesh(geometry,stone,count))
 const o=new T.Object3D()
 for(let i=0;i<count;i++){
   const s=rand()**2
   const near=!maya&&i<count*.31
   const radius=maya?.007+s*.046:.017+s*(near?.082:.15)
   const along=near?rand()*32-22:(rand()-.5)*(maya?55:231)
   const outward=(maya?27.82:114.61)+rand()**2*(near?12:maya?1.17:6)
   const a=near?0:Math.PI*.5*(i%4)
   o.position.set(Math.cos(a)*along+Math.sin(a)*outward,-.013,Math.cos(a)*outward-Math.sin(a)*along)
   if(Math.hypot(o.position.x-site.figure[0],o.position.z-site.figure[2])<.36)o.position.z+=.8
   o.rotation.set(rand()*.3,rand()*4,rand()*.52)
   o.scale.set(radius,radius*(.3+rand()*.45),radius*(.68+rand()*.62))
   o.updateMatrix()
   rubble.setMatrixAt(i,o.matrix)
   rubble.setColorAt(i,new T.Color().setScalar(.6+rand()*.85))
 }
 rubble.castShadow=true;rubble.receiveShadow=true;scene.add(rubble)
}

// Small patches of living and dried grass. Read a reduced copy of the
// material mask once. Bitmap rows already run from negative to positive Z.
export function grass(scene,own,site,small,mask,ground){
 const rand=random(533),maya=site.id==='chichen',india=site.id==='delhi'
 const {span}=terrainMaterials[site.id]
 const sample=document.createElement('canvas')
 sample.width=sample.height=512
 const ctx=sample.getContext('2d')
 ctx.drawImage(mask.image,0,0,512,512)
 const pixels=ctx.getImageData(0,0,512,512).data
 const vertices=[],tints=[],indices=[]
 // Five vertices per curved blade. Stems spread from shared roots and
 // change direction part-way along the leaf.
 for(let j=0;j<17;j++){
   const a=j*2.399+rand()*.38
   const s=Math.sin(a),c=Math.cos(a)
   const w=.002+rand()*.005,v=.36+rand()*.69
   const bend=.016+rand()**1.3*.114,h=v*(.127-bend*.55)
   const x=(rand()-.5)*.042,z=(rand()-.5)*.042
   const i=vertices.length/3
   vertices.push(x-w*c,-.005,z+w*s, x+w*c,-.005,z-w*s)
   const midX=x+bend*.26*s,midZ=z+bend*.26*c
   vertices.push(midX-w*c*.74,h*.75,midZ+w*s*.74,midX+w*c*.74,h*.75,midZ-w*s*.74)
   vertices.push(x+bend*s,h,z+bend*c)
   indices.push(i,i+1,i+2, i+1,i+3,i+2, i+2,i+3,i+4)
   const f=.53+rand()*.69
   for(const t of [.25,.31,.96,.93,1.54])tints.push(f*t,f*t,t*f*.95)
 }
 const g=own(new T.BufferGeometry())
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 g.setIndex(indices);g.computeVertexNormals()
 const m=own(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 const capacity=small?1500:3600
 const blades=own(new T.InstancedMesh(g,m,capacity)),o=new T.Object3D()
 const green=new T.Color(india?0x899041:0x74782e),straw=new T.Color(0xb49955)
 let k=0
 for(let i=0;i<1300&&k<capacity;i++){
    const a=rand()*Math.PI*2
    const r=india?16+83*rand():8.27+rand()**1.54*49
    let x=Math.cos(a)*r,z=Math.sin(a)*r
    if(maya){
       const side=(i%4)*Math.PI/2,along=rand()*55.5-27.75
       const out=27.92+rand()**2*1.82
       if(Math.abs(along)<5.3||i>283)continue
       x=along*Math.cos(side)+out*Math.sin(side)
       z=out*Math.cos(side)-along*Math.sin(side)
    }
    const on=4*(Math.floor((z/span+.5)*512)*512+Math.floor((x/span+.5)*512))
    const worn=pixels[on]/255,dry=pixels[on+1]/255
    if(india?dry<.38||worn<.84:maya?worn<.48:worn>.39)continue
    if(Math.hypot(x-site.figure[0],z-site.figure[2])<.41)continue
    const count=3+rand()*13,size=(.39+rand()**2*.84)*(maya?.59:india?1.6:1)
    for(let j=0;j<count&&k<capacity;j++){
       const u=x+(rand()-.5)*.71,v=z+(rand()-.5)*.55
       const f=size*(.64+rand()*.79)
       o.position.set(u,ground(u,v)-.006,v)
       o.rotation.y=rand()*6.28
       o.scale.set(f,f*(.58+rand()*.72),f)
       o.updateMatrix();blades.setMatrixAt(k,o.matrix)
       blades.setColorAt(k,green.clone().lerp(straw,Math.min(1,dry*.72+rand()**3*.76)))
       k++
    }
 }
 blades.count=k
 blades.receiveShadow=true;scene.add(blades)
}

// Contact beneath the two shoes. Attached to the scale figure so that it
// follows the visibility switch. The annotation tool ignores this surface.
export function contact(person,own){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const g=c.getContext('2d')
 for(const dir of [0,-1,1]){
   g.save()
   g.translate(64+dir*13,59-dir*5)
   g.scale(dir?.31:.98,dir?.52:.83)
   const paint=g.createRadialGradient(0,0,0,0,0,64)
   paint.addColorStop(0,dir?'rgba(28,17,8,.79)':'rgba(46,29,12,.37)')
   paint.addColorStop(1,'rgba(28,17,8,0)')
   g.fillStyle=paint;g.fillRect(-64,-64,128,128);g.restore()
 }
 const tex=own(new T.CanvasTexture(c))
 tex.colorSpace=T.SRGBColorSpace
 const m=own(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 const shadow=new T.Mesh(own(new T.PlaneGeometry(1.08,1.04)),m)
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.002
 shadow.raycast=()=>{}
 shadow.userData.passThrough=true
 person.add(shadow)
}
