import * as T from 'three'
import {random} from './models/masonry.js'
import {lakebank} from './pond.js'
const {sin,cos,PI}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)
// Meshes are in local, metre-high units. Trunk, boughs, twigs and bent
// sprays are fixed in space, including when viewed from above or behind.
function tree(kind,distant,own){
 const pine=kind===2,slim=kind===3,r=random(215+kind)
 const centres=[]
 const trunk=[],tcol=[],limbs=[],leaves=[],colors=[],uv=[],faces=[],norm=[]
 // Join successive rings of each stem, even where the direction changes.
 // Independent open cylinders leave daylight at the elbows of close trees.
 function branch(start,end,wide,tip,previous){
   const n=distant?4:6
   const axis=end.clone().sub(start).normalize()
   const U=previous?previous.u.clone().projectOnPlane(axis).normalize():
     axis.clone().cross(V(.71,.01,.4)).normalize()
   const W=axis.clone().cross(U).normalize()
   const base=previous?.ring||[],ring=[]
   for(let i=0;i<n;i++){
     const angle=2*PI*i/n
     const v=U.clone().multiplyScalar(cos(angle)).addScaledVector(W,sin(angle))
     const t=.29+.32*r()
     if(!previous){
       base.push(trunk.length/3)
       trunk.push(...start.clone().addScaledVector(v,wide).toArray())
       tcol.push(.117*t,.085*t,.062*t)
     }
     ring.push(trunk.length/3)
     trunk.push(...end.clone().addScaledVector(v,tip).toArray())
     tcol.push(.176*t,.134*t,.097*t)
   }
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     limbs.push(base[i],base[j],ring[j],base[i],ring[j],ring[i])
   }
   return {ring,u:U}
 }
 // Arched sprays intersect at the ends of the branches. Bake self-shading
 // into the inner leaves and vary the normal across the curve.
 function spray(point,size,heading,slope,depth){
    centres.push([point,size])
    const n=distant?4:6,k=leaves.length/3
    const phase=(pine?0:2+Math.floor(r()*2))
    const u=(phase%2)*.5+.25,v=Math.floor(phase/2)*.5+.25
    const lift=point.y*.66+.17+r()*.18
    const U=V(cos(heading),0,sin(heading)),W=V(-sin(heading)*cos(slope),sin(slope),cos(heading)*cos(slope))
    const N=W.clone().cross(U).normalize()
    const tone=new T.Color(pine?0xa8e5b5:slim?0x91b287:kind===1?0xd4e2d3:0xb8d3c2)
    for(let i=-1;i<n;i++){
       const a=2*PI*i/n+PI*.25,dx=i<0?0:cos(a),dz=i<0?0:sin(a)
       const pos=point.clone().addScaledVector(U,dx*size*1.47).addScaledVector(W,dz*size*1.21).addScaledVector(N,i<0?depth*size:-r()*.18*size)
       leaves.push(pos.x,pos.y,pos.z)
       const up=V(.15*dx,1,.15*dz).addScaledVector(N,.29).addScaledVector(U,.77*dx).addScaledVector(W,.8*dz).normalize()
       norm.push(up.x,up.y,up.z)
       const e=distant?.255:.252
       uv.push(u+T.MathUtils.clamp(dx*e,-.245,.245),v+T.MathUtils.clamp(dz*e,-.245,.245))
       const level=lift*(i===-1?1.27:1.06+r()*.85)
       colors.push(tone.r*level,tone.g*level,tone.b*level)
       if(i>=0)faces.push(k,k+(i+1)%n+1,k+i+1)
    }
 }
 let start=V(0,-.035,0),stem
 const levels=distant?7:10
 for(let i=0;i<levels;i++){
    const s=i/levels
    const end=start.clone().add(V((r()-.5)*(pine?.117:.038),.94/levels,(r()-.5)*(pine?.088:.032)))
    stem=branch(start,end,.031,.019*(1-s),stem)
    if(i>=(slim?0:Math.floor(levels*.21))){
      const n=distant?1:2
      for(let j=0;j<n;j++){
        const angle=(i+j*.58)*2.39996+r()*.48
        const ext=(slim?.076:pine?.31:kind===1?.37:.315)*Math.sqrt(1-s)*(.69+.49*r())
        const tip=end.clone().add(V(sin(angle)*ext,pine?.017+r()*.05:.074+r()*.11,cos(angle)*ext))
        const elbow=end.clone().lerp(tip,.47);elbow.y-=.026
        const bough=branch(end,elbow,.011*(1-s),.008*(1-s))
        branch(elbow,tip,.008*(1-s),.002,bough)
        const span=(slim?.073:pine?.138:.149)*(1.16-s*.43)*(.86+.32*r())
        spray(tip,distant?span*1.45:span,angle,.11+r()*.86,.39)
        for(let t=0;t<(distant?2:7);t++){
           const a=t*2.4+angle,twig=tip.clone().add(V(sin(a)*span*.93,(r()-.51)*span*(pine?.46:1.08),cos(a)*span*.69))
           if(!distant)branch(tip,twig,.002,.0005)
           spray(twig,span*(distant?1.26:.48+r()*.44),a,pine?.13+r()*.61:r()*1.86,.27)
        }
      }
    }
    start=end
 }
 const mesh=(p,c,f)=>{
    const g=own(new T.BufferGeometry())
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setIndex(f);return g
 }
 const wood=mesh(trunk,tcol,limbs),canopy=mesh(leaves,colors,faces)
 wood.computeVertexNormals()
 canopy.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 canopy.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return [wood,canopy,centres]
}
export async function woodland(scene,site,res,height,small,setting){
 const {own}=res,rand=random(31),id=site.id
 const jp=id==='kyoto',mex=id==='chichen',it=id==='pisa'
 const map=await res.texture('sprigs')
 map.anisotropy=3
 const bark=own(new T.MeshLambertMaterial({vertexColors:true}))
 const fibre=await res.texture('patina')
 bark.onBeforeCompile=s=>{
   s.uniforms.fibre={value:fibre}
   const varying='varying vec3 barkPoint;\n'
   s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     barkPoint=vec3(instanceMatrix*vec4(position,1.));
   `)
   s.fragmentShader=varying+'uniform sampler2D fibre;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float moss=texture2D(fibre,barkPoint.xz*.56+barkPoint.y*.22).r;
     vec2 lines=vec2(barkPoint.x+.67*barkPoint.z,barkPoint.y);
     float ridge=texture2D(fibre,lines*vec2(2.7,.34)+moss*.095).r;
     float rough=texture2D(fibre,vec2(barkPoint.z-.7*barkPoint.x,barkPoint.y)*vec2(5.1,1.24)+.027*ridge).r;
     diffuseColor.rgb*=.39+.68*ridge+.47*rough;
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.21,1.39,1.24),smoothstep(.49,.82,moss));
   `)
 }
 const leaf=own(new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.24,alphaToCoverage:true,side:T.DoubleSide}))
 // Keep the forest fixed as the camera moves. Stable coverage prevents
 // the sprays and shadows swimming when crossing the old sight line.
 const patches=[],point=new T.Vector3()
 const groups=Array.from({length:8},()=>[]),shadows=[]
 const treeAt=(x,z,h,kind,far=false)=>{
   // Respect the footprints of the colonnade, the Temple of the
   // Warriors, the ball court and Pisa's cathedral and baptistery.
   if(mex&&((x> -235&&x< -88&&z>30&&z<116)||
      (x> -123&&x< -70&&z> -89&&z<73)||
      (x>85&&x<262&&z> -5&&z<190)||
      (x> -90&&x<96&&z> -98&&z<143)))return
   if(it){
      const w=.5*x+.8660254*z,n=-.8660254*x+.5*z
      if(w> -100&&w<326&&n> -110&&n<179&&!(w> -43&&w< -12&&n> -37&&n< -14&&h<4.1))return
   }
   if(id==='delhi'&&((x>47&&x<70&&z>95&&z<219)||(x>18&&x<44&&z>200&&z<227)||(x>65&&x<134&&z> -80&&z<30)||Math.hypot(x,z-155)<20))return
   const y=height(x,z)
   groups[kind+(far?4:0)].push({x,y,z,h})
   shadows.push({x,z,y,h})
 }
 if(it){
   // A few shrubs in the sheltered ground beside the canons' lodging.
   const garden=random(3189)
   for(let i=0;i<29;i++){
      const w=-42+garden()*28,n=-36+garden()*20
      const h=.77+garden()**2*3
      if(w> -38&&w< -15&&n> -32&&n< -21)continue
      treeAt(.5*w-.8660254*n,.8660254*w+.5*n,h,1)
   }
 }
 if(id==='lalibela'){
   for(const [x,z,h,k] of [[-22,-9,5.3,0],[-24,-17,7,3],[-21,-23,6.5,3],[-8,-26,9,3],[3,-24,6.2,0],[18,-29,5,0],[23,2,7.7,3],[27,4,5.1,0],[-28,11,5,0]])treeAt(x,z,h,k)
 }
 if(jp){
   for(const t of [[-17,-.2,6],[-34,8,6.5],[-37,7,4],[-55,18,8],[8,32,5],[6,34,3.7],[-5,36,5],[-12,-19,10],[15,-5,7]])treeAt(...t,2)
 }
 // Seed stands unevenly across the terrain. Leave space for the plaza,
 // historic structures and sight lines. Each species has a different habit.
 const khmer=id==='angkor'
 const prairie=id==='cahokia'
 const radius=khmer?438:prairie?920:jp?131:it?424:site.horizon*2.16
 const count=khmer?166:prairie?189:jp?86:mex?172:it?174:111
 for(let i=0;i<count;i++){
   const cx=(rand()*2-1)*radius,cz=(rand()*2-1)*radius
   const span=prairie?22+rand()*74:(jp?7:13)+rand()*(jp?16:33)
   const species=jp?(rand()<.42?2:0):it?(rand()<.38?3:0):rand()<.42?1:0
   const trees=(small?.65:1)*(prairie?13:jp?18:mex?19:9)
   for(let j=0;j<trees;j++){
     const a=rand()*2*PI,d=span*Math.sqrt(rand())
     const x=cx+d*sin(a),z=cz+d*cos(a),distance=Math.hypot(x,z)
     if(khmer){
       // The plinth, western walk, tank margins and approach views stay clear.
       if(Math.abs(x)<112&&z>-128&&z<236||Math.abs(x)<64||Math.abs(z)<24)continue
     }else if(prairie){
       if(Math.max(Math.abs(x),Math.abs(z))<165||x> -380&&x<295&&z> -84&&z<600||height(x,z)>.35)continue
     }else if(jp){
       if(z<0&&Math.abs(x)<9&&distance<22||lakebank(x,z)>-1.45||distance<15||z>0&&z<38&&Math.abs(x)<17)continue
     }else if(id==='tonga'){
       if(distance<15||z< -66)continue
     }else if(mex){
       if(x>-92&&x<116&&z>-99&&z<148||Math.abs(x)<12&&z>0)continue
     }else if(it){
       if(distance<81)continue
     }else if(x>-85&&x<90&&z>-52&&z<118||distance<73)continue
     const far=distance>(khmer?153:prairie?235:jp?43:mex?162:162)
     if(far&&rand()<.25)continue
     const h=(khmer?21:prairie?21:jp?12:mex?17:it?14:15)*(.29+rand()*.75)
     treeAt(x,z,h,species,far)
   }
 }
 // Regrowth beneath and at the edges of existing stands.
 // Distant stands break the edge of the clearing. Sample in patches
 // across the slope to keep the skyline irregular.
 if(jp||mex)for(let i=0;i<(small?42:86);i++){
    const x=(rand()-.5)*(jp?558:460),z=(rand()-.5)*(jp?558:460)
    for(let j=0;j<18;j++){
       const u=x+(rand()-.5)*54,v=z+(rand()-.5)*57
       if(jp?Math.hypot(u,v)<99:(u> -147&&u<133&&v> -100&&v<166))continue
       treeAt(u,v,(jp?10:12)+rand()*10,rand()<.6?0:jp?2:1,true)
    }
 }
 const under=random(1519)
 for(const {x,z,h} of shadows.slice()){
    const d=Math.hypot(x,z)
    if(under()>(jp?.31:.24)||d>site.horizon*1.3)continue
    const a=under()*PI*2
    const px=x+sin(a)*h*.49,pz=z+cos(a)*h*.49
    if(jp&&lakebank(px,pz)>-1.3)continue
    treeAt(px,pz,.89+2.47*under(),under()<.6?0:1,true)
 }
 for(let i=0;i<groups.length;i++){
    const items=groups[i]
    if(!items.length)continue
    const [wood,foliage,centres]=tree(i%4,i>=4,own)
    const a=own(new T.InstancedMesh(wood,bark,items.length))
    const b=own(new T.InstancedMesh(foliage,leaf,items.length))
    const o=new T.Object3D()
    items.forEach(({x,y,z,h},j)=>{
      o.rotation.set(.11*(rand()-.5),rand()*2*PI,.1*(rand()-.5))
      o.scale.set(h*(.73+.66*rand()),h,h*(.8+.42*rand()))
      o.position.set(x,y-.09,z);o.updateMatrix()
      a.setMatrixAt(j,o.matrix);b.setMatrixAt(j,o.matrix)
      if(setting)for(let p=0;p<centres.length;p+=i>=4?1:3){
         const [local,width]=centres[p]
         point.copy(local).applyMatrix4(o.matrix)
         patches.push(point.x,point.y-y,point.z,width*h*.82)
      }
      b.setColorAt(j,new T.Color().setRGB(.74+rand()*.51,.8+rand()*.31,.76+rand()*.45).multiplyScalar(.57+.73*rand()))
    })
    a.castShadow=b.castShadow=(khmer||jp||prairie)&&i<4
    scene.add(a,b)
 }
 setting?.leaves(new Float32Array(patches))
 return shadows
}
