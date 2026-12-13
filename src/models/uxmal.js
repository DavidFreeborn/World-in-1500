import * as T from 'three'
import {quarry,random} from './masonry.js'

// The east elevation is +z. The lower, much wider, terrace forms the datum.
export function build({mat}){
 const root=new T.Group(),q=quarry(root,mat('stone',0xffffff,2.45)),rand=random(14191)
 const honey=0xd4b98f,pale=0xe2cda7,grey=0xb4ab97,sand=0xc4ad8d,russet=0xac8762
 const limestone=[honey,0xc6ba9f,0xcdb28e,0xcdb796,0xdcc5a4,0xd6b694,0xc3af95,0xe4c8a4]
 const stone=()=>limestone[Math.floor(rand()*limestone.length)]
 function box(x,y,z,w,h,d,c=sand,k='stone'){
   const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(k,c,2.45))
   o.position.set(x,y,z);root.add(o)
   return o
 }
 // A projecting facing block with clipped margins, specified in the local
 // plane of an elevation. A rake allows the platform to recede in section.
 function block(x,y,z,w,h,d,c=stone(),a=0,rake=0,joint=.011){
   const u=Math.cos(a),v=Math.sin(a)
   const pt=(w,h,f)=>[x+w*u-h*v,y+w*v+h*u,z+f-h*rake]
   const ring=(b,f)=>[pt(b-w/2,b-h/2,f),pt(w/2-b,b-h/2,f),pt(w/2-b,h/2-b,f),pt(b-w/2,h/2-b,f)]
   const b=ring(0,0),f=ring(joint,d)
   q.tint(c,.88+.17*rand(),rand()*4,rand()*3)
   q.face(...f)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     q.face(b[i],b[j],f[j],f[i],i===2?1:.84)
   }
 }
 // Split each run in a different place. A fragment knocked off a corner
 // exposes the darker bed behind the facing. The edges still meet the
 // original course datums along the raked walls.
 const age=random(137)
 const chips=[.004,.007,.01,.016,.024,.032,.06]
 function course(l,r,y,z,h,w,c,rake=0,d=.061){
   const n=Math.max(1,Math.round((r-l)/w*(.85+.26*age())))
   let x=l
   const lengths=Array.from({length:n},()=>.64+.79*age())
   const scale=(r-l)/lengths.reduce((a,b)=>a+b,0)
   const tone=new T.Color()
   for(const unit of lengths){
     const width=unit*scale
     const depth=d*(.78+.31*age()),joint=.003+.005*age()
     const a=width/2,b=h/2,centre=x+a
     const corner=()=>Math.min(.31*a,.38*b,chips[Math.floor(age()**2*7)]*(.7+.8*age()))
     const [tl,tr,br,bl]=[corner(),corner(),corner(),corner()]
     const outline=[[-a+bl,-b],[a-br,-b],[a,-b+br],[a,b-tr],[a-tr,b],[-a+tl,b],[-a,b-tl],[-a,-b+bl]]
     const pt=(u,v,e)=>[centre+u,y+v,z-v*rake+e]
     const front=outline.map(([u,v])=>pt(u*(1-joint/a),v*(1-joint/b),depth+age()*.003))
     const back=outline.map(([u,v])=>pt(u,v,-.006))
     const uv=[age()*8,age()*8]
     tone.set(c??stone()).lerp(new T.Color(0xcbbb9d),c ? .13 : .52)
     const bri=.855+.127*age()+.058*Math.sin(x*1.03+y*.55)
     q.tint(tone,bri,...uv)
     const m=pt((age()-.5)*a*.6,(age()-.5)*b*.58,depth+.002)
     for(let k=0;k<8;k++){
       const j=(k+1)%8
       // A continuous metric projection keeps the grain intact on the
       // eight triangles of a single face.
       q.triangle(front[k],front[j],m,centre,y,uv)
       q.face(back[k],back[j],front[j],front[k],.86)
     }
     x+=width
   }
 }
 // The platform has sloping faces between horizontal courses. Each riser
 // of the main stair is a row of individual stone faces.
 for(const [lo,hi,a,b] of [[-.01,2.18,0,.46],[2.18,4.46,.7,1.15],[4.46,6.75,1.43,1.92]]){
   box(0,(lo+hi)/2,0,122-2*b,hi-lo,32-2*b,grey)
   box(0,hi-.086,0,122-2*b+.18,.172,32-2*b+.18,sand)
   const h=(hi-lo-.168)/6
   for(let s=0;s<4;s++){
     q.turn(s)
     for(let i=0;i<6;i++){
       const off=a+(b-a)*(i+.5)/6
       const w=(s%2?16:61)-off,z=(s%2?61:16)-off
       course(-w,w,lo+(i+.5)*h,z,h,.768,undefined,(b-a)/(6*h),.077)
     }
   }
 }
 box(0,6.853,0,118.3,.294,28.32,0xd1be9f,'plaster')
 q.turn(0)
 for(let i=0;i<32;i++){
   const h=7*(i+1)/32,z=22.75-.275*i
   box(0,h/2-.004,z-.143,39,h+.008,.307,sand)
   course(-19.5,19.5,h-7/64,z,7/32,.948,undefined,0,.042)
 }
 // The centre and both wings stand on a low continuous bench. Clusters of
 // narrow round shafts interrupt the square courses just below the tread.
 box(0,7.274,0,98.56,.548,12.52,russet)
 box(0,7.472,0,98.93,.16,12.79,grey)
 for(let s=0;s<4;s++){
   q.turn(s)
   const w=s%2?6.33:49.36,z=s%2?49.26:6.25
   const n=Math.round(w/1.67)
   for(let i=0;i<n;i++){
     const x=w*((i+.5)*2/n-1),a=w/n
     course(x-a,x-.276,7.204,z,.389,.52)
     course(x+.276,x+a,7.204,z,.389,.52)
     for(let k=-1;k<=1;k++){
       const p=new T.CylinderGeometry(.093,.093,.396,18)
       p.translate(x+.18*k,7.193,z+.013).rotateY(s*Math.PI/2)
       root.add(new T.Mesh(p,mat('stone',stone(),2.45)))
     }
   }
 }
 q.finish()
 // Lower wall. The insides of the doorways have depth, recessed timber
 // lintels and a shaded rear wall. The inner rooms are outside the model.
 function wall(l,r,z,doors){
   let start=l
   for(const [x,w] of [...doors,[r,0]]){
     const end=x-w/2
     if(end>start)for(let j=0;j<7;j++){
       const h=2.6/7
       course(start,end,7.55+(j+.5)*h,z,h,.584)
     }
     start=x+w/2
   }
 }
 function door(x,w,side){
   for(const k of [-1,1]){
     if(!side)box(x+k*(w/2+.242),8.845,5.205,.484,2.59,1.514,grey)
     else box(side*48.25,8.845,k*(w/2+.242),1.446,2.59,.484,grey)
   }
   if(!side)box(x,10.005,5.255,w+.085,.289,1.445,0x89674b,'wood')
   else box(side*48.27,10.005,0,1.46,.289,w+.085,0x89674b,'wood')
 }
 // Each mask is assembled from separate stones. The nose projects beyond
 // the rectangular eye surrounds and the smaller stones of the jaw.
 function mask(x,y,z,k=1){
   const b=(u,v,w,h,t,c)=>block(x+u*k,y+v*k,z+.052,w*k,h*k,t*k,c)
   b(0,0,.73,.69,.146,sand)
   for(const s of [-1,1]){
     b(.18*s,.154,.295,.168,.227,pale)
     b(.18*s,.139,.135,.071,.257,russet)
     b(.303*s,-.049,.104,.173,.244,honey)
     b(.168*s,-.157,.157,.107,.196,pale)
     b(.118*s,-.251,.105,.09,.2,honey)
   }
   b(0,.051,.146,.35,.337,grey)
   b(0,-.096,.18,.174,.488,sand)
   b(0,-.205,.192,.128,.534,stone())
 }
 // The meanders alternate orientation on either side of the central line.
 function spiral(x,y,z,s,v,k=1){
   const p=[[-.73,.77],[.77,.77],[.77,-.78],[-.77,-.78],[-.77,.396],[.388,.396],[.388,-.395],[-.386,-.395],[-.386,.014],[.073,.014]]
   for(let i=1;i<p.length;i++){
     const [a,b]=p[i-1],[A,B]=p[i]
     block(x+s*(a+A)*.5*k,y+v*(B+b)*.5*k,z+.078,(Math.abs(A-a)+.175)*k,(Math.abs(B-b)+.177)*k,.178,rand()<.6?pale:honey)
   }
 }
 // Narrow bars cross on the backing plane, leaving a diamond grid. Relief
 // above the central portal projects ahead of the masks and lattice.
 function lattice(l,r,z){
   const n=Math.round((r-l)/.47),w=(r-l)/n
   for(let j=0;j<8;j++)for(let i=0;i<n;i++){
     const x=l+(i+.5)*w,y=10.75+(j+.5)*3.5/8
     for(const s of [-1,1])block(x,y,z,.544,.107,.088+(s+1)*.009,stone(),s*.756)
   }
 }
 function court(x,z,k){
   const b=(u,v,w,h,d,c,a=0)=>block(x+u*k,10.75+v*k,z+.139,w*k,h*k,d*k,c,a)
   // Tiered bars behind the principal figure.
   for(let i=0;i<7;i++){
     const w=1.7+i*.31
     b(0,.58+i*.287,w,.246,.249,sand)
     for(const s of [-1,1]){
       b(w/2*s,.58+i*.287,.343,.255,.329,pale)
       b((w/2+.069)*s,.601+i*.287,.134,.118,.356,russet)
     }
   }
   for(let i=-9;i<=9;i++){
     const a=i*.129
     b(Math.sin(a)*.953,1.47+Math.cos(a)*1.126,.119,1.467,.465,i%3?pale:grey,-a)
     b(Math.sin(a)*.718,1.47+Math.cos(a)*.944,.162,.59,.515,sand,-a)
   }
   b(0,.409,1.512,.211,.46,honey)
   b(0,1.045,.731,.813,.591,grey)
   b(0,1.58,.367,.415,.731,sand)
   b(0,1.836,.698,.17,.761,pale)
   for(const s of [-1,1]){
     b(s*.213,1.354,.516,.186,.701,pale,s*.399)
     b(s*.483,1.08,.217,.636,.684,sand,s*.295)
     b(s*.331,.643,.846,.244,.757,honey,s*.176)
   }
 }
 function sculpt(l,r,z,centre=false){
   // At the base and crown, a square fillet separates two bevelled bands.
   for(const [y,h,d,c] of [[10.233,.167,.201,grey],[10.447,.264,.388,pale],[10.666,.17,.191,sand],
     [14.34,.18,.22,grey],[14.59,.331,.372,sand],[14.826,.158,.242,honey]]){
     course(l-.083,r+.083,y,z,h,.936,c,0,d)
   }
   const n=Math.round((r-l)/.287)
   for(let i=0;i<n;i++){
     const x=l+(i+.5)*(r-l)/n
     block(x,14.601+.065*Math.sin(Math.PI*.5*i),z+.312,(r-l)/n+.061,.115,.13,pale,.323*Math.cos(Math.PI*.5*i))
   }
   for(let i=0;i<2;i++)course(l,r,15.166+i*.55,z+.077,.553,.721,i?grey:stone(),-.118,.07)
   lattice(l,r,z)
   for(const x of [l+.34,r-.34])for(let i=0;i<5;i++)mask(x,11.1+i*.7,z,.988)
   const half=(r-l)/2,mid=(r+l)/2
   for(const s of [-1,1]){
     for(let i=0;(i*3.976+2.827)<half;i++){
       const x=mid+s*(2.16+i*3.976)
       for(const j of [-1,1])spiral(x,12.5+j*.865,z,s*(i%2?1:-1),j)
     }
     for(let i=0;i<Math.floor(half/.732)-1;i++){
       const j=Math.abs(4-(i+2)%8)
       if(centre&&i<3)continue
       mask(mid+s*(i+.55)*.732,11.1+.7*j,z+.155,.967)
     }
   }
   if(centre)court(0,z,1)
 }
 const sections=[[-49,-33.1,[-45,-37.65]],[-27.5,27.5,[-21.5,-13.22,-5.46,0,5.46,13.22,21.5]],[33.1,49,[37.65,45]]]
 for(const [l,r,openings] of sections){
   const doors=openings.map(x=>[x,x?1.785:3.673])
   const x=(l+r)/2,w=r-l
   box(x,11.06,0,w-4.09,7,6.98,0x685344)
   box(x,8.839,-4.457,w-.94,2.62,2.996,grey)
   for(const e of [l,r]){
     const s=e===l?1:-1
     if(Math.abs(e)===49)for(const k of [-1,1])box(e+s*.415,8.844,k*3.43,.8,2.59,5.066,grey)
     else box(e+s*.435,8.844,0,.84,2.59,11.949,grey)
   }
   let start=l
   for(const [xt,dw] of [...doors,[r,0]]){
     const end=xt-dw/2
     box((start+end)/2,8.844,5.332,end-start,2.59,1.273,grey)
     start=xt+dw/2
   }
   box(x,13.028,0,w,5.775,12,0xa59275)
   box(x,15.92,0,w+.517,.16,12.517,0xb6a58c,'plaster')
   q.turn(0);wall(l,r,5.986,doors);sculpt(l,r,6,x===0)
   for(const [dx,dw] of doors)door(dx,dw)
   q.finish()
   q.turn(2);wall(-r,-l,5.99,[]);sculpt(-r,-l,6)
   q.finish()
   for(const s of [-1,1]){
     const z=s===1?r:-l,end=z===49
     q.turn(s===1?1:3)
     wall(-6,6,z-.012,end?[[0,1.76]]:[])
     sculpt(-6,6,z)
     if(end)door(0,1.76,s)
   }
   q.finish()
 }
 // Corbelled passages, later divided at the middle. The inside faces
 // advance course by course until only a narrow strip remains at the crown.
 for(const s of [-1,1]){
   const x=s*30.3
   box(x,11.13,0,5.64,7.199,.614,sand)
   box(x,14.86,0,5.69,1.181,9.422,sand)
   box(x,15.469,0,5.69,.083,9.65,grey)
   for(let i=0;i<18;i++){
     const a=.544+Math.max(0,i-5)*.173,h=6.74/18
     for(const t of [-1,1])box(x+t*(2.826-.5*a),7.55+(i+.5)*h,0,a+.053,h+.003,9.431,stone())
   }
   for(const t of [-1,1]){
     box(x+t*1.47,8.695,4.295,1.95,2.29,1.048,stone())
     box(x+t*1.47,8.695,-4.295,1.95,2.29,1.048,grey)
   }
   for(const t of [-1,1]){
     q.turn(t===1?0:2)
     const mid=x*t
     course(mid-2.794,mid+2.794,14.585,4.68,.336,.71,pale,0,.235)
     for(const k of [-1,1]){
       const dx=mid+k*1.409
       for(let i=0;i<6;i++)course(dx-.956,dx+.956,7.745+i*.381,4.819,.38,.586)
       spiral(mid+k*2.036,13.316,4.654,k,1,.886)
       spiral(mid+k*2.301,11.69,4.654,k,-1,.51)
     }
   }
 }
 q.finish()
 return root
}
