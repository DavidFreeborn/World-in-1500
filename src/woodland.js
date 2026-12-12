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
 function branch(start,end,wide,tip){
   const k=trunk.length/3,n=distant?4:6
   const axis=end.clone().sub(start).normalize()
   const U=axis.clone().cross(V(.71,.01,.4)).normalize()
   const W=axis.clone().cross(U).normalize()
   for(let i=0;i<n;i++){
     const angle=2*PI*i/n
     const v=U.clone().multiplyScalar(cos(angle)).addScaledVector(W,sin(angle))
     trunk.push(...start.clone().addScaledVector(v,wide).toArray(),...end.clone().addScaledVector(v,tip).toArray())
     const t=.19+.46*r()
     tcol.push(.14*t,.096*t,.067*t,.19*t,.15*t,.11*t)
     const j=k+2*i,next=k+2*((i+1)%n)
     limbs.push(j,next,next+1,j,next+1,j+1)
   }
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
 let start=V(0,-.035,0)
 const levels=distant?7:10
 for(let i=0;i<levels;i++){
    const s=i/levels
    const end=start.clone().add(V((r()-.5)*(pine?.117:.038),.94/levels,(r()-.5)*(pine?.088:.032)))
    branch(start,end,.023*(1-s),.021*(1-s))
    if(i>=(slim?0:Math.floor(levels*.21))){
      const n=distant?1:2
      for(let j=0;j<n;j++){
        const angle=(i+j*.58)*2.39996+r()*.48
        const ext=(slim?.076:pine?.31:kind===1?.37:.315)*Math.sqrt(1-s)*(.69+.49*r())
        const tip=end.clone().add(V(sin(angle)*ext,pine?.017+r()*.05:.074+r()*.11,cos(angle)*ext))
        const elbow=end.clone().lerp(tip,.47);elbow.y-=.026
        branch(end,elbow,.011*(1-s),.008*(1-s))
        branch(elbow,tip,.008*(1-s),.002)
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
 const leaf=own(new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.209,alphaToCoverage:false,side:T.DoubleSide}))
 // Lower whole trees as an orbit passes through the canopy. Use a single
 // position per instance so twigs, boughs and trunk move together.
 for(const m of [bark,leaf])m.onBeforeCompile=s=>{
   s.vertexShader='varying float canopyAlpha;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 base=instanceMatrix[3].xyz;
    float h=length(instanceMatrix[1].xyz);
    vec3 pos=base+vec3(0.,h*.55,0.);
    vec3 eye=vec3(cameraPosition.x,abs(cameraPosition.y),cameraPosition.z);
    vec3 dir=eye-vec3(0.,${(site.height*.33).toFixed(3)},0.);
    float t=clamp(dot(eye-pos,dir)/max(.01,dot(dir,dir)),0.,1.);
    float gap=length(eye-t*dir-pos);
    canopyAlpha=smoothstep(h*.66+2.,h*1.06+3.,gap);
    transformed.y-=(1.-canopyAlpha)*1.62;
   `)
 }
 const patches=[],point=new T.Vector3()
 const groups=Array.from({length:8},()=>[]),shadows=[]
 const treeAt=(x,z,h,kind,far=false)=>{
   // Respect the footprints of the colonnade, the Temple of the
   // Warriors, the ball court and Pisa's cathedral and baptistery.
   if(mex&&((Math.abs(x+105)<11&&Math.abs(z+14)<66)||
      (Math.abs(x+143)<32&&Math.abs(z-45)<27)||
      (Math.abs(x-163)<53&&Math.abs(z-170)<86)))return
   if(it&&((Math.abs(x-70)<41&&Math.abs(z-175)<32)||
      (Math.abs(x-5)<72&&Math.abs(z-72)<72)))return
   const y=height(x,z)
   groups[kind+(far?4:0)].push({x,y,z,h})
   shadows.push({x,z,y,h})
 }
 if(jp){
   for(const t of [[-17,-.2,6],[-34,8,6.5],[-37,7,4],[-55,18,8],[8,32,5],[6,34,3.7],[-5,36,5],[-12,-19,10],[15,-5,7]])treeAt(...t,2)
 }
 // Seed stands unevenly across the terrain. Leave space for the plaza,
 // historic structures and sight lines. Each species has a different habit.
 const radius=jp?115:site.horizon*1.86
 const count=jp?70:mex?112:it?39:53
 for(let i=0;i<count;i++){
   const cx=(rand()*2-1)*radius,cz=(rand()*2-1)*radius
   const span=(jp?7:13)+rand()*(jp?16:33)
   const species=jp?(rand()<.42?2:0):it?(rand()<.38?3:0):rand()<.42?1:0
   const trees=(small?.65:1)*(jp?18:mex?19:9)
   for(let j=0;j<trees;j++){
     const a=rand()*2*PI,d=span*Math.sqrt(rand())
     const x=cx+d*sin(a),z=cz+d*cos(a),distance=Math.hypot(x,z)
     if(jp){
       if(z<0&&Math.abs(x)<9&&distance<22||lakebank(x,z)>-1.45||distance<15||z>0&&z<38&&Math.abs(x)<17)continue
     }else if(mex){
       if(x>-92&&x<116&&z>-99&&z<148||Math.abs(x)<12&&z>0)continue
     }else if(it){
       if(x>-105&&x<218&&z>-55&&z<109||distance<83)continue
     }else if(x>-115&&x<94&&z>-87&&z<139||distance<97)continue
     const far=distance>(jp?43:mex?162:162)
     if(far&&rand()<.25)continue
     const h=(jp?12:mex?17:it?14:15)*(.29+rand()*.75)
     treeAt(x,z,h,species,far)
   }
 }
 // Regrowth beneath and at the edges of existing stands.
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
    a.castShadow=b.castShadow=jp&&i<4
    scene.add(a,b)
 }
 setting?.leaves(new Float32Array(patches))
 return shadows
}
