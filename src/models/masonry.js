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
 return {face,finish,
   turn(s){side=s},
   tint(c,brightness=1,r=0,s=0){t.set(c).multiplyScalar(brightness);u=r;v=s}
 }
}
