import {atelier} from './models/carving.js'
import {naga} from './models/naga.js'
import * as T from 'three'
import {reflectingSurface} from './pond.js'
import {woodland} from './woodland.js'
import {random} from './models/masonry.js'

// West is positive z. The length and breadth follow the guide to the
// monument. The offsets and water level illustrate one possible season.
const offset=52,west=177,dx=32.5,dz=25
// Keep the terrace and the walk at the surveyed model datum. The
// forecourt falls below the walk, reaching the bank at the first pool.
export const fieldLevel=z=>-1.5*T.MathUtils.clamp((z-136.26)/13.74,0,1)
export function field(radius){
 const band=(a,b)=>{
   const shape=new T.Shape()
   shape.moveTo(-radius,-a);shape.lineTo(radius,-a);shape.lineTo(radius,-b)
   shape.lineTo(-radius,-b);shape.closePath()
   return shape
 }
 const shape=band(150,radius)
 for(const x of [-offset,offset]){
    const hole=new T.Path()
    hole.moveTo(x-dx,-west-dz)
    hole.lineTo(x-dx,-west+dz)
    hole.lineTo(x+dx,-west+dz)
    hole.lineTo(x+dx,-west-dz)
    hole.closePath();shape.holes.push(hole)
 }
 const g=new T.ShapeGeometry([band(-radius,136.26),band(136.26,150),shape])
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,fieldLevel(-p.getY(i)))
 g.computeVertexNormals()
 return g
}
export const fieldColour=`
  float apron=max(q.x-97.,q.y-110.);
  float wear=1.-smoothstep(4.6,8.7,q.x+.86*grain+.93*cloud);
  float swale=patchwork(stain,p*.011+cloud*.05).r;
  float sun=patchwork(stain,p*.067+.15*wash).r;
  wear*=1.-smoothstep(465.,528.,metres.y+swale*22.);
  float path=max(wear,1.-smoothstep(.5,6.,abs(apron)+2.*grain));
  float fieldMask=smoothstep(-.3,9.,apron+3.1*cloud+3.*sun)*(1.-path);
  vec3 tuft=patchwork(prairie,metres*.41);
  float canopyShade=texture2D(stands,clamp(.5+metres/1024.,.001,.999)).r;
  vec3 straw=mix(vec3(.065,.126,.049),vec3(.286,.235,.102),smoothstep(.26,.72,.57*swale+.27*sun+.16*groundMix));
  vec3 green=straw*(.48+1.64*tuft.g+.45*cloud+.24*grain);
  float curb=abs(q.x-4.6);
  float shadow=(1.-smoothstep(.2,2.8,curb+.6*grain))*smoothstep(136.,150.,metres.y)*(1.-smoothstep(463.,481.,metres.y));
  float nearPool=max(abs(q.x-52.)-32.5,abs(metres.y-177.)-25.);
  float bank=(1.-smoothstep(.05,1.63,nearPool+.67*sun));
  green*=.79+.49*sun+.46*(dust-.52);
  diffuseColor.rgb=mix(diffuseColor.rgb,green,fieldMask)*(1.-canopyShade*.86)*(1.-.41*shadow-.29*bank);
`
// Two disconnected faces avoid running the mirror shader across land.
function mirror(scene,own,small,map){
 const surfaces=[-offset,offset].map(x=>{
   const face=new T.Shape()
   face.moveTo(x-dx,-dz);face.lineTo(x+dx,-dz)
   face.lineTo(x+dx,dz);face.lineTo(x-dx,dz);face.closePath()
   return face
 })
 return reflectingSurface(scene,own,small,own(new T.ShapeGeometry(surfaces)),[0,-2.126,west],map,'KHMER')
}
export async function gardens(scene,site,res,small,floor){
 const {own}=res,rand=random(7124)
 const [groves,map,stain,stone]=await Promise.all([woodland(scene,site,res,(x,z)=>fieldLevel(z),small,null),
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
 for(const x of [-offset,offset])for(let j=0;j<8;j++){
   const step=.398,w=dx-j*step,d=dz-j*step
   for(const k of [-1,1]){
     blocks(x,west+k*(d-.15),2*w+.1,.472,-1.5-.16*j,true,1.27,.94-j*.11)
     blocks(x+k*(w-.15),west,.472,2*d-.77,-1.5-.16*j,false,1.27,.94-j*.11)
   }
 }
 // The western gate lies beyond this study. In the last few metres
 // the paving recedes into the display ground at the edge of the model.
 const start=136.26,length=350,finish=start+length
 const rails=[]
 const sink=z=>1.61*T.MathUtils.smoothstep(z,finish-28,finish)
 const row=(...block)=>slabs.push(block)
 for(const x of [-offset,offset])row(x,-3.36,west,dx*2,.74,dz*2,.37)
 for(let j=0;j<384;j++){
   const pitch=length/384,z=start+pitch*(j+.5)
   row(0,-1.16-sink(z+4),z,9.02,1.97,pitch,.66)
   const u=slabs.length
   blocks(0,z,9.4,pitch-.008,.021,true,1.51,.84+.061*rand())
   for(let k=u;k<slabs.length;k++){
     const block=slabs[k]
     const drop=sink(z+rand()*5.9+.97*Math.sin(2*block[0]))
     block[1]-=drop*.5
     block[4]+=drop
     block[1]-=drop
   }
 }
 // The spacing of the six lateral descents is approximate.
 const gaps=[165.3,219.6,270.9,322.6,376.3,429.4]
 for(const side of [-1,1]){
   for(let j=0;j<4;j++){
     const n=205+j*3,d=(length-9)/n
     for(let i=0;i<n;i++){
       const z=start+(i+.5)*d
       row(side*(j===0?4.516:4.479),-.376-j*.364-sink(z),z,.277,.354,d-.013,.698-.055*j+.15*rand())
     }
   }
   for(const z of gaps){
     for(let j=0;j<9;j++)row(side*(4.845+j*.341),-.863-.166*j,z,.347,1.79,4.67,.78+.13*rand())
   }
   let a=start+.46
   for(const z of [...gaps,finish-25]){
     const b=z-2.48,x=side*4.32,n=Math.ceil((b-a)/1.652),step=(b-a)/n
     for(let j=0;j<=n;j++){
       const p=a+j*step
       row(x,.109,p,.626,.218,.59,.814)
       row(x,.365,p,.42,.34,.395,.78)
       row(x,.571,p,.578,.136,.57,.91)
       if(j<n)rails.push([x,.849,p+step/2,.253,.261,step-.006,.85+.086*rand()])
     }
     a=z+2.48
   }
 }
 // Only bevel the wearing face to limit the cost of the reflection.
 const vertices=[],uvs=[]
 const square=(s,h)=>[[-s,h,s],[s,h,s],[s,h,-s],[-s,h,-s]]
 const base=square(.5,-.5),lip=square(.5,.46),top=square(.492,.5)
 function quad(a,b,c,d){
   vertices.push(...a,...b,...c,...c,...d,...a)
   uvs.push(0,0,1,0,1,1,1,1,0,1,0,0)
 }
 for(let i=0;i<4;i++){
   const j=(i+1)%4
   quad(base[i],base[j],lip[j],lip[i])
   quad(lip[i],lip[j],top[j],top[i])
 }
 quad(...top);quad(...base.reverse())
 const flags=own(new T.BufferGeometry())
 flags.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 flags.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 flags.computeVertexNormals()
 const beam=own(new T.CylinderGeometry(1,1,1,24))
 beam.rotateX(Math.PI/2)
 const m=new T.Matrix4(),tone=new T.Color()
 stone.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 stoneP=(instanceMatrix*vec4(position,1.)).xyz;
     vMapUv=(abs(normal.y)>.68?stoneP.xz:abs(normal.x)>.68?stoneP.zy:stoneP.xy)*.39+fract(instanceMatrix[3].xz*.79);
     vNormalMapUv=vMapUv;`)
 }

 for(const [geom,list] of [[flags,slabs],[beam,rails]]){
   const parts=own(new T.InstancedMesh(geom,stone,list.length))
   list.forEach(([x,y,z,w,h,d,t],j)=>{
     parts.setMatrixAt(j,m.makeScale(w,h,d).setPosition(x,y,z))
     parts.setColorAt(j,tone.setHex(rand()<.37?0x988f81:0xaaa18c).multiplyScalar(t*(.9+.17*rand())))
   })
   parts.castShadow=parts.receiveShadow=true
   scene.add(parts)
 }
 const carved=own(stone.clone())
 carved.vertexColors=true
 function terminal(near){
   const shop=atelier(()=>carved,791)
   const c=shop.material('stone',1.38)
   naga(shop,{earth:c(0x70695d),grey:c(0x908877),dull:c(0x817869),cream:c(0xa2977d),
      tan:c(0x99917f),dark:c(0x61594b),recess:c(0x393733),shade:k=>c(0x918875,k)},near)
   const g=own(shop.finish().children[0].geometry)
   g.scale(.596,.596,.596)
   return g
 }
 const heads=[terminal(true),terminal(false)]
 for(const z of gaps){
   const lod=new T.LOD()
   lod.position.z=z
   heads.forEach((g,i)=>{
     const ends=own(new T.InstancedMesh(g,carved,4))
     for(let j=0;j<4;j++){
       const side=j&1?1:-1,facing=j&2?1:-1
       ends.setMatrixAt(j,m.makeRotationY(facing>0?0:Math.PI).setPosition(side*4.32,.024,-facing*2.49))
     }
     ends.castShadow=ends.receiveShadow=true
     lod.addLevel(ends,i?49:0,.07)
   })
   scene.add(lod)
 }
 return mirror(scene,own,small,stain)
}
