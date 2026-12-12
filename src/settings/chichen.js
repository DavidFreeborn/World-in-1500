// Plaza coordinates follow El Castillo. +x is towards the ball court,
// +z towards the Sacred Cenote. Within Warriors +x is south, +z west.
// See research/chichen.md for plans and uncertainties in the standing fabric.
import * as T from 'three'

export function chichen({batch,part:mesh,block:cube,post:shaft,pi:PI,rand,pale}){
 const Q=PI/2,sides=[-1,1],stone=0xc4b698,light=0xdacdb2,shade=0xa89c85
 const worn=0xb7ad97,soot=0x625844
 const drum=new T.CylinderGeometry(.5,.5,1,10,1,true)
 const capped=new T.CylinderGeometry(.5,.5,1,10)
 const ball=new T.SphereGeometry(.5,10,6)
 // Rotate each entrance within its precinct's single draw call.
 let ox=0,oz=0,yaw=0,u=1,v=0
 function facing(x,z,a,fn){
   ox=x;oz=z;yaw=a;u=Math.cos(a);v=Math.sin(a)
   fn()
   ox=oz=yaw=v=0;u=1
 }
 const part=(g,x,y,z,w,h,d,t,a=0,b=0,c=0)=>mesh(g,ox+u*x+v*z,y,oz+u*z-v*x,w,h,d,t,a+yaw,b,c)
 const block=(x,y,z,w,h,d,t,a=0,b=0,c=0)=>cube(ox+u*x+v*z,y,oz+u*z-v*x,w,h,d,t,a+yaw,b,c)
 const post=(x,y,z,w,h,t)=>shaft(ox+u*x+v*z,y,oz+u*z-v*x,w,h,t)
 const band=(x,y,z,w,h,d,tone=stone)=>block(x,y+h/2,z,w,h,d,tone)

 // A stair starts at its outer edge z and climbs towards -z. The final
 // tread is level with the landing, with continuous masonry beneath it.
 function stair(x,z,y,h,width,n,run,rail=0){
   const d=run/n
   for(let i=0;i<n;i++){
     const rise=(i+1)*h/n
     band(x,y-.04,z-(i+.5)*d,width,rise+.04,d+.002,i%4===0?light:stone)
   }
   if(rail)for(const s of sides){
     const cx=x+s*(width+rail)/2
     block(cx,y+h/2+.27,z-run/2,rail,.61,Math.hypot(run,h),light,0,Math.atan2(h,run))
     band(cx,y,z-.43,rail+.08,.76,.88,worn)
   }
 }
 // Interrupted runs of square piers and round shafts. The tablets are
 // independent of the drums and only stand on the full-height columns.
 function pillar(x,y,z,h,w,round=false,broken=false){
   const n=broken?1+Math.floor(rand()*3):4
   for(let k=0;k<n;k++){
     const t=k%2===0?stone:worn
     const width=w*(k%2===0?1.015:1)
     if(round)part(broken&&k===n-1?capped:drum,x,y+(k+.5)*h/4,z,width,h/4,width,t)
     else band(x,y+k*h/4,z,width,h/4,width,t)
   }
   if(!broken)band(x,y+h-.008,z,w+.2,.235,w+.2,light)
 }
 // Broad serpent jaws on the approach. Keep the carving schematic.
 function serpent(x,y,z,k){
   const piece=(u,v,t,w,h,d,col,angle=0)=>block(x+u*k,y+v*k,z+t*k,w*k,h*k,d*k,col,0,angle)
   piece(0,.18,.59,1.23,.36,1.99,worn)
   piece(0,.71,.06,1.15,1.05,1.02,stone)
   piece(0,1.03,.66,1.22,.53,1.96,light,.09)
   piece(0,1.32,.66,.88,.25,1.04,stone)
   for(const s of sides){
     piece(.45*s,.67,1.22,.15,.42,.16,pale)
     piece(.575*s,1.17,.23,.14,.2,.36,shade)
     piece(.15*s,.11,1.79,.14,.16,.84,worn,.12)
   }
 }
 function gate(y,z,dx,h){
   for(const s of sides){
     const x=s*dx
     for(let j=0;j<4;j++)post(x,y+h*(j+.5)/4,z,1.01,h/4-.005,stone)
     serpent(x,y,z,1)
     block(x,y+h-.08,z+.21,1.17,.39,1.71,light)
     block(x,y+h+.37,z+.73,.97,.89,.37,worn,0,-.24)
   }
 }
 function recliningFigure(z,y){
   band(0,y,z,1.95,.17,.92,worn)
   block(.5,y+.49,z,.93,.43,.63,stone,0,0,.58)
   part(ball,.81,y+.94,z,.42,.53,.46,light)
   block(.82,y+.93,z+.185,.26,.29,.13,stone)
   for(const s of sides){
     block(-.28,y+.49,z+s*.17,.73,.3,.3,stone,0,0,-.85)
     block(-.68,y+.48,z+s*.17,.26,.69,.28,stone,0,0,.32)
   }
   post(0,y+.61,z,.5,.15,light)
 }

 const halls=[]
 const warriors=build=>halls.push(build)
 const deck=1.29,peak=deck+11.28
 warriors(()=>{
   // Four terraces, ~136 feet square below. End the solid core at
   // the landing. The two flanks leave a real slot for the west stair.
   const landing=15.9,half=5.18
   for(let i=0;i<4;i++){
     const y=deck+i*2.82,r=20.73-i*1.27
     function tier(level,h,a,t){
       band(0,level,(landing-a)/2,a*2,h,a+landing,t)
       for(const s of sides)band(s*(a+half)/2,level,(landing+a)/2,a-half,h,a-landing,t)
     }
     tier(i?y:-.1,i?1.75:y+1.85,r-.47,stone)
     tier(y+1.75,.17,r-.33,light)
     tier(y+1.92,.68,r-.48,worn)
     tier(y+2.6,.22,r-.25,light)
     for(const s of sides){
       const a=Math.atan2(.55,1.77)
       block(s*(r-.31),y+.87,0,.22,1.87,2*r-.42,stone,0,0,s*a)
       block(s*(r+half)/2,y+.87,r-.31,r-half,1.87,.22,stone,0,-a)
       block(0,y+.87,-r+.31,2*r-.4,1.87,.22,worn,0,a)
     }
   }
   stair(0,28.5,deck,11.28,8.36,36,12.6,1)
   for(const s of sides){
     band(s*4.68,peak,15.55,1.09,.63,1.32,light)
     band(s*4.68,peak+.63,15.55,.72,.88,.73,worn)
   }
   // The two chambers and the line of the back altar are legible from
   // above. No complete vault or invented mural over the sanctuary.
   const y=peak,wall=3.81
   for(const s of sides){
     band(s*9.77,y,-.38,1.78,wall,21.24,stone)
     band(s*7.38,y,9.32,3,wall,1.84,worn)
     band(s*5.03,y,-.22,7.91,wall,1.02,stone)
     for(const top of [0,wall-.34]){
       band(s*9.77,y+top,-.38,2.03,.34,21.45,light)
       band(s*7.28,y+top,9.32,3.25,.34,2,light)
     }
     for(const z of [-6.98,-3.51,3.14,6.63]){
       pillar(s*6.26,y,z,3.49,.83)
       pillar(s*2.39,y,z,3.49,.83)
     }
   }
   band(0,y,-9.98,17.82,wall,2.04,stone)
   band(0,y+wall-.34,-9.98,18.01,.34,2.3,light)
   gate(y,9.68,1.91,3.54)
   recliningFigure(12.49,y)
   for(const sign of sides){
     const x=sign*4.1
     band(x,y+.81,-8.06,5.66,.23,1.25,light)
     for(let k=-3;k<=3;k++){
       band(x+k*.77,y,-8.06,.36,.65,.47,worn)
       band(x+k*.77,y+.65,-8.06,.53,.16,.49,stone)
     }
   }
 })
 // Morris's Northwest Colonnade. Leave a processional lane between
 // the square piers from the plaza steps through to the pyramid.
 warriors(()=>{
   band(0,-.08,27.84,51.8,deck-.08,15.2,shade)
   band(0,deck-.17,27.84,52.02,.17,15.4,light)
   stair(0,37.74,0,deck,16.51,5,2.2,.62)
   for(let i=-8;i<=8;i++)for(let j=0;j<4;j++){
     if(Math.abs(i)<2)continue
     const x=3.04*i,z=23.72+j*3.42
     if(j===0&&Math.abs(i)<4)continue
     pillar(x,deck,z,3.43,.86,false,rand()<.095)
   }
   for(const s of sides){
     band(s*8.2,deck,22.92,5.03,.73,4.03,stone)
     band(s*8.2,deck+.73,22.92,5.21,.14,4.17,light)
   }
 })
 // L-shaped West Colonnade. The long and short arms account for
 // 192 and 32 shafts respectively in the INAH inventory.
 warriors(()=>{
   const end=154.54
   band((25.9+end)/2,-.1,28.35,end-25.9,deck+.1,13.42,worn)
   band(149.04,-.1,44.79,11,deck+.1,19.46,worn)
   for(let j=0;j<4;j++){
     for(let i=0;i<48;i++)pillar(27.3+2.677*i,deck,24.09+j*2.84,3.46,.78,true,rand()<.125)
     for(let i=0;i<8;i++)pillar(145.05+j*2.66,deck,36.32+i*2.41,3.46,.78,true,rand()<.15)
   }
   stair(91,37.31,0,deck,10,5,2.25)
 })
 warriors(()=>{
   band(32.1,-.1,-21.61,18.01,deck+.1,86.47,shade)
   for(let j=0;j<5;j++)for(let i=0;i<34;i++){
     const x=25.38+j*2.91,z=20.04-2.525*i
     const square=i<12||j===2
     pillar(x,deck,z,3.37,.79,!square,rand()<.12)
   }
 })

 batch(-138,80,Q,()=>halls.forEach(build=>build()))
 // Great Ball Court. Long axis slightly west of the Castillo axis.
 const buildings=[]
 const court=(...args)=>buildings.push(args)
 const rim=new T.Shape()
 rim.absarc(0,0,.7,0,PI*2)
 const hole=new T.Path()
 hole.absarc(0,0,.24,0,PI*2,true)
 rim.holes.push(hole)
 const ring=new T.ExtrudeGeometry(rim,{bevelEnabled:false,depth:.32,curveSegments:14})
 // part() expects an indexed mesh.
 ring.setIndex(Array.from({length:ring.attributes.position.count},(_,i)=>i))
 court(0,0,0,()=>{
   for(const s of sides){
     band(s*24.45,-.1,0,18.9,7.92,82.6,worn)
     band(s*24.45,7.81,0,19.31,.39,83.02,light)
     band(s*13.45,-.06,0,3.21,1.46,82.62,shade)
     band(s*13.45,1.4,0,3.35,.24,82.85,light)
     for(const z of [-34.1,0,34.1]){
       band(s*11.82,.17,z,.18,1.14,9.85,stone)
       for(const h of [.16,1.24])band(s*11.76,h,z,.24,.13,10.15,light)
     }
     block(s*14.94,7.78,0,.67,.52,.4,shade)
     part(ring,s*14.31,8,-.16,1,1,1,stone)
     for(let i=0;i<3;i++)band(s*(33.5-i*.53),i*2.55,0,2.81-i*.35,2.56,82.65,stone)
   }
 })
 function hall(width,depth,y,n,h,entrance=false){
   band(0,y,-depth/2+.48,width,h,.99,stone)
   for(const s of sides)band(s*(width/2-.5),y,0,1,h,depth,stone)
   if(entrance)gate(y,depth/2-.82,2.19,h-.55)
   else for(let k=1;k<=n;k++)pillar((k/(n+1)-.5)*(width-1),y,depth/2-.77,h-.23,.87)
   band(0,y+h,0,width+.38,.31,depth+.31,light)
   band(0,y+h+.31,0,width,.98,depth,stone)
   band(0,y+h+1.29,0,width+.57,.33,depth+.53,light)
 }
 court(-24.47,-30,Q,()=>{
   // Upper sanctuary faces the alley. The lower chamber opens outwards.
   hall(15.42,11.7,8.2,2,3.67,true)
   for(const s of sides)band(s*3.91,8.2,-.09,5.69,3.67,.77,worn)
 })
 court(-37.16,-30,-Q,()=>hall(12.28,6.61,0,2,3.11))
 court(-24.47,-41.3,PI,()=>stair(0,10.28,0,8.2,5.3,27,10.28,.57))
 for(const s of sides)court(0,s*75,s>0?PI:0,()=>{
   const north=s>0,w=north?23:48
   band(0,-.09,0,w,3.09,15.4,stone)
   band(0,3,0,w+.47,.29,15.64,light)
   stair(0,12.2,0,3.29,north?6.1:14,11,4.38,.66)
   hall(north?13.3:40.6,7.66,3.29,north?2:6,3.43)
 })
 batch(204,92,.096,()=>buildings.forEach(args=>facing(...args)))

 // The two smaller platforms have no superstructure. The access stairs
 // rise to the same surface from all four sides.
 function platform(x,z,w,h,width,n){
   const a=w/2
   batch(x,z,0,()=>{
     band(0,-.07,0,w,.62,w,worn)
     band(0,.55,0,w-.41,h-1.06,w-.41,stone)
     band(0,h-.51,0,w,.17,w,shade)
     band(0,h-.34,0,w+.22,.34,w+.22,light)
     for(let i=0;i<4;i++)facing(0,0,Q*i,()=>{
       stair(0,a+.11+.415*n,0,h,width,n,.415*n,.79)
       for(const s of sides)serpent(s*(width+.79)/2,h,a-.43,.69)
     })
   })
 }
 platform(7,110,17.2,3.46,5.42,12)
 platform(109,80,11.6,2.62,3.58,9)
 batch(128,111,-Q,()=>{
   band(0,-.07,0,56.5,2.31,12.5,worn)
   band(0,2.24,0,56.92,.26,12.79,light)
   band(0,-.05,11.4,16.52,2.55,10.35,stone)
   stair(0,20.51,0,2.5,7.31,9,3.935,.67)
 })
}
