import * as T from 'three'
export function random(seed=1234){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
// Batched flat facets, with a physical metre grid on the long and short axes.
export function quarry(group,material){
 const pos=[],uv=[],index=[],color=[]
 let side=0, u=0,v=0
 const t=new T.Color(),a=new T.Vector3(),b=new T.Vector3()
 function point(p){
   const [x,y,z]=p
   if(side===0)pos.push(x,y,z)
   if(side===1)pos.push(z,y,-x)
   if(side===2)pos.push(-x,y,-z)
   if(side===3)pos.push(-z,y,x)
 }
 function face(A,B,C,D,Tone=1){
   const n=pos.length/3
   point(A);point(B);point(C)
   const length=a.fromArray(A).distanceTo(b.fromArray(B))
   const height=a.distanceTo(b.fromArray(D||C))
   uv.push(u,v,u+length,v,u+(D?length:length/2),v+height)
   for(let i=0;i<(D?4:3);i++)color.push(t.r*Tone,t.g*Tone,t.b*Tone)
   index.push(n,n+1,n+2)
   if(D){point(D);uv.push(u,v+height);index.push(n,n+2,n+3)}
 }
 // A grid of adjoining triangles shares vertices across the exposed face.
 // The normals and stone grain therefore run continuously across it.
 function patch(points,variation){
   const start=pos.length/3
   const [ox,oy]=points[0]
   for(let i=0;i<points.length;i++){
     const p=points[i],x=p[0]-ox,y=p[1]-oy
     point(p);uv.push(u+x,v+y)
     const k=1+variation[i]
     color.push(t.r*k,t.g*k,t.b*k)
   }
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
     const a=start+j*3+i
     if(i===j)index.push(a,a+1,a+4,a,a+4,a+3)
     else index.push(a,a+1,a+3,a+1,a+4,a+3)
   }
 }
 function finish(){
   if(!index.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(color,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(index)
   g.computeVertexNormals()
   group.add(new T.Mesh(g,material))
   pos.length=color.length=index.length=uv.length=0
 }
 function triangle(A,B,C,x,y,offset){
   const n=pos.length/3
   for(const p of [A,B,C]){
     point(p)
     uv.push(p[0]-x+offset[0],p[1]-y+offset[1])
     color.push(t.r,t.g,t.b)
   }
   index.push(n,n+1,n+2)
 }
 // Preserve the grain and normal across all triangles on a single face.
 function slab(rim,centre,angle){
   const n=pos.length/3
   for(const p of [centre,...rim]){
     point(p)
     uv.push(u+Math.cos(angle)*p[0]-Math.sin(angle)*p[2],v+p[1])
     color.push(t.r,t.g,t.b)
   }
   for(let j=0;j<rim.length;j++)index.push(n,n+1+j,n+1+(j+1)%rim.length)
 }
 return {face,finish,patch,triangle,slab,
   turn(s){side=s},
   tint(c,brightness=1,r=0,s=0){t.set(c).multiplyScalar(brightness);u=r;v=s}
 }
}
