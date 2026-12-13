// Gao. East is +z. The changing half-width makes the base a trapezoid.
// Rounded arrises, plaster and poles all use the same perimeter function.
import {Vector3} from 'three'
import {atelier,PI,sin,cos,abs,max,min,mix,tau} from './carving.js'

export function build({mat}){
 const {material,grid,face,rnd,finish}=atelier(mat,1495)
 const earth=material('plaster',2.13),timber=material('wood',.574)
 const clay=earth(0xb89373),walk=earth(0xc9a589),crown=earth(0xb79475)
 const fibre=timber(0x3e3028)
 const range=(a,b)=>mix(a,b,rnd())
 const clamp=x=>max(0,min(1,x))
 const levels=[
   // x and z half-widths, base and top, x/z setbacks, rows of toron
   [8,6,0,6.32,1.27,1.14,5],
   [5.88,4.17,6.27,12.14,1.22,1.12,5],
   [3.83,2.68,12.06,16.97,1.38,1.02,4]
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
 // Coherent noise is sampled in world space. The same lump of plaster
 // continues through every corner, onto the terrace and around the stairs.
 const smooth=t=>t*t*(3-2*t)
 function hash(i,j){
   let n=Math.imul(i,214013)^Math.imul(j,1597334677)
   n=Math.imul(n^(n>>>16),0x7feb352d)
   n=Math.imul(n^(n>>>15),0x846ca68b)
   return ((n^(n>>>16))>>>0)/2147483648-1
 }
 function field(u,v){
   const i=Math.floor(u),j=Math.floor(v),s=smooth(u-i),t=smooth(v-j)
   return mix(mix(hash(i,j),hash(i+1,j),s),mix(hash(i,j+1),hash(i+1,j+1),s),t)
 }
 // Rain cuts vertical runnels through several seasons of resurfacing.
 // Shorter scallops at changing heights recall handfuls of renewed plaster.
 function skin([x,y,z],horizontal=false){
   const s=x+.772*z,t=z-.862*x
   const foot=1-clamp(y*1.28),warp=field(.933*t,1.31*y)
   const cut=field(s*3.06+.4*warp,y*.677+.232*t)*.67+field(7.63*s,y*.76)*.33
   const drip=max(0,cut-.147)
   const bulge=.11*field(.656*s+.25*t,y*.697)+.048*field(1.81*t,y*1.44+.243*s)
   const patch=field(s*3.186+.44*warp,y*3.431+.686*t)
   const thumb=field(t*7.61,y*8.53+s*2.314)
   const chip=field(s*16.813,y*14.293+3.031*t)
   const relief=.038*patch+.023*thumb+.015*chip
   const worn=horizontal?.69:1
   const d=worn*(bulge+relief-.123*drip+.033*foot)
   const dy=.059*field(s*.779,t*.644)+.021*patch+.011*thumb+.005*chip
   const q=1+.059*warp+.092*patch+.107*thumb+.092*chip-.37*drip-.232*foot
   return [x+d*Math.tanh(x*.647),max(0,min(17,y+clamp(y)*(horizontal?.61:1)*dy)),z+d*Math.tanh(z*.648),q]
 }
 function wall(L,k){
   const [w,r,y0,y1]=L,n=Math.ceil((k%2?r:w)*(y0>10?32:38))
   const p=(u,v,d)=>skin(contour(L,k,u,v,d))
   const width=k%2?2*r:2*w
   // An eased, irregular shoulder replaces the sharp horizontal arris.
   const brim=(u,v)=>{
     const angle=clamp((v-.933)/.067)*PI/2
     const depth=v<.933?0:-.236*(1-cos(angle))
     return p(u,v<.933?v:.933+.067*sin(angle),depth)
   }
   grid(clay,n,y0>10?91:109,brim,width,y1-y0,.927*k,1.03*y0)
   const rim=(u,v)=>{
     const [x,y,z]=contour(L,k,u,1,-.236)
     const d=.44*v
     return skin([x*(1-d),y-.053*d,z*(1-d)])
   }
   grid(walk,n,13,rim,width,3.2)
   if(y1>16)grid(walk,n,12,(u,v)=>{
     const [x,y,z]=contour(L,k,u,1,-.236)
     const d=.44+.56*v
     return skin([x*(1-d),y-.053*d,z*(1-d)])
   },width,2.42,0,3.2)
 }
 // Each exposed length follows a bent centreline with a local orthogonal
 // section. Bark ridges, knots and splits drift around the branch. Keep the
 // bark grain parallel to its length even through an abrupt change of angle.
 function stake(k,L,u,v,station){
   const normal=k*PI/2
   const origin=station||skin(contour(L,k,u,v))
   const angle=normal+range(-.212,.212)
   const slope=range(-.068,.407),length=range(.748,1.493)
   const radius=range(.041,.079)*(station?.82:1)
   const p=rnd()*tau,taper=range(.55,.864),crook=range(.21,.74)
   const bend=range(-.148,.139),lift=range(-.13,.105)
   const fork=rnd()>.714,notch=range(.33,.84)
   const faceTilt=range(-.362,.376),tear=range(.084,.497),Y=new Vector3(0,1,0)
   const shade=range(.787,1.285)
   const bark=timber([0x785f4b,0x876c57,0x655342,0x675247,0x88725e][Math.floor(rnd()*5)],shade)
   const cut=timber(rnd()>.42?0xa48466:0x876849,range(.811,1.18))
   const heart=timber(0x69503e,shade)
   const centre=t=>{
     const along=t*length-.189
     const bow=Math.hypot(t-crook,.092)-mix(crook,1-crook,t)
     const x=bow*bend*1.93+.014*sin(9*t+p)+.008*cos(p-14*t)
     const y=along*slope+bow*lift*2.16+.028*sin(7*t+p)+.008*sin(13*t+p)
     return new Vector3(origin[0]+along*sin(angle)+x*cos(angle),origin[1]+y,origin[2]+along*cos(angle)-x*sin(angle))
   }
   const frames=new Map()
   function frame(t){
     if(frames.has(t))return frames.get(t)
     const C=centre(t),axis=centre(t+.002).sub(centre(t-.002)).normalize()
     const X=Y.clone().cross(axis).normalize(),Q=axis.clone().cross(X)
     const f={C,axis,X,Q}
     frames.set(t,f)
     return f
   }
   const radial=(a,t,q=1)=>{
     const {C,X,Q,axis}=frame(t)
     const drift=a+p+.175*t+.123*sin(6*t+p)
     const knot=Math.exp(-((t-notch)**2)/.0036)
     const stripe=sin(9*drift+.216*cos(8*t))+.74*sin(13*a+2*p+.487*t)
     const r=q*radius*mix(1,taper,t)*(1+.113*cos(drift*3)+.063*sin(5*a+5*t)+.039*stripe+.159*knot)
     const split=.32*sin(4*a+p)+.47*sin(7*a-p)+.414*cos(11*a+.3)
     const ragged=faceTilt*sin(a)+tear*split
     const pt=C.clone().addScaledVector(X,r*cos(a)).addScaledVector(Q,r*sin(a))
     pt.addScaledVector(axis,r*ragged*clamp((t-.906)/.094))
     return [...pt.toArray(),.974+.102*stripe+.073*sin(6*a+4*t+p)-.252*knot-.283*(1-clamp((t-.117)*6))]
   }
   const n=15
   grid(bark,n,15,(a,t)=>radial(tau*a,t),radius*tau,length,p*.43,p)
   // Split bark and narrow pale weathered ridges follow the grain.
   // Sample along the existing facets to keep the scars on the timber.
   for(let j=0;j<4;j++){
     const left=(j*4+Math.floor(p*3))%n
     const a=2+((left+j*3)%9),steps=Math.min(15-a,4+(left%3))
     grid(j%3?fibre:cut,1,steps,(u,v)=>{
       const t=(a+v*steps)/15,angle=tau*(left+1)/n
       const point=radial(angle,t,1.004)
       const adjacent=radial(angle+(u?1:-1)*tau/n,t,1.004)
       const w=(.106+.182*abs(sin(15*v+p)))*sin(PI*v)
       return [mix(point[0],adjacent[0],w),mix(point[1],adjacent[1],w),
               mix(point[2],adjacent[2],w),.763+.13*cos(p+v*14)]
     },radius*.116,length*steps/15,p+j,notch)
   }
   // A worn irregular splintered end surrounding darker heartwood.
   grid(cut,n,2,(a,v)=>{
     const pt=radial(tau*a,1,1-.29*v)
     pt[3]=.721+.304*v+.082*sin(11*a*tau+p)
     return pt
   },radius*tau,radius*.34,p,p)
   grid(heart,n,2,(a,v)=>radial(tau*a,1,.71*(1-v)),radius*tau*.68,radius*.71,p,p)
   const cutline=(a,d)=>radial(a,1,d)
   for(let j=0;j<3;j++){
     const a=p+j*1.717
     const offset=frame(1).axis.clone().multiplyScalar(.0014)
     const f=(a,r)=>new Vector3(...cutline(a,r)).add(offset).toArray()
     face(fibre,f(a-.046,.973),f(a+.049,.959),f(a+.09,.24))
   }
   if(fork){
     const at=frame(notch),angle=p+range(-.414,.74)
     const arm=at.X.clone().multiplyScalar(cos(angle)).addScaledVector(at.Q,sin(angle))
     const reach=radius*range(1.06,3.14)
     const root=at.C.clone().addScaledVector(arm,radius*.4)
     const tip=root.clone().addScaledVector(arm,reach).addScaledVector(at.axis,reach*range(.411,1.63))
     const Z=tip.clone().sub(root).normalize(),X=arm.cross(Z).normalize(),Q=Z.clone().cross(X)
     const offset=range(.14,.321)
     function twig(u,v){
       const a=tau*u
       const r=radius*(.51-.258*v+.046*cos(a*3+p))
       const pt=root.clone().lerp(tip,v).addScaledVector(X,r*cos(a)+sin(v*PI)*radius*offset).addScaledVector(Q,r*sin(a))
       return [...pt.toArray(),.71+.239*v+.091*cos(a*4)]
     }
     grid(bark,9,5,twig,radius*2.1,reach,p,notch)
     grid(cut,9,1,(u,v)=>v?tip.toArray():twig(u,1),radius*2,radius*.33)
   }
   if(!station){
     // Model the hand-packed lip at the junction, with a dark recess
     // between the timber and a battered roll of fresh earth.
     const stem=frame(.189/length).C
     const shift=(L[k%2?4:5])/(L[3]-L[2])
     grid(clay,19,6,(s,t)=>{
       const a=-tau*s,c=cos(a),b=sin(a)
       const r=radius*(.647+1.786*t)*(1+.088*sin(5*a+p))
       const d=radius*(.162+.292*sin(t*PI)-2.43*t**3+.064*cos(3*a+p))-shift*r*b
       const y=stem.y+r*b
       return [stem.x+d*sin(normal)+r*c*cos(normal),y,stem.z+d*cos(normal)-r*c*sin(normal),
         .578+.411*smooth(t)+.076*cos(7*a+p)]
     },radius*9,radius*2.3,origin[0],origin[1])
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
   const lip=t=>.128+.592*Math.sin(PI*t)**.54+.042*sin(29*t+1)+.023*cos(58*t+1.3)
   grid(clay,187,69,(t,v)=>at(t,t*v,w+.214+.23*(1-v),lip(t)*v-(L[2]>0?.174*(1-v):0)),11,h)
   grid(crown,187,9,(t,v)=>at(t,t,w+.214*(1-v),lip(t)+.045*sin(PI*v)),11,.27)
   grid(clay,187,10,(t,v)=>at(1-t,1-t,w,lip(1-t)*v),11,.61)
   for(let j=0;j<steps;j++){
     const t=j/steps,T=(j+1)/steps
     grid(walk,4,7,(u,v)=>at(mix(t,T,u),T,w-v*(w+.196),-.026*(1-u)),.39,1.09)
     grid(crown,7,3,(u,v)=>at(t,mix(t,T,v),u*(w+.196)-.196,-.026*v),1.09,.24)
   }
   grid(clay,24,68,(u,v)=>at(1,v,w+.444-.23*v-u*(w+.551),lip(1)*v-(L[2]>0?.174*(1-v):0)),1.1,h)
   for(let n=1;n<steps*.536;n++){
     const t=n/(steps*.536)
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
