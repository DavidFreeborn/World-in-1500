import * as T from 'three'
import {atelier} from './carving.js'
import {relief} from './relief.js'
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
     const uv=[Math.floor(age()*12)*.5,Math.floor(age()*12)*.5]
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
 // A five-piece stack along each corner. The eye surrounds, squared
 // scrolls and lower jaw lie on a different plane from the hooked nose.
 const art=atelier(mat,1712),stonework=art.material('stone',1.77)
 let direction=0
 function mask(x,y,z,k=1){
   art.local(direction*Math.PI/2,0,0,0,()=>art.local(0,x,y,z,()=>{
     const detail=direction===0,seed=age()*30
     const {line,boss,ring,carve}=relief(art.grid,stonework(stone()),0,0,0,.758*k,.741*k,
       detail?39:18,detail?36:17,.143,seed)
     for(const s of [-1,1]){
       boss(s*.165,.092,.166,.214,.144,.022,0,3.4)
       boss(.369*s,.26,.089,.168,.151,.04,0,4.8)
       line([[s*.061,.27],[s*.165,.294],[s*.236,.259],[s*.297,.18]],.035,.183,.044)
       ring(.153*s,.117,.108,.077,.184,.038,.027)
       boss(s*.163,.101,.052,.046,.172,.033)
       line([[s*.29,.32],[s*.407,.32],[s*.402,.232],[s*.364,.226]],.027,.188,.03)
       line([[s*.086,-.064],[s*.222,-.104],[s*.267,-.201],[s*.269,-.255]],.038,.158,.053)
       boss(s*.335,-.156,.109,.193,.123,.054,0,4.7)
       ring(s*.337,-.135,.068,.091,.169,.03,.026)
       boss(s*.342,-.128,.03,.041,.162,.026)
       line([[s*.426,-.294],[s*.346,-.298],[s*.331,-.364],[s*.383,-.369]],.022,.156,.047)
       line([[s*.28,-.245],[s*.157,-.287],[0,-.251]],.041,.164,.046)
       for(let i=0;i<3;i++)boss(s*(.042+i*.069),-.307,.03,.058,.154,.037,0,3.6)
       line([[0,-.377],[s*.112,-.364],[s*.264,-.396]],.038,.131,.042)
     }
     boss(0,.257,.066,.14,.183,.047,0,3)
     for(let j=-1;j<=1;j++)line([[j*.031,.374],[j*.035,.428]],.023,.189,.067)
     carve(.0048,-.164)
     // The projecting block turns out and up. Some tips are worn short.
     const broken=age()>.81
     const n=detail?15:9,h=detail?15:8
     art.grid(stonework(age()>.34?0xd4c5ac:0xc4b79c),n,h,(u,t)=>{
       const a=t*Math.PI*(broken?.763:1.186),f=2*Math.PI*u
       const r=(.089-.014*t)*(1+.115*Math.sin(f*4+.76*a))*(1-t**18)
       const x=r*Math.cos(f)*(1+.08*Math.sin(12*t+3*f)),dy=-.129*Math.sin(a)+.053
       const z=.168+.12*(1-Math.cos(a))
       return [x*k,dy*k+r*Math.sin(a)*Math.sin(f),z+r*Math.cos(a)*Math.sin(f),
         .974+.071*Math.sin(5*a+seed)-.082*Math.sin(3*f)]
     },.49,.52)
   }))
 }
 // The meanders alternate orientation on either side of the central line.
 function spiral(x,y,z,s,v,k=1){
   // The meander sits on its own recessed bed in front of the lattice.
   block(x,y,z+.043,1.658*k,1.655*k,.126,0xab9c89)
   const p=[[-.73,.77],[.77,.77],[.77,-.78],[-.77,-.78],[-.77,.396],[.388,.396],[.388,-.395],[-.386,-.395],[-.386,.014],[.073,.014]]
   for(let i=1;i<p.length;i++){
     const [a,b]=p[i-1],[A,B]=p[i]
     block(x+s*(a+A)*.5*k,y+v*(B+b)*.5*k,z+.096,(Math.abs(A-a)+.175)*k,(Math.abs(B-b)+.177)*k,.136+.043*age(),rand()<.6?pale:0xc4b796,.014*(age()-.5),0,.006+.014*age())
   }
 }
 // Narrow bars cross on the backing plane, leaving a diamond grid. Relief
 // above the central portal projects ahead of the masks and lattice.
 function lattice(l,r,z){
   const n=Math.round((r-l)/.493),w=(r-l)/n,h=.438
   art.local(direction*Math.PI/2,0,0,0,()=>{
     for(let j=0;j<15;j++){
       const count=n+(j%2)
       for(let i=0;i<count;i++){
         const x=l+(i+(j%2?0:.5))*w,y=10.971+j*3.058/14
         const front=.123+.026*age(),d=.274+.066*age()
         // Pierced diamond blocks share an edge on the diagonal. The
         // upright faces of the openings recede to the backing stones.
         art.grid(stonework(stone(),.83+.143*age()),4,2,(u,v)=>{
           const dx=Math.cos(Math.PI*2*u),dy=Math.sin(Math.PI*2*u)
           const t=v===0?.494:v===.5?d:d-.028
           return [Math.max(l,Math.min(r,x+dx*w*t)),y+dy*h*t,
             z+(v===0?.092:v===.5?front:-.009),v===1?.513:v===.5?1:.916]
         },.74,.14)
       }
     }
   })
 }
 function court(x,z){
   // A seated person, flanked by the two ends of the serpent throne.
   // Incised bands, stepped framing and superposed plumes share a backing.
   const {line,boss,ring,carve}=relief(art.grid,stonework(0xdac39b),x,12.5,z+.167,4.37,3.49,238,212,.031,17)
   for(const s of [-1,1]){
     for(let i=0;i<6;i++){
       const y=i*.081-.258,w=.23+i*.039
       line([[s*.098,y],[s*w,y+.014]],.028,.075,.072)
       line([[s*.14,y+.011],[s*w,y+.023]],.009,.146,.046)
       boss(s*w,y,.044,.035,.101,.095,0,7)
       boss(s*w,y,.022,.015,.192,.043,0,6)
     }
     const arc=[]
     for(let i=0;i<=20;i++){
       const a=.5*Math.PI*i/20
       arc.push([s*.176*Math.sin(a)**.785,-.201-.148*Math.cos(a)**.593])
     }
     line(arc,.047,.215,.132)
     line(arc,.013,.332,.054)
     for(let j=0;j<5;j++)boss(s*(.029+j*.027),-.343,.012,.015,.387,.025)
     boss(.217*s,-.225,.046,.063,.274,.143,.44*s,3.5)
     ring(.225*s,-.201,.018,.014,.394,.026,.008)
     line([[.211*s,-.24],[.273*s,-.239],[.29*s,-.208]],.013,.377,.041)
     for(let j=0;j<8;j++){
       const y=.177+.03*j
       line([[s*.026,y],[s*(.136+.008*j),y+.011]],.019,.135,.095)
       line([[s*.046,y+.001],[s*(.132+.008*j),y+.01]],.008,.217,.047)
     }
     // Plumes fan from the headdress, with rows of short coverts below.
     for(let j=0;j<12;j++){
       const a=.075+.115*j
       const p=(t,w)=>[s*t*.87*Math.sin(a),.113+t*Math.cos(a),w]
       line([p(.073,.48),p(.206,1),p(.308,.82),p(.353,.19)],.022,.182,.07)
       line([p(.079,.54),p(.196,.89),p(.327,.31)],.0064,.26,.043)
       line([p(.039,.68),p(.105,.96),p(.178,.23)],.018,.252,.094)
     }
   }
   boss(0,-.082,.104,.139,.281,.177,0,2.42)
   for(const s of [-1,1]){
     line([[s*.076,.006,.93],[s*.119,-.091,1],[s*.111,-.134,.815]],.032,.314,.139)
     line([[s*.115,-.138,.81],[s*.057,-.169,.732],[s*.028,-.158,.69]],.031,.406,.098)
     line([[s*.018,-.182],[s*.102,-.21],[s*.142,-.217]],.047,.319,.159)
     line([[s*.142,-.226],[s*.098,-.197],[s*.023,-.205]],.031,.413,.098)
     ring(.092*s,-.046,.012,.016,.457,.057,.006)
     for(let j=0;j<4;j++)line([[s*(.026+.01*j),-.163],[s*(.023+.009*j),-.178]],.004,.499,.022)
   }
   for(let j=0;j<3;j++)line([[-.083,-.113+.022*j],[0,-.124+.022*j],[.083,-.113+.022*j]],.009,.426,.057)
   ring(0,-.101,.019,.023,.481,.039,.009)
   boss(0,.048,.049,.086,.433,.143,0,2.8)
   for(const s of [-1,1]){
     ring(s*.051,.024,.011,.02,.456,.054,.008)
     line([[s*.009,.061],[s*.026,.065],[s*.044,.057]],.008,.554,.04)
     line([[s*.012,.049],[s*.03,.043]],.005,.566,.02)
   }
   line([[0,.072,.51],[0,.039,1]],.011,.556,.052)
   line([[-.014,.018],[0,.022],[.014,.018]],.005,.526,.049)
   for(let i=0;i<3;i++)line([[-.075,.1+.021*i],[0,.104+.022*i],[.075,.1+.021*i]],.01,.533,.055)
   ring(0,.145,.028,.035,.521,.052,.009)
   carve(.011,-.15)
 }
 function sculpt(l,r,z,centre=false,side=0){
   direction=side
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
   for(const x of [l+.34,r-.34])for(let i=0;i<5;i++)mask(x,11.1+i*.7,z+.121,.988)
   const half=(r-l)/2,mid=(r+l)/2
   for(const s of [-1,1]){
     for(let i=0;(i*3.976+2.827)<half;i++){
       const x=mid+s*(2.16+i*3.976)
       for(const j of [-1,1])spiral(x,12.5+j*.865,z,s*(i%2?1:-1),j)
     }
     for(let i=0;i<Math.floor(half/.732)-1;i++){
       const j=Math.abs(4-(i+2)%8)
       if(centre&&i<3)continue
       mask(mid+s*(i+.55)*.732,11.1+.7*j,z+.208,.967)
     }
   }
   if(centre)court(0,z)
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
   q.turn(2);wall(-r,-l,5.99,[]);sculpt(-r,-l,6,false,2)
   q.finish()
   for(const s of [-1,1]){
     const z=s===1?r:-l,end=z===49
     q.turn(s===1?1:3)
     wall(-6,6,z-.012,end?[[0,1.76]]:[])
     sculpt(-6,6,z,false,s===1?1:3)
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
 root.add(art.finish())
 return root
}
