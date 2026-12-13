// The profile follows the seven circumference stations in Hall (1905).
// Each joint follows the local radius, including the shallow NE bulge.
import * as T from 'three'
import {quarry,random} from './masonry.js'
const tau=Math.PI*2
const survey=[[0,57.5],[5,53+8/12],[10,50+4/12],[15,46+1/12],[20,39],[25,32],[27.5,30+2/12],[32,26.4]]
export function radius(y){
 const feet=y/.3048
 let i=1
 while(i<survey.length-1&&survey[i][0]<feet)i++
 const [a,r]=survey[i-1],[b,s]=survey[i]
 return .3048*(r+(s-r)*(feet-a)/(b-a))/tau
}
export function build({mat}){
 const root=new T.Group(),rand=random(1331)
 const q=quarry(root,mat('stone',0xffffff,.78,{vertexColors:true}))
 const core=mat('stone',0x6c5748,1.42)
 const shade=[0xc5a684,0xa58971,0xbb9f8b,0xd9b292,0xb29f83,0x928879,0xb7997a,0xb4a299]
 const height=32*.3048,n=64
 let y=0
 const weights=Array.from({length:n},(_,i)=>(.78+rand()*.39)*(i<6?1.21:1))
 const total=weights.reduce((a,b)=>a+b)
 function point(a,r,y){
   const k=.047*Math.exp(-((y-3.65)**2)/2)*Math.max(Math.cos(a-2.35),0)**4
   return [Math.sin(a)*(r+k),y,Math.cos(a)*(r+k)]
 }
 for(let i=0;i<n;i++){
   const top=y+weights[i]*height/total,r=radius(y),rt=radius(top)
   const ring=new T.Mesh(new T.CylinderGeometry(rt-.102,r-.102,top-y+.001,96),core)
   ring.position.y=(top+y)*.5;root.add(ring)
   const teeth=i===n-2||i===n-3
   const count=Math.round(tau*r/(teeth?.245:.31+rand()*.051))
   const start=rand()*tau
   let a=start
   for(let j=0;j<count;j++){
     const b=start+tau*(j+1+(j===count-1?0:(rand()-.5)*.36))/count
     const f=teeth&&Math.cos(a-1.6)>.06
     const d=(rand()-.46)*.065
     const A=a+.0019,B=b-.0019
     const lo=y+.002+rand()*.004,hi=top-.002-rand()*.003
     const back=[point(A,r-.21,lo),point(B,r-.21,lo),point(B,rt-.21,hi),point(A,rt-.21,hi)]
     const shape=[[A,r,lo],[B,r,lo],[B,rt,hi],[A,rt,hi]].map(([a,R,h],k)=>point(a,R+d+(f?(k===0||k===3?.118:-.047):0),h))
     const face=shape.map(([x,h,z],k)=>{
       const dir=k===0||k===3?1:-1,side=.009+rand()*.021
       return [x+side*Math.cos(a)*dir+Math.sin(a)*.023,h+(k<2?1:-1)*(.009+rand()*.018),z-side*Math.sin(a)*dir+Math.cos(a)*.023]
     })
     q.tint(shade[Math.floor(rand()*shade.length)],.88+rand()*.27,rand()*3,rand()*3)
     const mid=point((A+B)/2,(r+rt)*.5+d+.026+rand()*.013,(lo+hi)*.5)
     for(let k=0;k<4;k++){
       const next=(k+1)%4
       q.face(back[k],back[next],shape[next],shape[k],.74)
       q.face(shape[k],shape[next],face[next],face[k],.92)
       q.face(face[k],face[next],mid)
     }
     a=b
   }
   y=top
 }
 q.finish()
 for(let i=0;i<64;i++){
   const a=tau*rand(),r=1.03*Math.sqrt(rand())
   const slab=new T.Mesh(new T.DodecahedronGeometry(.12+rand()*.13),mat('stone',shade[i%8],1.35))
   slab.scale.y=.13+rand()*.23
   slab.rotation.y=a;slab.position.set(r*Math.cos(a),height,r*Math.sin(a));root.add(slab)
 }
 return root
}
