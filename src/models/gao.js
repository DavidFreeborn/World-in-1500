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
   [8,6,0,6.32,1.05,.946,5],
   [5.18,3.87,6.07,12.14,1.04,.625,5],
   [3.285,1.708,11.87,16.97,1.134,.402,4]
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
 // Unfold the route around three adjacent faces. The end of a flight
 // continues onto a level landing and turns inward. Both upper stairs
 // bear entirely on the terrace below. +u follows the direction of ascent.
 const flights=[
   {start:-6.05,end:5.19,runout:1.157,steps:27,width:.908},
   {start:-3.19,end:1.657,runout:1.104,steps:23,width:.813},
   {start:-2.649,end:1.146,runout:.824,steps:20,width:.756}
 ].map((f,k)=>{
   const L=levels[k],base=k?levels[k-1][3]+.023:0,high=L[3]+.022
   const span=f.end-f.start
   const rotate=(u,y,d)=>[[u,y,d],[d,y,-u],[-u,y,-d]][k]
   const path=(u,t,d,drop=0)=>{
     const face=k===1?(L[0]-t*L[4])*(1-u/96)+.11*t:L[1]-t*L[5]
     return rotate(u,mix(base,high,t)+drop,d+face)
   }
   return {...f,span,base,high,path}
 })
 // Reserve headroom on the three flights and each return. Test the
 // whole projecting stake, including those on an adjacent wall.
 const clear=[]
 for(const {path,start,end,runout,width} of flights){
   for(let j=0;j<=40;j++){
     const t=j/40
     clear.push(path(mix(start,end,t),t,width*.5))
   }
   for(let j=0;j<=10;j++)clear.push(path(end+runout*.49,1,width*.5-j*.18))
 }
 function obstructs(k,L,u,v){
   const [x,y,z]=contour(L,k,u,v)
   const dx=sin(k*PI/2),dz=cos(k*PI/2)
   return clear.some(([X,Y,Z])=>{
     if(y<Y-.374||y>Y+2.126)return false
     const a=X-x,b=Z-z
     const d=max(0,min(1.48,a*dx+b*dz))
     return (a-d*dx)**2+(b-d*dz)**2<(.566+.214*d)**2
   })
 }
 function climb(k){
   const L=levels[k],{start,end,span,runout,width:w,steps,base,high,path}=flights[k]
   const top=end+runout,rise=high-base,outer=w+.211
   const edge=u=>clamp((u-start)/span)
   const U=s=>mix(start,top,s)
   const lip=u=>{
     const t=edge(u)
     const entry=smooth(clamp((u-start)/.729))
     const exit=smooth(clamp((end-u+.15)/1.065))
     return (.327+.102*entry+.238*entry*exit+.015*sin(t*13)*exit)*(k===2?exit:1)
   }
   const at=(u,t,d,dy=0,rough=.17)=>{
     // Ease the exposed corners, including the return onto the landing.
     const edge=Math.min(u-start,top-u)
     const R=.235
     const a=max(0,R-edge),b=max(0,R-outer+d)
     const len=Math.hypot(a,b)
     if(len>R){
       const f=(len-R)/len
       u+=a*f*(u-start<top-u?1:-1);d-=b*f
     }
     const p=path(u,t,d,dy),q=skin(p,true)
     return [mix(p[0],q[0],rough),min(17,max(0,mix(p[1],q[1],rough))),
       mix(p[2],q[2],rough),.911+.089*q[3]]
   }
   // Cheek and parapet share a continuous crown. Keep the broad, rain-
   // worked texture on the exposed side but quieten it on the treads.
   const front=(u,v)=>{
     const t=edge(u)
     const d=outer+(1-v)*.044
     return at(u,t*v,d,mix(k?-.292:0,lip(u),v),.17+.56*sin(PI*v))
   }
   const crest=(u,v)=>at(u,edge(u),outer-(outer-w)*v,lip(u)+.046*sin(PI*v))
   const n=Math.ceil((top-start)*17)
   grid(clay,n,81,(s,v)=>front(U(s),v),top-start,rise)
   grid(crown,n,10,(s,v)=>crest(U(s),v),top-start,.247)
   grid(clay,n,12,(s,v)=>{
     const u=U(1-s)
     return at(u,edge(u),w,mix(-.066,lip(u),v))
   },top-start,.76)
   // Riser, rounded nosing, tread and the foot of the next riser use
   // a shared section. This removes the crescent gaps between steps.
   const section=[[0,0],[0,.244],[.014,.703],[.035,.867],[.065,.952],[.124,.994],
      [.307,.989],[.573,.977],[.842,.981],[.963,.992],[1,1]]
   grid(walk,14,steps*10,(s,t,i,j)=>{
     const step=Math.floor(j/10),[a,b]=section[j%10]
     const u=start+span*(step+a)/steps
     const d=mix(-.269,w+.044,s)
     const groove=.012*sin(PI*s)*sin(PI*a)
     return at(u,(step+b)/steps,d,-groove)
   },w+.313,Math.hypot(rise,span))
   // A flat return runs behind the end of the outer cheek and overlaps
   // the shoulder of the terrace. Its inner edge feathers into the walk.
   const landing=(s,v)=>{
     const u=end+s*runout
     const d=mix(w+.044,-.269,v)-.268*smooth(v)*s
     return at(u,1,d,-.127*smooth(clamp((v-.618)*2.618))*s)
   }
   grid(walk,17,14,landing,runout,w+.485)
   // Continue the crest around a right-angle turn. Its outer reveal is
   // part of the solid buttress below, with no loose projecting cornice.
   const capHeight=d=>{
     if(d>w)return lip(top)+.046*sin(PI*clamp((outer-d)/(outer-w)))
     return lip(top)*(1-smooth(clamp((w-d)/(w+.174))))
   }
   grid(clay,52,73,(s,v)=>{
     const depth=outer+.044*(1-v)
     const d=mix(depth,-.632,s)
     return at(top,v,d,mix(k?-.292:0,capHeight(d),v),.17+.56*sin(PI*v))
   },outer+.632,rise)
   // Close only the exposed parapet at the start, leaving the face of
   // the first tread visible across the full entrance to the stair.
   grid(clay,10,8,(s,v)=>{
     const d=mix(w-.014,outer+.044*(1-v),s)
     return at(start,0,d,mix(k?-.29:0,lip(start)+.046*sin(PI*s),v))
   },.238,.382)
   if(k<2){
     const corner=(s,v)=>{
       const u=top-.199*s
       const d=mix(w+.021,-.229,v)
       return at(u,1,d,capHeight(d)+.038*sin(PI*s)*(1-v))
     }
     grid(crown,8,24,(s,v)=>corner(1-s,v),.199,w+.25)
     grid(clay,24,9,(t,v)=>{
       const p=corner(1,1-t)
       p[1]=mix(high-.092,p[1],v)
       return p
     },w+.25,.45)
   }
   for(let j=0;j<steps/2;j++){
     const u=mix(start,top,(j+.675)/(steps/2))
     for(let height=.192;height<edge(u)-.167;height+=.206){
       const p=front(u,height/edge(u))
       stake(k,L,0,0,p)
     }
   }
   if(k!==2)return
   // A low opening on the final climb is recorded, but no measured
   // section survives here. Carry an irregular earthen shoulder across
   // the flight. Its outer edge beds into the crest, its back into the wall.
   const sectionAt=(t,v,f)=>{
     const x=2*v-1,side=Math.abs(x),q=smooth(clamp((side-.52)/.48))
     const edge=.013*sin(11*v+3*f)+.009*cos(7*v-5*f)
     const phase=.296+.338*t+edge+.021*(1-2*t)*sin(PI*f)
     const inner=.29-.536*x
     const shell=.227-.746*x-.078*v
     const soffit=1.079-.051*side-.61*q+.022*cos(11*v+6*t)
     const top=1.462+.034*x-.142*side-.683*q+.044*sin(14*t+9*v)
     const d=mix(inner,shell,f)
     const h=mix(soffit,top,f)+.046*sin(PI*f)+.019*sin(18*v+7*t)*sin(PI*f)
     const p=at(mix(start,end,phase),phase,d,h,.37+.38*f)
     p[3]*=.77+.23*f
     return p
   }
   grid(clay,34,32,(t,v)=>sectionAt(t,v,1),1.5,2.1)
   grid(earth(0x9d7758),34,32,(t,v)=>sectionAt(1-t,v,0),1.5,1.61)
   for(const end of [0,1])grid(crown,32,9,(v,f)=>sectionAt(end,v,end?f:1-f),1.85,.32)
 }
 for(let i=0;i<levels.length;i++){
   const L=levels[i]
   for(let k=0;k<4;k++){
     wall(L,k)
     for(let j=0;j<L[6];j++){
       const v=(j+1.31)/(L[6]+.78)
       const count=Math.round(((k%2?L[1]:L[0])-v*L[k%2?5:4])*2/.962)
       for(let n=0;n<count;n++){
         const u=(n+range(.261,.739))/count,h=v+range(-.036,.034)
         if(obstructs(k,L,u,h)||rnd()<.116)continue
         stake(k,L,u,h)
       }
     }
   }
   climb(i)
 }
 return finish()
}
