import * as T from 'three'
import {chips,grass,groundShader} from './ground.js'
import {pond,pondTerrain} from './pond.js'
import {surroundings} from './precinct.js'
import {woodland} from './woodland.js'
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
function terrain(site){
 const base=site.horizon,egypt=site.id==='giza',jp=site.id==='kyoto'
 const s=T.MathUtils.smoothstep
 return (x,z)=>{
   const d=Math.hypot(x,z),u=x/base,v=z/base
   const n=field(6*u+field(9*u,8*v),v*5.4)
   const ridges=field(u*2.3,v*3.71)+.34*n+.166*field(v*14,u*17)
   if(jp)return pondTerrain(x,z)+s(d,87,184)*(9+8*ridges)
   if(egypt){
     const m=Math.max(Math.abs(x),Math.abs(z))
     const hill=field(x*.016,z*.018+.25*field(x*.013,z*.01))
     const upland=s(Math.max(Math.abs(x-334),Math.abs(z+354)),110,169)
     const natural=-.006+s(m,124,222)*(1.8*field(x*.08,z*.076)+hill*5.2+3)
       +s(d,207,751)*(8+24*ridges+12*n)
     return 5+(natural-5)*upland
   }
   const plain=site.id==='chichen'?221:site.id==='pisa'?206:123
   return -.006+s(d,plain,base*1.86)*(2+base*(.027*ridges+.016*n))
         +s(d,base*1.56,base*2.8)*base*(.024+.031*ridges)
 }
}
export async function landscape(scene,site,res,small){
 const {own,surface,texture}=res,{id,horizon}=site
 const jp=id==='kyoto',eg=id==='giza',pine=id==='pisa'
 const rand=random(1497),height=terrain(site)
 const [ground,patina,rockMat,extra]=await Promise.all([
   surface(site.ground[0],{roughness:1}),
   texture('patina'),
   (jp||eg)?surface('stone',{color:jp?0x8b8269:0xb2926a},false):null,
   texture(eg?'stone':jp||pine?'trail':'grass')
 ])
 const pts=[],idx=[],uv=[],colors=[]
 const divisions=jp?(small?184:236):(small?122:182),side=divisions+1
 for(let i=0;i<=divisions;i++){
   for(let j=0;j<=divisions;j++){
     // Concentrate resolution near the building.
     const axis=k=>{
        const t=2*k/divisions-1
        return horizon*(jp?t*1.1+t**7*5.6:t*.84+t**3*2.4+t**9*3.8)
     }
     const x=axis(j),z=axis(i),y=height(x,z),d=Math.hypot(x,z),m=Math.max(Math.abs(x),Math.abs(z))
     pts.push(x,y,z)
     uv.push(x/site.ground[1],z/site.ground[1])
     let shadow=clamp(((eg||id==='chichen'?m:d)-site.ground[2])/(site.ground[2]*.05+1.2))
     let tone=(.75+.25*shadow)*(.91+.29*field(x*.025,z*.027)+.105*field(x*.28,z*.22)+.19*field(x*.079,z*.063))
     if(jp&&y<-.19)tone*=.58
     const tint=new T.Color(site.ground[3])
     if(pine||jp)tint.setRGB(1.29,2.28,2.29)
     if(id==='delhi')tint.multiplyScalar(1.84)
     if(id==='chichen')tint.setRGB(1,1,1)
     if(eg)tint.multiplyScalar(1.21)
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
 const setting=await surroundings(scene,site,res,terrainHeight)
 groundShader(ground,site,patina,extra,setting)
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
   const clusters=await woodland(scene,site,res,terrainHeight,small,setting)
   const color=geo.getAttribute('color')
   // Diffuse occlusion, integrated into the ground at each stand.
   const cells=Array.from({length:side},(_,i)=>pts[i*3])
   const shade=new Float32Array(side*side).fill(1)
   for(const {x,z,h} of clusters){
     const a=cells.findIndex(v=>v>x-h),b=cells.findIndex(v=>v>z-h)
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
   rock.receiveShadow=true;rock.castShadow=true;scene.add(rock);own(rock)
 }
 return {setting,water:jp?pond(scene,own,small,terrainHeight,rockMat):null,terrainHeight}
}
