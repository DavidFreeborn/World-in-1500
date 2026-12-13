import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { random } from './models/masonry.js'

const level = -.32
const tau = Math.PI * 2
const clamp = v => Math.max(0, Math.min(1, v))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (lo, hi, x) => T.MathUtils.smoothstep(x, lo, hi)

// In local metres about the pavilion, +z towards the pond. The outline
// follows the scale bar of the published garden plan. Islands, shoreline
// and landscape are references to the setting. See research/kyoto.md.
const perimeter = [
  [-6.1,4.26], [6.1,4.26], [6.1,-.3], [12.8,-.2], [17.3,1], [20.3,3.9],
  [22.2,11.81], [25.4,8.4], [28.7,9.2], [32,14.8], [35.2,21.6], [40.1,28],
  [46.5,37.4], [47.2,53.1], [37.9,54], [27.8,59.2], [21.2,63], [20.9,68.5],
  [14.9,73.2], [6.2,79.6], [1.4,76.1], [-3.4,77.2], [-8.2,85.6], [-14,84.7],
  [-17.7,81.3], [-21,74.6], [-32.3,74.1], [-46.4,72.2], [-55.7,66.1],
  [-61.4,60.1], [-60.9,49.4], [-52.8,48.4], [-42.7,44.3], [-33.1,46.8],
  [-30.3,45.5], [-29.8,40.1], [-38.5,37.5], [-50,35.8], [-64,32.3],
  [-69.1,26.5], [-71.4,19.4], [-69.6,9.5], [-63.4,-1.5], [-53.3,-8.6],
  [-39.4,-9.4], [-34.6,-13.1], [-32.1,-16.8], [-16,-14.2], [-2.1,-13],
  [-2.05,-8.6], [-3.44,-6.1], [-6.1,-6.1]
]
const islands = [
  [[-13.5,42], [-12.4,37.7], [-4.4,34.1], [-2.5,29.9], [1,27.8],
    [11.3,28.9], [16.5,32.2], [12.6,35], [6.7,36.8], [4.4,39.6], [-6,40]],
  [[-39.8,7], [-36.4,4.5], [-30.2,6.6], [-29.2,9.6], [-32.5,11], [-38.9,9.9]],
  [[-20.2,-1], [-17.8,-3.3], [-15.8,-2.5], [-15.4,1.2], [-18.2,2.1]],
  [[-60,22.7], [-59.3,15.3], [-57.8,12.1], [-56.6,17.5], [-55.3,23.8]]
]

function outline(vertices) {
  const edges = vertices.map(([x, z], i) => {
    const [u,v] = vertices[(i + 1) % vertices.length]
    const dx = u - x, dz = v - z
    return { x, z, v, dx, dz, inv: 1 / (dx * dx + dz * dz) }
  })
  return (x, z) => {
    let inside = false, closest = Infinity
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i], a = x - e.x, b = z - e.z
      if ((e.z > z) !== (e.v > z) && a < b * e.dx / e.dz) inside = !inside
      const t = clamp((a * e.dx + b * e.dz) * e.inv)
      const u = a - e.dx * t, v = b - e.dz * t
      closest = Math.min(closest, u*u + v*v)
    }
    return Math.sqrt(closest) * (inside ? 1 : -1)
  }
}
// The printed outline is approximate. Keep the measured promontory and
// fit the outer bank to the temple's quoted area of roughly 6,600 m².
const scaled = path => path.map(([x,z]) => Math.max(Math.abs(x),Math.abs(z))<7 ? [x,z] : [.951*x,.951*z])
const lake = outline(scaled(perimeter)), islets = islands.map(path=>outline(scaled(path)))
function rolling(x,z) {
  return .49*Math.sin(x*.76+Math.cos(z*.85)) + .42*Math.sin(.43*x + z) +
    .21*Math.cos(2.22*x - 1.25*z) + .12*Math.sin(2.39*z + 3.45*x)
}

// Signed distance to the waterline. Positive in open water.
export function lakebank(x,z) {
  let d=lake(x,z)
  if(d>0){
    for(const island of islets)d=Math.min(d,-island(x,z))
  }
  const free=smooth(7,14,Math.max(Math.abs(x),Math.abs(z)*1.35))
  return d+free*(rolling(x*.29,z*.25)*.77+rolling(x,z)*.19)
}

export function pondTerrain(x,z) {
  const r=Math.sqrt(x*x+z*z),d=lakebank(x,z)
  if(d>=0) return level - Math.min(.87*d,.96+.21*rolling(.26*x,.27*z))
  const shore=smooth(7.9,15,r)*(.36+.22*rolling(x*.24,z*.31)+.16*rolling(.63*x,.68*z))
  const hills=smooth(1.7,45,-d)*(5.4+2.51*rolling(.06*x,.061*z))
  return Math.min(level-.64*d,-.006+shore+hills)
}

// Shared vertices across the weathered faces of each stone. The silhouette,
// joints and bedding vary with each rock. The sample meshes are unit spheres.
function unitStone(detail) {
  const g=new T.IcosahedronGeometry(1,detail)
  const p=g.attributes.position,index=[],points=[],byKey=new Map()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const key=Math.round(x*1000)+2048*Math.round(y*1000)+4194304*Math.round(z*1000)
    if(!byKey.has(key)){
      byKey.set(key,points.length)
      points.push([x,y,z])
    }
    index.push(byKey.get(key))
  }
  g.dispose()
  return {index,points}
}

function bedRocks(scene,own,material,small) {
  const p=[],c=[],uv=[],idx=[],t=new T.Color(),rand=random(1360)
  const sphere=[0,1,2,4].map(unitStone)
  function stone(x,y,z,w,h,d,angle) {
    const far=x*x+z*z>32*32
    const detail=far?(w>.92&&!small?1:0):small?(w>.87?2:w>.29?1:0):w>.89?3:w>.61?2:w>.24?1:0
    const {index,points}=sphere[detail]
    const cs=Math.cos(angle),sn=Math.sin(angle)
    const slant=(rand()-.51)*.64,tilt=(rand()-.48)*.66,phase=rand()*tau
    const hue=new T.Color([0x7b8087,0x69716d,0x585957,0x7b796e,0x686c71][Math.floor(rand()*5)])
    hue.multiplyScalar(.68+rand()*.55)
    const lichen=.21+.79*rand()
    const start=p.length/3
    for(const [a,b,e] of points){
      // Clip the upper corners on two planes to suggest stone split
      // along joints, while keeping a softened silhouette near the water.
      const corner=Math.max(1,1.22*(a*.89+b*.46),1.31*(e*.71+b*.69),1.12*(-b*.87+e*.49))
      const r=(1+.112*Math.sin(6*a+3*b+phase)+.066*Math.sin(e*12+b*4+phase*5)+.115*(rand()-.5))/corner
      const u=(a*(1.33-.37*a*a)+slant*b)*w*r
      const v=(e*(1.27-.33*e*e)+tilt*.42*b)*d*r
      const yy=y+(b*(1.35-.39*b*b)+tilt*e)*h*r
      const xx=x+cs*u-sn*v,zz=z+sn*u+cs*v
      p.push(xx,yy,zz)
      uv.push((.88*xx+.67*zz-.13*yy)*.72,(yy-.56*zz+.32*xx)*.73)
      const moss=smooth(.36,.91,b+.63*rolling(xx*1.75,zz*1.75))*smooth(level-.07,level+.19,yy)
      t.copy(hue).lerp(mossGreen,moss*lichen)
      t.multiplyScalar((.68+.16*b+.36*rand())*(.28+.72*smooth(level-.03,level+.23,yy)))
      c.push(t.r,t.g,t.b)
    }
    for(const j of index)idx.push(start+j)
  }
  const mossGreen=new T.Color(0x566627)
  function finish(){
    const g=own(new T.BufferGeometry())
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setIndex(idx);g.computeVertexNormals()
    const m=own(material.clone())
    m.vertexColors=true;m.color.setHex(0xffffff);m.roughness=.84
    m.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 local;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n local=position;')
      s.fragmentShader='varying vec3 local;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        vec3 base=texture2D(map,vMapUv).rgb;
        vec3 detail=texture2D(map,mat2(1.37,3.91,3.91,-1.37)*vMapUv).rgb;
        float height=local.y+detail.r*.063;
        float low=1.-smoothstep(-.32,-.167,height);
        float stain=smoothstep(.68,.91,detail.x*.65+.35*base.r);
        float band=sin(24.*local.y+local.x*4.+local.z*5.7+sin(local.x*5.)+base.r*2.);
        diffuseColor.rgb*=base*mix(.55,1.28,stain)*(.97+.09*band);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.45,.51,.49),low);
      `)
    }
    const mesh=new T.Mesh(g,m);mesh.name='Shore stones'
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  return {stone,finish}
}

// The herbs and leaf litter are scenery. Leaf blades arch and fold in
// three dimensions and keep their positions when seen from above.
function bankPlants(scene,own,height,small) {
  const pos=[],tint=[],idx=[],rand=random(36211)
  const t=new T.Color(),green=new T.Color(0x96a643)
  function add(x,y,z,v) {
    pos.push(x,y,z);tint.push(t.r*v,t.g*v,t.b*v)
  }
  function leaf(x,y,z,a,r,b,w,tip) {
    const cs=Math.cos(a),sn=Math.sin(a),k=pos.length/3
    add(x,y,z,.52)
    add(x+.45*cs*r-w*sn,y+b,z+.45*sn*r+w*cs,.94)
    add(x+.57*cs*r,y+b+.32*w,z+.57*sn*r,1.17)
    add(x+.45*cs*r+w*sn,y+b,z+.45*sn*r-w*cs,.79)
    add(x+r*cs,y+tip,z+r*sn,1.16)
    idx.push(k,k+1,k+2,k+2,k+1,k+4,k,k+2,k+3,k+2,k+4,k+3)
  }
  function clump(x,z,r) {
    const heading=tau*rand()
    const distant=x*x+z*z>32*32
    const n=small?(distant?6:11):(distant?10:18)
    const palette=rand()
    for(let i=0;i<n;i++){
      const a=heading+2.39996*i+rand()*.28,cs=Math.cos(a),sn=Math.sin(a)
      const spread=(i+.5)/n
      const h=r*(.66+.52*rand())*(1.19-.17*spread)
      const w=(.012+.015*rand())*(small?1.14:1)
      const dx=w*sn,dz=-w*cs
      const xx=x+cs*spread*r*.27,zz=z+sn*spread*r*.27,yy=height(xx,zz)-.027
      const length=h*(.2+spread*.68),stem=h*(.9-.65*spread*spread)
      const k=pos.length/3
      t.setHex(0x34472b).lerp(green,palette*.46+rand()*.55).multiplyScalar(.75+.43*rand())
      add(xx+dx,yy,zz+dz,.16); add(xx-dx,yy,zz-dz,.21)
      for(const f of [.31,.66]){
        const bend=f**1.75*length
        const lift=stem*f+Math.sin(Math.PI*f)*.35*length
        add(xx+cs*bend+dx*(1-f),yy+lift,zz+sn*bend+dz*(1-f),f+.27)
        add(xx+cs*bend-dx*(1-f),yy+lift,zz+sn*bend-dz*(1-f),f+.41)
      }
      add(xx+cs*length,yy+stem,zz+sn*length,1.36)
      idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4,k+4,k+3,k+5,k+4,k+5,k+6)
    }
  }
  function bush(x,z,r) {
    const heading=tau*rand(),y=height(x,z)-.072
    const n=small?11:18
    const hue=rand()
    for(let i=0;i<n;i++){
      const a=heading+i*2.4+rand()*.34,spread=Math.sqrt(i/n)
      const h=r*(1.13-.64*spread*spread)*(.85+.28*rand())
      const xx=x+Math.cos(a)*r*spread*.84,zz=z+Math.sin(a)*r*spread*.84
      const k=pos.length/3,dx=Math.sin(a)*.021,dz=-Math.cos(a)*.021
      t.setHex(0x554128)
      add(x-dx,y,z-dz,.31);add(x+dx,y,z+dz,.48)
      add(xx-.31*dx,y+h,zz-.31*dz,.81);add(xx+.31*dx,y+h,zz+.31*dz,1)
      idx.push(k,k+2,k+1,k+2,k+3,k+1)
      for(let j=0;j<8;j++){
        const f=1-j*.057,b=rand()*.7+.5*j
        const u=mix(x,xx,f),v=mix(z,zz,f)
        const s=r*(.23+.26*rand())
        t.setHex(0x254126).lerp(green,.19*hue+.07+.44*rand()).multiplyScalar((.33+.78*f)*(.79+.38*rand()))
        leaf(u,y+h*f,v,a+2.39*j+b,s,s*.33,.22*s,s*(.09+rand()*.32))
      }
    }
  }
  function drift(x,z,distance) {
    const n=1+Math.floor(7*rand())
    for(let i=0;i<n;i++){
      const xx=x+(rand()-.5)*distance,zz=z+(rand()-.5)*distance
      if(height(xx,zz)>level-.045)continue
      const r=.05+.08*rand()
      t.setHex(rand()<.71?0x766333:0xd8964e).multiplyScalar(.73+.64*rand())
      leaf(xx,level+.003,zz,rand()*tau,r,.003,.23*r,.001)
    }
  }
  function finish(){
    const g=own(new T.BufferGeometry())
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    g.setIndex(idx);g.computeVertexNormals()
    const m=own(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    const mesh=new T.Mesh(g,m);mesh.name='Bank vegetation'
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  return {bush,clump,drift,finish}
}

function bank(scene,own,height,material,small) {
  const rocks=bedRocks(scene,own,material,small)
  const plants=bankPlants(scene,own,height,small)
  const rand=random(1779)
  // Project a point on the plan onto the actual terrain's waterline.
  // This compensates for the finite triangle size, especially on mobile.
  function place(x,z) {
    if(Math.abs(x)<7.24&&Math.abs(z)<7)return
    let u=0,v=0
    for(let j=0;j<4;j++){
      const dx=height(x+.54,z)-height(x-.54,z),dz=height(x,z+.54)-height(x,z-.54)
      const scale=Math.max(.14,Math.hypot(dx,dz))
      u=dx/scale;v=dz/scale
      const delta=T.MathUtils.clamp((level-height(x,z))/scale,-1,1)
      x+=u*delta;z+=v*delta
    }
    if(Math.abs(level-height(x,z))>.26)return
    const near=Math.hypot(x,z)<32
    const a=Math.atan2(v,u)+Math.PI/2
    const dense=rolling(.38*x,.34*z)>.034
    if(dense||rand()<.44){
      const r=(.28+.68*rand()**1.41)*(near?1:1.3)
      rocks.stone(x,level-.04,z,r,r*(.47+.65*rand()),r*(.64+.32*rand()),a+rand()-.5)
      for(let j=0;j<(near?3:1);j++){
        const b=a+rand()*3.15,rad=(.61+.79*rand())*r
        const xx=x+Math.cos(b)*rad,zz=z+Math.sin(b)*rad
        const s=r*(.16+.28*rand())
        rocks.stone(xx,height(xx,zz),zz,s,s*(.55+.72*rand()),s*.79,b)
      }
    }
    if(near){
      if(rand()<(dense?.53:.81)){
        const run=.2+rand()*1.6
        plants.clump(x+u*run,z+v*run,.29+rand()*.48)
      }
      if(rand()<.18){
        const run=1.1+rand()
        plants.bush(x+u*run,z+v*run,.38+rand()*.48)
      }
      if(rand()<.13)plants.drift(x-u*1.1,z-v*1.1,1.7)
    }else if(rand()<.21)plants.clump(x+u*.52,z+v*.52,.45+rand()*.48)
  }
  for(const path of [perimeter,...islands]){
    const points=scaled(path)
    points.forEach(([x,z],i)=>{
      const [u,v]=points[(i+1)%points.length]
      const length=Math.hypot(x-u,z-v)
      const step=Math.hypot(x,z)<32?.69:1.94
      const n=Math.ceil(length/step)
      for(let j=0;j<n;j++){
        const f=(j+.23+.56*rand())/n
        place(mix(x,u,f),mix(z,v,f))
      }
    })
  }
  // Small groups of partly submerged stones, following their broad
  // distribution on the plan. Keep roots below the bed in every case.
  for(const [x,z,r,high] of [
    [-11.61,17.91,.94,.48],[-5.07,18.39,.83,.34],[-13.28,.92,.79,.41],
    [-24.26,9.49,.69,.63],[-32.39,10.83,.54,.26],[-38.12,26.23,.73,.47],
    [21.67,46.05,.74,.66],[31.85,42.68,1.42,1.10],[6.51,8.31,.38,.12],
    [-7.01,60.53,.73,.65],[6.71,6.11,.36,.27],[12.13,2.96,.86,.57]
  ]){
    for(let i=0;i<5;i++){
      const spread=i?r*(.85+.54*rand()):0,a=i*2.39+rand()*.29
      const xx=x+spread*Math.cos(a),zz=z+spread*Math.sin(a)
      const b=i?r*(.31+.34*rand()):r
      const bottom=height(xx,zz)-.15,top=level+(i?rand()*.39:high)
      if(bottom>top)continue
      const h=.5*(top-bottom)
      rocks.stone(xx,bottom+h,zz,b,h,b*(.6+.26*rand()),a)
    }
  }
  plants.drift(-7.4,8.1,1.6);plants.drift(3.7,7.1,3.8)
  rocks.finish();plants.finish()
}

// Two repeatable wind spectra, with independent wave directions and
// wavelengths. Each pair of channels stores the x and z derivatives of
// a height field. Precompute the slopes once, then filter at pixel scale.
function ripples(own) {
  const rand=random(1471),n=128
  const data=new Float32Array(n*n*4)
  const cos=Float32Array.from({length:n},(_,i)=>Math.cos(tau*i/n))
  for(let band=0;band<2;band++){
    for(let k=0;k<54;k++){
      const length=3.5+rand()**1.61*41
      const angle=(band?1.98:1.33)+(rand()+rand()-1)*1.45
      const x=Math.round(Math.cos(angle)*length),z=Math.round(Math.sin(angle)*length)
      const phase=Math.floor(rand()*n)
      const energy=(1+length*.023)**-.66*.044
      const dx=x/length*energy,dz=z/length*energy
      let p=band*2
      for(let j=0;j<n;j++){
        let t=phase+z*j
        for(let i=0;i<n;i++){
          const v=cos[t&(n-1)]
          data[p]+=dx*v;data[p+1]+=dz*v
          t+=x;p+=4
        }
      }
    }
  }
  const rgba=Uint8Array.from(data,x=>Math.round(clamp(.5+x)*255))
  const tex=own(new T.DataTexture(rgba,n,n))
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.anisotropy=2
  tex.needsUpdate=true
  return tex
}

// Bed depth, wind shelter and colour variation. Sample the same triangles
// used by the walking camera to avoid a visible seam next to the rocks.
function shallows(own,height,small) {
  const w=small?144:224,h=small?122:190
  const data=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=(i+.5)/w*144-84,z=(j+.5)/h*122-27
    const depth=Math.max(0,level-height(x,z))
    const nearest=Math.max(Math.abs(x)-6.72,z-5.32)
    const cover=smooth(-1,4,Math.min(nearest,Math.max(Math.abs(x+9)-2.1,Math.abs(z-1.06)-1.3)))
    const k=(j*w+i)*4
    data[k]=clamp(depth/1.32)*255
    data[k+1]=clamp(.58+.18*rolling(.41*x,.34*z)+.12*rolling(.1*x,.12*z))*255
    data[k+2]=clamp(.47+.27*rolling(.67*x,.48*z)+.17*rolling(.14*x,.23*z))*255
    data[k+3]=cover*255
  }
  const tex=own(new T.DataTexture(data,w,h))
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}

const waterShader={
  name:'KyokoChi',
  uniforms:{
    ...Reflector.ReflectorShader.uniforms,
    time:{value:0},waves:{value:null},bed:{value:null},
    invW:{value:new T.Vector4()},depth:{value:null},
    key:{value:new T.Vector3()},sun:{value:new T.Color()},
    pixel:{value:new T.Vector2()},ambient:{value:1}
  },
  vertexShader:`
    varying vec4 projected;
    uniform mat4 textureMatrix;
    varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      projected=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }
  `,
  fragmentShader:`
    uniform sampler2D waves, tDiffuse, depth, bed;
    uniform vec3 key,sun;
    uniform vec2 pixel;
    uniform vec4 invW;
    uniform mat4 textureMatrix;
    uniform float time,ambient;
    varying vec4 projected;
    varying vec3 world;

    // Fresnel reflectance of unpolarised light at the air-water interface.
    float fresnel(float mu){
      float n=1.333;
      float c=sqrt(1.-(1.-mu*mu)/(n*n));
      float s=(mu-n*c)/(mu+n*c);
      float p=(n*mu-c)/(n*mu+c);
      return .5*(s*s+p*p);
    }
    void main(){
      vec3 eye=cameraPosition-world;
      float distanceToEye=length(eye);
      vec3 viewDir=eye/distanceToEye;
      vec2 p=world.xz;
      #ifdef KHMER
        vec2 edgeDist=vec2(32.5,25.)-abs(vec2(abs(p.x)-52.,p.y-177.));
        float shore=min(edgeDist.x,edgeDist.y);
        float silt=texture2D(bed,p*.021).r;
        float windShadow=texture2D(bed,p*.043+.17*silt).r;
        vec4 bank=vec4(.019+.935*smoothstep(1.65,6.7,shore+.43*silt),
            smoothstep(.35,4.,shore)*(.54+.78*windShadow),silt,smoothstep(0.,3.4,shore));
      #elif defined(LAGOON)
        float shoal=texture2D(bed,p*.019).r;
        float tide=texture2D(bed,p*.056+.14*shoal).r;
        vec4 bank=vec4(.107+.33*shoal+.18*tide,.82+tide,shoal,.84+.14*tide);
      #else
        vec4 bank=texture2D(bed,(p+vec2(84.,27.))/vec2(144.,122.));
      #endif
      float depthM=1.32*bank.r;
      vec2 drift=vec2(-.019,.041)*time;
      vec2 a=texture2D(waves,p*.127+drift).rg-.5;
      vec2 b=texture2D(waves,p*.192+vec2(.023,-.057)*time).ba-.5;
      mat2 turn=mat2(.83,.557,-.557,.83);
      vec2 c=texture2D(waves,turn*p*.392-drift*1.18).rg-.5;
      vec2 broad=texture2D(waves,p*.047+drift*.59).ba-.5;
      float shelter=(.47+.65*bank.g)*(.63+.37*bank.a)*(.45+.55*smoothstep(.0,.65,depthM));
      vec2 slope=(a*.98+b*.64+transpose(turn)*c*.39+broad*.54)*.027*shelter;
      #ifdef KHMER
        slope*=1.88;
      #elif defined(LAGOON)
        slope*=3.2;
      #endif
      vec3 normal=normalize(vec3(slope.x,1.,slope.y));
      vec3 ray=reflect(-viewDir,normal);
      float mu=max(.001,dot(viewDir,normal));

      // The reflected depth is oblique. Recover the hit's reciprocal w
      // with the inverse projection's last row. A wave scarcely distorts
      // a stone at the waterline, but shifts the reflection of a tall tree.
      vec2 uv=projected.xy/projected.w;
      float z=texture2D(depth,uv).x;
      float q=dot(invW,vec4(vec3(uv,z)*2.-1.,1.));
      float travel=z>.99999?1.:clamp(1.-projected.w*q,0.,1.);
      vec3 delta=ray-vec3(-viewDir.x,viewDir.y,-viewDir.z);
      vec4 perturbed=projected+textureMatrix*vec4(delta.x,-delta.z,delta.y,0.)*(distanceToEye*travel);
      vec2 shifted=perturbed.xy/perturbed.w;
      vec2 edge=min(uv,1.-uv);
      vec2 sampleUv=mix(uv,shifted,smoothstep(.0,.021,min(edge.x,edge.y)));
      vec2 spread=pixel*vec2(.42,.85)*travel;
      vec3 mirrored=texture2D(tDiffuse,sampleUv).rgb*.56+
        (texture2D(tDiffuse,sampleUv-spread).rgb+texture2D(tDiffuse,sampleUv+spread).rgb)*.22;
      float highlight=pow(clamp(dot(ray,key),0.,1.),2680.);
      mirrored+=sun*highlight*4.6*step(.99999,z);
      float f=fresnel(mu)*smoothstep(.0,.147,depthM);

      // Suspended sediment lends the water an olive cast. Transmission
      // reveals the submerged plinths and shallows near the bank.
      float transmission=exp(-3.31*depthM/sqrt(.437+.563*mu*mu));
      vec3 scattering=mix(vec3(.023,.044,.040),vec3(.054,.075,.047),bank.b);
      #ifdef LAGOON
        scattering=mix(vec3(.026,.146,.171),vec3(.092,.322,.291),shoal);
        scattering=mix(scattering,vec3(.16,.309,.413),smoothstep(46.,260.,length(p)));
      #elif defined(KHMER)
        scattering=mix(vec3(.018,.052,.046),vec3(.077,.104,.052),silt);
      #endif
      scattering*=ambient*(.49+.51*bank.a)*(1.+slope.y*2.);
      float opacity=max(.0001,1.-(1.-f)*transmission);
      vec3 radiance=f*mirrored+(1.-f)*(1.-transmission)*scattering;
      gl_FragColor=vec4(radiance/opacity,opacity);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
}

// Highest row that can contain the water plane. The mirror projects it
// to the same screen height. Keep a margin for perturbed reflection rays.
function reflectionRows(matrix,h) {
  const a=matrix.elements
  let top=-Infinity,behind=false
  for(let i=0;i<4;i++){
    const x=i&1?-84:60,z=i&2?-27:95
    const y=x*a[1]+level*a[5]+z*a[9]+a[13]
    const w=x*a[3]+level*a[7]+z*a[11]+a[15]
    if(w>0)top=Math.max(top,y/w)
    else behind=true
  }
  if(top===-Infinity)return 0
  if(top>.79)return h
  if(behind){
    // A rolled camera can expose more of the plane at the edge of its
    // frustum. Verify the homogeneous bound at all four corners.
    for(let i=0;i<4;i++){
      const x=i&1?-84:60,z=i&2?-27:95
      const y=x*a[1]+level*a[5]+z*a[9]+a[13]
      const w=x*a[3]+level*a[7]+z*a[11]+a[15]
      if(w<=0&&y>top*w)return h
    }
  }
  return top< -1.005?0:Math.ceil(h*(.603+.5*top))
}

export function pond(scene,own,small,terrainHeight,rockMat) {
  bank(scene,own,terrainHeight,rockMat,small)
  return reflectingSurface(scene,own,small,own(new T.PlaneGeometry(144,122)),[-12,level,34],shallows(own,terrainHeight,small))
}

// Horizontal surfaces share one optical model. The two Angkor tanks
// occupy the same plane so a single mirror is sufficient for both.
export function reflectingSurface(scene,own,small,geometry,position,bed,site=''){
  const shader=site?{...waterShader,name:site,fragmentShader:'#define '+site+' 1\n'+waterShader.fragmentShader}:waterShader
  const water=own(new Reflector(geometry,{
    textureWidth:small?512:1024,textureHeight:small?384:768,multisample:0,clipBias:0,shader
  }))
  water.rotation.x=-Math.PI/2
  water.position.set(...position)
  water.material.transparent=true
  const target=water.getRenderTarget(),u=water.material.uniforms
  target.depthTexture=new T.DepthTexture(target.width,target.height,T.UnsignedIntType)
  u.depth.value=target.depthTexture
  u.waves.value=ripples(own)
  u.bed.value=bed
  const mirror=water.onBeforeRender
  const lastView=new T.Matrix4(), lastLens=new T.Matrix4()
  const inverse=new T.Matrix4(), size=new T.Vector2(), viewProjection=new T.Matrix4()
  let sky=null,inited=false
  const lastSun=new T.Vector3()
  const visible=[]
  // Time only moves the surface normals. When the view, model and light
  // stand still the reflection is valid across every animated frame.
  water.onBeforeRender=function(renderer,scene,camera){
    water.userData.drawn=true
    const source=scene.children.find(obj=>obj.isDirectionalLight)
    renderer.getDrawingBufferSize(size)
    const scale=Math.min(1,Math.sqrt((small?290000:920000)/(size.x*size.y)))
    const w=Math.ceil(size.x*scale/32)*32,h=Math.ceil(size.y*scale/32)*32
    const children=scene.children
    let same=visible.length===children.length
    for(let i=0;i<children.length&&same;i++)same=visible[i]===(children[i].visible?children[i]:null)
    if(same&&(!source||lastSun.equals(source.position))&&sky===scene.environment&&lastView.equals(camera.matrixWorld)&&
      lastLens.equals(camera.projectionMatrix)&&w===target.width&&h===target.height)return
    const rows=site?h:reflectionRows(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),h)
    if(!rows)return
    if(!inited){
      if(!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float')){
        target.texture.type=T.UnsignedByteType
      }
      inited=true
    }
    if(source){
      lastSun.copy(source.position)
      u.key.value.copy(source.position).sub(source.target.position).normalize()
      u.sun.value.copy(source.color)
    }
    u.ambient.value=scene.environmentIntensity||.72
    target.setSize(w,h)
    target.scissorTest=rows<h
    target.scissor.set(0,0,w,rows)
    u.pixel.value.set(1/w,1/h)
    mirror.call(water,renderer,scene,camera)
    const a=inverse.copy(water.getReflectionCamera(camera).projectionMatrix).invert().elements
    u.invW.value.set(a[3],a[7],a[11],a[15])
    lastView.copy(camera.matrixWorld);lastLens.copy(camera.projectionMatrix)
    sky=scene.environment
    visible.length=children.length
    for(let i=0;i<children.length;i++)visible[i]=children[i].visible?children[i]:null
  }
  scene.add(water)
  return water
}
