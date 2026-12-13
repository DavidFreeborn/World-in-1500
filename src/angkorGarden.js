import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {woodland} from './woodland.js'
import {random} from './models/masonry.js'

// West is positive z. The length and breadth follow the guide to the
// monument. The offsets and water level illustrate one possible season.
const offset=52,west=177,dx=32.5,dz=25
export function openings(shape){
 for(const x of [-offset,offset]){
    const hole=new T.Path()
    hole.moveTo(x-dx,-west-dz)
    hole.lineTo(x-dx,-west+dz)
    hole.lineTo(x+dx,-west+dz)
    hole.lineTo(x+dx,-west-dz)
    hole.closePath();shape.holes.push(hole)
 }
}
export const fieldColour=`
  float apron=max(q.x-97.,q.y-110.);
  float wear=1.-smoothstep(4.6,8.7,q.x+.86*grain+.93*cloud);
  float swale=patchwork(stain,p*.011+cloud*.05).r;
  float sun=patchwork(stain,p*.067+.15*wash).r;
  float path=max(wear,1.-smoothstep(.5,6.,abs(apron)+2.*grain));
  float fieldMask=smoothstep(-.3,9.,apron+3.1*cloud+3.*sun)*(1.-path);
  vec3 tuft=patchwork(prairie,metres*.41);
  float canopyShade=texture2D(stands,clamp(.5+metres/1024.,.001,.999)).r;
  vec3 straw=mix(vec3(.065,.126,.049),vec3(.286,.235,.102),smoothstep(.26,.72,.57*swale+.27*sun+.16*groundMix));
  vec3 green=straw*(.48+1.64*tuft.g+.45*cloud+.24*grain);
  diffuseColor.rgb=mix(diffuseColor.rgb,green,fieldMask)*(1.-canopyShade*.86);
`
// Both pools sit in one plane, sharing one reflection. At high elevation
// the tower lies outside the reflected view. The sky then dominates.
function mirror(scene,own,small,map){
 const geom=own(new T.PlaneGeometry(dx*2+offset*2,dz*2))
 const pond=own(new Reflector(geom,{
   color:0x264743,textureWidth:small?464:960,textureHeight:small?320:600,multisample:0,
   shader:{
    name:'West ponds',
    uniforms:{textureMatrix:{value:null},color:{value:null},tDiffuse:{value:null},waves:{value:null},power:{value:0},day:{value:1}},
    vertexShader:`
     uniform mat4 textureMatrix;
     varying vec4 reflected;
     varying vec3 surface;
     void main(){
       surface=(modelMatrix*vec4(position,1.)).xyz;
       reflected=textureMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);
     }`,
    fragmentShader:`
     varying vec4 reflected;
     varying vec3 surface;
     uniform float power,day;
     uniform sampler2D waves,tDiffuse;
     void main(){
       vec2 p=surface.xz;
       vec2 d=vec2(32.5,25.)-abs(vec2(abs(p.x)-52.,p.y-177.));
       if(d.x<0.||d.y<0.)discard;
       float depth=smoothstep(.45,5.2,min(d.x,d.y));
       vec3 view=normalize(cameraPosition-surface);
       float wind=texture2D(waves,p*vec2(.15,.33)).r;
       vec2 slope=vec2(texture2D(waves,p*vec2(1.07,.43)+wind*.28).r,
                       texture2D(waves,p*vec2(.32,1.72)+wind*.063).r)-.5;
       float glint=pow(clamp(1.-view.y+.085*slope.x,0.,1.),3.);
       vec3 mud=mix(vec3(.125,.127,.059),vec3(.026,.072,.055),depth)*day;
       vec3 sky=vec3(.38,.56,.69)*(.75+wind*.29)*day;
       vec2 uv=reflected.xy/max(.0001,reflected.w)+slope*vec2(.0044,.023);
       if(power>.0)sky=mix(sky,texture2D(tDiffuse,clamp(uv,.003,.997)).rgb,power);
       vec3 water=mix(mud,sky,.126+.723*glint);
       water*=.93+.17*wind+.16*slope.y;
       gl_FragColor=vec4(water,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
   }
 }))
 pond.position.set(0,-.654,west);pond.rotation.x=-Math.PI/2
 const u=pond.material.uniforms,update=pond.onBeforeRender
 u.waves.value=map
 pond.onBeforeRender=function(renderer,world,camera){
   u.day.value=world.environmentIntensity/.72
   u.power.value=1-T.MathUtils.smoothstep(camera.position.y,14,32)
   if(u.power.value>0){
     if(!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float'))
        pond.getRenderTarget().texture.type=T.UnsignedByteType
     update.call(this,renderer,world,camera)
   }
 }
 scene.add(pond)
 return pond
}
export async function gardens(scene,site,res,small,floor){
 const {own}=res,rand=random(7124)
 const [groves,map,stain,stone]=await Promise.all([woodland(scene,site,res,()=>0,small,null),
   res.texture('grass_ground'),res.texture('patina'),res.surface('cutstone',{roughness:.9},false)])
 const n=768,shade=new Uint8Array(n*n)
 for(const {x,z,h} of groves){
   const r=.665*h,a=n/2+x*n/1024,b=n/2+z*n/1024
   for(let j=Math.ceil(b-r);j<=b+r;j++)for(let i=Math.ceil(a-r);i<=a+r;i++){
     const f=1-((i-a)**2+(j-b)**2)/(r*r)
     if(f<0||i<0||i>=n||j<0||j>=n)continue
     const k=i+n*j
     shade[k]+=(243-shade[k])*f**2
   }
 }
 const stands=own(new T.DataTexture(shade,n,n,T.RedFormat))
 stands.magFilter=T.LinearFilter;stands.minFilter=T.LinearMipMapLinearFilter
 stands.generateMipmaps=stands.needsUpdate=true
 floor.material.userData.garden={stands:{value:stands},prairie:{value:map}}
 const slabs=[]
 function blocks(x,z,w,d,y,along,pitch,dark){
   const span=along?w:d
   let a=-span*.5
   while(a<span*.5){
     const end=Math.min(span*.5,a+pitch*(.77+.44*rand())),b=end>span*.5-.52?span*.5:end
     const len=b-a,mid=(a+b)/2
     slabs.push([x+(along?mid:0),y-.132-rand()*.009,z+(along?0:mid),along?len-.014:w,.28,along?d:len-.014,dark])
     a=b
   }
 }
 for(const x of [-offset,offset])for(let j=0;j<5;j++){
   const step=.398,w=dx-j*step,d=dz-j*step
   for(const k of [-1,1]){
     blocks(x,west+k*(d-.15),2*w+.1,.472,-.16*j,true,1.27,.94-j*.11)
     blocks(x+k*(w-.15),west,.472,2*d-.77,-.16*j,false,1.27,.94-j*.11)
   }
 }
 // Continue the processional way out past the basins.
 for(let j=0;j<112;j++)blocks(0,136.26+(j+.5)*1.024,9.44,1.014,.057,true,1.52,.86)
 const parts=own(new T.InstancedMesh(own(new RoundedBoxGeometry(1,1,1,1,.024)),stone,slabs.length))
 const m=new T.Matrix4(),tone=new T.Color()
 slabs.forEach(([x,y,z,w,h,d,t],j)=>{
   parts.setMatrixAt(j,m.makeScale(w,h,d).setPosition(x,y,z))
   parts.setColorAt(j,tone.setHex(rand()<.37?0xb0a38e:0xb7a98c).multiplyScalar(t*(.82+.26*rand())))
 })
 parts.receiveShadow=true;scene.add(parts)
 return mirror(scene,own,small,stain)
}
