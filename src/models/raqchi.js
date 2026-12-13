import * as T from 'three'
import {atelier} from './carving.js'
import {random,quarry} from './masonry.js'

// A roof hypothesis after Carazas Aedo and Rivero Olmos. The south
// entrance is +Z. The 92.2 by 25.4 m dimensions refer to the walls.
export function build({mat}){
 const root=new T.Group(),rand=random(15829)
 const q=quarry(root,mat('stone',0xffffff,2.26))
 const mud=quarry(root,mat('plaster',0xffffff,1.88))
 const art=atelier(mat,3854),grass=art.material('wood',1.92,{side:2})
 const volcanic=[0x807571,0x827e79,0x767579,0x7a7471,0x766d67,0x80726a,0x777779]
 const stalks=[0x725737,0xdcc59d,0x725d3f,0x9b8665,0xf0dcaf,0xc7ad7d,0x877259]
 const pick=a=>a[Math.floor(rand()*a.length)]
 const earth=0xc08553,ash=0x72645b,brick=0xad4e32,clay=0xd39563
 function mesh(g,x,y,z,k,c){
   const o=new T.Mesh(g,mat(k,c,2.26))
   o.position.set(x,y,z);root.add(o)
   return o
 }
 const box=(x,y,z,w,h,d,c=ash,k='stone')=>mesh(new T.BoxGeometry(w,h,d),x,y,z,k,c)
 const split=random(384)
 function beam(a,b,r,c=0x916d4d){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().lerp(B,.5)
   const height=A.distanceTo(B),n=28,steps=Math.max(8,Math.min(17,Math.round(height*.51)))
   const g=new T.CylinderGeometry(r*.923,r,height,n,steps)
   const {uv,position}=g.attributes
   const phase=split()*6.28
   for(let i=0;i<uv.count;i++){
     const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
     const a=Math.atan2(z,x),t=y/height,tip=Math.abs(t)*2
     const cut=.029*Math.sin(5*a+phase)+.047*Math.cos(2*a-.85+phase)
     const size=1+cut+.021*Math.sin(12*a+2.73*t+phase)+.014*Math.cos(29*a+18*t)
     const h=y+.083*(x+z)*tip**6+r*.028*Math.sin(a*9+phase)*tip**4
     position.setXYZ(i,x*size+r*.077*Math.cos(t*8+phase),h,z*size+r*.112*Math.sin(9*t+phase))
     if(i<(steps+1)*(n+1))uv.setXY(i,uv.getX(i)*6.245*r,h+phase)
     else uv.setXY(i,x*1.7,z*1.7)
   }
   g.computeVertexNormals()
   mesh(g,...mid.toArray(),'wood',c).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())
 }
 // Cross-sections for tapering jambs, the gable and the spine. The same
 // outlines generate the faces and their cut stone veneer.
 function prism(p,l,r,L,R,y,Y,z,Z,c){
   const a=[[l,y,z],[r,y,z],[R,Y,z],[L,Y,z]],b=a.map(([x,h])=>[x,h,Z])
   p.tint(c,1,rand(),rand())
   p.face(...a)
   p.face(...b.reverse());b.reverse()
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     p.face(b[i],b[j],a[j],a[i],i===2?1:.79)
   }
 }
 let turn=0
 const ashlar=art.material('stone',1.59),set=random(437)
 function masonry(l,r,L,R,y,Y,z,n){
   if(r-l<.2)return
   const mix=(a,b,t)=>a+t*(b-a)
   const c=Math.cos(turn),s=Math.sin(turn)
   // Bed widths vary as the jamb narrows. Both stones on a bed use the
   // same low undulation. Cut ends run all the way back to the reveal.
   const course=(u,j)=>{
     if(j===0||j===n)return j?Y:y
     const height=(Y-y)/n
     const level=j/n+.186*j/n*(1-j/n)
     return mix(y,Y,level)+height*(.064*Math.sin(u*1.028+j*3)+.027*Math.sin(u*2.814-j*5.73))
   }
   for(let j=0;j<n;j++){
     const a=(course(l,j)-y)/(Y-y),b=(course(l,j+1)-y)/(Y-y)
     const left=mix(l,L,a),top=mix(l,L,b),right=mix(r,R,a),tip=mix(r,R,b)
     const count=Math.max(1,Math.round((right-left)/(.761+.51*set()-.174*a)))
     let x=left,X=top
     for(let i=0;i<count;i++){
       const f=i===count-1?1:(i+1+.586*(set()-.5))/count
       const x1=mix(left,right,f),X1=mix(top,tip,i===count-1?f:f+.219*(set()-.5)/count)
       const w=(x1-x+X1-X)*.5,h=(Y-y)/n
       const col=ashlar(pick(volcanic),.879+.128*set())
       const {p,colour,uv,indices}=col.data,start=p.length/3
       const face=.047+.012*set(),u0=.986*set(),v0=.922*set()
       const trace=(u,v,d,shade)=>{
         const px=mix(mix(x,x1,u),mix(X,X1,u),v),pz=z+d
         const py=mix(course(px,j),course(px,j+1),v)
         p.push(c*px+s*pz,py,c*pz-s*px)
         uv.push(u0+px,v0+py)
         colour.push(col.c.r*shade,col.c.g*shade,col.c.b*shade)
       }
       const edge=()=>Math.min(w*.177,h*.243,.007+.053*set()**2)
       const bl=edge(),tl=edge(),br=edge(),tr=edge()
       const corners=[[0,bl/h],[bl/w,0],[.417+.142*set(),0],[1-br/w,0],[1,br/h],[1,.39+.234*set()],
         [1,1-tr/h],[1-tr/w,1],[.389+.238*set(),1],[tl/w,1],[0,1-tl/h],[0,.36+.254*set()]]
       const bevel=corners.map(()=>.008+set()*.019)
       for(let ring=0;ring<3;ring++)for(let k=0;k<corners.length;k++){
         const [u,v]=corners[k]
         const lip=ring===0?.0009:ring===1?.0019+.163*bevel[k]:bevel[k]
         const depth=ring===0?-.013:ring===1?face-.008-.005*set():face+.006*set()
         trace(u+lip/w*(1-2*u),v+lip/h*(1-2*v),depth,(ring===0?.752:ring===1?.886:.975)+.084*set())
       }
       trace(.39+.22*set(),.372+.279*set(),face+.012*set(),1.014)
       for(let k=0;k<12;k++){
         const a=start+k,b=start+(k+1)%12
         for(const t of [0,12])indices.push(a+t,b+t,b+t+12,a+t,b+t+12,a+t+12)
         indices.push(a+24,b+24,start+36)
       }
       x=x1;X=X1
     }
   }
 }
 function faced(l,r,L,R,y,Y,z,Z,n){
   prism(q,l,r,L,R,y,Y,z,Z,ash)
   masonry(l,r,L,R,y,Y,z-.005,n)
 }
 // Three zones across each half of the gable. The entrance narrows twice,
 // first at the outer return, then at the inner jamb. The upper windows
 // open fully through the adobe.
 for(const side of [0,2]){
   q.turn(side);mud.turn(side)
   turn=side*Math.PI/2
   for(const s of [-1,1]){
     const x=6.21*s
     const left=s===1?0:-12.68,right=s===1?12.68:0
     for(const [w,W,z,Z,h] of [[1.856,1.58,46.065,45.548,3],[1.366,1.103,45.548,44.31,2.82]]){
       faced(left,x-w,left,x-W,0,h,z,Z,6)
       faced(x+w,right,x+W,right,0,h,z,Z,6)
       if(h<3)prism(q,x-W,x+W,x-W,x+W,h,3,z,Z,ash)
     }
     faced(x-2.12,x+2.12,x-2.12,x+2.12,3,3.411,46.068,44.32,1)
     for(const a of [-1,1]){
       const start=a===1?1.434:1.9
       const X=x+a*start
       prism(q,X-.104,X+.104,X-.104,X+.104,2.998,3.391,46.107,45.78,0x8c7970)
     }
     if(!side)box(s*12.08,1.5,0,1.104,3,88.64)
     // A restrained stepped red border, taking its colour and motif from
     // the excavation account. Its exact shape and position are unknown.
     for(let i=0;i<10;i++){
       const h=3.241+i*.19,u=12.2-.253*i
       const a=s*(u-.465),b=s*u
       prism(mud,Math.min(a,b),Math.max(a,b),Math.min(a,b),Math.max(a,b),h,h+.191,46.087,46.032,brick)
     }
     const X=3.495*s
     const l=s===1?0:-8.91,r=s===1?8.91:0,L=s===1?0:-6.37,R=s===1?6.37:0
     prism(mud,l,X-.654,L,X-.491,5.672,7.619,46.046,44.31,earth)
     prism(mud,X+.654,r,X+.491,R,5.672,7.619,46.046,44.31,earth)
     prism(mud,X-.78,X+.78,X-.78,X+.78,5.524,5.673,46.075,44.255,brick)
     prism(mud,X-.76,X+.76,X-.76,X+.76,7.616,7.843,46.075,44.255,brick)
     for(const k of [-1,1]){
       const u=X+k*.728,v=X+k*.572
       prism(mud,u-.075,u+.075,v-.075,v+.075,5.67,7.62,46.078,46.027,brick)
     }
     for(let i=0;i<4;i++){
       const w=4.675-.566*i,h=8.497+.432*i
       const a=s*(w-.98),b=s*w
       prism(mud,Math.min(a,b),Math.max(a,b),Math.min(a,b),Math.max(a,b),h,h+.433,46.078,46.022,brick)
     }
   }
   prism(mud,-12.413,12.413,-8.91,8.91,2.999,5.672,46.046,44.31,earth)
   prism(mud,-6.37,6.37,-.14,.14,7.619,12.544,46.046,44.31,earth)
   prism(mud,-9.66,9.66,-9.66,9.66,4.965,5.215,46.074,46.01,brick)
   prism(mud,-9.423,9.423,-9.423,9.423,5.314,5.378,46.073,46.012,brick)
 }
 for(const side of [1,3]){
   q.turn(side)
   turn=side*Math.PI/2
   masonry(-44.334,44.334,-44.334,44.334,0,3,12.618,7)
   // The central wall faces each row of columns. Openings are centred
   // between them, with small windows in the broad piers.
   mud.turn(side)
   for(let i=-5;i<=5;i++){
     const u=i*8.29
     const l=i===-5?-44.34:u-3.055,r=i===5?44.34:u+3.055
     const L=i===-5?l:l-.131,R=i===5?r:r+.131
     faced(l,r,L,R,0,.962,.798,-.006,2)
     faced(L,u-.419,L-.047,u-.334,.962,1.969,.797,-.006,2)
     faced(u+.419,R,u+.334,R+.047,.962,1.969,.797,-.006,2)
     faced(L-.047,R+.047,L-.099,R+.099,1.969,2.801,.795,-.006,2)
     prism(mud,L-.099,R+.099,L-.255,R+.255,2.8,6.21,.783,-.008,clay)
   }
   for(let i=0;i<10;i++){
     const x=(i-4.5)*8.29
     for(const [y,Y,w,W] of [[6.603,7.691,.456,.385],[8.987,10.972,.819,.681]]){
       prism(mud,x-4.148,x-w,x-4.148,x-W,y,Y,.664,-.02,earth)
       prism(mud,x+w,x+4.148,x+W,x+4.148,y,Y,.664,-.02,earth)
     }
     if(side===1)box(0,6.086,x,1.593,.286,2.081,0x76523a,'wood')
   }
   for(const s of [-1,1])prism(mud,42.878*s-1.451,42.878*s+1.451,42.878*s-1.451,42.878*s+1.451,6.194,11.04,.664,-.01,clay)
   for(const [y,Y] of [[6.19,6.604],[7.69,8.989],[10.971,12.526]]){
     prism(mud,-44.33,44.33,-44.33,44.33,y,Y,y<8?.655:.596,-.006,earth)
   }
   prism(mud,-44.33,44.33,-44.33,44.33,8.031,8.297,.689,.644,brick)
   prism(mud,-44.33,44.33,-44.33,44.33,8.458,8.553,.69,.644,brick)
 }
 box(0,.018,0,24.95,.058,91.947,0xaf8662,'plaster')
 q.finish();mud.finish()
 // Stone drums carry narrower shafts of sun-dried brick. Two roof frames
 // per intercolumniation follow the second proposal in figure 99.
 const pitch=.773,alpha=Math.atan(pitch),height=x=>12.547-Math.abs(x)*pitch
 for(const s of [-1,1]){
   const x=s*6.202
   for(let j=-5;j<=5;j++){
     const z=8.29*j
     for(let i=0;i<6;i++){
       const n=7+(i%2)
       for(let k=0;k<n;k++){
         const u=i*.387+2*Math.PI*k/n
         const a=2*Math.PI/n-.008,r=.856-i*.017
         const g=new T.CylinderGeometry(r-.017,r,.495,6,1,false,u,a)
         mesh(g,x,.25+i*.5,z,'stone',pick(volcanic))
       }
     }
     const h=height(x)-.135
     const g=new T.CylinderGeometry(.592,.75,h-3,30)
     mesh(g,x,(h+3)/2,z,'plaster',earth)
     mesh(new T.CylinderGeometry(.612,.618,.217,30),x,6.834,z,'plaster',brick)
   }
   beam([x,height(x)-.15,-46.01],[x,height(x)-.15,46.01],.179)
   for(let i=-11;i<=11;i++){
     const z=4.145*i
     beam([0,12.65,z],[13.952*s,1.89,z],.136)
     if(i%2===0)beam([.2*s,6.549,z],[x,6.549,z],.116)
   }
   for(let i=0;i<=12;i++){
     const u=.317+1.085*i
     beam([u*s,height(u)+.241,-46.998],[u*s,height(u)+.241,46.998],.083)
   }
   const run=13.924
   box(s*run/2,height(run/2)+.332,0,run/Math.cos(alpha),.286,94.046,0x866037,'wood').rotation.z=-s*alpha
   // A smooth field of compacted grass runs down the slope. Adjacent
   // tufts differ in length and colour, without a hard horizontal ledge
   // between layers. A softer fringe hangs past the end of the rafters.
   const n=2330,rows=45,span=94.19
   const tip=z=>14.083+.046*Math.sin(.924*z)+.028*Math.sin(4.69*z)
               +.024*Math.sin(13.64*z)+.026*Math.sin(71*z)
   const fibres=grass(0xbea682)
   const point=(u,t)=>{
     const z=s*(u-.5)*span
     const w=z+.038*Math.sin(4.7*z+3.78*t)+.073*Math.sin(6.11*t+.91*z)
     const x=t*tip(z)
     const furrow=.033*Math.sin(.713*w+2.37*x)+.023*Math.cos(3.76*w+.49*x)
     const stalk=.734*Math.sin(32.23*w)+.532*Math.cos(75.911*w+.268*x)
     const bent=.045*Math.sin(z*.577+.633*x)+.018*Math.sin(8.02*w+1.53*x)
     const lap=.027*Math.sin(x*5.12+.622*Math.sin(z*.323)+.115*stalk)
     const roll=.041*Math.sin(Math.PI*t)
     const speck=rand()-.5
     const h=.774+roll+bent+lap+.027*stalk+furrow+.047*speck
     const dark=.072*Math.sin(z*.94+x*1.27)+.071*Math.cos(z*3.72-.419*x)
     return [s*x,height(x)+h,z,.956+.115*stalk+dark+1.39*furrow-.13*t**14+.317*speck]
   }
   const sheet=Array.from({length:rows+1},(_,j)=>Array.from({length:n+1},(_,i)=>point(i/n,j/rows)))
   art.grid(fibres,n,rows,(u,t,i,j)=>sheet[j][i],span,3.95)
   // Trace the actual triangular surface for the fine sloping fibres.
   // This allows a blade to run across a join without hovering over it.
   function onSlope(u,t){
     const a=Math.min(n-.0001,Math.max(0,n*u)),b=Math.min(rows-.0001,Math.max(0,rows*t))
     const i=Math.floor(a),j=Math.floor(b),p=a-i,q=b-j
     const A=sheet[j][i],B=p>q?sheet[j][i+1]:sheet[j+1][i],C=sheet[j+1][i+1]
     return A.map((v,k)=>v*(1-Math.max(p,q))+B[k]*Math.abs(p-q)+C[k]*Math.min(p,q))
   }
   for(let i=0;i<12600;i++){
     const tuft=rand(),top=rand()*.967
     const lean=(rand()-.5)*.001
     for(let j=0;j<3;j++){
       const a=tuft+(rand()-.5)*.00076,b=top+rand()*.009
       const length=.009+.031*rand()**1.5,lift=.016+.033*rand()
       const m=grass(pick(stalks),.66+.698*rand())
       const w=.000065+rand()*.000116,spread=lean+.00051*(rand()-.5)
       art.grid(m,1,2,(u,v)=>{
         const t=Math.min(1,b+v*length)
         const p=onSlope(a+v*spread+(u-.5)*w*(1-.79*v),t)
         p[1]+=.012+.021*Math.sin(v*Math.PI)+(v-.53)*lift
         p[3]*=.767+.45*v
         return p
       },.013,length*15)
     }
   }
   function fringe(i,t){
     const c=sheet[rows][i],z=c[2]
     const wav=.036*Math.sin(z*7.314)+.024*Math.sin(28*z)+.019*Math.sin(z*67.16)
     const droop=.425+wav+.013*Math.sin(z*11.789)
     return [c[0]+s*(.073*Math.sin(t*2.41)-.366*t**5+wav*t),c[1]-t*droop,z,
       c[3]*(1-.29*t)+wav]
   }
   art.grid(grass(0xbba07a),n,10,(u,t,i)=>fringe(i,t),span,.521)
   // Individual grass tips break the edge and expose dark interstices.
   for(let i=0;i<n;i++)for(let j=0;j<6;j++){
     const pivot=rand(),long=.05+.218*rand(),bend=.089*(rand()-.5),w=.004+.008*rand()
     const seed=.315*rand()**1.34+.022,shag=.026+.054*rand()
     art.grid(grass(pick(stalks),.92),1,3,(u,t)=>{
       const k=seed+(.686-seed)*t
       const left=fringe(i,k),right=fringe(i+1,k)
       const p=left.map((a,d)=>a*(1-pivot)+right[d]*pivot)
       p[0]+=s*(shag*Math.sin(t*2.95)+.065*t-.009)
       p[1]-=long*t*t
       p[2]+=s*((u-.5)*w*(1-.78*t)+t*bend)
       p[3]*=.958+.127*rand()
       return p
     },w,.31)
   }
   // The short, exposed verges show the compacted cross-section of
   // the thatch between its upper surface and the sloping battens.
   for(const [i,dir] of [[0,-1],[n,1]]){
     const edge=(a,v,z)=>[a[0]*(1-.009*v**5),a[1]-.484*v,
       a[2]+s*dir*(.022*Math.sin(v*3.88)+.007*Math.sin(47*v+3*z)+.004*Math.sin(101*v+6*z)),
       .972+.082*Math.sin(v*48)-.33*v+.07*Math.sin(z*136)]
     const station=k=>sheet[dir>0?rows-k:k][i]
     for(let j=0;j<1470;j++){
       const a=.047+rand()*.906,b=rand()*.941
       const w=.008+.011*rand(),length=.014+.031*rand(),bend=.067*(rand()-.5)
       art.grid(grass(pick(stalks),.84),1,2,(u,t)=>{
         const v=Math.max(0,b+bend*t+(u-.5)*w*(1-.74*t))
         const z=Math.max(0,Math.min(1,a-length*t*dir)),d=z*rows,k=Math.min(rows-1,Math.max(0,Math.floor(d)))
         const c=station(k),e=station(k+1)
         const p=edge(c.map((n,key)=>n+(e[key]-n)*(d-k)),v,z)
         p[2]+=s*dir*(.014*t+.009*Math.sin(t*Math.PI))
         return p
       },.012,length*run)
     }
     art.grid(fibres,rows,37,(u,v,k)=>{
       return edge(station(k),v,u)
     },run,.477)
   }
 }
 // A continuous roll of grass over the apex, cinched at intervals.
 const bunches=74
 art.grid(grass(0xc0a174),704,26,(u,v)=>{
   const a=(1.245-v*1.49)*Math.PI
   const groove=Math.abs(Math.sin(Math.PI*bunches*u))
   const r=.316+.012*Math.sin(58*u)+.009*Math.sin(218*u)+.014*Math.sin(1247*u)-.021*(1-groove)**7
   return [r*Math.cos(a),13.15+r*Math.sin(a),94.328*(u-.5),.843+.153*groove]
 },94.32,.71)
 root.add(art.finish())
 return root
}
