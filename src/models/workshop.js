// Tools for the masonry elevations. Dimensions in metres. The local
// horizontal is x and positive z points out of the face.
import * as T from 'three'
import {quarry,random} from './masonry.js'
export const tau=Math.PI*2
export function workshop(mat,seed=97){
 const root=new T.Group(),rand=random(seed)
 const block=new Map()
 function group(parent,angle=0,z=0,x=0){
   const g=new T.Group()
   parent.add(g);g.rotation.y=angle;g.position.set(x,0,z);return g
 }
 function mesh(g,geometry,m,x,y,z){
   const part=new T.Mesh(geometry,m);part.position.set(x,y,z);g.add(part)
   return part
 }
 const rock=c=>mat('stone',c,1.76)
 function box(g,x,y,z,w,h,d,m){
   const key=[w,h,d].join(',')
   if(!block.has(key))block.set(key,new T.BoxGeometry(w,h,d))
   return mesh(g,block.get(key),typeof m==='number'?rock(m):m,x,y,z)
 }
 function cylinder(g,x,y,z,r,h,m,n=20,r2=r){
   return mesh(g,new T.CylinderGeometry(r2,r,h,n),m,x,y,z)
 }
 function panel(g,x,y,z,pts,depth,material,bevel=.008){
   const s=new T.Shape(pts.map(p=>new T.Vector2(...p)))
   return mesh(g,new T.ExtrudeGeometry(s,{depth,steps:1,bevelSegments:1,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel}),
     typeof material==='number'?rock(material):material,x,y,z)
 }
 function frame(g,x,y,z,w,h,a,d,c){
   for(const sign of [-1,1]){
     box(g,x+sign*(w-a)/2,y,z,a,h,d,c)
     box(g,x,y+sign*(h-a)/2,z,w-a*2,a,d,c)
   }
 }
 function arch(g,x,y,z,r,h,band,c,shade,point=.16){
   const spring=h-r*(1+point)
   const curve=(u,d)=>[Math.cos(Math.PI*u)*(r+d),spring+(1+point)*(r+d)*Math.sin(Math.PI*u)]
   const arc=Array.from({length:25},(_,i)=>curve(i/24,0))
   if(shade)panel(g,x,y,z,[[r,0],...arc,[-r,0]],.036,shade,0)
   for(const s of [-1,1])box(g,x+s*(r+band/2),y+spring*.5,z+.06,band,spring,.12,c)
   for(let j=0;j<18;j++){
     const a=j/18,b=(j+1)/18
     panel(g,x,y,z,[curve(a,0),curve(a,band),curve(b,band),curve(b,0)],.12,c,0)
   }
 }
 function wall(g,width,high,base,z,c,course=.36,unit=.86){
   box(g,0,base+high*.5,z-.245,width,high,.37,rock(new T.Color(c).multiplyScalar(.57).getHex()))
   const q=quarry(g,mat('stone',0xffffff,1.84,{vertexColors:true}))
   const n=Math.round(high/course)
   for(let i=0;i<n;i++){
     const a=base+high*i/n+.002,b=base+high*(i+1)/n-.002
     let x=-width/2
     while(x<width*.5-.0001){
       let end=x+unit*(.65+rand()*.66)*(x===-width/2&&i%2?.54:1)
       if(end>width*.5-.33*unit)end=width*.5
       const l=x+.0016,r=end-.0016,s=.004+rand()*.007
       const p=[[l,a,z-.064],[r,a,z-.064],[r,b,z-.064],[l,b,z-.064]]
       const t=[[l+s,a+s,z-rand()*.013],[r-s,a+s,z-rand()*.013],[r-s,b-s,z-rand()*.013],[l+s,b-s,z-rand()*.013]]
       q.tint(c,.89+rand()*.20,rand()*4,rand()*4)
       q.face(...t)
       for(let k=0;k<4;k++){const j=(k+1)%4;q.face(p[k],p[j],t[j],t[k],.95)}
       x=end
     }
   }
   q.finish()
 }
 return {root,group,mesh,rock,box,cylinder,arch,wall,panel,frame,rand}
}
