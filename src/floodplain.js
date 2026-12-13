import * as T from 'three'
import {rises} from './data/floodplain.js'
import {woodland} from './woodland.js'
import {summit} from './summit.js'

// Assemble all patches on a shared height grid. Taking their maximum
// keeps the foot of adjacent earthworks free of overlapping triangles.
export async function prairie(scene,site,res,small,floor){
 const step=2,stride=801,grid=new Uint8Array(stride*stride)
 const at=(x,z)=>400+x/step+(400+z/step)*stride
 for(const [east,south,encoded] of rises){
   const h=Uint8Array.from(atob(encoded),s=>s.charCodeAt(0))
   for(let i=0;i<h.length;i++){
     const x=east+(i%37-18)*4,z=south+(Math.floor(i/37)-18)*4,k=at(x,z)
     for(const [j,value] of [[0,h[i]],[1,(h[i]+h[i+1])/2],[stride,(h[i]+h[i+37])/2],[stride+1,(h[i]+h[i+1]+h[i+37]+h[i+38])/4]]){
       if(value>0)grid[k+j]=Math.max(grid[k+j],Math.round(value))
     }
   }
 }
 const outerHeight=(x,z)=>{
   if(Math.max(Math.abs(x),Math.abs(z))>=798)return 0
   const j=at(x,z),i=at(2*Math.floor(x/2),2*Math.floor(z/2))
   const u=x/2-Math.floor(x/2),v=(j-i-u)/stride
   return ((1-v)*((1-u)*grid[i]+u*grid[i+1])+v*((1-u)*grid[i+stride]+u*grid[i+stride+1]))*.1
 }
 const p=[],uv=[],indices=[],mapping=new Map()
 function id(i){
   if(mapping.has(i))return mapping.get(i)
   const x=(i%stride-400)*step,z=(Math.floor(i/stride)-400)*step,key=p.length/3
   mapping.set(i,key)
   p.push(x,grid[i]*.1,z)
   uv.push(x/2.51,z/2.51)
   return key
 }
 for(let i=0;i<grid.length-stride-1;i++){
   if(!grid[i]&&!grid[i+1]&&!grid[i+stride]&&!grid[i+stride+1])continue
   indices.push(id(i),id(i+stride),id(i+1),id(i+1),id(i+stride),id(i+stride+1))
 }
 const g=res.own(new T.BufferGeometry())
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 g.computeVertexNormals()
 const neighbours=new T.Mesh(g,floor.material)
 neighbours.receiveShadow=true
 scene.add(neighbours)
 const [house,garden]=await Promise.all([summit(res),woodland(scene,site,res,outerHeight,small,null)])
 // Local ambient occlusion beneath the canopy extends beyond the
 // directional shadow map. A single texture covers two kilometres.
 const n=1024,shade=new Uint8Array(n*n)
 for(const {x,z,h} of garden){
   const r=Math.max(2,h*.48),a=n/2+x*.5,b=n/2+z*.5
   for(let j=Math.ceil(b-r);j<=b+r;j++)for(let i=Math.ceil(a-r);i<=a+r;i++){
     const d=((i-a)**2+(j-b)**2)/(r*r)
     if(d>=1||i<0||j<0||i>=n||j>=n)continue
     const k=i+n*j
     shade[k]+=(240-shade[k])*.915*(1-d)**2
   }
 }
 const texture=res.own(new T.DataTexture(shade,n,n,T.RedFormat))
 texture.magFilter=T.LinearFilter
 texture.minFilter=T.LinearMipMapLinearFilter
 texture.generateMipmaps=texture.needsUpdate=true
 floor.material.userData.canopy=texture
 scene.add(house)
 return {outerHeight,summit:house,neighbours}
}
