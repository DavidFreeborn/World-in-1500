// Low relief in a single field. A carved stroke has a rounded section and
// merges into neighbouring ornament. No separate marker or floating line.
import {sin,cos,abs,mix,max,min,PI,sqrt} from './carving.js'
export function relief(grid,m,X,Y,Z,width,height,n,r,base,seed=0){
 const L=(n+1)*(r+1),h=new Float32Array(L).fill(base)
 const warm=new Float32Array(L).fill(1)
 function stamp(x0,y0,x1,y1,rad,fn){
   const row=max(0,Math.floor((y0-rad+.5)*r)),last=min(r,Math.ceil((y1+rad+.5)*r))
   const col=max(0,Math.floor((x0-rad+.5)*n)),end=min(n,Math.ceil((x1+rad+.5)*n))
   for(let j=row;j<=last;j++)for(let i=col;i<=end;i++){
     const k=i+j*(n+1),u=i/n-.5,v=j/r-.5
     const [z,tone]=fn(u,v,k)
     if(z>h[k]){h[k]=z;warm[k]=tone}
   }
 }
 function boss(x,y,w,d,b,t,a=0,e=2,tint=1){
   const c=cos(a),s=sin(a)
   stamp(x,y,x,y,max(w,d)*1.415,(u,v)=>{
     const p=((u-x)*c+(v-y)*s)/w,q=((v-y)*c-(u-x)*s)/d
     const f=abs(p)**e+abs(q)**e
     return f>=1?[-1,1]:[b+t*(1-f)**.61,tint*(1-.21*f**2)]
   })
 }
 function line(points,w,b,t,tint=1){
   for(let a=1;a<points.length;a++){
     const [x,y,l=1]=points[a-1],[X1,Y1,L=1]=points[a]
     const dx=X1-x,dy=Y1-y,len=dx**2+dy**2||1
     stamp(min(x,X1),min(y,Y1),max(x,X1),max(y,Y1),w*max(l,L),(u,v)=>{
       const s=min(1,max(0,((u-x)*dx+(v-y)*dy)/len))
       const q=((u-x-s*dx)**2+(v-y-s*dy)**2)/(w*mix(l,L,s))**2
       return q>=1?[-1,1]:[b+t*sqrt(1-q),tint*(1-.225*q*q)]
     })
   }
 }
 function ring(x,y,w,d,b,t,thick,tint=1,arc=2*PI,start=0){
   const path=[]
   for(let i=0;i<=20;i++){
     const a=start+arc*i/20
     path.push([x+w*cos(a),y+d*sin(a)])
   }
   line(path,thick,b,t,tint)
 }
 function carve(wear=.008,edge=-.026){
   grid(m,n,r,(u,v,i,j)=>{
     const k=i+j*(n+1),x=u-.5,y=v-.5
     const a=.53*cos(x*47+seed+14*y)+.36*sin(x*62-y*54+seed)+.46*sin(27*y+26*x+seed)
     const split=sin(16*x+29*y-seed)+.54*sin(37*x-19*y+seed)
     const border=!i||!j||i===n||j===r
     const depth=border?edge:h[k]+a*wear-min(.025,max(0,split-1.25)*wear*6)
     return [X+x*width+.004*a,Y+y*height+.003*split,Z+depth,
       warm[k]*(border?.63:.946+.078*a+.156*min(1,max(0,h[k]-.06)*4))]
   },width,height,seed%4,seed%3)
 }
 return {boss,line,ring,carve}
}
