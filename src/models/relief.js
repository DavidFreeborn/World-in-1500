// A small set of carving tools. Build each incised rim and sloping face
// along the actual contour so that the width and depth of a cut survive
// oblique views. Coordinates are fractions of the panel, depths in metres.
import {sin,cos,abs,mix,max,min,PI} from './carving.js'
const signed=(a,e)=>Math.sign(a)*abs(a)**e
export function relief(grid,m,X,Y,Z,width,height,n,r,base,seed=0){
 const simple=n<50,coarse=n<24
 const minCut=simple?.00048:.00017
 let count=0
 function surface(u,v,d,gain=1){
   const x=X+width*u,y=Y+height*v
   const p=sin(53*x+94*y+seed+6*d)+.63*sin(211*x-44*y+seed*.72-24*d)
   const t=sin(14*x+39*y+seed)+.53*cos(179*x+187*y-6*seed)
   const texture=.00068*(p+t)*min(1,width)
   return [x+texture*.42,y-.53*texture,Z+d+texture+minCut*sin(count*.93),
           gain*(.938+.034*p+.052*t)]
 }
 // Revolve an explicit bevel profile around an ellipse or a squared oval.
 // A negative slope on the inner lip cuts a recess into the face.
 function stamp(x,y,w,h,section,angle=0,e=2,tint=1,cols=24){
   count++
   const c=cos(angle),s=sin(angle),f=2/e
   grid(m,cols,section.length-1,(u,v,i,j)=>{
     const [k,d,g=1]=section[j],a=PI*2*u
     const dx=k*w*signed(cos(a),f),dy=k*h*signed(sin(a),f)
     return surface(x+dx*c-dy*s,y+dy*c+dx*s,d,g*tint)
   },2*PI*max(w*width,h*height),max(.035,h*height),x,y)
 }
 function boss(x,y,w,h,b,t,a=0,e=2,tint=1){
   const z=b+t
   const profile=simple?[[1,min(base,b)-.014,.64],[.918,z-.007,.96],[.675,z,1.04],[0,z+.003,1]]:
    [[1,min(base,b)-.008,.688],[.985,b+t*.36,.876],[.927,b+t*.733,.978],
    [.85,b+t*.866,1.031],[.685,b+t*.94,1.03],[.43,b+t*.986,1],[0,z,1.015]]
   stamp(x,y,w,h,profile,a,e,tint,coarse?7:simple?11:28)
 }
 // Each continuous ribbon has two steep sides, two narrow chamfers and a
 // lightly crowned centre. Taper the ends into the parent block.
 function line(points,w,b,t,tint=1){
   count++
   const closed=points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1]
   if(closed)points=points.slice(0,-1)
   let path=[]
   const point=(x,y,d,z=1)=>path.push([x,y,d,z])
   const end=points.length-1
   let length=0
   for(let i=0;i<=end;i++){
     const [x,y,l=1]=points[i],[px,py]=points[i?i-1:end],[qx,qy]=points[i<end?i+1:0]
     const before=Math.hypot(x-px,y-py),after=Math.hypot(qx-x,qy-y)
     if(i)length+=before
     if(!closed&&(i===0||i===end)){
       const dx=i?x-px:x-qx,dy=i?y-py:y-qy,p=w*l/(Math.hypot(dx,dy)||1)
       if(!simple){
         const edge=[[x+dx*p*.47,y+dy*p*.47,l*.483,0],[x+dx*p*.37,y+dy*p*.37,l*.83,.88]]
         for(const q of i?[[x,y,l,1],...edge.reverse()]:[...edge,[x,y,l,1]])point(...q)
       }else point(x,y,l)
     }else if(!simple&&min(before,after)>w*.64){
       const f=min(w*l*.839,.32*before,.32*after)
       const u=f/(before||1),v=f/(after||1)
       point(x+(px-x)*u,y+(py-y)*u,l)
       point(x+(px-x)*u*.16+(qx-x)*v*.16,y+(py-y)*u*.16+(qy-y)*v*.16,l)
       point(x+(qx-x)*v,y+(qy-y)*v,l)
     }else point(x,y,l)
   }
   const L=path.length
   const profile=simple?[[-1,0],[0,1],[1,0]]:
     [[-1,0],[-.971,.219],[-.882,.843],[-.713,.967],[0,1],[.713,.967],[.882,.843],[.971,.219],[1,0]]
   grid(m,L-(closed?0:1),profile.length-1,(u,v,i,j)=>{
     const [x,y,l,z]=path[i%L],A=path[closed?(i+L-1)%L:max(0,i-1)],B=path[closed?(i+1)%L:min(L-1,i+1)]
     const dx=B[0]-A[0],dy=B[1]-A[1]
     const [s,f]=profile[j],d=s*w*l/(Math.hypot(dx,dy)||1)
     const low=min(b,base)-.013
     const depth=f?b+f*t:low
     return surface(x-d*dy,y+d*dx,mix(low,depth,z),tint*(f?.809+.217*f:.573))
   },max(.027,length*width),max(.027,w*2*height))
 }
 function ring(x,y,w,h,b,t,thick,tint=1,arc=2*PI,start=0){
   const cols=simple?10:27
   if(arc===2*PI){
     const f=min(.968,thick/max(.0001,(w+h)*.5))
     return stamp(x,y,w,h,[
       [1+f,min(b,base)-.006,.67],[1+.827*f,b+t*.841],[1+.577*f,b+t],
       [1-.528*f,b+t],[1-.84*f,b+.7*t,.937],[1-f,b-.011,.593],[0,b-.007,.637]
     ],0,2,tint,cols)
   }
   const points=Array.from({length:cols+1},(_,i)=>[x+w*cos(start+i*arc/cols),y+h*sin(start+i*arc/cols)])
   line(points,thick,b,t,tint)
 }
 // The supporting slab is independent of the relief. Its edge disappears
 // into the masonry of the wall. Shallow losing edges break the perimeter.
 function carve(wear=.008,edge=-.026){
   count++
   const q=simple?3:31
   grid(m,q+2,q+2,(u,v,i,j)=>{
     const x=i===0?-.499:i===q+2?.499:(i-1)/q*.978-.489
     const y=j===0?-.499:j===q+2?.499:(j-1)/q*.978-.489
     const a=.53*cos(x*47+seed+14*y)+.36*sin(x*62-y*54+seed)+.46*sin(27*y+26*x+seed)
     const border=!i||!j||i===q+2||j===q+2
     const depth=border?edge:base+a*wear*.529
     return surface(x+.0013*a,y+.001*a,depth,border?.601:.879+.062*a)
   },width,height)
 }
 return {boss,line,ring,stamp,carve}
}
