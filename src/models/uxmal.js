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
 // Only sheltered cuts retain patches of wash in this reconstruction.
 // Use metric coordinates for the losses, including on turned surfaces.
 function vestiges(c,j,x,y,d){
   const patch=Math.sin(13*x-14*y+5*d)+.73*Math.cos(x*27+y*33)+.36*Math.sin(91*x-69*y)
   const red=Math.min(.937,Math.max(0,.842*patch-.591))
   c[j]*=1-.251*red
   c[j+1]*=1-.798*red
   c[j+2]*=1-.841*red
 }
 const art=atelier(mat,1712),stonework=art.material('stone',1.77)
 let direction=0
 function mask(x,y,z,k=1){
   art.local(direction*Math.PI/2,0,0,0,()=>art.local(0,x,y,z,()=>{
     const detail=direction===0&&(Math.abs(x)<16.84||Math.abs(x)>47.16),seed=age()*30,shade=stonework(stone())
     const first=shade.data.p.length
     const depth=.107+.013*age()
     const {line,stamp,carve}=relief(art.grid,shade,0,0,0,.742*k,.701*k,
       detail?32:19,18,depth,seed)
     carve(.0057,-.14)
     // Pieces are set in vertical strips, with separate tenoned stone
     // blocks framing the circular ear openings and each hooded eye.
     const slab=(x,y,w,h,z,e=6,a=0)=>stamp(x,y,w,h,
       detail?[[1,.074,.602],[.985,z-.02,.835],[.857,z],[0,z+.002]]:
       [[1,.074,.602],[.894,z],[0,z+.002]],a,e,1,detail?11:6)
     const hollow=(x,y,w,h,z,outer,inner)=>{
       stamp(x,y,w,h,[[1,.104,.723],[.94,z-.012],[.87,z],[.56,z+.001],
         [.475,z-.012,.859],[.43,inner,.397],[0,inner,.311]],0,outer,1,detail?15:7)
     }
     for(const s of [-1,1]){
       const x=s*.351
       slab(x,.219,.123,.238,.148)
       slab(x,-.253,.126,.194,.135)
       // A raised quadrangular boss with the characteristic dark socket.
       hollow(x,-.045,.121,.151,.217,7.6,.142)
       const eyeX=s*.137
       slab(eyeX,-.062,.136,.292,.143,5)
       slab(eyeX,.122,.123,.085,.193,2.44)
       if(detail){
         stamp(eyeX,.144,.061,.042,[[1,.171],[.943,.208],[.668,.222],[.493,.207,.62],[.302,.201,.48],[0,.214,.86]],s*.061,2.417,1,14)
         line([[s*.029,.138],[s*.079,.181],[s*.172,.182],[s*.215,.164]],.014,.193,.035)
       }
       line([[s*.059,.176],[s*.081,.113],[s*.169,.099],[s*.213,.139],[s*.211,.179]],.021,.155,.056)
       line([[s*.041,.197],[s*.116,.235],[s*.222,.208],[s*.263,.163]],.055,.186,.071)
       slab(s*.169,.321,.167,.091,.208,5.5,.093*s)
       if(detail){
         // A band of layered, stepped scrolls abuts the projecting boss.
         line([[s*.202,.147],[s*.235,.182],[s*.254,.241],[s*.318,.292],
           [s*.371,.278],[s*.397,.233],[s*.389,.182],[s*.329,.169],[s*.324,.208],[s*.359,.215]],.017,.174,.032)
         line([[s*.261,-.172],[s*.254,-.253],[s*.348,-.293],[s*.367,-.339],[s*.318,-.391],[s*.282,-.364]],.018,.159,.044)
         for(let j=0;j<4;j++){
           const x=s*(.069+.057*j)
           line([[x,.302,.691],[x+s*.002,.361]],.012,.193,.042)
         }
         line([[s*.063,-.129],[s*.129,-.162],[s*.254,-.152]],.015,.153,.039)
       }
       slab(s*.131,-.272,.133,.101,.164,6.14,.091*s)
       for(let i=0;i<(detail?3:1);i++)slab(s*(.053+.077*i),-.253,.029,.067,.187,4)
       line([[0,-.391],[s*.14,-.396],[s*.234,-.379],[s*.289,-.338]],.042,.168,.041)
     }
     slab(0,.063,.079,.289,.202)
     if(detail)for(let j=-1;j<=1;j++)slab(j*.042,.395,.02,.061,.241)
     // A squared tenon becomes two bevelled planes along either side
     // of the hook. Some ends have lost just their tips, others break
     // below the turn. The profile varies from stone to stone.
     const broken=age(),tilt=age(),bend=age(),height=.117+.036*tilt
     const n=detail?24:10,h=detail?21:9
     const power=(a,e)=>Math.sign(a)*Math.abs(a)**e
     const arc=broken>.937?.491:broken>.726?.764:1.022+.221*bend
     art.grid(stonework(age()>.56?0xcfc0a8:0xc1b395),n,h,(u,t,i,j)=>{
       const a=-.192+t*Math.PI*arc,f=2*Math.PI*u
       const wear=.0021*Math.sin(7*f+seed+59*t)+.0027*Math.cos(16*t-3*f)
       const bare=broken>.726
       const finish=bare?(j===h?0:1):Math.min(1,10*(1-t))**.53
       const r=(.071+.016*Math.cos(a*1.71)+wear)*finish
       const ridge=.0032*Math.sin(8*f)*Math.sin(4*f)
       const x=(r+ridge*finish)*power(Math.cos(f),.416),q=r*power(Math.sin(f),.432)
       const dz=.18+(.119+.026*bend)*(1-Math.cos(a)),dy=.038-height*Math.sin(a)
       const chip=bare&&j===h-1?.011*Math.sin(f*3+seed):0
       return [x*k,dy*k+(q+chip)*Math.sin(a),dz+(q+chip)*Math.cos(a),.984+wear*11+.077*Math.sin(a)-.058*Math.sin(4*f)]
     },.461,.557)
     const {p,colour}=shade.data
     for(let j=first;j<p.length;j+=3){
       const d=(direction%2?Math.abs(p[j]):Math.abs(p[j+2]))-z
       if(d<.233)vestiges(colour,j,p[j]+p[j+2],p[j+1],d)
     }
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
   const mid=(l+r)*.5,half=(r-l)*.5
   art.local(direction*Math.PI/2,0,0,0,()=>{
     for(let j=0;j<15;j++){
       const count=n+(j%2)
       for(let i=0;i<count;i++){
         const x=l+(i+(j%2?0:.5))*w,y=10.971+j*3.058/14
         const front=.123+.026*age(),d=.274+.066*age()
         // Skip lattice pieces entirely buried behind the stepped fret
         // blocks and the central sculpture. Keep the visible perimeter.
         const iBar=Math.round((Math.abs(x-mid)-2.16)/3.976)
         const dx=Math.abs(x-mid)-2.16-iBar*3.976
         const fret=iBar>=0&&iBar*3.976+2.827<half&&Math.abs(dx)<.521&&Math.abs(Math.abs(y-12.5)-.865)<.516
         const panel=direction===0&&Math.abs(mid)<.01&&Math.abs(x)<1.837&&Math.abs(y-12.5)<1.461
         if(fret||panel)continue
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
   const reliefStone=stonework(0xd1bb99),start=reliefStone.data.p.length
   const {line,boss,ring,stamp,carve}=relief(art.grid,reliefStone,x,12.5,z+.167,4.37,3.49,238,212,.031,17)
   for(const s of [-1,1]){
     for(let i=0;i<7;i++){
       const y=i*.079-.323,w=.211+i*.04
       line([[s*.098,y],[s*w,y+.014]],.028,.075,.072)
       line([[s*.14,y+.011],[s*w,y+.023]],.009,.146,.046)
       boss(s*w,y,.044,.035,.101,.095,0,7)
       boss(s*w,y,.022,.015,.192,.043,0,6)
       stamp(s*(w+.008),y+.005,.015,.013,[[1,.149],[.867,.224],[.712,.237],[.413,.239],[.311,.218,.59],[0,.213,.431]],0,3.6,1,14)
       line([[s*(w-.015),y-.018],[s*(w+.024),y-.022],[s*(w+.036),y-.006]],.0033,.197,.022)
     }
     const arc=[]
     for(let i=0;i<=20;i++){
       const a=.5*Math.PI*i/20
       arc.push([s*.176*Math.sin(a)**.785,-.201-.148*Math.cos(a)**.593])
     }
     line(arc,.047,.215,.132)
     line(arc,.013,.332,.054)
     for(let j=0;j<5;j++)boss(s*(.018+j*.027),-.343+j*j*.0013,.012,.015,.387,.025)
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
       const a=.049+.107*j
       const p=(t,w)=>[s*t*.87*Math.sin(a),.113+t*Math.cos(a),w]
       line([p(.073,.48),p(.206,1),p(.308,.82),p(.353,.19)],.022,.182,.07)
       line([p(.079,.54),p(.196,.89),p(.327,.31)],.0064,.26,.043)
       line([p(.039,.68),p(.105,.96),p(.178,.23)],.018,.252,.094)
       line([p(.066,.27),p(.168,.41)],.0055,.312,.043)
     }
   }
   boss(0,-.263,.122,.063,.214,.147,0,3.82)
   boss(0,-.082,.104,.139,.281,.177,0,2.42)
   for(const s of [-1,1]){
     line([[s*.076,.006,.93],[s*.119,-.091,1],[s*.111,-.134,.815]],.032,.314,.139)
     line([[s*.115,-.138,.81],[s*.057,-.169,.732],[s*.028,-.158,.69]],.031,.406,.098)
     line([[s*.018,-.182],[s*.102,-.21],[s*.142,-.217]],.047,.319,.159)
     line([[s*.142,-.226],[s*.098,-.197],[s*.023,-.205]],.031,.413,.098)
     ring(.092*s,-.046,.012,.016,.457,.057,.006)
     for(let j=0;j<4;j++)line([[s*(.026+.01*j),-.163],[s*(.023+.009*j),-.178]],.004,.499,.022)
   }
      // The broad collar has parallel bands and a round medallion with
   // interlacing strips. The surviving belt has a miniature inverted head.
   for(let j=0;j<3;j++){
     const y=-.101+.021*j
     line([[-.105,y+.037,.39],[-.073,y+.008],[0,y-.009],[.073,y+.008],[.105,y+.037,.39]],.008,.431,.052)
   }
   const medal=(y,scale,depth)=>{
     stamp(0,y,.031*scale,.037*scale,[[1,.31],[.99,depth-.012],[.933,depth],[.739,depth],
       [.669,depth-.027],[.56,depth-.023],[0,depth-.022]],0,2,1,30)
     for(const k of [-2,-1,0,1,2]){
       const v=k*.006*scale,d=Math.sqrt(.019**2*scale*scale-v*v)
       line([[v,y-d],[v,y+d]],.00235*scale,depth-.015,.011)
       for(let i=0;i<3;i++){
         const x=d*(i-1)*.632
         const bump=(k+i)%2?.006:.014
         line([[x-.312*d,y+v],[x+.312*d,y+v]],.00243*scale,depth-.013,bump)
       }
     }
   }
   medal(-.082,1,.529)
   for(const h of [-.134,-.141,-.152])line([[-.086,h+.006],[0,h],[.086,h+.006]],.0027,.452,.031)
   stamp(0,-.151,.023,.027,[[1,.321],[.947,.488],[.726,.514],[0,.521]],0,3.12)
   for(const s of [-1,1]){
     line([[s*.003,-.155],[s*.011,-.16],[s*.016,-.155]],.0027,.502,.019)
     ring(s*.053,.029,.012,.015,.433,.082,.0053)
     ring(s*.052,.016,.006,.008,.454,.052,.0032)
     for(let i=0;i<4;i++){
       const dx=i*.009
       line([[s*(.117-dx),-.093-.012*i,.52],[s*(.103-dx),-.106-.012*i]],.005,.442,.029,.99)
     }
   }
   line([[0,-.158],[0,-.145]],.0035,.505,.029)
   // The original head has gone. This profile is an interpretation. The
   // cheeks, lower jaw, brow and plane of the forehead have distinct slopes.
   const head=[
     [-.026,.007,.447,.502],[-.021,.024,.432,.541],[-.014,.031,.426,.557],
     [.008,.039,.424,.56],[.033,.047,.419,.567],[.048,.047,.424,.566],
     [.059,.046,.426,.566],[.078,.044,.421,.582],[.093,.044,.42,.578],
     [.113,.04,.42,.565],[.134,.039,.416,.541],[.161,.025,.405,.491]
   ]
   const power=(a,e)=>Math.sign(a)*Math.abs(a)**e
   const half=stonework(0xd0bb9c)
   art.grid(half,80,52,(u,v)=>{
     const a=v*(head.length-1),i=Math.min(head.length-2,Math.floor(a))
     const [y,w,d,front]=head[i].map((p,j)=>p+(head[i+1][j]-p)*(a-i))
     const f=u*Math.PI*2,dx=w*power(Math.sin(f),.684)
     const g=.5+.5*power(Math.cos(f),.68)
     const arch=Math.exp(-(((Math.abs(dx)-.024)/.016)**2+((y-.051)/.011)**2))
     const weather=.0025*Math.sin(dx*462+y*157)+.0017*Math.cos(dx*142-y*348)
     return [x+dx*4.37,12.5+y*3.49,z+.167+d+(front-d)*g-g*arch*.019+weather,.972-.19*arch]
   },1.03,.585)
   for(const s of [-1,1]){
     line([[s*.005,.067,.52],[s*.021,.072],[s*.038,.064,.59]],.0046,.549,.036)
     stamp(s*.021,.051,.014,.0069,[[1,.517],[.972,.555],[.74,.564],[.687,.55,.67],[.492,.558],[0,.565,.87]],.109*s,1.56)
     line([[.009*s,.047,.38],[.02*s,.043],[.034*s,.046,.31]],.0028,.53,.032)
     line([[.006*s,.034,.74],[.011*s,.028]],.0039,.545,.042)
     line([[.008*s,.009,.88],[.016*s,.006,.29]],.0033,.551,.021)
   }
   art.grid(half,21,23,(u,v)=>{
     const k=u*2-1,t=1-v
     const width=.0057+.0042*(1-t)**2+.0067*t**4
     const y=.022+v*.068
     const h=.028+.054*t-.019*t**6
     return [x+k*4.37*width,12.5+(y+.008*k*k*t**3)*3.49,z+.706+h*(1-Math.abs(k)**2.5),.941+.045*v]
   },.144,.232)
   line([[-.016,.006,.14],[-.006,.011],[0,.009,.816],[.006,.011],[.016,.006,.14]],.0039,.548,.029)
   line([[-.013,.004,.22],[0,.0006],[.013,.004,.22]],.004,.546,.034)
   for(let i=0;i<3;i++)line([[-.072,.094+.017*i,.866],[0,.103+.018*i],[.072,.094+.017*i,.866]],.008,.527,.061)
   medal(.139,.84,.604)
   for(const s of [-1,1])for(let i=0;i<6;i++){
     const k=.009+i*.009
     line([[s*k,.102,.345],[s*k,.123-.026*k]],.0033,.568,.027)
   }
   carve(.009,-.15)
   // Metric projection on both faces and cut sides avoids radial streaks
   // across the large disc and the eyes of the sculpture.
   for(let j=start;j<reliefStone.data.p.length;j+=3){
     const {p,uv,colour}=reliefStone.data,u=p[j],v=p[j+1],d=p[j+2]-z
     uv[2*j/3]=u+.416*d;uv[2*j/3+1]=v+.327*d
     const wear=.236*Math.sin(12*u+3*v)+.131*Math.cos(48*u-34*v)+.134*Math.sin(121*u+63*v)
     if(d<.58)vestiges(colour,j,u,v,d)
     p[j+2]+=.013*wear-.016*Math.max(0,wear-.117)
     for(const i of [0,1,2])colour[j+i]*=.984+.223*wear
   }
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
