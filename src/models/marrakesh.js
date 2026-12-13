import {foliateBell} from './foliate-bell.js'
import * as T from 'three'
import {workshop,tau} from './workshop.js'

// The two square stages, with a different sequence of blind and open
// arches on each face. Local z points out from the plane of the masonry.
export function build({mat}){
 const {root,rock,box,cylinder,wall,group,arch,frame,panel,mesh,rand}=workshop(mat,1184)
 const clay=0xcd976c,cut=0xe3b689,ivory=0xf5dbb2
 const gold=mat('bronze',0xeab14b,1,{roughness:.32,metalness:.72})
 const faience=[0x375d4b,0x436a53,0x40614b,0x396359].map(c=>mat('tile',c,.58,{roughness:.35}))
 const brass=mat('bronze',0x9c6330)
 // A pale eight-point star in the narrow strips beside the lantern.
 const star=new T.RingGeometry(.85,1,16)
 const points=star.attributes.position
 for(let i=0;i<points.count;i++){
   const r=i%17%2===0?.287:.195
   points.setXYZ(i,points.getX(i)*r,points.getY(i)*r,0)
 }
 function edge(g,y,r,w){
   for(const [off,extra,h,col] of [[0,.12,.14,clay],[.12,.21,.1,cut],[.31,.27,.26,cut],[.49,.14,.12,clay]])box(g,0,y+off,r,w+2*extra,h,extra*2,col)
 }
 function merlons(g,r,w,n,base,h){
   const step=w/n
   const render=mat('plaster',0xd4ac88,1.12)
   box(g,0,base+.142,r-.218,w-.006,.164,.478,render)
   for(let i=0;i<n;i++){
     const x=-w*.5+step*(i+.5)
     const q=(u,v)=>[u*step,h*v]
     const shape=[q(-.39,0),q(.39,0),q(.39,.28),q(.29,.28),q(.29,.56),q(.19,.56),q(.19,.79),q(.09,.79),q(.09,1)]
     // Worn lime render rolls over the exposed corners. The foot is
     // let into the coping, with no projecting apron on the wall.
     const outline=[...shape,...shape.slice(2).reverse().map(([a,b])=>[-a,b])]
     const path=new T.Shape(outline.map(([a,b])=>new T.Vector2(a*.945,b*.913)))
     const relief=new T.ExtrudeGeometry(path,{depth:.352,steps:1,bevelSize:.034,bevelThickness:.033,bevelSegments:4})
     const p=relief.attributes.position
     for(let j=0;j<p.count;j++){
       const a=p.getX(j),b=p.getY(j),c=p.getZ(j)
       const chip=Math.sin(a*31+b*12+x)*Math.sin(27*b+13*c)
       p.setXYZ(j,a+.007*chip+.008*b*Math.sin(5*x+b),b+.006*Math.sin(9*a+3*x+c)+.006*chip,c+.006*chip+.004*Math.sin(b*17+5*x))
     }
     relief.computeVertexNormals()
     mesh(g,relief,render,x,base+.195,r-.388)
   }
 }
 // The reveals share their springing line with the colonnettes. The
 // horseshoe is narrower at the impost than at its widest point.
 function opening(g,x,y,z,r,h,open,shaft){
   const rz=shaft?Math.min(.096,r*.123):.047
   const band=shaft?rz*2.124:.101,depth=shaft?rz*2.23:.103
   const alpha=.444,heel=Math.cos(alpha),sin=Math.sin(alpha),s=h-r*1.58
   const archPoint=(a,f)=>{
     const c=Math.cos(a),v=(Math.sin(a)+sin)/(1+sin)
     return [c*(r+band*f),s+v*(h-s+band*f)*(1-.152*Math.abs(c))]
   }
   const n=r>.48?48:32
   const arc=Array.from({length:n+1},(_,i)=>archPoint(-alpha+i*(Math.PI+2*alpha)/n,0))
   panel(g,x,y,z-.127,[[r*heel,0],...arc,[-r*heel,0]],.159,open?0x30221c:0xb67e59,0)
   const rails=[[0,-.134/depth],[0,.615],[.112,.78],[.194,.8],[.256,.738],
      [.462,.926],[.714,.948],[.832,.791],[1,.754],[1,-.134/depth]]
   const p=[],idx=[],uv=[]
   for(let j=0;j<rails.length;j++)for(let i=0;i<=n;i++){
     const [f,d]=rails[j],a=-alpha+i*(Math.PI+2*alpha)/n
     const [u,v]=archPoint(a,f),k=p.length/3
     p.push(u,v,d*depth);uv.push(a*r,f*band+d*depth)
     if(i&&j)idx.push(k-n-2,k,k-n-1,k-n-2,k-1,k)
   }
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
   shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   shape.setIndex(idx);shape.computeVertexNormals()
   mesh(g,shape,rock(cut),x,y,z)
   const dx=heel*(r+band*.5)
   for(const side of [-1,1]){
     const X=x+side*dx
     box(g,X,y+s*.5,z-.038,heel*band,s,shaft?.239:.225,cut)
     if(shaft)column(g,X,y,z+.063,s,rz)
   }
   box(g,x,y+.033,z+depth*.42-.061,2*(dx+band*1.17),.073,depth*.84+.122,cut)
   if(open){
     // Extend all iron uprights into the curved soffit, including the
     // top of the light. Terminate each crossbar at the matching return.
     const thick=shaft?.026:.017,iron=0x54402d
     for(let i=-3;i<=3;i++){
       const u=r*i*.231,len=archPoint(Math.acos(u/r),0)[1]
       box(g,x+u,y+len*.5,z+.042,thick,len+.009,.031,iron)
     }
     const bars=Math.ceil(s/(.57*r))
     for(let i=1;i<=bars;i++)box(g,x,y+s*i/bars,z+.056,2*r*heel+.007,thick,.019,iron)
     for(const a of [.19,.735,1.13]){
       const [u,v]=archPoint(a,0)
       box(g,x,y+v,z+.056,2*u+.006,thick,.019,iron)
     }
   }
 }
 const grille=(g,x,y,r,h,z,open=true)=>opening(g,x,y,z,r,h,open,true)
 function fret(g,x,y,z,w,h,n,rows){
   const u=w/n,v=h/rows
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
     const s=x-w/2+(i+.5)*u,t=y+j*v
     for(let a of [-1,1]){
       const outline=[[0,0],[.34,.27],[.26,.31],[.48,.49],[.35,.63],[.39,.67],[0,1]]
       const pts=outline.map(([b,c])=>[b*u*a,c*v])
       panel(g,s,t,z,[...pts,...pts.slice().reverse().map(([b,c])=>[b+.079*a,c])],.091,cut,0)
     }
   }
 }
 // The green shapes and the white interlace are both glazed. Narrow
 // joints, sunk nail heads and a continuous bed turn the four corners.
 function mosaic(g,w,z,y,n,rows){
   const unit=w/n,h=rows*unit,wall=w*.5
   const backing=mat('stone',0xa98967,1.78)
   const milk=[0xdccfac,0xe1d9bf,0xdcd2b9,0xd6c9af].map(c=>mat('tile',c,.62,{roughness:.44}))
   const select=arr=>arr[Math.floor(rand()*arr.length)]
   box(g,0,y+h/2,wall-.011,w+.021,h,.043,backing)
   for(const v of [y-.025,y+h+.025])box(g,0,v,wall+.011,w+.053,.064,.059,cut)
   const tile=(cx,cy,points,m)=>{
     const inset=points.map(([a,b])=>[a*unit+(rand()-.5)*.003,b*unit+(rand()-.5)*.003])
     const x=(cx-n*.5)*unit,Y=y+cy*unit
     const obj=panel(g,x,Y,wall+.006,inset,.014+rand()*.003,m,.0028)
     obj.rotation.x=.006*(rand()-.5)
   }
   const square=[[-.191,-.191],[.191,-.191],[.191,.191],[-.191,.191]]
   for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
     tile(i+.5,j+.5,square,select(faience))
     for(const a of [-1,1])for(const b of [-1,1]){
       // A quarter of the white strap around each crossing.
       tile(i+.5,j+.5,[[.005,.202],[.202,.202],[.202,.006],[.311,.006],[.311,.263],[.489,.44],[.489,.489],[.44,.489],[.263,.311],[.005,.311]].map(([u,v])=>[u*a,v*b]),select(milk))
     }
     if(rand()>.23)cylinder(g,(i+.5-n*.5)*unit,y+(j+.5)*unit,wall+.022,.009,.006,brass,12).rotation.x=tau/4
   }
   for(let axis=0;axis<2;axis++){
     const across=axis?rows:n,high=axis?n:rows
     for(let i=0;i<across;i++)for(let j=0;j<=high;j++){
       const pts=[[-.428,0],[-.252,-.177],[.252,-.177],[.428,0],[.252,.177],[-.252,.177]]
       const outline=pts.filter(([,v])=>!(j===0&&v<0||j===high&&v>0)).map(([u,v])=>axis?[v,u]:[u,v])
       tile(axis?j:i+.5,axis?i+.5:j,outline,select(faience))
     }
   }
 }
 // An arc is made of a row of round lobes cut into the soffit. The
 // end bays show the inner halves of arches cut off by the frame.
 function scallop(g,x,y,z,r,lobes,half=0){
   const edge=(a,inset)=>{
     const u=a*Math.PI,k=Math.cos(u)
     const lobe=Math.sqrt(Math.max(0,1-(2*((a*lobes)%1)-1)**2))
     const d=r*(inset?.777+.174*lobe:1.11)
     return [d*k,d*Math.sin(u)*(1.247-.219*Math.abs(k))]
   }
   const from=half<0?.5:0,to=half>0?.5:1,n=(to-from)*lobes*14
   const outline=inner=>Array.from({length:n+1},(_,i)=>edge(from+(to-from)*i/n,inner))
   panel(g,x,y,z,[...outline(false),...outline(true).reverse()],.141,0xd6a57c,0)
 }
 const light=(g,x,y,z,r,h,open=true)=>opening(g,x,y,z,r,h,open,false)
 function column(g,x,y,z,h,r=.139){
   const marble=mat('marble',0xe2c49d,1.1)
   const turned=[[1.421,.21*r],[1.442,.365*r],[1.235,.546*r],[1.102,.561*r],
     [1.173,.67*r],[1.19,.751*r],[1,.868*r],[.949,h-3.548*r],
     [1.139,h-3.439*r],[1.149,h-3.28*r],[.998,h-3.129*r],[.96,h-2.95*r]]
   mesh(g,new T.LatheGeometry(turned.map(([w,v])=>new T.Vector2(w*r,v)),16),marble,x,y,z)
   box(g,x,y+.142*r,z,3.063*r,.285*r,3.022*r,marble)
   mesh(g,foliateBell(r,2.236*r,'palm'),marble,x,y+h-3.067*r,z)
   // Twin involutes under a flared cushion. Curl the relief onto the
   // stone rather than representing the volutes with paired bosses.
   for(const side of [-1,1]){
     const path=Array.from({length:21},(_,i)=>{
       const a=i*.378-1.92,d=.534-.025*i,u=.771+Math.cos(a)*d
       return new T.Vector3(side*u*r,(-1.236+Math.sin(a)*d)*r,(1.467-.363*u*u)*r)
     })
     mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(path),16,.093*r,6),marble,x,y+h,z)
   }
   const profile=[[1.367,-1.612],[1.402,-1.293],[1.491,-1.129],[1.546,-.881],
     [1.528,-.785],[1.472,-.741],[1.468,-.67],[1.676,-.523],[1.683,-.427]]
   mesh(g,new T.LatheGeometry(profile.map(([w,v])=>new T.Vector2(w*r,v*r)),18),marble,x,y+h,z)
   box(g,x,y+h-.396*r,z,3.52*r,.203*r,3.21*r,marble)
   box(g,x,y+h-.146*r,z,3.947*r,.297*r,3.57*r,marble)
 }
 function arcade(g){
   const y=43.344,step=2.196
   frame(g,0,y+2.634,6.443,9.528,5.754,.127,.189,cut)
   box(g,0,y+.009,6.569,9.248,.109,.663,cut)
   box(g,0,y+2.589,6.413,9.243,5.444,.068,0xa26c47)
   for(let j=-2;j<=2;j++){
     const x=step*j
     if(Math.abs(j)<2){
       panel(g,x,y+2.893,6.46,[[-.172,0],[.172,0],[.172,.578],[.142,.687],[.083,.769],[0,.805],[-.083,.769],[-.142,.687],[-.172,.578]],.043,0x382922,0)
     }
     scallop(g,x,y+2.956,6.505,1.358,5,j===-2?1:j===2?-1:0)
     column(g,x,y,6.637,1.729)
   }
   for(let j=0;j<4;j++){
     const x=(j-1.5)*step
     light(g,x,y,6.469,.565,2.444,j===1||j===2)
     scallop(g,x,y+1.714,6.575,1.057,7)
   }
   for(let j=0;j<=4;j++)box(g,(j-2)*step,y+5.082,6.483,.429,.524,.234,cut)
   box(g,0,y+5.319,6.501,9.238,.127,.229,cut)
 }
 for(let k=0;k<4;k++){
   const g=group(root,k*tau/4)
   wall(g,12.8,54.91,0,6.4,clay,.431,1.18)
   if(k===0){
     grille(g,0,.02,.93,3.44,6.427)
     box(g,0,1.1,6.525,1.84,2.2,.09,mat('wood',0x603625,1.9))
     for(let i=0;i<15;i++)box(g,-.85+i*.121,1.09,6.58,.016,2.17,.02,0x36251a)
     for(let y of [.3,1,1.9]){
       box(g,0,y,6.6,1.78,.063,.04,brass)
       for(let j=-5;j<=5;j++)cylinder(g,j*.16,y,6.647,.022,.054,brass,7).rotation.x=tau/4
     }
     for(let s of [-1,1])mesh(g,new T.TorusGeometry(.084,.016,6,16),brass,.167*s,1.183,6.641)
     box(g,0,1.117,6.623,.045,2.22,.04,0x422918)
     box(g,0,2.244,6.598,1.85,.109,.086,0x704629)
     for(let j=0;j<17;j++){
       const a=(j+.5)*Math.PI/17
       box(g,1.042*Math.cos(a),2.325+1.293*Math.sin(a),6.554,.148,.161,.083,j%2?0xe4b689:0xd6a378).rotation.z=a
     }
   }
   for(let row=0;row<3;row++){
     const y=[9.15,20.68,32.65][row]
     const variant=(k+row)%4
     const count=[1,2,1,2][variant],x0=(row===0&&k%2)?.81:0
     const w=count===1?4.65:6.42
     frame(g,x0,y+3.23,6.465,w,6.84,.145,.174,cut)
     frame(g,x0,y+3.24,6.44,w+.56,7.38,.085,.11,0xb27853)
     arch(g,x0,y,6.414,w*.429,6.31,.198,cut,0xb57c58,.24)
     for(let i=0;i<count;i++){
       const x=x0+(i-(count-1)/2)*2.44
       grille(g,x,y+.18,.755,count===1?3.8:3.17,6.54)
       if(variant>=2)grille(g,x,y+(count===1?4.371:3.789),.355,1.267,6.54,false)
     }
     if(variant===1||variant===3)for(const side of [-1,1]){
       frame(g,side*4.623,y+3.2,6.45,2.09,6.92,.13,.12,cut)
       fret(g,side*4.623,y+.09,6.449,1.76,6.43,2,4)
     }
   }
   edge(g,42.207,6.4,12.8)
   arcade(g)
   edge(g,49.428,6.4,12.8)
   mosaic(g,12.8,6.432,50.296,17,3)
   edge(g,53.19,6.4,12.8)
   merlons(g,6.4,12.8,8,54.76,1.62)
   // Lantern with two openings under an interlaced screen.
   box(g,0,61.815,3.34,7,14.29,.32,clay)
   frame(g,0,62.178,3.53,4.432,8.819,.143,.18,cut)
   box(g,0,62.171,3.511,4.294,8.652,.083,0xa87550)
   for(let s of [-1,1]){
     light(g,s*1.029,57.915,3.572,.531,2.977)
     scallop(g,s*1.029,60.241,3.689,1.039,7)
     for(let i=0;i<2;i++)for(let j=0;j<16;j++){
       mesh(g,star,mat('stone',ivory,1.27),s*(2.55+i*.565),58.03+j*.551,3.508)
     }
   }
   fret(g,0,61.632,3.575,4.128,4.742,4,3)
   edge(g,66.665,3.5,7)
   mosaic(g,7,3.539,67.411,9,1)
   edge(g,68.389,3.5,7)
   box(g,3.247,69.189,3.247,.506,.794,.506,cut)
 }
 box(root,0,54.73,0,12.65,.32,12.65,clay)
 box(root,0,68.869,0,6.94,.193,6.94,clay)
 const dome=new T.SphereGeometry(1,128,18,0,tau,0,Math.PI/2)
 const p=dome.attributes.position
 for(let i=0;i<p.count;i++){
   const a=Math.atan2(p.getX(i),p.getZ(i)),r=3.023+.099*Math.cos(16*a)
   p.setXYZ(i,r*p.getX(i),1.846*p.getY(i),r*p.getZ(i))
 }
 dome.computeVertexNormals()
 mesh(root,dome,mat('stone',ivory,1.22),0,68.917,0)
 cylinder(root,0,73.558,0,.076,6.091,brass)
 for(const [y,r] of [[71.941,.971],[73.837,.639],[75.219,.383],[76.084,.203]]){
   mesh(root,new T.SphereGeometry(r,28,16),gold,0,y,0)
   for(let a of [-1,1])cylinder(root,0,y+a*r*.915,0,r*.46,.085,gold)
 }
 cylinder(root,0,76.691,0,.168,.618,gold,14,0)
 return root
}
