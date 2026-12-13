// Hültz's inclined stone arrises carry successive hexagonal cages.
// Each projecting hood returns to the next landing. The tall pointed
// caps on the unexecuted scheme would obscure these stepped silhouettes.
import {PI,tau,sin,cos,mix,min} from './carving.js'
export function stairsAndLantern(shop,stones,winding){
 const {grid,lathe,face,local,around,rod,rnd}=shop
 const {pale,rose,grey,shade,rock,lead,red}=stones
 const A=PI/8,hex=PI/6,oct=PI/8
 const signs=[-1,1]
 const b=100.708,H=30.862
 const level=i=>b+H*i/8
 const radius=i=>mix(6.615,1.445,i/8)
 const warm=rock(0xb37b67)
 const stone=()=>rock([0xbd8167,0xab7463,0xbd8770,0xc08a78,0xaa7059][Math.floor(5*rnd())],.821+.251*rnd())
 const ring=(m,x,z,profile,n=8,a=oct)=>lathe(m,x,z,profile,n,a,a+tau)
 const iron=rock(0x5a5350)
 // Continuous hollow, ridge and return on a curved bar. Reverse the
 // sweep on the opposite side of an arch to keep its faces outward.
 function bar(m,n,path,r,fine=false,inset=false){
   const profile=fine?[[-1,-1.2],[-1,-.22],[-.57,.09],[-.35,.017],[0,.52],[.35,.017],[.57,.09],[1,-.22],[1,-1.2],[-1,-1.2]]:
     [[-1,-1],[-1,.03],[0,.551],[1,.03],[1,-1],[-1,-1]]
   const line=Array.from({length:n+1},(_,i)=>{
     const t=i/n,a=path(t-.0001),p=path(t),c=path(t+.0001)
     const dx=c[0]-a[0],dy=c[1]-a[1],d=r/Math.hypot(dx,dy)
     return [...p,-dy*d,dx*d]
   })
   grid(m,n,profile.length-(inset?2:1),(u,v,i,j)=>{
     const [x,y,z,X,Y]=line[i],[s,t]=profile[j]
     return [x+X*s,y+Y*s,z+t*r,.917+.133*t]
   },n*.135,r*3.81)
 }
 // The four lower frames engage a transom, two rising bars and one
 // mullion. The sill and head use the same slope as the pyramid.
 around(8,()=>{
   const p=(s,i,d=0)=>[s*radius(i)*sin(A),level(i),radius(i)*cos(A)+d]
   for(let i=0;i<8;i++){
     const L=radius(i)*sin(A)
     const lintel=stone()
     grid(lintel,1,4,(u,v,_,j)=>{
       const [dy,d]=[[-.042,-.102],[-.027,.067],[.009,.113],[.028,.09],[.052,-.064]][j]
       return p(2*u-1,i+dy,d)
     },L*2,.56)
     if(i>=3){
       // Recess the upper panels behind the projecting ribs. Alternate
       // their joints so no unbroken stripe runs up the masonry.
       for(let j=0;j<6;j++){
         const Y=i+j/6,y=Y+1/6
         const x=.52*cos(j*2.153+i*3.711)
         for(const [a,b] of [[-1,x],[x,1]]){
           const tone=stone()
           face(tone,p(a,Y),p(b,Y),p(b,y),p(a,y))
         }
         face(shade,p(-1,Y,.003),p(1,Y,.003),p(1,Y+.004,.003),p(-1,Y+.004,.003))
       }
     }
     const k=i<4?.664:.54,t=i<4?.086:.062
     const z=i<3?.075:.036
     const mould=(m,n,c,t)=>bar(m,n,c,t,false,i>=3)
     for(const s of signs){
       const P=u=>p(k*s*(1-u*u),i+.692+.274*(2*u-u*u),z)
       mould(warm,11,P,t)
       mould(rose,1,u=>p(k*s,i-.022+.731*u,z),t)
       const base=i+.586
       mould(pale,i<4?12:9,u=>p(k*s*(.5+.5*cos(PI*u)),base+.206*sin(PI*u),z+.004),t*.894)
     }
     mould(pale,1,u=>p(0,i-.022+.639*u,z+.001),t)
     const W=radius(i+.831)*sin(A)
     const R=min(.322,W*k*.352)
     mould(warm,i<4?24:20,u=>p(R*cos(tau*u)/W,i+.864+R*sin(tau*u)/(H/8),z+.006),.061)
     if(i<4)bar(rose,1,u=>p(mix(-k,k,u),i+.316,.046),.059)
   }
 })
 // Cross-section of the scalloped hood over a flight. Both moulded
 // edges continue into the square tops of the uprights. Opening the
 // middle reveals the hollow beneath the next run of stone steps.
 function hood(x,y,z,w,h,t,bright){
   const crown=u=>y+h*(.228+.38*(2*u-1)**2)
   const soffit=u=>y+h*(.037-.403*(2*u-1)**2)
   const section=[[0,-.772],[0,.142],[.157,.266],[.287,.018],[.627,.074],[.754,.214],[1,.277],[1,-.772],[0,-.772]]
   grid(bright,8,section.length-1,(u,v,_,j)=>{
     const [f,d]=section[j]
     return [x+w*(u-.5),mix(soffit(u),crown(u),f),z+t*d,.932+.242*d]
   },w,h*2.03)
 }
 // In plan the front and two returns face out. The back of each
 // hexagon is built into the arris. The next cage steps inward.
 around(8,()=>{
   const h=H/8
   const post=(m,x,z,r,Y)=>{
     const p=[[1.429,0],[1.481,.112],[1.233,.216],[.994,.292],[.974,h-.519],
       [1.316,h-.241],[1.389,h+.153],[1.604,h+.19],[1.601,h+.246]]
     ring(m,x,z,p.map(([k,y])=>[k*r,Y+y]),6,hex)
     ring(lead,x,z,[[1.542*r,Y+h+.229],[1.678*r,Y+h+.253],[0,Y+h+.297]],6,hex)
   }
   bar(grey,1,u=>[0,level(u*8),radius(u*8)],.452)
   for(let i=0;i<8;i++){
     const Y=level(i),d=radius(i)+.357,r=.939-i*.032
     const D=r*cos(hex)
     const width=r*(i>5?.381:.455)
     // The broad haunch is part of the inclined rib. Its upper edge
     // seats the landing and its tapered underside meets the web.
     for(const k of signs){
       const p=(j,t,z)=>[j*width*k,Y+h*t,d+z]
       const A=p(0,-.064,-.541),B=p(1,-.064,-.573),C=p(1,.011,-.856),E=p(0,.011,-.882)
       const F=p(0,.814,-1.439),G=p(1,.814,-1.44),J=p(1,1,-1.117),K=p(0,1,-1.111)
       const q=(a,b,c,d)=>k<0?face(rose,b,a,d,c):face(rose,a,b,c,d)
       q(A,B,J,K);q(B,C,G,J);q(C,E,F,G)
     }
     local(0,0,Y,d,()=>{
       // Front three faces and the two short wings of the landing.
       ring(stone(),0,0,[[.091,-.17],[.773*r,-.172],[.924*r,-.09],[.983*r,.023],[1.023*r,.167],[.772*r,.209],[.102,.208]],6,hex)
       winding(.064,h,.827*r,18,18,i%2?-1:1)
       for(const a of [-3,-1,1,3]){
         const x=r*sin(a*hex),z=r*cos(a*hex)
         post(stone(),x,z,.115,0)
       }
       for(const a of [-2,0,2])local(a*hex,0,0,0,()=>{
         hood(0,h-.356,D,r,.757,.259,stone())
         for(const k of signs){
           const p=t=>[k*r*(.461-.218*t*t),h-.894+.532*t+.031*sin(PI*t),D+.021]
           bar(pale,3,p,.061)
           bar(rose,1,u=>[k*r*.471,mix(.17,h-.539,u),D+.084],.049)
         }
         // A pair of iron guards passes between the stone mullions.
         // Keep them thin to expose the winding treads and the newel.
         for(const y of [.666,1.071])rod(iron,[-r*.481,y,D],[r*.481,y,D],.021,.021,5)
       })
       for(const k of signs){
         const rim=radius(i+1)-d+.337
         const x=k*r
         rod(rose,[x,h-.053,.021],[k*.331,h-.053,rim],.133,.162,4,true)
       }
     })
   }
 },A)
 lantern()
 function lantern(){
   const foot=b+H
   const s=y=>foot+y
   // A last straight octagon surrounds the single central stair.
   ring(red(),0,0,[[1.227,s(-.379)],[1.374,s(.053)],[1.486,s(.194)],[1.491,s(.31)],[1.407,s(.359)],[1.296,s(.51)]])
   winding(s(.104),3.47,1.091,17,17)
   ring(pale,0,0,[[.832,s(3.409)],[1.521,s(3.443)],[1.661,s(3.623)],[1.83,s(3.711)],[2.037,s(3.882)],[2.042,s(3.977)],[2.181,s(4.051)],[2.16,s(4.121)],[1.085,s(4.141)]])
   const c=1.334*cos(A),X=1.334*sin(A),D=2.148*cos(A),W=2.148*sin(A)
   around(8,()=>{
     ring(red(),X,c,[[.224,s(.014)],[.248,s(.251)],[.21,s(.473)],[.177,s(2.87)],[.219,s(2.919)],[.219,s(3.097)],[.371,s(3.42)],[.297,s(3.511)]])
     hood(0,s(3.184),c,X*2,.69,.26,pale)
     for(const k of signs){
       bar(pale,9,t=>[X*k*(.843-.85*t*t),s(2.887+.283*t),c+.116],.082)
     }
     // The rail has two superimposed courses and returns into the
     // uprights framing each facet of the projecting balcony.
     const y=s(4.095)
     ring(stone(),W,D,[[.141,y-.186],[.114,y+.61],[.147,y+.655],[.135,y+1.145],[.197,y+1.196],[.197,y+1.275],[0,y+1.306]])
     for(let k=-1;k<=1;k++){
       const x=k*W*.611
       for(const dir of signs)bar(pale,6,t=>[x+dir*W*.306*(1-t*t),y+.39*t,D],.052)
     }
     for(const k of signs){
       const V=(u,h)=>[k*u*W,y+h,D]
       bar(rose,1,t=>V(t,.413),.082)
       bar(pale,14,t=>V(t,.572+.607*t*t),.073,true)
       bar(warm,12,t=>V(t,.993-.522*t*t),.067)
     }
     ring(stone(),X,c,[[.125,y],[.125,s(5.688)],[.21,s(5.796)],[.218,s(5.931)],[.121,s(6.116)],[.015,s(6.414)]])
     for(const k of signs)bar(pale,10,t=>[X*k*t,s(5.567+.436*t*t),c],.146,true)
     bar(stone(),12,t=>[0,s(5.649+2.183*t),.376+.914*(1-t)**2],.122,true)
   })
   const top=142.11
   ring(rose,0,0,[[.01,s(5.66)],[1.328,s(5.712)],[1.31,s(5.831)],[.998,s(6.085)],
     [.733,s(6.579)],[.54,s(7.084)],[.426,s(7.707)],[.56,s(7.772)],[.564,s(7.864)],
     [.349,s(8.081)],[.232,top-.652],[.337,top-.46],[.301,top-.283],[0,top]],12,0)
   // Four carved arms carry turned-back leaf tips.
   around(4,()=>{
     const h=top-1.462
     rod(pale,[0,h,.061],[0,h+.18,1.202],.153,.173,8)
     for(const k of signs){
       const tip=t=>[k*(.092+.206*sin(PI*t)),h+.101+.23*t,.788+.388*t]
       bar(pale,9,tip,.092)
       bar(rose,7,t=>[k*.131*sin(PI*t),h-.481+.512*t,.21+.471*t*t],.069)
     }
     rod(pale,[0,h+.161,1.087],[0,h+.317,1.471],.194,.014,8)
   })
 }
}
