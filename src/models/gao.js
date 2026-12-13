// Gao. East is +z. The changing half-width makes the base a trapezoid.
// Rounded arrises, plaster and poles all use the same perimeter function.
import {atelier,PI,sin,cos,abs,max,min,mix,tau} from './carving.js'

export function build({mat}){
 const {material,grid,face,orb,rod,rnd,finish}=atelier(mat,1495)
 const earth=material('plaster',1.79),timber=material('wood',1.37)
 const clay=earth(0xba8964),walk=earth(0xcd9d78),crown=earth(0xc69671)
 const end=timber(0xb58a61),fibre=timber(0x6b4932),heart=timber(0x815537)
 const range=(a,b)=>mix(a,b,rnd())
 const clamp=x=>max(0,min(1,x))
 const levels=[
   // x and z half-widths, base and top, x/z setbacks, rows of toron
   [8,6,0,6.32,1.27,1.14,5],
   [5.88,4.17,6.27,12.14,1.22,1.12,5],
   [3.83,2.68,12.06,16.93,1.38,1.02,4]
 ]
 function contour(level,k,u,v,d=0){
   const [w,r,y0,y1,s,t]=level
   const a=w-s*v+d,b=r-t*v+d
   // Roll the walls through a quarter circle at each corner.
   const p=k%2?b:a,q=k%2?a:b
   const corner=.62-d*.24+v*.063
   const u0=clamp((abs(u-.5)*2-1+corner/p)*p/corner)
   const angle=u0*PI/4
   const dx=((u>.5?1:-1)*(p-corner+corner*sin(angle)))
   const x=u0>0?dx:(2*u-1)*p,z=q-corner*(1-cos(angle))
   const xx=[x,z,-x,-z][k],zz=[z,-x,-z,x][k]
   return [xx*(1+zz/96)+v*.11,mix(y0,y1,v),zz]
 }
 // Long channels from runoff cross shorter marks left by hand plastering.
 function skin([x,y,z],horizontal=false){
   const u=x*1.013+z*.899+.016*sin(3*y+x)
   const erosion=.037*sin(2.7*u+sin(.7*y))+.017*cos(6.3*u+sin(1.57*y))
   const pits=.011*sin(21.173*u-1.53*y)*cos(15.31*y+sin(4.561*u))
   const wash=.047*cos(1.081*u+.8*y)+.03*sin(2.61*y-1.71*u)+pits
   const h=horizontal?0:erosion
   const q=1+.095*sin(u*2.11+y*.4)*cos(y*1.13)+pits*2.44+h*.96-.24*(1-clamp(y*1.6))
   return [x+(wash+h)*Math.tanh(x),max(0,min(17,y+clamp(y)*(.045*sin(x*.79+z*1.31)+pits))),z+(h-wash)*Math.tanh(z),q]
 }
 function wall(L,k){
   const [w,r,y0,y1]=L,n=Math.ceil((k%2?r:w)*24)
   const p=(u,v,d)=>skin(contour(L,k,u,v,d))
   const width=k%2?2*r:2*w
   grid(clay,n,68,(u,v)=>p(u,v*.972,0),width,y1-y0)
   grid(crown,n,5,(u,v)=>p(u,.972+.028*sin(v*PI/2),-.135*(1-cos(v*PI/2))),width,.232)
   const rim=(u,v)=>{
     const [x,y,z]=contour(L,k,u,1,-.135)
     return skin([x*(1-v),y-.082*v,z*(1-v)])
   }
   grid(walk,n,12,rim,width,3.2)
 }
 // A toron is a crooked length of branch with a weathered cut end.
 function stake(k,L,u,v,origin=contour(L,k,u,v)){
   const angle=k*PI/2+range(-.246,.246)
   const slope=range(-.113,.254),length=range(.69,1.591)
   const bent=range(-.128,.128),bend=range(-.171,.146)
   const size=range(.053,.114),phase=rnd()*tau
   const bark=timber([0x785139,0x8d6445,0x634332,0x664932][Math.floor(rnd()*4)],range(.85,1.16))
   const at=(t,a=0,r=0)=>{
     const R=size*(1-.34*t)*(1+.097*cos(phase+3*a)+.065*cos(5*a+1.24*t))
     const s=t*length-.236,h=Math.sin(t*PI)
     const x=r*R*cos(a)+h*bent+.029*cos(phase+6*t)
     const y=r*R*sin(a)+s*slope+h*bend+.043*sin(phase+7*t)
     return [origin[0]+s*sin(angle)+x*cos(angle),origin[1]+y,origin[2]+s*cos(angle)-x*sin(angle)]
   }
   grid(bark,9,7,(u,v)=>at(v,u*tau,1),size*tau,length)
   grid(end,9,1,(u,v)=>at(1,u*tau,1-v*.36),size*tau,size*.3)
   grid(heart,9,1,(u,v)=>at(1,u*tau,.64*(1-v)),size*tau,size*.61)
   if(rnd()>.51){
     const a=at(.586),b=at(.666,phase,2.58)
     rod(bark,a,b,size*.52,size*.26,6)
     orb(fibre,...a,size*1.03,size*.89,size*.89,7,4)
   }
 }
 // Each flight follows the batter of its wall. The outside cheek is
 // filled down to the terrace, with a narrow parapet above the steps.
 function climb(L,k,a,b,steps){
   const h=L[3]-L[2],w=.907
   const pos=(t,v,d,dy=0)=>{
     const p=contour(L,k,mix(a,b,t),v,d)
     p[1]+=dy
     return skin(p,true)
   }
   // Use a constant horizontal station across the tread width.
   const at=(t,v,d,dy=0)=>{
     const p=pos(t,v,d,dy),c=pos(t,v,0,dy)
     p[k%2?2:0]=c[k%2?2:0]
     return p
   }
   const lip=t=>.14+.59*Math.sin(PI*t)**.54
   grid(clay,120,38,(t,v)=>at(t,t*v,w+.214+.23*(1-v),lip(t)*v),11,h)
   grid(crown,120,6,(t,v)=>at(t,t,w+.214*(1-v),lip(t)+.045*sin(PI*v)),11,.27)
   grid(clay,120,5,(t,v)=>at(1-t,1-t,w,lip(1-t)*v),11,.61)
   for(let j=0;j<steps;j++){
     const t=j/steps,T=(j+1)/steps
     grid(walk,4,7,(u,v)=>at(mix(t,T,u),T,w-v*(w+.196),-.026*(1-u)),.39,1.09)
     grid(crown,7,3,(u,v)=>at(t,mix(t,T,v),u*(w+.196)-.196,-.026*v),1.09,.24)
   }
   grid(clay,12,34,(u,v)=>at(1,v,w+.444-.23*v-u*(w+.551),lip(1)*v),1.1,h)
   for(let n=1;n<steps*.43;n++){
     const t=n/(steps*.43)
     for(let v=.224;v<t-.078;v+=.217){
       const p=at(t,v,w+.214+.23*(1-v/t))
       stake(k,L,0,0,p)
     }
   }
   if(k===2){
     // Low covered stretch on the last flight. Keep the two reveals,
     // underside and parapet continuous around the mouth.
     const arch=(t,u,d)=>{
       const a=u*PI
       return at(t,t,.44+cos(a)*(.534+d),.687+(.42+d)*sin(a))
     }
     const phase=t=>.464+.245*t
     grid(clay,19,22,(x,u)=>arch(phase(x),u,.214),1.35,2.19)
     grid(earth(0x83593c),19,22,(x,u)=>arch(phase(1-x),u,0),1.35,1.64)
     for(let side=0;side<=1;side++){
       grid(crown,22,5,(u,v)=>arch(phase(side),u,.214*(side?v:1-v)),1.91,.214)
     }
   }
 }
 for(let i=0;i<levels.length;i++){
   const L=levels[i],side=[0,1,2][i],a=[.132,.092,.141][i],b=[.881,.903,.842][i]
   for(let k=0;k<4;k++){
     wall(L,k)
     for(let j=0;j<L[6];j++){
       const v=(j+1.31)/(L[6]+.78)
       const count=Math.round(((k%2?L[1]:L[0])-v*L[k%2?5:4])*2/.962)
       for(let n=0;n<count;n++){
         const u=(n+range(.261,.739))/count
         if(k===side&&u>a-.039&&u<b+.064&&v<(u-a)/(b-a)+.167)continue
         if(rnd()<.116)continue
         stake(k,L,u,v+range(-.036,.034))
       }
     }
   }
   climb(L,side,a,b,[27,24,20][i])
 }
 return finish()
}
