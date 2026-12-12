import * as T from 'three'
import {random} from './models/masonry.js'

// A triangular grid blends three offset patches. Explicit gradients keep
// the mip choice continuous at cell boundaries, even at grazing angles.
export const stones=`
 vec2 slip(vec2 p) {
   vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
   h+=dot(h,h.yzx+19.19);
   return fract((h.xx+h.yz)*h.zy);
 }
 vec3 patchwork(sampler2D tex,vec2 coord) {
   vec2 cell=mat2(1.,0.,-.5773503,1.154701)*coord*1.3;
   vec2 g=floor(cell),f=fract(cell);
   float z=1.-f.x-f.y;
   vec3 w=z>=0.?vec3(z,f.x,f.y):vec3(-z,1.-f.y,1.-f.x);
   w=w*w*w;w/=dot(w,vec3(1.));
   vec2 a=dFdx(coord),b=dFdy(coord);
   vec3 x=textureGrad(tex,coord+slip(g+(z>=0.?0.:1.)),a,b).rgb;
   vec3 y=textureGrad(tex,coord+slip(g+vec2(1.,0.)),a,b).rgb;
   vec3 v=textureGrad(tex,coord+slip(g+vec2(0.,1.)),a,b).rgb;
   return w.x*x+w.y*y+w.z*v;
 }`
export function groundShader(ground,site,patina,extra,setting){
 const egypt=site.id==='giza',maya=site.id==='chichen',kyoto=site.id==='kyoto'
 const paving=site.id==='delhi'
 const centre=kyoto?0:egypt?114.62:maya?27.8:site.id==='pisa'?8.15:7.12
 ground.onBeforeCompile=s=>{
   if(setting)Object.assign(s.uniforms,setting.uniforms)
   s.uniforms.stepWidth={value:site.ground[1]}
   s.uniforms.wall={value:centre}
   s.uniforms.stain={value:patina}
   s.uniforms.other={value:extra}
   s.fragmentShader=stones+(setting?'\nuniform sampler2D siteShadow; uniform float extent,nearby;':'')+'\nuniform float stepWidth,wall; uniform sampler2D stain,other;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec2 p=vMapUv*stepWidth;
     float edge=${egypt||maya?'max(abs(p.x),abs(p.y))':'length(p)'};
     float occlusion=${kyoto?'1.':'1.-.65*exp(-max(edge-wall,0.)*1.75)'};
     vec3 base=${paving?'texture2D(map,vMapUv).rgb':'patchwork(map,vMapUv)'};
     float broad=texture2D(stain,p*.0053).r;
     float variation=texture2D(stain,p*.042+.15*broad).r;
     float fine=texture2D(stain,p*.362+variation*.18).r;
     float weather=.23*fine+.38*variation+.39*broad;
     float reach=length(p);
     float distanceTint=texture2D(stain,vec2(.0016,.00253)*p+.08*broad).r;
     vec3 distant=patchwork(other,mat2(.077,.031,-.031,.077)*p);
     ${maya?`
       float broken=.39*variation+.33*fine+.28*broad;
       float lime=smoothstep(.31,.38,broken);
       float earth=smoothstep(.49,.75,weather+smoothstep(62.,145.,edge)*.51);
       vec3 faded=mix(vec3(.56,.246,.157),vec3(.83,.71,.57),smoothstep(.28,.58,broken));
       base=base*faded*(.51+.49*lime);
       base=mix(base,distant*vec3(1.31,1.45,1.05),earth*earth);
     `:paving?`
       vec2 offset=abs(p-vec2(20.,37.))-vec2(52.,73.);
       float courtyard=max(offset.x,offset.y);
       float outer=smoothstep(-3.,14.,mix(edge-18.,courtyard,nearby)+13.*(weather-.5));
       vec2 tile=floor(p*1.41);
       float warmth=slip(tile).y;
       base*=mix(vec3(.82,.71,.62),vec3(1.28,1.32,1.37),warmth);
       base=mix(base*(.56+.68*weather),distant*vec3(.92,1.28,.77),outer);
     `:egypt?`
       float bedrock=smoothstep(.27,.39,weather+variation*.13+fine*.08);
       base=mix(distant*vec3(.63,.54,.44),base,.14+.86*bedrock);
       base*=.86+.24*variation;
       vec3 sandTint=vec3(.43,.328,.244)*(.68+.51*distanceTint);
       base=mix(base,sandTint,smoothstep(139.,368.,reach)*.76);
       base*=.80+.45*broad;
     `:`
       float path=${kyoto?'0.':'(1.-smoothstep(1.,2.42,abs(p.x+.45*sin(p.y*.21))+fine*.7))*step(7.,p.y)'};
       base=mix(base,distant*vec3(.98,.64,.55),max(path,smoothstep(.35,.74,weather)*.76));
     `}
     ${setting?'vec2 maskUv=p/extent+.5; float border=max(abs(maskUv.x-.5),abs(maskUv.y-.5)); occlusion*=mix(textureLod(siteShadow,maskUv,.47).r,1.,smoothstep(.465,.498,border));':''}
     float closeGround=1.-smoothstep(45.,196.,reach);
     diffuseColor.rgb*=base*occlusion*clamp(.54+.54*weather+.44*mix(distanceTint,fine,closeGround),.35,1.4);
   `).replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*(.29+.71*closeGround);').replaceAll('texture2D( normalMap, vNormalMapUv ).xyz',paving?'texture2D( normalMap, vNormalMapUv ).xyz':'patchwork(normalMap,vNormalMapUv)'))
 }
}

// Near-field fragments. A single instanced draw covers the four faces and
// the loose clusters on the approach to the north entrance.
export function chips(scene,own,site,stone){
 const rand=random(36)
 const count=1730
 const geometry=own(new T.IcosahedronGeometry(1,0))
 const rubble=own(new T.InstancedMesh(geometry,stone,count))
 const o=new T.Object3D()
 for(let i=0;i<count;i++){
   const s=rand()**2
   const near=i<count*.31
   const radius=.025+s*(near?.069:.142)
   const along=near?rand()*32-22:rand()*231-115.5
   const outward=114.61+rand()**2*(near?12:5)
   const a=near?0:Math.PI*.5*(i%4)
   o.position.set(Math.cos(a)*along+Math.sin(a)*outward,-.009,Math.cos(a)*outward-Math.sin(a)*along)
   if(Math.hypot(o.position.x-site.figure[0],o.position.z-site.figure[2])<.36)o.position.z+=.8
   o.rotation.set(rand()*.3,rand()*4,rand()*.52)
   o.scale.set(radius,radius*(.3+rand()*.45),radius*(.68+rand()*.62))
   o.updateMatrix()
   rubble.setMatrixAt(i,o.matrix)
   rubble.setColorAt(i,new T.Color().setScalar(.6+rand()*.85))
 }
 rubble.castShadow=true;rubble.receiveShadow=true;scene.add(rubble)
}

// Clusters of short grass, dark at the roots. Leave a worn area around
// doorways and the approach to the north stair.
export function grass(scene,own,site,small){
 const rand=random(533),maya=site.id==='chichen'
 const vertices=[],tints=[],count=small?1260:2060
 for(let i=0;i<count;i++){
   const angle=rand()*Math.PI*2
   let x,z
   if(maya){
     const r=27.94+rand()**2*14,a=i%4*Math.PI/2
     const d=i%3===0?rand()*20-10:rand()*58-29
     x=i%3===0?d:Math.sin(a)*r+Math.cos(a)*d
     z=i%3===0?r:Math.cos(a)*r-Math.sin(a)*d
     if(Math.min(Math.abs(x),Math.abs(z))<5.2+rand()*.96)continue
   }else{
     const r=8.32+rand()**1.5*16
     x=Math.sin(angle)*r;z=Math.cos(angle)*r
     if(z>0&&Math.abs(x)<1.1+rand()*.8)continue
   }
   if(Math.hypot(x-site.figure[0],z-site.figure[2])<.38)continue
   const weight=(.36+.64*rand())*(maya?1.14:1)
   const tone=new T.Color(maya?0x827438:0x788331).lerp(new T.Color(0xac913e),rand()**2)
   for(let j=0;j<10;j++){
     const u=x+rand()*.29,v=z+rand()*.29
     const a=rand()*Math.PI*2
     const w=.006+rand()*.01,dx=w*Math.cos(a),dz=w*Math.sin(a)
     const h=weight*(.04+rand()*.126)
     vertices.push(u-dx,-.014,v-dz,u+dx,-.014,v+dz,u-h*3*dz+.038*(rand()-.3),h,v+h*2*dx)
     const c=tone.clone().multiplyScalar(.41+rand()*.62)
     for(const t of [.19,.3,1.58])tints.push(c.r*t,c.g*t,c.b*t)
   }
 }
 const g=own(new T.BufferGeometry())
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 g.computeVertexNormals()
 const m=own(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 const grass=new T.Mesh(g,m)
 grass.receiveShadow=true;scene.add(grass)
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
 person.add(shadow)
}
