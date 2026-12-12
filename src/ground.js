import * as T from 'three'
import {random} from './models/masonry.js'

// Give the near ground a finer grain without adding another texture download.
// The broad shadow at the foot fades with distance from the wall.
export function groundShader(ground,site){
 const egypt=site.id==='giza',maya=site.id==='chichen',kyoto=site.id==='kyoto'
 const paving=site.id==='delhi'
 const centre=kyoto?0:egypt?114.62:maya?27.8:site.id==='pisa'?8.15:7.12
 ground.onBeforeCompile=s=>{
   s.uniforms.stepWidth={value:site.ground[1]}
   s.uniforms.wall={value:centre}
   s.fragmentShader='uniform float stepWidth,wall;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec2 metres=vMapUv*stepWidth;
     vec2 rUv=mat2(.281,-.127,.127,.281)*vMapUv;
     vec3 base=texture2D(map,vMapUv).rgb;
     ${paving?'':`
     vec3 distant=texture2D(map,rUv).rgb;
     vec3 detail=texture2D(map,mat2(2.18,-1.55,1.55,2.18)*vMapUv).rgb;
     float blending=smoothstep(7.,54.,length(vViewPosition));
     base=mix(base,distant,.23+.35*blending);
     base*=mix(vec3(1.),clamp(detail/(distant+.002),.42,1.5),.37*(1.-blending));`}
     float edge=${egypt||maya?'max(abs(metres.x),abs(metres.y))':'length(metres)'};
     float occlusion=${kyoto?'1.':'1.-.6*exp(-max(edge-wall,0.)*2.1)'};
     diffuseColor.rgb *= base*occlusion;
   `)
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
