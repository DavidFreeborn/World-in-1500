import * as T from 'three'
import {random} from './models/masonry.js'

// The survey's long, level strip runs across the fourth terrace. The
// building, its three-sided fence and forecourt fit inside this contour.
// Regrade only the earlier interpretation. The survey is never mutated.
export const seat=[26,30.12,-42]
export function terrace(x,z,h){
 const dx=Math.max(0,Math.abs(x-seat[0])-18.4)
 const dz=Math.max(0,Math.abs(z-seat[2])-9.7)
 const fore=Math.hypot(Math.max(0,Math.abs(x-seat[0])-3.5),Math.max(0,Math.abs(z-seat[2]-10)-3.5))
 const d=Math.min(Math.hypot(dx,dz),fore)
 return T.MathUtils.lerp(seat[1],h,T.MathUtils.smoothstep(d,0,6.5))
}
export function survey(points,outerHeight){
 const grid=new Float32Array(291*291)
 for(let j=0;j<points.count;j++)grid[Math.round(points.getX(j))+145+(Math.round(points.getZ(j))+145)*291]=points.getY(j)
 return (x,z)=>{
   if(Math.max(Math.abs(x),Math.abs(z))>=144)return outerHeight?.(x,z)??0
   const a=Math.floor(x),b=Math.floor(z),i=a+145+(b+145)*291,u=x-a,v=z-b
   // Same diagonal as the two triangles in each cell.
   return u+v<=1 ? grid[i]*(1-u-v)+u*grid[i+1]+v*grid[i+291]
     :grid[i+292]*(u+v-1)+(1-v)*grid[i+1]+(1-u)*grid[i+291]
 }
}
export function fitTerrace(main,scene,context,{own},small){
 const mound=main.children[0],original=mound.geometry,graded=own(original.clone())
 const p=graded.attributes.position,base=survey(p,context.outerHeight)
 for(let j=0;j<p.count;j++){
   const x=Math.round(p.getX(j)),z=Math.round(p.getZ(j))
   p.setY(j,terrace(x,z,p.getY(j)))
 }
 // Meshopt stores unit normals as signed bytes. Accumulate the six
 // incident faces in floating point before normalising.
 graded.deleteAttribute('normal')
 graded.computeVertexNormals()
 const raised=survey(p,context.outerHeight)
 const tussocks=prairieGrass(base,own,small)
 scene.add(tussocks)
 context.setDate=early=>{
   mound.geometry=early?graded:original
   mound.material.userData.occupied.value=+early
   tussocks.userData.summit.visible=!early
 }
 return (x,z)=>(context.summit.visible?raised:base)(x,z)
}

// Arched blades with shadowed roots. Use patches with independent frustum
// culling so an eye-level view does not submit all the grass behind it.
function prairieGrass(height,own,small){
 const rand=random(39),group=new T.Group(),top=new T.Group()
 group.userData.summit=top
 group.add(top)
 const mat=own(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 const pos=[],col=[],idx=[],up=new T.Vector3(0,1,0)
 for(let i=0;i<9;i++){
    const theta=2.4*i,s=Math.cos(theta),c=Math.sin(theta)
    const start=rand()*.09,h=.58+.44*rand(),lean=.17+.45*rand()
    const k=pos.length/3
    for(const [y,b,w,f] of [[-.22,0,.034,.25],[.54,.25,.024,.72],[1,1,0,1.45]]){
       const r=start+b*lean
       for(const side of w?[-w,w]:[0]){
         pos.push(s*r+c*side,h*y,c*r-s*side)
         col.push(f,f,f*.92)
       }
    }
    idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
 }
 const geo=own(new T.BufferGeometry())
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),scale=new T.Vector3()
 const tint=new T.Color(),summer=new T.Color(0xd0b868)
 for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
   const placements=[]
   for(let n=0;n<(small?26:62);n++){
     const a=(i+rand())*32,b=(j+rand())*32
     const sun=.48+.22*Math.cos(.067*a-.071*b)+.21*Math.sin(.18*b+.036*a)
     const length=.13+.21*rand()
     for(let k=0;k<7;k++){
       const x=a+rand()*1.18,z=b+rand()*1.18,y=height(x,z)
       if(y<.06)continue
       placements.push([x,y,z,sun,length])
     }
   }
   if(!placements.length)continue
   const mesh=own(new T.InstancedMesh(geo,mat,placements.length))
   placements.forEach(([x,y,z,sun,len],k)=>{
     const h=len*(.59+.7*rand())
     q.setFromAxisAngle(up,rand()*6.28)
     mesh.setMatrixAt(k,m.compose(v.set(x,y,z),q,scale.set(h*1.17,h,h*1.17)))
     mesh.setColorAt(k,tint.setHex(0x657939).lerp(summer,Math.min(1,.67*sun+.26*rand())))
   })
   mesh.receiveShadow=true
   mesh.raycast=()=>{}
   ;(i>=0&&i<2&&j>=-2&&j<0?top:group).add(mesh)
 }
 return group
}
