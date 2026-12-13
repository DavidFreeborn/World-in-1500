import * as T from 'three'
import {quarry,random} from './masonry.js'
import {atelier} from './carving.js'

// Athens' 1985 plan, turned so the western water entrance faces +Z.
// Dimensions in metres. The maximum western wall height includes the plinth.
export function build({mat}){
 const root=new T.Group(), rand=random(155682)
 const rock=quarry(root,mat('stone',0xffffff,1.75))
 const reef=quarry(root,mat('coral',0xffffff,2.9))
 const palette=[0x68696c,0x50575f,0x5b636c,0x6f7272,0x625f5a,0x65696f,0x6d6e6b]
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
 // Cooling gives a column several broad natural faces. Make the arrises
 // narrower and irregular, then carry that profile along its full length.
 // Each end has its own inclined fracture plane and chipped rim.
 const art=atelier(mat,627),basalt=art.material('stone',1.56)
 function prism(a,b,diam,deep,across=false,weight=1){
   const n=crack()<.69?5:6,phase=crack()*Math.PI*2
   const m=basalt(pick(),(.817+rand()*.633)*weight)
   const {indices,uv,p:pos,colour}=m.data
   const len=across?a[2]-b[2]:b[0]-a[0]
   const base=pos.length/3,u=1.5*crack(),v=1.5*crack()
   const ring=[],contour=[]
   for(let i=0;i<n;i++){
     const angle=phase+2*Math.PI*(i+.319*(crack()-.5))/n
     const radius=.47+crack()*.168
     contour.push([Math.cos(angle)*radius,Math.sin(angle)*radius])
   }
   for(let i=0;i<n;i++){
     const [y,r]=contour[i]
     const chip=.05+crack()**1.29*.207
     for(const side of [-1,1]){
       const [Y,R]=contour[(i+n+side)%n]
       const t=chip*(.67+.72*crack())
       ring.push([y+(Y-y)*t,r+(R-r)*t,.9+crack()*.18])
     }
   }
   // Put the texture seam beneath the stone. Along each flat, the grain
   // advances by the actual length of the edge in the cross-section.
   const count=ring.length,lo=ring.reduce((i,a,j)=>a[0]<ring[i][0]?j:i,0)
   ring.push(...ring.splice(0,lo))
   let perimeter=0
   for(let i=0;i<count;i++){
     if(i)perimeter+=Math.hypot((ring[i][0]-ring[i-1][0])*diam,(ring[i][1]-ring[i-1][1])*deep)
     ring[i].push(perimeter)
   }
   const slope=()=>[(crack()-.5)*.37,(crack()-.5)*.39]
   const ends=[slope(),slope()],tilt=(crack()-.5)*.247
   const unit=Math.min(diam,len*.31)
   const h=across?.145:.125
   const cut=.051*unit
   const stations=across?[0,cut,unit*h,len-unit*h,len-cut,len]:
       [0,unit*h,len*.17,len*.397,len*.607,len*.82,len-unit*h,len]
   function vertex(s,d,y,r,weather,uz,vz){
     const z=a[2]+s*(b[2]-a[2]),x=a[0]+s*(b[0]-a[0])
     pos.push(...p(x+(across?r*deep:d),a[1]+s*(b[1]-a[1])+diam*y,z+(across?-d:r*deep)))
     uv.push(u+uz,v+vz)
     colour.push(m.c.r*weather,m.c.g*weather,m.c.b*weather)
   }
   for(let j=0;j<stations.length;j++){
     const s=stations[j]/len
     const tip=j===0||j===stations.length-1
     const [A,B]=ends[s<.5?0:1]
     const lip=across&&(j===1||j===stations.length-2)
     const end=tip||lip?1:Math.abs(s-.5)>.39?.57:0
     const k=base+count*j
     for(let i=0;i<count;i++){
       const [y,r,shade,arc]=ring[i]
       const scale=tip?.468+.256*crack():lip?.786+.174*crack():.921+.146*crack()
       const inset=unit*((y*A+r*B)*end+(crack()-.5)*(tip?.109:lip?.075:.084))
       const dh=y*scale,dr=r*scale
       const height=dh-tilt*s*dr,width=dr+tilt*s*dh
       const lit=shade*(tip?.974+.447*crack():.846+.303*crack())
       if(tip||lip)vertex(s,inset,height,width,lit,deep*width+perimeter*.5,s*len+diam*height)
       else vertex(s,inset,height,width,lit,arc,stations[j]+inset)
       if(j){
         const f=k+i,g=k+(i+1)%count
         indices.push(f-count,g-count,g,f-count,g,f)
       }
     }
   }
   for(let i=0;i<2;i++){
     const start=base+(stations.length-1)*count*i,centre=pos.length/3
     vertex(i,(crack()-.5)*unit*.173,(crack()-.5)*.258,(crack()-.5)*.297,
            .948+crack()*.361,perimeter*.5,i*len)
     for(let k=0;k<count;k++){
       const a=start+k,b=start+(k+1)%count
       if(i)indices.push(centre,a,b)
       else indices.push(centre,b,a)
     }
   }
 }
 function run(l,r,inc,lay){
   const count=Math.max(1,Math.round((r-l)/inc))
   let a=l
   for(let k=1;k<=count;k++){
     const b=k===count?r:l+(k+(rand()-.5)*.593)*(r-l)/count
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
     const y=x=>bed(x,j+.5)+(rand()-.5)*s*.272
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
         prism([x,k,out+.256*rand()],[x+(rand()-.5)*.17,k+(rand()-.5)*.135,out-w-.162*rand()],s*(.99+.173*rand()),b-a,true,.98)
       })
     }else{
       for(const q of [0,1]){
         const t=q?out-w+s*.52:out-s*.45
         run(l-.08,r+.08,Math.max(1.35,7*s),(a,b)=>{
           prism([a,y(a),t-.021+rand()*.159],[b,y(b),t-.05+rand()*.164],s*(1+.154*rand()),s*1.23)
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
 rock.finish();reef.finish();root.add(art.finish())
 return root
}
