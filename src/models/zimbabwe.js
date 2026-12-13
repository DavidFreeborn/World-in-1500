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
 const core=mat('stone',0x786b57,1.42)
 const shade=[0xaba18b,0xa89a85,0xb6a592,0xbaab90,0xb3a494,0x958f81,0xaf9f86,0xaa9e90]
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
   // Two rows of eastern dentelles under the broader tie stones. The
   // northern limit of the pattern and lost courses are conjectural.
   const teeth=i===n-3||i===n-2
   const count=Math.round(tau*r/(i===n-1?.456:.276+rand()*.06))
   const start=rand()*tau
   let a=start
   for(let j=0;j<count;j++){
     const b=start+tau*(j+1+(j===count-1?0:(rand()-.5)*.36))/count
     // A continuous uneven bed shared with the next course. Clip
     // corners independently rather than crowning every block.
     const azimuth=((a+b)/2)%tau
     const wedge=teeth&&azimuth>Math.PI*.231&&azimuth<Math.PI*.552
     const depth=(rand()-.5)*(wedge?.009:.036)
     const bed=(t,row)=>row===0||row===n?0:
        .009*Math.sin(12*t+row*1.39)+.0045*Math.sin(29*t-row*3.4)+.003*Math.sin(41*t+row)
     const lean=(rand()-.5)*.025
     const project=(u,v,h)=>{
       const t=a+(b-a)*u
       const y0=y+bed(t,i)+.0012,y1=top+bed(t,i+1)-.0012
       // Each tooth is the exposed arris of a block set on the diagonal.
       const tooth=wedge?.051-.194*Math.abs(u-.5):0
       return point(t,r+(rt-r)*v+depth+h+(u-.5)*lean+tooth,y0+(y1-y0)*v)
     }
     const edge=[],lip=[],back=[]
     const W=(b-a)*r,H=top-y
     for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
       if(wedge&&u!==v){
         const w=v?.997:.003
         lip.push(project(.5,w,.002));edge.push(project(.5,w,-.004));back.push(project(.5,w,-.17))
       }
       const loss=.003+rand()**3*.019
       const s=1-2*u,t=1-2*v
       for(const [dx,dy] of (u===v?[[.001,loss],[loss,.001]]:[[loss,.001],[.001,loss]])){
         const x=u+s*dx/W,y=v+t*dy/H
         edge.push(project(x,y,-.003-rand()*.008))
         back.push(project(x,y,-.15))
         const chip=.002+rand()**2*.008
         lip.push(project(x+s*chip/W,y+t*chip/H,rand()*.006))
       }
     }
     q.tint(shade[Math.floor(rand()*shade.length)],.919+rand()*.16,rand()*3,rand()*3)
     const mid=project(.43+rand()*.14,.42+rand()*.16,.002+rand()*.004)
     for(let k=0;k<edge.length;k++){
       const next=(k+1)%edge.length
       q.face(back[k],back[next],edge[next],edge[k],.75)
       q.face(edge[k],edge[next],lip[next],lip[k],.91)
     }
     if(wedge){
       for(let k=0;k<lip.length;k++)q.face(lip[k],lip[(k+1)%lip.length],mid)
     }else q.slab(lip,mid,(a+b)*.5)
     a=b
   }
   y=top
 }
 // Continuous dry-laid hearting under a broken crown. Keys into
 // the outer course instead of scattering loose stones over a flat disc.
 for(let j=0;j<5;j++){
   const ri=j*.222,ro=(j+1)*.222,N=4+4*j,start=tau*rand()
   let a=start
   for(let k=0;k<N;k++){
     const b=start+tau*(k+1+(k===N-1?0:(rand()-.5)*.27))/N
     const h=height+.003+rand()*.029,pa=a+.004,pb=b-.004
     const rim=[[pa,ri+.004],[pa,ro-.003],[pb,ro-.003],[pb,ri+.004]]
     q.tint(shade[Math.floor(rand()*shade.length)],.922+rand()*.127,rand()*3,rand()*3)
     const lower=rim.map(([t,r])=>point(t,r,height-.022))
     const edge=rim.map(([t,r])=>point(t,r,h-.011))
     const face=rim.map(([t,r],i)=>point(t+(i<2?.01:-.01),r+(i===0||i===3?.01:-.01),h+rand()*.006))
     for(let i=0;i<4;i++){
       const n=(i+1)%4
       q.face(lower[i],lower[n],edge[n],edge[i],.78)
       q.face(edge[i],edge[n],face[n],face[i],.91)
     }
     q.face(...face)
     a=b
   }
 }
 q.finish()
 return root
}
