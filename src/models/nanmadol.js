import * as T from 'three'
import {quarry,random} from './masonry.js'

// Athens' 1985 plan, turned so the western water entrance faces +Z.
// Dimensions in metres. The maximum western wall height includes the plinth.
export function build({mat}){
 const root=new T.Group(), rand=random(155682)
 const rock=quarry(root,mat('stone',0xffffff,1.75))
 const reef=quarry(root,mat('coral',0xffffff,2.9))
 const palette=[0x68685e,0x51534f,0x595957,0x66655e,0x5e5c55,0x64665f,0x5c5d5a]
 const pick=()=>palette[Math.floor(rand()*palette.length)]
 // Work along each wall. Its outer face is always the near face. Different
 // amounts of lean in the long sides follow the quadrilateral on the plan.
 function warp(x,y,z){return [x-.018*z+.0009*x*z,y,z+.0022*x*z]}
 const crack=random(372)
 let side=0
 const p=(x,y,z)=>side===0?warp(x,y,z):side===1?warp(z,y,-x):side===2?warp(-x,y,-z):warp(-z,y,x)
 function colour(q,c,k=1){q.tint(c,k,rand()*9,rand()*7)}
 function solid(x,z,w,d,y,h,c,q=rock){
   colour(q,c)
   const rim=(k)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>p(x+a*w/2,k,z+b*d/2))
   const lo=rim(y),hi=rim(h)
   for(let i=0;i<4;i++)q.face(lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i])
   q.face(...hi)
 }
 // Natural five- and six-sided prisms. The two fractured ends have their
 // own normals and small variations in length, set and colour.
 function prism(a,b,diam,deep,across=false,weight=1){
   const n=rand()<.76?5:6,phi=rand()*.78,ring=[[],[]]
   const tone=pick(),brightness=(.86+rand()*.28)*weight
   for(let i=0;i<n;i++){
     const angle=phi+2*Math.PI*(i+rand()*.085)/n
     const dh=Math.cos(angle)*diam*.545,dp=Math.sin(angle)*deep*.55
     for(const [j,[x,y,z]] of [a,b].entries()){
       const cut=(rand()-.5)*diam*.27,dis=.94+rand()*.105
       // Crosswise members run down the wall in -Z, so the thickness
       // direction becomes +X in the same right-handed frame.
       ring[j].push(p(x+(across?dp*dis:cut),y+dh*dis,z+(across?-cut:dp*dis)))
     }
   }
   const [lo,hi]=ring
   colour(rock,tone,brightness)
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     rock.face(lo[i],lo[j],hi[j],hi[i],.93+rand()*.09)
   }
   colour(rock,tone,brightness*1.16)
   // The ends of the long courses are set into the masonry.
   if(!across){
     for(let j=1;j<n-1;j++){
       rock.face(lo[0],lo[j+1],lo[j])
       rock.face(hi[0],hi[j],hi[j+1])
     }
     return
   }
   // Irregular fractured caps catch the light between the long,
   // naturally faceted sides. Keep their colour close to the shaft.
   for(const ring of [lo,hi]){
     const centre=[0,1,2].map(j=>ring.reduce((s,v)=>s+v[j],0)/n+diam*(crack()-.5)*.14)
     const lip=ring.map(pt=>pt.map((v,j)=>v+(centre[j]-v)*(.13+.15*crack())+(crack()-.5)*diam*.062))
     const edge=ring===lo?[...ring].reverse():ring
     if(ring===lo)lip.reverse()
     for(let k=0;k<n;k++){
        const l=(k+1)%n
        rock.face(edge[k],edge[l],lip[l],lip[k],.81+.22*crack())
        rock.face(lip[k],lip[l],centre,null,.9+.18*crack())
     }
   }
 }
 function run(l,r,inc,lay){
   const count=Math.max(1,Math.round((r-l)/inc))
   let a=l
   for(let k=1;k<=count;k++){
     const b=k===count?r:l+(k+(rand()-.5)*.42)*(r-l)/count
     lay(a,b);a=b
   }
 }
 // At each successive bed alternate headers (ends exposed) with long
 // stretchers. Both faces step back on the courtyard side to leave a ledge.
 function wall(l,r,z,foot,thick,n,H,lift=0){
   const low=thick*.21,bump=x=>Math.pow(Math.abs((2*x-l-r)/(r-l)),3)
   const bed=(x,j)=>foot+low+(H-low-lift+lift*bump(x))*j/n
   const s=(H-low-lift*.48)/n
   const mid=(l+r)/2
   solid(mid,z-.5*thick,r-l,thick-.21,foot-.1,foot+low,0x4b4b44)
   run(l,r,1.6*thick,(a,b)=>{
     for(const t of [z-.28*thick,z-.73*thick])
       prism([a,foot+low*.47,t],[b,foot+low*.53,t],low*1.24,thick*.58,false,.87)
   })
   for(let j=0;j<n;j++){
     const w=j<n/2?thick:.57*thick
     const y=x=>bed(x,j+.5)+(rand()-.5)*s*.14
     const out=z+(j-n*.5)*.009+(j>n*.81?.09:0)
     // A dark core occupies the space within the two faces and is visible
     // through irregular joints, with loose pieces of coral on the wall walk.
     run(l,r,3.4,(a,b)=>{
       const lo=Math.min(bed(a,j),bed(b,j))-.11
       solid((a+b)/2,out-.5*w,b-a-.05,w-.32,lo,Math.min(bed(a,j+1),bed(b,j+1))-.08,0x47453f)
     })
     if(j%2===0){
       run(l,r,s*1.11,(a,b)=>{
         const x=(a+b)*.5,k=y(x)
         prism([x,k,out+.18*rand()],[x+(rand()-.5)*.1,k+(rand()-.5)*.08,out-w-.12*rand()],s*1.02,b-a,true,.98)
       })
     }else{
       for(const q of [0,1]){
         const t=q?out-w+s*.52:out-s*.45
         run(l-.08,r+.08,Math.max(1.35,7*s),(a,b)=>{
           prism([a,y(a),t+rand()*.07],[b,y(b),t-.05+rand()*.12],s*1.04,s*1.23)
         })
       }
       if(j===n-1||j===Math.floor(n/2)-1)run(l,r,2.5,(a,b)=>{
         const t=out-w*.52
         prism([a,y(a),t],[b,y(b),t],s*.89,Math.max(w-s*1.93,.22))
       })
     }
   }
 }
 // Low coral-filled islet. Entrance stair descends to the waterline.
 solid(0,0,58.6,72.1,-.46,1.12,0xc6ba9f,reef)
 for(side=0;side<4;side++){
   const hw=side%2?36.6:29.57,front=side%2?29.2:36.14
   run(-hw,hw,2.6,(l,r)=>{
     prism([l,.22,front],[r,.28,front],1.25,1.38,false,.7)
   })
   run(-hw,hw,3.8,(l,r)=>{
     prism([l,.91,front],[r,.87,front],.58,.81)
   })
 }
 side=0
 for(let j=0;j<6;j++){
   const y=.196*j
   prism([-.64,y,39.1-j*.505],[2.76,y,39.1-j*.505],.37,.76)
 }
 // Outer wall. Ayres' drawing shows upswept ends at the corners and entrance.
 wall(-24,-1.1,33,1.12,2.94,18,8.03,1.23)
 wall(2.65,24,33,1.12,2.94,18,8.03,1.23)
 for(const angle of [1,3]){
   side=angle
   wall(-31.4,31.4,24,1.12,2.91,18,8,1.63)
 }
 side=2;wall(-24,24,33,1.12,2.88,18,8,1.3)
 // Raised interior precinct. Offset north and towards the entrance.
 side=0
 solid(-.25,4.1,26.2,35,1.115,2.05,0xc5b79f,reef)
 for(const angle of [0,1,2,3]){
   side=angle
   const mid=[-.25,-4.1,.25,4.1][angle]
   const w=angle%2?17.52:13.11,z=[21.6,12.86,13.41,13.36][angle]
   for(const y of [1.33,1.8])run(mid-w,mid+w,2.9,(a,b)=>prism([a,y,z],[b,y,z],.51,.55))
 }
 side=0
 for(let j=0;j<5;j++)prism([-.62,1.19+j*.188,24-j*.57],[3.7,1.19+j*.188,24-j*.57],.36,.78)
 wall(-10.4,-.28,18.52,2.05,1.53,10,3.6,.31)
 wall(2.62,10.51,18.52,2.05,1.53,10,3.6,.31)
 side=1;wall(-17.96,8.18,10.5,2.05,1.52,10,3.6,.31)
 side=2;wall(-10.51,10.4,9.27,2.05,1.52,10,3.6,.31)
 side=3;wall(-8.18,17.95,10.45,2.05,1.52,10,3.6,.31)
 side=0
 // Lined paths to the two portals, and three separate lintelled crypts.
 for(const x of [.02,2.48])for(const [l,r,y] of [[23.9,36.6,1.17],[6.4,21.2,2.11]])
   run(l,r,3.4,(a,b)=>prism([x,y,b],[x,y,a],.26,.32,true))
 function vault(x,z,base,size){
   side=0
   solid(x,z,9.3*size,9.5*size,base-.02,base+.48*size,0x7c7b6f)
   for(const q of [0,1,2,3]){
     side=q
     const m=[x,-z,-x,z][q],f=[z,x,-z,-x][q]
     for(const shift of [.1,.36])
       run(m-size*4.69,m+size*4.69,2.7,(a,b)=>prism([a,base+shift*size,f+4.7*size],[b,base+shift*size,f+4.7*size],.32*size,.45*size))
     const z0=f+3.64*size,l=m-3.6*size,r=m+3.6*size
     if(q)wall(l,r,z0,base+.47*size,1.61*size,5,1.9*size)
     else{
       wall(l,m-1*size,z0,base+.47*size,1.61*size,5,1.9*size)
       wall(m+1*size,r,z0,base+.47*size,1.61*size,5,1.9*size)
     }
   }
   side=0
   run(z-3.52*size,z+3.67*size,.45*size,(a,b)=>{
     prism([x-3.41*size,base+2.52*size,(a+b)/2],[x+3.46*size,base+2.54*size,(a+b)/2],.39*size,b-a)
   })
 }
 vault(-.42,1.24,2.05,1)
 vault(-16.9,4.65,1.12,.82)
 vault(16.74,9.2,1.12,.69)
 // Gravel around the path and the foot of the walls breaks up the light
 // coral fill without using a repeated tile of large boulders.
 for(let i=0;i<2150;i++){
   const x=rand()*57-28.5,z=rand()*71-35.5
   const y=Math.abs(x+.25)<13.1&&Math.abs(z-4.1)<17.5?2.05:1.12
   const r=.038+.17*rand()**2,A=p(x+r,y-.016,z),B=p(x,y-.013,z+r),C=p(x-r,y-.014,z-r),D=p(x,y+r*.62,z)
   colour(reef,rand()<.2?0x766d58:0xe3d5b8,.55+.5*rand())
   reef.face(B,A,D);reef.face(C,B,D);reef.face(A,C,D)
 }
 rock.finish();reef.finish()
 return root
}
