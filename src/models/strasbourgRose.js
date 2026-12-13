import {sin,cos,PI,tau,sqrt,mix,max} from './carving.js'

// Local coordinates in the plane of the west wheel. The glazing and
// the open screen have different depths and different construction lines.
export function westRose({face,grid,orb,rnd},rock,pane,x,y,z,R){
 const stone=rock(0xb77e68),sun=rock(0xdeae8d),pink=rock(0xca9377),dark=rock(0x7b4e41)
 const lead=pane(0x201e24),inside=pane(0x292930)
 const p=(a,r,d)=>[x+r*cos(a),y+r*sin(a),z+d]
 const stage=(a,s,t,d)=>[x+t*cos(a)+s*sin(a),y+t*sin(a)-s*cos(a),z+d]
 // Extrude one continuous section, including the sides of the bars,
 // so the leading cannot show through the rebates from the side.
 const fine=[[-1,-1],[-1,-.03],[0,.62],[1,-.03],[1,-1],[-1,-1]]
 const bar=[[-1,-1.7],[-1,-.49],[-.73,-.013],[-.47,-.08],[-.33,.51],[0,.62],
   [.33,.51],[.47,-.08],[.73,-.013],[1,-.49],[1,-1.7],[-1,-1.7]]
 function mould(m,fn,n,w,profile=fine){
   const line=Array.from({length:n+1},(_,i)=>{
     const t=i/n,[X,Y,Z]=fn(t),a=fn(t-.0001),b=fn(t+.0001)
     const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)
     return [X,Y,Z,-dy/L,dx/L]
   })
   const span=line.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-line[i][0],q[1]-line[i][1]),0)
   grid(m,n,profile.length-1,(u,v,i,j)=>{
     const [X,Y,Z,nx,ny]=line[i],[q,d]=profile[j]
     return [X+nx*q*w,Y+ny*q*w,Z+d*w,d<-.5?.68:d<.1?.86:1]
   },span,4*w)
 }
 const ring=(m,x,y,z,r,w,n)=>mould(m,t=>[x+r*cos(tau*t),y+r*sin(tau*t),z],n,w)
 // Each cusp is the intersection of two arcs. The cusp is not a
 // detached ring, and the arc on either side follows the same radius.
 function foil(m,center,r,w,N,n,a=0){
   const [x,y,z]=center
   mould(m,t=>{
     const b=t*tau,angle=(t*N-Math.round(t*N))*tau/N
     const d=r/(1+sin(PI/N)),v=sin(PI/N)
     const q=d*(cos(angle)+sqrt(max(0,v*v-sin(angle)**2)))
     return [x+q*cos(a+b),y+q*sin(a+b),z]
   },n*N,w)
 }
 const mullion=(fn,n,w,front,deep)=>mould(stone,fn,n,w,[[-1,-deep],[-1,-.56],[-.52,-.34],[-.31,.29],[0,front],[.31,.29],[.52,-.34],[1,-.56],[1,-deep],[-1,-deep]])
 function archPair(sides,h,b,t,d,w,m,fancy=false){
   // Each half springs vertically at the width of the opening.
   for(const sign of [-1,1]){
     mould(m,u=>sides(sign*h*(sqrt(4-3*u*u)-1),mix(b,t,u),d),fancy?13:9,w,fancy?bar:fine)
   }
 }
 const n=16,step=tau/n
 // Cool reflected light through small pieces of glazing. In elevation
 // the two ranks of cut panes turn about the centre along with the bars.
 const swatches=[0x626878,0x595f6c,0x677279,0x737781,0x4a5563,0x5f6d74,0x6d6866,0x6a6e7b]
 const shard=()=>pane(swatches[Math.floor(rnd()*8)],.77+rnd()*.47)
 const region=(m,i,w,h,d)=>face(m,p(i,w,d),p(i,h,d),p(i+step,h,d),p(i+step,w,d))
 const disk=(m,a,b,d,N)=>grid(m,N,1,(u,v)=>p(tau*u,mix(b,a,v),d),tau*b,b-a)
 disk(inside,0,R+.066,.006,144)
 for(let i=0;i<n;i++){
   const a=step*i
   region(shard(),a,.04,.98,.017)
   for(let j=0;j<2;j++){
     const b=a+j*step/2
     const m=4,k=24
     const tile=(u,v,d=.027)=>p(b+u*step/2,mix(.91,R-.005,v),d)
     for(let g=0;g<m;g++)for(let f=0;f<k;f++){
       const border=.048
       // Lead surrounds each pane. The diamond and four corners
       // share the outline of a single sector without crossing ribs.
       const mid=(s,t)=>tile((g+s)/m,(f+t)/k)
       const A=mid(.5,border),B=mid(1-border,.5),C=mid(.5,1-border),D=mid(border,.5)
       face(shard(),A,D,C,B)
       for(const u of [0,1])for(const v of [0,1]){
         const U=x=>u?1-x:x,V=y=>v?1-y:y
         const A=mid(U(.019),V(.013)),B=mid(U(.451),V(.013)),C=mid(U(.019),V(.452))
         if(u===v)face(shard(),A,C,B)
         else face(shard(),A,B,C)
       }
     }
     for(const t of [.18,.42,.69,.828]){
       face(lead,tile(0,t,.066),tile(0,t+.007,.066),tile(1,t+.007,.066),tile(1,t,.066))
     }
   }
   // Joint between petals. The outer stems branch around the two
   // trefoil heads. There is one larger cinquefoil at the point.
   const b=a+step*.5,S=(s,t,d)=>stage(b,s,t,d)
   const low=R*.152,spring=R*.705
   mullion(t=>p(a,mix(low,spring,t),.237),1,.114,.66,1.82)
   mullion(t=>p(b,mix(low,spring*.991,t),.157),1,.051,.7,2.6)
   const half=spring*sin(step/2),Y=spring*cos(step/2)
   archPair(S,half,Y,R*.987,.24,.098,pink,true)
   for(const k of [-1,1]){
     const X=half*.5*k,L=half*.5
     const Z=(s,t,d)=>S(X+s,t,d)
     archPair(Z,L,Y-.013,Y+.59,.159,.062,pink)
     // Side cusps and pointed upper leaf of the lancet head.
     for(const sign of [-1,1]){
       mould(pink,u=>Z(sign*(L-.047-.17*u*u-.067*sin(PI*u)),Y+.221*u+.071*sin(PI*u),.145),7,.034)
       mould(sun,u=>Z(sign*(L-.218)*(sqrt(4-3*u*u)-1),Y+.206+.279*u,.151),8,.035)
     }
   }
   const center=S(0,R*.865,.196)
   ring(pink,...center,R*.084,.059,36)
   foil(pink,center,R*.078,.037,5,8,b)
   const end=p(a,spring,.229)
   orb(stone,...end,.121,.121,.115,10,6)
   for(let j=-2;j<=2;j++){
     const [X,Y,Z]=stage(a,j*.041,spring+.012,.286)
     orb(j%2?stone:sun,X,Y,Z,.041,.039,.046,6,3)
   }
   // The lower foil between points opens towards the outer ring.
   for(const k of [-1,1]){
     mould(pink,u=>stage(a,k*.492*sin(PI*u/2),R*.883+.719*(1-cos(u*PI/2)),.178),11,.048)
   }
   // A second plane of stone stands clear of the glazing. The small
   // trefoils meet end to end along the larger arch of the frame.
   for(let j=0;j<2;j++){
     const q=a+step*j/2,mid=q+step/4,T=(s,t,d)=>stage(mid,s,t,d)
     const base=R*1.059,dx=base*Math.tan(step/4)
     archPair(T,dx,base-.06,R*1.175,.964,.069,pink)
     for(const sign of [-1,1]){
       mould(pink,t=>T(sign*(dx-.012-.324*t*t),base-.041+.286*sin(t*PI*.825),.943),8,.044)
       mould(pink,t=>T(sign*(dx-.336)*cos(t*PI/2),base+.116+.407*sin(t*PI/2),.943),9,.047)
     }
     const [X,Y,Z]=p(q,base-.052,.832)
     orb(stone,X,Y,Z,.132,.132,.162,8,5)
     for(const k of [-1,1])orb(sun,X+k*.073,Y+.036,Z+.083,.051,.064,.063,6,4)
   }
 }
 // The outer annulus closes the reveal behind the projecting screen.
 for(const [r,d,t,h,m] of [[.961,.024,.029,.207,dark],[.99,.231,.025,-.073,pink],[1.015,.158,.026,.326,stone],
   [1.041,.484,.017,.137,sun],[1.058,.621,.044,-.235,pink],[1.102,.386,.085,-.346,dark]]){
   grid(m,144,1,(u,v)=>p(tau*u,R*(r+t*(1-v)),d+h*(1-v)),tau*r*R,Math.hypot(R*t,h))
 }
 for(const [r,w,d,m] of [[.991,.065,.249,sun],[1.032,.097,.417,pink],[1.065,.069,.701,sun],[1.169,.146,.972,stone],[1.188,.065,1.035,sun]]){
   mould(m,t=>p(tau*t,r*R,d),144,w,bar)
 }
 const centre=[x,y,z+.234]
 for(const [r,w,m] of [[.156,.125,stone],[.13,.064,sun]])ring(m,...centre,r*R,w,72)
 foil(pink,centre,.813,.07,6,14,PI/6)
 for(let j=0;j<6;j++){
   const a=tau*j/6+PI/6
   ring(dark,...p(a,.497,.099),.245,.029,24)
 }
 // Pierced corner panels. The main and satellite openings are linked
 // by ring mouldings and returned into the square enclosure.
 for(const i of [-1,1])for(const j of [-1,1]){
   const U=(a,b,d)=>[x+i*a,y+j*b,z+d]
   const C=U(6.664,6.664,1.02)
   ring(stone,...C,1.356,.105,80)
   ring(sun,...U(6.664,6.664,1.082),1.249,.053,68)
   foil(pink,C,1.185,.067,6,11,PI/6)
   ring(stone,...C,.683,.052,46)
   for(const k of [0,1]){
     const mid=U(k?4.507:7.406,k?7.406:4.507,1.013)
     ring(stone,...mid,.704,.103,48)
     foil(pink,mid,.585,.059,3,11,PI/2)
   }
   for(let k=0;k<6;k++){
     const a=tau*k/6
     const q=U(6.664+.948*cos(a),6.664+.948*sin(a),1.014)
     ring(stone,...q,.246,.043,22)
   }
 }
}
