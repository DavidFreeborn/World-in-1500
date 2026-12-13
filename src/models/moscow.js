import {fittings} from './fittings.js'
// South (+z) faces Cathedral Square. The 4 by 3 module is read from
// pilaster centre to pilaster centre, independently of the projecting apses.
import {atelier,PI,sin,cos,abs,max,min,mix,tau,sqrt} from './carving.js'

export function build({mat}){
 const {material,grid,face,box,rect,lathe,local,around,orb,rod,rnd,finish}=atelier(mat,1479)
 const {pull}=fittings(grid,orb)
 const stone=material('stone',2.32),metal=material('bronze',1.24,{metalness:.488,roughness:.552}),gilt=material('bronze',1.6,{metalness:.45,roughness:.59})
 const glass=material('plain',1)(0x222929),trim=stone(0xf0e2c8),wall=stone(0xe6d4b8),lime=stone(0xf5eee1)
 const base=stone(0xc2b69e),ochre=stone(0xd4bd97),dark=stone(0x766451)
 const lead=metal(0x626865),iron=metal(0x443e36),bronze=metal(0x796345),gold=gilt(0xc5a264)
 const pitch=8.5,h=21.25
 // A band follows a continuous path up both jambs and over the round arch.
 function arch(m,x,y,z,r,d,b,t,n=20){
   function at(u,v,i){
     const a=PI*max(0,min(1,(u*(n+2)-1)/n)),R=r+d*v
     return [x+R*cos(a),i===0||i===n+2?b:y+R*sin(a),z+t*v]
   }
   grid(m,n+2,1,(u,v,i)=>at(u,1-v,i),r*PI+2*(y-b),Math.hypot(d,t))
 }
 function slit(x,b,y,z,r){
   rect(glass,x,(b+y)/2,z,2*r,y-b)
   arch(glass,x,y,z,0,r,y,0,10)
   arch(dark,x,y,z+.002,r,.083,b,.066,14)
   arch(trim,x,y,z+.068,r+.083,.088,b,-.054,14)
   box(trim,x,b-.04,z+.06,2*r+.39,.09,.22)
   for(let j=0;j<2;j++)rect(bronze,x+(j-.5)*r*.79,(b+y+r*.75)/2,z+.012,.026,y-b+r*.75)
   for(let i=b+.39;i<y+.01;i+=.42)rect(iron,x,i,z+.01,r*2,.041)
 }
 // The door leaves hinge nearly a metre behind the façade. Work out
 // from their plane to the outer roll. Each order has a solid return
 // against the next one and carries the corresponding archivolt.
 function door(principal){
   const sill=1.252,y=3.97,r=.993,t=.392,N=principal?92:72,z=-1.068
   const metalwork=metal(0x554734)
   const depth=i=>-.784+i*.314
   function arc(m,R,D,w,d,c=1){
     grid(m,N,1,(u,v)=>{
       const a=u*PI,q=R+(1-v)*w
       return [q*cos(a),y+q*sin(a),D+d*(1-v),mix(c,1,v)]
     },PI*R,Math.hypot(w,d))
   }
   function bead(m,R,Z,w){
     grid(m,N,8,(u,v)=>{
        const a=u*PI,b=v*tau,D=R+w*cos(b)
        return [D*cos(a),y+D*sin(a),Z+w*sin(b)]
     },PI*R,tau*w)
   }
   // A pair of plated leaves, a continuous head and sill, with the
   // plated edges seated below metal rebates. The ironwork is inferred.
   rect(iron,0,(y+sill)/2,z-.034,r*2+.02,y-sill+.02)
   arc(iron,0,z-.024,r+.005,0)
   for(const R of [.256,.308,.804,.886,.97])bead(bronze,R,z-.014,.015)
   arc(metalwork,.812,z-.016,.069,.012)
   for(let j=0;j<11;j++){
     const a=(j+.5)*PI/11
     orb(bronze,.591*cos(a),y+.591*sin(a),z-.019,.034,.034,.022,10,6)
     if(j){
       const t=j*PI/11
       rod(bronze,[.303*cos(t),y+.303*sin(t),z-.013],[.81*cos(t),y+.81*sin(t),z-.013],.014,.013,8)
     }
   }
   for(let j=0;j<21;j++){
     const a=(j+.5)*PI/21
     orb(bronze,.927*cos(a),y+.927*sin(a),z-.023,.023,.023,.018,9,6)
   }
   box(bronze,0,y,z+.012,2*r+.021,.068,.104)
   box(iron,0,y+.016,z+.062,2*r+.006,.017,.018)
   for(const k of [-1,1]){
     box(bronze,k*.5,(y+sill)*.5,z,.982,y-sill-.012,.066)
     const pitch=(y-sill-.091)/5
     for(let i=0;i<5;i++)for(let j=0;j<2;j++){
       const x=k*(.257+j*.483),Y=sill+.046+(i+.5)*pitch
       box(iron,x,Y,z+.044,.431,pitch-.054,.034)
       for(const a of [-1,1]){
         box(metalwork,x+.202*a,Y,z+.06,.017,pitch-.081,.019)
         box(metalwork,x,Y+(pitch-.078)*.5*a,z+.06,.406,.014,.021)
         for(const b of [-1,1])orb(bronze,x+.231*a,Y+(pitch-.029)*.5*b,z+.033,.016,.016,.012,9,6)
         for(const b of [-1,1])orb(bronze,x+.168*a,Y+(pitch-.169)*.5*b,z+.061,.012,.012,.008,9,5)
       }
       if(j===0&&i===1)pull(gilt(0x93794e),bronze,x,Y,z+.068,.111,principal?2:1)
     }
   }
   // The shell section changes continuously from a hollow through a
   // narrow fillet, convex roll and outer quirk to the next reveal.
   const shape=[[0,-.184],[.026,-.155],[.048,-.139],[.061,-.082],[.068,-.047],[.09,-.031],
     [.106,-.036],[.12,-.028],[.126,.009],[.143,.056],[.173,.092],[.21,.114],
     [.25,.121],[.29,.116],[.333,.092],[.368,.05],[.381,.01],[.381,-.014],[t,-.011]]
   for(let i=0;i<4;i++){
     const R=r+i*t,D=depth(i),start=i?depth(i-1)-.011:z-.063
     arc(wall,R,start,0,D+shape[0][1]-start,.86)
     // Physical arc length for the grain of the stone.
     const length=[0]
     for(let j=1;j<shape.length;j++)length.push(length[j-1]+Math.hypot(shape[j][0]-shape[j-1][0],shape[j][1]-shape[j-1][1]))
     const uv=trim.data.uv
     const first=uv.length
     grid(trim,N,shape.length-1,(u,v,b,j)=>{
       const [s,d]=shape[shape.length-1-j],q=R+s
       return [q*cos(u*PI),y+q*sin(u*PI),D+d,.996-.154*(d<-.01?1:0)]
     },PI*(R+.21),.55)
     for(let j=0;j<shape.length;j++)for(let n=0;n<=N;n++)uv[first+2*(j*(N+1)+n)+1]=length[shape.length-1-j]
     for(const k of [-1,1]){
       const x=k*(R+.249),m=i%2?lime:trim
       // Full-depth masonry behind the engaged shafts, carried up to
       // the curved returns. All stepped jambs run back into the wall.
       const back=-1.227,front=D-.069
       box(wall,k*(R+t/2),(y+sill)/2,(back+front)/2,t+.002,y-sill+.009,front-back)
       box(trim,k*(R+.071),2.465,D-.146,.139,2.461,.196)
       box(trim,k*(R+.214),1.334,D-.085,.407,.166,.384)
       lathe(m,x,D,[[.167,1.399],[.174,1.447],[.168,1.477],[.133,1.499],[.139,1.536],
         [.138,1.566],[.118,1.603],[.119,2.069],[.144,2.099],[.145,2.142],
         [.122,2.171],[.127,2.199]],22)
       // The fluted bolster is turned from one surface. Its convex ribs
       // merge into the neck rings at each end.
       grid(trim,42,10,(u,v)=>{
         const a=tau*u,b=sin(PI*v),q=.115+b*(.044+.021*cos(a*14))
         return [x+q*sin(a),2.182+v*.328,D+q*cos(a),1-.077*b*(1-cos(a*14))]
       },1,.34)
       lathe(m,x,D,[[.12,2.498],[.149,2.514],[.153,2.544],[.127,2.572],[.118,2.638],
         [.117,3.609],[.139,3.625],[.148,3.647],[.143,3.664],[.127,3.683],
         [.134,3.706],[.164,3.742],[.17,3.773]],24)
       // Stepped abaci bed each roll individually. They meet their
       // neighbours along the stepped seam rather than a bridging slab.
       const planes=[[3.759,.16],[3.796,.189],[3.824,.197],[3.841,.168],
         [3.867,.165],[3.909,.213],[3.933,.226],[3.949,.198],[3.974,.197]]
       for(let j=0;j<planes.length-1;j++){
         const [v,a]=planes[j],[w,b]=planes[j+1]
         box(j===3?base:trim,k*(R+t/2),(v+w)/2,D-.164,t+.001,w-v,.328+2*a,t+.001,.328+2*b)
       }
     }
   }
   arc(trim,r+4*t,depth(3)-.011,0,-.189)
   // Cut the staircase back to the threshold inside the reveal.
   const n=9
   for(let i=0;i<n;i++){
     const rise=sill/n,Y=(i+1)*rise,Z=3.294-.299*i,W=8.176-.161*i
     const block=stone(0xc8bba1,.954+.072*(i%3)/2)
     box(block,0,Y-rise*.5,(-1.25+Z)/2,W,rise,Z+1.25)
     for(let j=1;j<6;j++){
       const X=W*((j+(i%2)*.395)/6-.5)
       rect(dark,X,Y-rise*.5,Z+.0017,.005,rise)
     }
   }
 }
 function belt(w,bayDoor){
   for(const [y,d,t] of [[7.17,.115,.23],[7.35,.14,.16],[11.67,.112,.13],[11.82,.16,.22],[12.1,.31,.137],[12.32,.115,.25]]){
     if(bayDoor&&y<8)continue
     box(trim,0,y,t*.44,w,d,t*1.12)
   }
   const n=7,step=(w-1.83)/n
   for(let j=0;j<=n;j++){
     const x=(j-n/2)*step
     box(wall,x,9.376,.073,.12,3.367,.161)
     lathe(trim,x,.168,[[0,7.36],[.05,7.39],[.168,7.68],[.173,7.81],[.101,7.87],[.135,7.95],[.09,8.02],[.09,10.75],[.14,10.8],[.127,10.91],[.206,11.035],[.206,11.09],[0,11.09]],14)
     if(j===n)continue
     const X=x+step/2
     arch(base,X,11.08,.14,step*.327,.046,11.08,.143,12)
     arch(trim,X,11.08,.283,step*.327+.046,.071,11.08,-.106,12)
     arch(wall,X,11.08,.177,step*.327+.117,step*.173-.117,11.08,-.155,12)
     if(j===3)slit(X,bayDoor?7.537:8.09,10.72,.047,bayDoor?.264:.206)
   }
   for(let j=-13;j<=13;j++)box(ochre,j*.239,12.02,.155,.127,.165,.124)
 }
 function front(n,aisle){
   const isEast=aisle===1
   for(let i=0;i<n;i++){
     const x=(i+.5-n/2)*pitch
     const hasDoor=!isEast&&(n===3?i===1:i===(aisle===0?2:1))
     local(0,x,0,0,()=>{
       // A genuine opening through the face and its backing. The small
       // overlap at the arris is hidden under the outer archivolt.
       const jamb=2.493,spring=3.97,head=jamb+spring
       if(hasDoor){
         for(const k of [-1,1])box(base,k*(4.25+jamb)/2,head/2,-.731,4.25-jamb,head,1.462)
         box(base,0,(h+head)/2,-.731,pitch,h-head,1.462)
         grid(base,96,1,(u,v)=>[jamb*cos((1-u)*PI),mix(spring+jamb*sin(u*PI),head,v),0],jamb*2,jamb)
       }else box(base,0,h/2,-.731,pitch,h,1.462)
       for(let j=0;j<47;j++){
         const y=j*h/47
         for(let a=-4.25;a<4.24;){
           const b=min(a+.68+rnd()*.62,4.25)
           // Distinct stone courses with shallow raked joints.
           const col=stone(j<4?0xc4bba7:0xe8d7b8,.954+rnd()*.091)
           const z=.008+.009*rnd(),p=a+.005,q=b-.005
           const low=y+.006,high=y+h/47-.005
           if(hasDoor&&low<head&&q>-jamb&&p<jamb){
             const limit=sqrt(max(0,jamb*jamb-max(0,high-spring)**2))
             for(const k of [-1,1]){
               const start=max(limit,k<0?-q:p),end=k<0?-p:q
               if(end<=start)continue
               const width=end-start
               grid(col,high<=spring?1:10,1,(u,v)=>{
                 const X=mix(start,end,k>0?u:1-u)
                 const arch=X<jamb?spring+sqrt(jamb*jamb-X*X):low
                 return [k*X,mix(max(low,arch),high,v),z,.83+.17*v]
               },width,high-low,a,y)
             }
           }else face(col,[p,low,z,.83],[q,low,z,.83],[q,high,z],[p,high,z],a,y)
           a=b
         }
       }
       if(!isEast)belt(pitch,hasDoor)
       if(hasDoor)door(aisle===0)
       else if(!isEast){
         for(let j=0;j<4;j++)box(j===3?trim:base,0,[.28,.69,.913,1.04][j],.123,pitch,[.56,.26,.185,.08][j],[.47,.378,.326,.401][j])
       }
       // Semicircular zakomary, one to each vault.
       arch(wall,0,h,.012,0,4.25,h,0,112)
       let R=3.32,D=.022
       for(const [m,d,t] of [[base,.04,.131],[trim,.115,.04],[wall,.254,.01],[ochre,.014,.123],[trim,.184,.03],[base,.055,.107],[trim,.167,.052],[lead,.067,.103],[lead,.034,-.743]]){
         arch(m,0,h,D,R,d,h,t,112);R+=d;D+=t
       }
       for(let j=0;j<45;j++){
         const a=(j+.5)*PI/45
         const xy=(r,b)=>[r*cos(a+b),h+r*sin(a+b),.347]
         face(trim,xy(3.52,-.02),xy(3.727,-.02),xy(3.727,.02),xy(3.52,.02))
       }
       // The three east sills clear the high return of the apse roofs.
       slit(0,isEast?16.657:hasDoor?17.742:15.883,21.997,.042,.353)
     })
   }
   for(let i=0;i<=n;i++){
     const x=(i-n/2)*pitch
     box(trim,x,10.47,.175,1.45,20.94,.43)
     for(const [y,t,d] of [[.49,.98,.75],[1.12,.291,.622],[1.32,.118,.513],[20.69,.141,.521],[20.88,.232,.618],[21.13,.252,.84]]){
       box(y<2?base:trim,x,y,.175,d+1.14,t,d)
     }
   }
 }
 // One groin per bay. Cut the four adjoining roof webs on their shared
 // diagonal valleys instead of pushing whole barrels through one another.
 // Parameterising the fall by angle keeps the final courses smooth.
 const skins=[0x858c8c,0x7e898a,0x848582,0x7f8782,0x848684,0x868581]
 function vault(outer){
   const A=pitch/2,R=4.324,n=42
   // Each triangular web has narrow upstands at its diagonal seams.
   // Keep their lips on the same curve on both sides of each joint.
   const fold=[[0,0,.52],[.022,.004,.595],[.04,.025,.96],[.059,.028,1.05],[.071,.012,.87],[.101,0,.918]]
   const f=fold.length-1
   const at=(x,z,dh,col)=>{
     const angle=Math.asin(x/R),L=R+dh
     return [L*sin(angle),h+L*cos(angle),z,col]
   }
   for(let i=0;i<4;i++)local(i*PI/2,0,0,0,()=>{
     // Short sheets turn down towards the eave. The steeper courses
     // are subdivided more finely, to follow the circular stone cornice.
     for(let row=0;row<7;row++){
       const z0=A*row/7,z1=A*(row+1)/7
       const p=rnd()*tau,q=rnd()*tau
       const sheet=metal(skins[Math.floor(rnd()*skins.length)],.924+.153*rnd())
       const rows=[[z0,0,.712],[z0+.008,.022,.888],[z0+.021,.024,1.187],[z0+.034,.003,.81]]
       const a=Math.asin((z0+.034)/R),b=Math.asin((z1-.013)/R),N=Math.ceil((b-a)/.052)
       for(let j=1;j<N;j++)rows.push([R*sin(mix(a,b,j/N)),0,1.012])
       rows.push([z1-.013,0,.875],[z1,0,.739])
       const web=(u,v,j,k)=>{
         const [z,d,tint]=rows[k],edge=min(j,n+2*f-j)
         const w=min(1,z/.364),s=z-.101*w
         const [dx,dy,shade]=fold[min(edge,f)]
         const x=edge<=f?(j<=f?1:-1)*(z-dx*w):R*sin(Math.asin(s/R)*(1-2*(j-f)/n))
         const clear=min(1,max(0,(z-abs(x)-.095)/.178))
         const phase=sin(4.519*x-.42*z+p)+.387*cos(7.231*x-.617*z+q)
         const ripple=.006*phase+.0027*sin(17.21*x+p)+.0028*cos(19.91*z+q)
         const seam=sin(PI*(z-z0)/(z1-z0))
         const light=edge<=f?shade:tint*(1+.074*phase+.044*sin(12.73*x-.333*z+q))
         return at(x,z,dy*w+clear*(d+ripple*seam),light)
       }
       grid(sheet,n+2*f,rows.length-1,web,2*R*Math.asin(z1/R),z1-z0,rnd(),rnd())
       // Fold the projecting edge down over the end wall. Its upper
       // boundary reuses every vertex of the neighbouring roof strip.
       if(row===6&&outer[i]){
         grid(lead,n+2*f,1,(u,v,j)=>{
           const [x,Y,z]=web(u,1,j,rows.length-1)
           return [x*(1-.035*v),mix(Y,h+(Y-h)*.965,v),z+.023*v,.924-.13*v]
         },2*R*Math.asin(z1/R),.14)
       }
       // Short transverse lap joints. Stagger the laps across successive
       // sheets and stop them just inside the doubled edge of the valley.
       for(let j=-5;j<=5;j++){
         const a=(j+.35+.48*(row%2)+.064*rnd())*.267
         const x=R*sin(a),start=max(z0+.034,abs(x)+.108),end=z1-.009
         if(start>end-.149)continue
         const ridge=[[-.019,.014,.779],[-.008,.024,1.127],[.005,.026,1.198],[.014,.011,.691]]
         grid(sheet,3,3,(u,v,g)=>{
           const [dx,d,c]=ridge[g]
           return at(x-dx,mix(start,end,v),d,c)
         },.048,end-start)
       }
     }
   })
 }
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)local(0,(i-1.5)*pitch,0,(j-1)*pitch,()=>vault([j===2,i===3,j===0,i===0]))
 box(base,0,h/2,0,31.1,h,22.6)
 for(let i=0;i<4;i++)local(i*PI/2,[0,17,0,-17][i],0,[12.75,0,-12.75,0][i],()=>front(i%2?3:4,i))
 local(PI/2,17,0,0,()=>{
   for(let k=-2;k<=2;k++){
     const x=k*4.89,H=15.05
     local(0,x,0,.33,()=>{
       box(wall,0,H/2,-.227,4.83,H,.541)
       lathe(wall,0,0,[[2.614,0,base],[2.614,.74],[2.51,.82],[2.51,.991],[2.422,1.06],[2.422,H-.5],[2.54,H-.38],[2.54,H-.11],[2.681,H-.03,lead],[2.68,H,lead],[0,H+1.17]],52)
       for(let j=k?0:-1;j<=(k?0:1);j++)local(.722*j,0,0,0,()=>slit(0,6.473,9.542,2.435,.212))
       for(let j=-6;j<=6;j++)local(j*.232,0,0,0,()=>{
         arch(trim,0,H-1.02,2.449,.239,.095,H-1.02,.053,8)
         box(trim,.29,H-1.41,2.426,.091,.811,.122)
       })
     })
   }
 })
 function crown(x,z,R,y,major){
   local(0,x,0,z,()=>{
     const n=major?12:8,H=major?5.453:4.227
     // Web flashing wraps the cylinder where the vaulted roof runs into
     // the drum. The bedding rings rise from that line to the window belt.
     lathe(lime,0,0,[[R+.386,21.1,lead],[R+.386,25.469,lead],[R+.442,25.539,lead],[R+.447,25.672,lead],[R+.318,25.783],[R+.304,25.871],[R+.286,25.91],[R+.274,25.94],[R+.242,25.948],[R+.204,25.997],[R+.071,26.021],[R+.069,26.087],[R,26.123],[R,y-1.011],[R+.062,y-.943],[R+.062,y-.891],[R+.111,y-.86],[R+.111,y-.549],[R+.172,y-.546],[R+.196,y-.5],[R+.216,y-.452],[R+.219,y-.332],[R+.302,y-.302],[R+.326,y-.222],[R+.334,y-.111],[R+.415,y-.03],[R+.415,y+.052],[R,y+.052]],192)
     const courses=major?17:11,D=(y-27.15)/courses
     for(let i=1;i<=courses;i++){
       const Y=26.128+i*D
       lathe(stone(0xc7baa1),0,0,[[R+.004,Y-.008],[R+.006,Y],[R+.004,Y+.005]],128)
       around(n*2,()=>box(base,0,Y-D*.5,R-.002,.009,D,.015),i*.167)
     }
     around(n*6,()=>{
       box(trim,0,y-.693,R+.143,.199,.231,.119)
       box(ochre,0,y-.792,R+.153,.211,.076,.139,.192,.132)
     })
     around(n,()=>{
       // Splayed limestone reveal recessed into an outer dressed frame.
       const b=26.646,t=y-1.871,Z=R+.019,r=.321
       rect(glass,0,(b+t)/2,Z,r*2,t-b)
       arch(glass,0,t,Z,0,r,t,0,26)
       let w=r,z=Z
       for(const [m,d,e] of [[bronze,.032,.016],[dark,.023,.051],[base,.119,.117],[trim,.055,.04],[wall,.091,-.018],[base,.018,-.066],[trim,.087,-.023],[lime,.045,-.244]]){
         arch(m,0,t,z,w,d,b,e,26);w+=d;z+=e
       }
       box(trim,0,b-.054,Z+.119,1.568,.133,.361)
       box(ochre,0,b-.161,Z+.079,1.495,.089,.261,1.531,.317)
       for(let j=-1;j<=1;j++)box(iron,j*.174,(b+t+.21)/2,Z+.041,.023,t-b+.21,.025)
       for(let i=0,Y=b+.343;Y<t+.059;Y+=.38,i++){
         box(bronze,0,Y,Z+.043,.686,.024,.042)
         for(let k=-1;k<=1;k++)orb(iron,.174*k,Y,Z+.066,.024,.024,.012,6,3)
       }
       for(let j=1;j<10;j++){
         const a=PI*j/10
         rod(base,[.507*cos(a),t+.507*sin(a),Z+.229],[.619*cos(a),t+.619*sin(a),Z+.206],.008,.01,4,true)
       }
     },PI/n)
     // Approximate the masonry vault by a near-hemispherical cap under
     // the cross socket. The slight rise at the crown allows for boarding.
     // The later high pointed profile is deliberately not used here.
     const Y=y+H,sheets=major?48:40
     function point(a,t,d=0,colour=1){
       const b=t*1.5
       const r=(R*1.058+d)*cos(b)+.042*(1-t)**7
       return [r*sin(a),y+(H*.972+d)*sin(b)+.132+.029*t**8,r*cos(a),colour]
     }
     // A returned standing seam divides two adjoining gores. Transverse
     // laps are staggered along successive strips. Their front and return
     // faces belong to the same grid and meet along the same coordinates.
     const edge=[[0,.027,1.048],[.014,.026,1.132],[.023,.006,.688],[.066,.002,.94],[.303,0,1.013],
       [.528,0,1],[.769,0,1.015],[.948,.004,.898],[.984,.009,.693],[1,.027,1.048]]
     const caps=[0xa6aaac,0x9da6a9,0xa9aeae,0x9fa4a4,0xabb0ac,0xa0a9ac,0x9fa8a9,0xa5a9ae]
     for(let i=0;i<sheets;i++){
       const phase=rnd()*tau,wear=.933+rnd()*.125
       const divisions=[0]
       const L=major?7:6
       for(let j=1;j<L;j++)divisions.push((j+(i%2?.145:-.135)+.11*rnd())/L)
       divisions.push(1)
       for(let j=0;j<L;j++){
         const b=divisions[j],e=divisions[j+1]
         const strip=metal(caps[Math.floor(caps.length*rnd())],wear*(.961+.098*rnd()))
         const cross=[[b,0,.71],[b+.0018,.006,.826],[b+.0035,.011,1.104],[b+.0064,.004,.937]]
         const K=Math.ceil((e-b)*35)
         for(let k=1;k<K;k++)cross.push([mix(b+.0064,e,k/K),0,1])
         cross.push([e,0,.867])
         grid(strip,edge.length-1,cross.length-1,(u,v,g,q)=>{
           const [du,d,brightness]=edge[g],[t,step,tint]=cross[q]
           const a=(i+du)*tau/sheets
           const crest=g===0||g===edge.length-1
           const crown=1-.475*t**3
           // Slight sag of a worked sheet within the stiffened edges.
           const ripple=sin(PI*du)*sin(PI*(t-b)/(e-b))*(.68*sin(12.13*t+phase)+.34*sin(7.76*du+.31*t+phase))
           const depth=crown*(d+(crest?0:step+.019*ripple))
           const value=brightness*(crest?1:tint)*(1+.067*ripple+.041*sin(7.14*du+phase+5.16*t))
           return point(a,t,depth,value)
         },tau*R/sheets*(.252+.748*cos(1.5*b)),H*1.5*(e-b),rnd()*3,rnd()*3)
       }
     }
     lathe(lead,0,0,[[R+.155,y-.09],[R*1.076,y-.051],[R*1.082,y+.019],[R*1.079,y+.096],[R*1.054,y+.178],[R*1.011,y+.211]],144)
     // Collar seated over the stone socket, with a forged cross. The
     // 45-metre datum is to the summit of the cross on the main drum.
     const scale=major?(45-Y)/3.405:1.221
     const yp=t=>Y+t*scale
     lathe(bronze,0,0,[[0,Y-.12],[.563,Y-.154],[.548,Y-.012],[.43,Y+.042],[.428,Y+.079],[.332,Y+.144],[.244,yp(.313)],[.29,yp(.336)],[.267,yp(.412)],[.138,yp(.655)]],32)
     orb(gold,0,yp(.669),0,.299,.355,.299,25,14)
     box(gold,0,yp(1.99),0,.144,2.83*scale,.118)
     box(gold,0,yp(2.55),0,1.433*scale,.147,.124)
     box(gold,0,yp(3.095),0,.792*scale,.118,.12)
     rod(gold,[-.49*scale,yp(1.95),0],[.49*scale,yp(1.543),0],.066,.066,4,true)
     lathe(gold,0,0,[[.067,yp(1.301)],[.122,yp(1.321)],[.123,yp(1.362)],[.094,yp(1.387)]],16)
     around(4,()=>{
       // The documented anchors are about three arshins from the top.
       const t=1-2.126/(1.5*H),end=point(0,t,.037)
       grid(bronze,7,18,(u,v)=>[.017*sin(tau*u),mix(yp(1.343),end[1],v)-.094*sin(PI*v),v*end[2]+.017*cos(tau*u)],.101,3.62)
       orb(bronze,0,end[1],end[2],.108,.104,.119,12,6)
     },PI/4)
   })
 }
 crown(4.25,0,4.6,34.505,true)
 for(const x of [-4.25,12.75])for(const z of [-8.5,8.5])crown(x,z,3.571,31.63,false)
 return finish()
}
