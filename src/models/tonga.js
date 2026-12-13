// Heketa TO-Nt-1. Dimensions from Clark & Reepmeyer, Table 1.
// Piecewise coordinates keep each mortise open and the soffit continuous.
import * as T from 'three'
import {random} from './masonry.js'

const mix=(a,b,f)=>a+(b-a)*f
const {abs,min,max,sin}=Math
const rand=random(5247)
const table=Float32Array.from({length:65536},()=>rand()*2-1)
const knot=(a,b,c)=>table[(a+b*321+c*7951)&65535]
function field(x,y,z,n){
 x*=n;y*=n;z*=n
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z)
 const fade=k=>k*k*(3-2*k)
 const u=fade(x-a),v=fade(y-b),w=fade(z-c)
 const row=(j,k)=>mix(knot(a,j,k),knot(a+1,j,k),u)
 return mix(mix(row(b,c),row(b+1,c),v),mix(row(b,c+1),row(b+1,c+1),v),w)
}

export function build({mat}){
 const group=new T.Group()
 // Coordinates +x towards the east upright, +z towards the front.
 function block(sign){
   const lintel=!sign,west=sign<0
   const pos=[],uv=[],rgb=[],index=[]
   const high=west?4.5:4.1,half=west?1.8:1.55
   function point(a,b,c){
     let x,y,z
     if(lintel){
       x=2.3*a;y=3.025+1.4*b;z=(.3-.014*b)*c
     }else{
       const t=b/high
       // The shoulders narrow as they rise. Long edges bow independently.
       const w=west?.686-.202*t:.675-.126*t
       x=sign*(1.99-.041*t)+a*w
       y=b
       const lean=(b-2.49)*(west?.093:-.12278)
       const shoulder=half*(1-(west?.419:.375)*t-.076*t**5)+lean*Math.sign(c)
       z=abs(c)<=1?.325*c:Math.sign(c)*mix(.325,shoulder,abs(c)-1)
     }
     const f=n=>field(x,y,z,n)
     const pits=max(0,.68*f(3.4)+.63*f(8.9)+.39*f(17.1)-.28)
     const nearCut=lintel?0:Math.min(1,Math.max(0,(abs(z)-.33)*5,(3-y)*4))
     const rough=lintel?.043:mix(.009,.078,nearCut)
     const r=rough*(.68*f(1.6)+.24*f(9)+.14*f(15)-1.4*pits)
     const edge=lintel?0:max(0,(abs(a)-.76)*4)*max(0,(abs(c)-1.68)*3)
     const chip=edge*(.072+.04*sin(6*y))*(.52+.52*f(3))
     x+=a*(r-chip)
     z+=(lintel?c:Math.sign(c)*max(0,abs(c)-1))*(r-chip)
     if(!lintel)z+=rough*.4*f(2.8)
     if(lintel){
       const lip=max(0,1-min(b,1-b)*15)
       const bevel=lip*max(0,abs(c)*4-3)*(.036+.018*f(4))
       z-=c*bevel
       y+=(1-2*b)*bevel
     }
     y+=rough*(.31*f(2.7)+.19*f(12))+ (lintel||b>2.85?-.011*x:0)
     if(!lintel&&b===high)y-=.068*edge+.11*pits+.033*abs(f(3))
     pos.push(x,min(y,4.5),z)
     const shade=(.88+.24*f(1.11)+.09*f(6))*(1-min(.76,1.1*pits))*(.7+.3*min(1,max(0,y)*2))
     rgb.push(shade,shade*(1-.06*f(.9)),shade*(1-.12*f(.9)))
     return [x,y,z]
   }
   function face(nx,ny,xyz,view,reverse){
     const start=pos.length/3
     for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
       const P=point(...xyz(i/nx,j/ny))
       uv.push(P[view[0]],P[view[1]])
       if(i&&j){
         const d=start+j*(nx+1)+i,l=d-1,b=d-nx-1,a=b-1
         if(reverse)index.push(a,l,b,b,l,d)
         else index.push(a,b,l,b,d,l)
       }
     }
   }
   const steps=lintel?108:42
   const bands=lintel?[[-1,1,18]]:[[-2,-1,22],[-1,1,10],[1,2,22]]
   for(const [lo,hi,n] of bands){
     const z=v=>mix(lo,hi,v),mid=lo===-1
     const levels=lintel?[[0,1,43]]:[[0,3.025,50],...mid?[]:[[3.025,high,23]]]
     for(const [y0,y1,m] of levels){
       const y=v=>mix(y0,y1,v)
       for(const s of [-1,1]){
         face(n,m,(u,v)=>[s,y(v),z(u)],[2,1],s>0)
         const c=s===-1?lo:hi
         if(lintel||abs(c)===2||y0>0)face(steps,m,(u,v)=>[2*u-1,y(v),c],[0,1],s<0)
       }
     }
     for(const top of [false,true])face(steps,n,(u,v)=>[2*u-1,top?levels.at(-1)[1]:0,z(v)],[0,2],top)
   }
   const g=new T.BufferGeometry()
   for(const [key,values,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(values,size))
   g.setIndex(index);g.computeVertexNormals()
   group.add(new T.Mesh(g,lintel?mat('stone',0xc4b79d,1.18):mat('coral',0xfff5ed,2.17)))
 }
 block(-1);block(1);block(0)
 return group
}
