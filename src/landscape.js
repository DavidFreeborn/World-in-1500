import * as T from 'three'
import {chips,grass,groundShader} from './ground.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {random} from './models/masonry.js'

const pi=Math.PI
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function field(x,z){
 return (Math.sin(x+.6*Math.cos(z*1.08))+Math.cos(z*1.38+.57*Math.sin(x*.76))+
 .55*Math.sin(1.7*x+2.3*z)+.24*Math.sin(4.58*x-3.14*z)+.12*Math.sin(8.3*z+7*x))*.34
}
function lakebank(x,z){
 // Ground along the north shore with a promontory beneath the pavilion.
 const point=Math.max(Math.abs(x)-6.1,z-4.26)
 return Math.min(point,z+6.6+field(x*.18,z*.12)*2,23+field(x*.3,z*.21)*4-Math.abs(x),42-z+field(x*.16,z*.11)*6)
}
function terrain(site){
 const kyoto=site.id==='kyoto',egypt=site.id==='giza'
 const base=site.horizon
 const rise=(x,z)=>{
    const d=Math.hypot(x,z),f=d/base
    const noise=field(x/base*5,z/base*5)
    const beyond=clamp((f-.85)*1.35)
    let h=-.006
    if(kyoto)h+=clamp(-lakebank(x,z)*.5,-1,0)*1.08+clamp((d-9)*.18)*(.15+.23*field(x*.4,z*.4))
    if(egypt)h+=clamp((d-142)*.023)*(1.23+2.2*field(x*.06,z*.06))
    return h+beyond*base*(.072+.065*noise)*(kyoto?2.3:egypt?.47:.64)
 }
 return rise
}
export async function landscape(scene,site,res,small){
 const {own,surface,texture}=res,{id,horizon}=site
 const jp=id==='kyoto',eg=id==='giza',pine=id==='pisa'
 const rand=random(1497),height=terrain(site)
 const [ground,trees,rockMat,grove]=await Promise.all([
   surface(site.ground[0],{roughness:1}),
   eg?null:texture('trees'),
   (jp||eg)?surface('stone',{color:jp?0x8b8269:0xb2926a},false):null,
   eg?null:texture(pine||id==='delhi'?'open':'grove')
 ])
 const pts=[],idx=[],uv=[],colors=[]
 const divisions=small?116:168,side=divisions+1
 for(let i=0;i<=divisions;i++){
   for(let j=0;j<=divisions;j++){
     // Concentrate resolution near the building.
     const axis=k=>{
        const t=2*k/divisions-1
        return horizon*(t*.75+t**3*3.1)
     }
     const x=axis(j),z=axis(i),y=height(x,z),d=Math.hypot(x,z),m=Math.max(Math.abs(x),Math.abs(z))
     pts.push(x,y,z)
     uv.push(x/site.ground[1],z/site.ground[1])
     let shadow=clamp(((eg||id==='chichen'?m:d)-site.ground[2])/(site.ground[2]*.05+1.2))
     let tone=(.75+.25*shadow)*(.95+.14*field(x*.12,z*.14)+.096*field(x*.41,z*.43))
     if(jp&&y<-.19)tone*=.58
     const tint=new T.Color(site.ground[3])
     if(pine||jp)tint.setRGB(1.85,3.12,2.89)
     if(id==='delhi')tint.multiplyScalar(2.34)
     if(eg)tint.multiplyScalar(1.21)
     if(!eg&&d>horizon*.76)tint.lerp(new T.Color(0x696d48),clamp((d/horizon-.76)*4)*.69)
     colors.push(tone*tint.r,tone*tint.g,tone*tint.b)
     const k=i*side+j
     if(i&&j)idx.push(k-side-1,k-1,k,k-side-1,k,k-side)
   }
 }
 const geo=own(new T.BufferGeometry())
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 groundShader(ground,site)
 if(eg)chips(scene,own,site,rockMat)
 if(pine||id==='chichen')grass(scene,own,site,small)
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
 const earth=new T.Mesh(geo,ground);earth.receiveShadow=true;scene.add(earth)
 if(!eg){
    trees.anisotropy=2
    const m=own(new T.MeshBasicMaterial({map:trees,alphaTest:.39,side:T.BackSide,vertexColors:true,alphaToCoverage:true}))
    const p=[],t=[],c=[],index=[]
    const tree=(x,z,h,kind,angle,bri)=>{
      const right=Math.cos(angle)*h*.52,forward=Math.sin(angle)*h*.52
      const y=height(x,z)-.06
      const k=p.length/3
      p.push(x-right,y,z-forward,x+right,y,z+forward,x+right,y+h,z+forward,x-right,y+h,z-forward)
      const u=(kind%2)*.5+.002,v=kind<2?.502:.002
      t.push(u,v,u+.496,v,u+.496,v+.496,u,v+.496)
      const color=new T.Color(0xdfeaef).multiplyScalar(bri)
      for(let i=0;i<4;i++)c.push(...color.clone().multiplyScalar(i<2?.46:1.13).toArray())
      index.push(k,k+1,k+2,k,k+2,k+3)
    }
    const n=jp?180:id==='chichen'?90:72
    for(let i=0;i<n;i++){
       const a=i*2.39996,d=horizon*(1.111+rand()*.83),x=d*Math.sin(a),z=d*Math.cos(a)
       const h=(jp?8:pine?11:15)*(.42+rand()*.84)
       const kind=pine?(i%5?2:0):jp?(i%2?0:1):i%3?3:0
       tree(x,z,h,kind,-a,rand()*.26+.42)
    }
    if(jp){
       for(let i=0;i<28;i++){
         const x=(rand()-.5)*67,z=rand()>.49?-11-rand()*16:rand()*42-9
         if(Math.abs(x)<11&&z> -12||lakebank(x,z)>-1.37)continue
         const kind=i%3?1:0
         tree(x,z,4.9+rand()*6,kind,-Math.atan2(x,z-12),.46+.38*rand())
       }
    }
    const treesGeo=own(new T.BufferGeometry())
    treesGeo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    treesGeo.setAttribute('uv',new T.Float32BufferAttribute(t,2))
    treesGeo.setAttribute('color',new T.Float32BufferAttribute(c,3))
    treesGeo.setIndex(index)
    const edge=new T.Mesh(treesGeo,m)
    edge.castShadow=jp
    scene.add(edge)
    // Vary the distance, orientation, height and tint of each stand. Align
    // its lower edge to the terrain, including where the ground curves away.
    const positions=[],uvs=[],tints=[],ids=[]
    function belt(distance,n,heightFactor,colour){
      for(let i=0;i<n;i++){
        const start=i*2*pi/n+(rand()-.5)*.055
        const arc=2*pi/n*1.4
        const flip=rand()<.5
        const d=distance*(1+rand()*.15)
        const high=heightFactor*d*arc*(.84+rand()*.46)
        const hue=colour.clone().multiplyScalar(.74+rand()*.3)
        for(let j=0;j<=36;j++){
          const t=j/36,a=start+arc*t,x=Math.sin(a)*d,z=Math.cos(a)*d
          const bottom=Math.max(-.8,height(x,z))-.38
          const fade=Math.min(1,Math.sin(t*pi)*2.47)
          const y=bottom-high*.084-(1-fade)*high*.42
          const u=(flip?1-t:t)*.963+.018
          const k=positions.length/3
          positions.push(x,y,z,x,y+high,z)
          uvs.push(u,.018,u,.998)
          tints.push(...hue.clone().multiplyScalar(.53).toArray(),...hue.toArray())
          if(j)ids.push(k-2,k-1,k,k,k-1,k+1)
        }
      }
    }
    if(jp){
      belt(54,6,.32,new T.Color(.45,.59,.44))
      belt(41,7,.28,new T.Color(.44,.64,.46))
      belt(30.5,8,.21,new T.Color(.51,.72,.47))
      belt(27.6,14,.171,new T.Color(.58,.83,.49))
    }else{
      belt(horizon*1.26,8,.155,new T.Color(.94,1.04,.97))
      belt(horizon*.94,11,.139,new T.Color(.81,.93,.77))
      belt(horizon*.87,16,.087,new T.Color(.81,.89,.72))
    }
    const border=own(new T.BufferGeometry())
    border.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    border.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    border.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
    border.setIndex(ids)
    const hedge=own(new T.MeshBasicMaterial({map:grove,alphaTest:.285,side:T.FrontSide,vertexColors:true,alphaToCoverage:true}))
    scene.add(new T.Mesh(border,hedge))
 }
 if(jp||eg){
   const shape=own(new T.DodecahedronGeometry(1,eg?0:1))
   const amount=eg?950:345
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
      if(jp){
         x=rand()*43-21.5;z=-6.4-2.1*field(x*.18,-.7)
         if(i%4===0){x=(i%8===0?-1:1)*(21.5+rand()*3);z=rand()*38}
         else if(i%4===1){x=rand()>.36?11+rand()*3:-14+rand()*2;z=6+rand()*5}
         if(Math.abs(x)<6.5)x+=x<0?-10:10
         r=rand()**2*.92+.11
      }else{
         x=(rand()-.5)*464;z=(rand()-.5)*464
         if(Math.abs(x)<115&&Math.abs(z)<115)z=(z<0?-1:1)*(115+rand()*32)
         r=.045+rand()**3*(Math.max(Math.abs(x),Math.abs(z))>162?1.43:.22)
      }
      o.scale.set(r,r*(.26+rand()*.54),r*(.59+rand()*.82))
      o.position.set(x,terrainHeight(x,z)-r*.094,z)
      o.rotation.set(rand()*.4,rand()*5,rand()*.5)
      o.updateMatrix();rock.setMatrixAt(i,o.matrix)
      rock.setColorAt(i,new T.Color().setScalar(.6+rand()*.55))
   }
   rock.receiveShadow=true;rock.castShadow=true;scene.add(rock);own(rock)
 }
 return {water:jp?pond(scene,own,small):null,terrainHeight}
}
function pond(scene,own,small){
 const shader={...Reflector.ReflectorShader}
 shader.uniforms={...shader.uniforms,time:{value:0}}
 shader.vertexShader=shader.vertexShader.replace('void main()', 'varying vec3 world; void main()').replace('vUv =','world = (modelMatrix*vec4(position,1.)).xyz; vUv =')
 shader.fragmentShader=`
   uniform sampler2D tDiffuse;
   uniform float time;
   varying vec4 vUv;
   varying vec3 world;
   void main(){
     vec3 dir=normalize(cameraPosition-world);
     vec2 p=world.xz;
     vec2 uv=vUv.xy/vUv.w;
     float w=sin(p.x*1.95+sin(p.y*6.8+time)*.87+time)*.00088+
       sin(4.3*p.x+10.1*p.y+time*1.76)*.00095+
       sin(20.2*p.y+sin(p.x*5.6+time)*1.82+time*1.21)*.00143;
     uv+=vec2(w*.44,w*1.6);
     vec3 mirror=texture2D(tDiffuse,uv).rgb;
     float fresnel=.19+.66*pow(1.-abs(dir.y),3.);
     vec3 green=vec3(.028,.073,.058)+w*2.;
     gl_FragColor=vec4(mix(green,mirror*vec3(.82,.92,.93),fresnel),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 const water=own(new Reflector(own(new T.PlaneGeometry(100,98)),{
   textureWidth:small?512:1024,textureHeight:small?384:768,multisample:0,clipBias:.001,shader
 }))
 water.rotation.x=-pi/2
 water.position.set(0,-.32,9)
 scene.add(water)
 return water
}
