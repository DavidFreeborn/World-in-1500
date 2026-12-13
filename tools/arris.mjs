// Round exposed edges of planar stones, timber and trim. Each new rim
// interpolates between the face normal and its neighbour over a measured
// width. Weld positions across UV seams only for the adjacency calculation.
import {Vector3} from 'three'
import {random} from '../src/models/masonry.js'

const relief={
 zimbabwe:.011,aksum:.008,nanmadol:.018,giza:.046,chichen:.021,pisa:.006,
 tonga:.025,lalibela:.013,'lalibela-court':.024,jerusalem:.007,delhi:.011,
 andria:.012,raqchi:.018,tulum:.014,trowulan:.006,marrakesh:.008,
 sanchi:.017,uxmal:.015,kaifeng:.004,wudang:.003,kyoto:.003,miyakami:.003,
 gonbad:.006,samarkand:.005,borobudur:.017,angkor:.02,thanjavur:.012,
 strasbourg:.008,istanbul:.013,moscow:.008,gyantse:.011
}
const smooth=new Set(['tile','bronze','gold','marble','wood'])
export function dress(name,list){
 if(name.startsWith('person-')||name==='cahokia'||name==='gao')return
 const triangles=list.reduce((n,b)=>n+b.index.length/3,0)
 let budget=Math.min(605000-triangles,Math.max(44000,114000-triangles*.18))
 if(budget<8)return
 const epsilon=relief[name]||.009,rand=random(7913)
 const snap=v=>Math.round(v*20000)
 const batch=[...list].sort((a,b)=>b.index.length-a.index.length)
 let total=0
 for(const b of batch){
   if(b.kind==='plain')continue
   const {pos,normal,uv,rgb}=b,n=pos.length/3,index=Uint32Array.from(b.index)
   // Assign only one identifier to each point, including duplicate
   // vertices split for per-face normals or different texture charts.
   const points=new Map(),ids=new Uint32Array(n)
   for(let i=0;i<n;i++){
     const k=i*3,key=snap(pos[k])+','+snap(pos[k+1])+','+snap(pos[k+2])
     if(!points.has(key))points.set(key,points.size+1)
     ids[i]=points.get(key)
   }
   points.clear()
   const edges=new Map(),candidates=[],pairs=new Int32Array(index.length).fill(-1)
   const next=i=>i%3===2?i-2:i+1
   for(let i=0;i<index.length;i++){
     const a=ids[index[i]],d=ids[index[next(i)]]
     if(a===d)continue
     const k=a*(n+1)+d,back=d*(n+1)+a
     const j=edges.get(back)
     if(j!==undefined){pairs[i]=j;pairs[j]=i;edges.delete(back)}else edges.set(k,i)
   }
   edges.clear()
   const P=i=>new Vector3().fromArray(pos,index[i]*3)
   const N=i=>new Vector3().fromArray(normal,index[i]*3)
   const fine=smooth.has(b.kind)
   const clay=name==='gonbad'||name==='trowulan'
   const size=epsilon*(fine?.68:1)
   for(let i=0;i<index.length;i+=3){
     // Only pairs of coplanar triangles forming a convex quad. Reject
     // curved mouldings, internal diagonals and openings altogether.
     let e=i
     while(e<i+3&&(pairs[e]<i+3||pairs[e]>=i+6))e++
     if(e>=i+3)continue
     const a=next(e),d=next(pairs[e]),ring=[a,next(a),d,next(d)]
     const face=N(a)
     if(ring.some(k=>face.dot(N(k))<.995||(!clay&&pairs[k]<0)))continue
     const p=ring.map(P),l=p.map((v,k)=>v.distanceTo(p[(k+1)%4]))
     const min=Math.min(...l)
     if(min<size*3.25||Math.max(...l)>min*50)continue
     const adj=ring.map(k=>pairs[k]<0?new Vector3():N(pairs[k]))
     const bends=adj.map(v=>v.dot(face))
     if(bends.every(d=>d>.88)||bends.some(d=>d<-.95))continue
     if(p.some((v,k)=>{
       const toward=p[(k+1)%4].clone().sub(v).normalize(),left=p[(k+3)%4].clone().sub(v).normalize()
       return toward.cross(left).dot(face)<.73
     }))continue
     candidates.push({i,ring,weight:Math.min(2,min)*Math.sqrt(Math.max(...l))*(1+rand()*.21)})
     i+=3
   }
   const extra=Math.floor(budget/8)
   if(!extra)break
   const use=candidates.sort((a,b)=>b.weight-a.weight).slice(0,extra).sort((a,b)=>a.i-b.i)
   const strip=[]
   for(const {ring,i} of use){
     const p=ring.map(P),face=N(ring[0])
     const adj=ring.map((k,j)=>pairs[k]<0?p[(j+1)%4].clone().sub(p[j]).cross(face).normalize():N(pairs[k]))
     const tilt=adj.map(v=>v.dot(face)>.92?new Vector3():v.clone().addScaledVector(face,-v.dot(face)))
     const base=pos.length/3
     for(let j=0;j<4;j++){
       const a=(j+3)%4,c=(j+1)%4
       const width=size*(fine?1:.65+rand()*.82)
       const u=Math.min(.19,width/p[j].distanceTo(p[a])),v=Math.min(.19,width/p[j].distanceTo(p[c]))
       const normalAtEdge=face.clone().addScaledVector(tilt[a],.49).addScaledVector(tilt[j],.49).normalize()
       const k=index[ring[j]],r=index[ring[a]],s=index[ring[c]]
       const inner=p[j].clone().lerp(p[a],u).lerp(p[c],v)
       // Leave silhouettes and survey extrema intact. The polished lip
       // is brighter than the weathered flat, with a slight variation.
       if(clay&&ring.every(k=>pairs[k]<0))inner.addScaledVector(face,width*(.22+.33*rand()))
       const glint=fine?1.03:1+rand()*.065
       pos.push(...p[j],...inner);normal.push(...normalAtEdge,...face)
       for(let pass=0;pass<2;pass++){
         for(let l=0;l<2;l++){
           const value=uv[2*k+l]
           uv.push(pass?value+(uv[2*r+l]-value)*u+(uv[2*s+l]-value)*v:value)
         }
         for(let l=0;l<3;l++)rgb.push(rgb[3*k+l]*(pass?1:glint))
       }
       const edge=base+2*j,end=base+2*c
       strip.push(edge,end,end+1,edge,end+1,edge+1)
     }
     const a=base+1
     b.index.splice(i,6,a,a+2,a+4,a,a+4,a+6)
   }
   for(const k of strip)b.index.push(k)
   budget-=strip.length/3
   total+=use.length
 }
 console.log(name,total,'profiled faces')
}
