// West is +z, north is -x. Dimensions in metres. All reliefs share
// the same centre lines, from the glass to the outer stone screen.
import {atelier,PI,sin,cos,abs,max,min,mix,tau,sqrt} from './carving.js'
import {figurePlan} from './figurePlan.js'
export function build({mat}){
 const shop=atelier(mat,1439),{figure}=figurePlan(shop,'strasbourg')
 const {material,grid,face,box,rect,lathe,local,around,orb,rod,rnd,flower,boss,finish}=shop
 const rock=material('stone',2),wall=material('ashlar',3.4),metal=material('bronze',1.62)
 const timber=material('wood',2.27),pane=material('plain',1),lead=metal(0x53656a)
 const pale=rock(0xd39574),rose=rock(0xb46e54),edge=rock(0xd9aa89),shade=rock(0x784531)
 const grey=rock(0x976855),bond=wall(0xac6956),dry=wall(0xb87d64),tiles=metal(0x91513e)
 const black=pane(0x1e171a),glass=pane(0x272327),door=timber(0x633523),brass=metal(0xc49a54)
 const red=()=>rock(0xba795e,.76+rnd()*.41)
 const beam=(m,a,b,w,t=w)=>rod(m,a,b,w,t,4,true)
 const signs=[-1,1]
 function circle(m,x,y,z,r,t,n=28){
   grid(m,n,5,(u,v)=>[x+(r+t*cos(tau*v))*cos(u*tau),y+(r+t*cos(tau*v))*sin(u*tau),z+t*sin(tau*v)],tau*r,tau*t)
 }
 // A circular two-centred arch. 'offset' pulls a second edge away
 // from the glass, 'depth' carries the rebate through the screen.
 function arch(m,x,b,h,z,r,H,offset,depth,n=10){
   // Keep the two springing points distinct at u=0. Inferring the
   // side from the sign there sends one edge across the entire bay.
   const curve=(a,v,q)=>{
     return [x+q*(r+v*offset)*(sqrt(4-3*a*a)-1),h+(H+offset*v*1.21)*a,z+depth*v]
   }
   for(const k of signs){
     grid(m,n,1,(u,v)=>curve(u,k===1?1-v:v,k),H*1.35,Math.hypot(offset,depth))
     if(b<h){
       const X=x+k*r,X1=x+k*(r+offset)
       const p=[X,b,z],q=[X1,b,z+depth],a=[X,h,z],c=[X1,h,z+depth]
       if(k>0)face(m,p,q,c,a)
       else face(m,q,p,a,c)
     }
   }
 }
 function archGlass(m,x,b,h,z,r,H,n=8){
   rect(m,x,(h+b)*.5,z,r*2,h-b)
   grid(m,1,n,(u,v)=>[x+(2*u-1)*r*(sqrt(4-3*v*v)-1),h+H*v,z],r*2,H)
 }
 function lancet(x,b,h,z,r,H,t=.121,F=true){
   if(F)archGlass(glass,x,b,h,z,r,H)
   arch(F?shade:pale,x,b,h,z+.006,r,H,t*.673,t,7)
   arch(edge,x,b,h,z+t+.006,r+t*.673,H+t*.814,t*.65,-t*.885,7)
 }
 function tracery(x,b,h,z,r,H,lites=2,shutters=false){
   lancet(x,b,h,z,r,H,.274)
   for(let i=0;i<lites;i++){
     const X=x+2*r*((i+.5)/lites-.5),R=r/lites-.101
     lancet(X,b,h-.019,z+.055,R,H/lites,.133,false)
     if(shutters){
       for(let t=b+.211;t<h+H/lites;t+=.389){
         const q=R*(sqrt(4-3*max(0,(t-h)*lites/H)**2)-1)
         box(timber(0x382621,.7+rnd()*.47),X,t,z+.081,q*1.98,.227,.135)
       }
     }else for(let y=b+.558;y<h;y+=.759)rect(grey,X,y,z+.026,R*2,.04)
   }
   const R=r*(lites===2?.257:.319)
   circle(pale,x,h+H*.602,z+.145,R,.098,15)
   if(lites>2)for(const s of signs)circle(pale,x+s*r*.596,h+H*.317,z+.145,r*.177,.066,10)
   box(edge,x,b-.073,z+.157,2*r+.613,.152,.381)
 }
 // The pierced panels are worked from both sides of a single slab.
 // Return the recess through the stone at the narrow cusps of each foil.
 function parapet(y,z,half,rise,count,large){
   const step=2*half/count
   const n=large?64:40
   const section=large?[[1,.128],[.879,.135],[.789,.168],[.738,.181],[.693,.164],
     [.642,.125],[.596,.145],[.553,.153],[.519,.123],[.498,.067],[.498,-.114],[.553,-.154],[1,-.154]]:
     [[1,.118],[.865,.132],[.791,.165],[.71,.148],[.661,.101],[.58,.136],[.537,.114],[.503,-.117],[1,-.117]]
   for(let j=0;j<count;j++){
     const x=-half+(j+.5)*step
     const centre=y+rise*.5
     const point=(u,i)=>{
       const [r,d]=section[i],a=u*tau
       const sx=cos(a),sy=sin(a)
       const edge=1/max(abs(sx),abs(sy))
       const foil=.725+.42*sqrt(abs(cos(2*a)))
       const radius=r===1?edge:r*mix(1,foil,Math.min(1,Math.max(0,(.891-r)/.22)))
       return [x+step*.5*radius*sx,centre+rise*.5*radius*sy,z+d,1-.131*abs(sin(4*a))]
     }
     for(let i=1;i<section.length;i++){
       const tone=i===1?rose:i===4?edge:i===5?grey:i===8?rose:i===10?shade:pale
       grid(tone,n,1,(u,v)=>point(u,i-1+v),2.79,.071)
     }
   }
   for(const s of signs){
     const t=s>0?y+rise:y
     const W=2*half
     box(rose,0,t,z,W,.128,.388,W,.424)
     box(pale,0,t+s*.092,z,W+.069,.081,.497,W+.037,.477)
     box(red(),0,t+s*.161,z,W+.047,.058,.402)
   }
 }
 // At the octagon the dark panel belongs to a blind stone arcade.
 // A lowered sill and a series of rolls turn the corner of its hood.
 function panel(R,H){
   const r=.291*R,Y=H*.131,B=H*.256,L=H*.088,D=.6032*R
   const s=R*.067
   const bands=[[0,0],[.21,.45],[.36,.49],[.47,.41],[.61,.18],
     [.73,.22],[.82,.48],[.91,.56],[1,.574],[1.13,.49],[1.27,.18],[1.39,0]]
   const profile=t=>[r+t*R*.161,L+t*R*.191,D+s*.16]
   archGlass(shade,0,Y,B,D+s*.16,r,L,19)
   for(let i=1;i<bands.length;i++){
     const [a,za]=bands[i-1],[b,zb]=bands[i]
     const [w,h,d]=profile(a)
     arch(i===4?grey:i===3||i===9?edge:i===5?rose:pale,0,Y,B,d+za*R*.19,w,h,(b-a)*R*.161,(zb-za)*R*.19,17)
   }
   for(const k of signs){
     const a=k*r*.56
     arch(pale,a,Y+.021*R,B-.039*H,D+s*.26,r*.412,L*.49,s*.842,s*.676,11)
     arch(rose,a,Y+.021*R,B-.039*H,D+s*.936,r*.412+s*.842,L*.49+s*1.019,s*.363,-s*.696,11)
   }
   circle(pale,0,B+L*.257,D+s*.782,R*.171,R*.036,22)
   for(const [q,w,d] of [[-.016,.59,.08],[-.007,.562,.127],[.002,.578,.17],[.009,.54,.102]]){
     box(q<0?rose:pale,0,Y+H*q,D,R*w*2,.0095*H,R*d*2)
   }
 }
 function pinnacle(x,b,z,R,H,rich=false){
   const p=(r,h)=>[R*r,b+H*h]
   lathe(red(),x,z,[p(1.19,0),p(1.19,.047),p(.853,.097),p(.853,.37),p(1.157,.404),p(.896,.456),p(.111,.941),p(.317,.96),p(.018,1)],4,PI/4,PI/4+tau)
   if(rich){
     local(0,x,b,z,()=>around(4,side=>{
       // The handrails meet the side faces. Keep those returns solid
       // and carve only the unbroken, outward-facing panel.
       if(rich==='gallery'&&side!==0)return
       if(rich==='gallery')panel(R,H)
       else{
         // The shaft is square. A stone recess on each face is set
         // inside the arrises, clear of the two splayed mouldings.
         archGlass(shade,0,.122*H,.248*H,R*.622,R*.315,H*.084)
         arch(rose,0,.122*H,.248*H,R*.621,R*.315,H*.084,R*.119,R*.081)
         arch(pale,0,.122*H,.248*H,R*.702,R*.434,H*.084+R*.144,R*.083,-R*.109)
         box(pale,0,.12*H,R*.591,R*1.079,.019*H,R*.245)
       }
       for(let k=0;k<4;k++){
         const y=.502+k*.099
         const a=R*(.67-k*.111)
         beam(edge,[0,y*H,a*.86],[0,(y+.028)*H,a+R*.225],R*.091,R*.142)
       }
     }))
   }
 }
 function effigy(x,b,z,H){
   const pose=(Math.round((x+19)*2.07+b*6.77)%6+6)%6
   figure('saint',pose,x,b,z,H,pose%2?0xd39b7d:0xcc8e71)
   // Small projecting consoles under the jamb and gallery figures.
   const r=H*.189
   if(H>1.56){
     lathe(rose,x,z,[[.119*r,b-.188*H],[.496*r,b-.155*H],[.639*r,b-.122*H],[.657*r,b-.095*H],
       [.931*r,b-.061*H],[1.046*r,b-.029*H],[.965*r,b-.006*H],[0,b]],12)
     box(rose,x,b-.134*H,z-.087*H,r,.226*H,r)
     local(0,x,b,z,()=>around(9,()=>flower(pale,0,-.073*H,r*.808,.137*r,5)))
   }
 }
 function shrine(x,b,z,H,w){
   // Narrow plinth, draped figure and pierced canopy in the recess.
   // The folds run down the same volume that carries the shoulders.
   local(0,x,b,z,()=>{
     const m=rock(0xdba889),h=min(2.77,H*.421),d=min(.741,w*.283)
     archGlass(shade,0,0,H*.5,.016,w*.287,H*.195)
     for(let i=-2;i<=2;i++)lancet(i*w*.099,.142,H*.491,.073,w*.039,H*(.124-.031*abs(i)),.061,false)
     lathe(red(),0,.392,[[d*1.049,0],[d*1.083,.19],[d*.72,.332],[d*.711,.553],[d,.686],[d*1.139,.705],[d*1.115,.84],[.001,.84]],8)
     local(0,0,.84,.379,()=>{
       figure('saint',(x<0?0:1)+(b>4?2:0),0,0,0,h,0xd7a080)
       for(const k of signs){
         lathe(rose,k*d*.943,.032,[[.063,0],[.077,.046],[.052,.138],[.045,h*.911],[.061,h*.957],[.093,h*1.056]],9)
       }
       lathe(red(),0,.034,[[d,1.056*h],[d*1.248,1.148*h],[d*1.124,1.187*h],[d*.231,1.449*h]],8)
       local(0,0,0,.034,()=>around(6,()=>{
         gable(0,1.091*h,d*1.108,d*.467,h*.269)
         arch(rose,0,h*1.083,h*1.086,d*.984,d*.291,h*.134,.062,.104,9)
         circle(pale,0,h*1.211,d*1.043,d*.113,.018,15)
       }))
       pinnacle(0,1.354*h,.034,d*.487,h*.552)
     })
   })
 }
 function roseWindow(x,y,z,R,N,big=false){
   const p=(a,r,d)=>[x+R*r*cos(a),y+R*r*sin(a),z+d*R]
   for(let i=0;i<N;i++){
     const a=tau*i/N,step=tau/N
     for(let j=0;j<5;j++){
       const r=j*.2,t=(j+1)*.2
       const tint=pane([0x172235,0x472736,0x20374a,0x724735,0x2b2732][j],.794+rnd()*.33)
       face(tint,p(a,r,0),p(a,t,0),p(a+step,t,0),p(a+step,r,0))
     }
     beam(pale,p(a,.139,.089),p(a,.823,.089),R*.013,R*.021)
     const u=a+step*.5
     const [X,Y,Z]=p(u,.759,.091)
     circle(pale,X,Y,Z,R*.141,R*.016,big?17:10)
     if(big){
       for(const v of [-1,0,1]){
         const f=u+v*tau/3
         circle(edge,X+R*.074*cos(f),Y+R*.074*sin(f),Z,R*.059,R*.008,11)
       }
       for(const k of signs)beam(grey,p(a,.351,.051),p(a+k*step*.397,.71,.051),R*.008)
       circle(edge,...p(a,.912,.083),R*.058,R*.011,10)
       orb(rose,...p(a,.618,.092),R*.031,R*.031,R*.037,6,3)
     }
   }
   const n=big?80:28
   for(const [r,t,d,m] of [[.142,.03,.092,pale],[.19,.013,.081,rose],[.97,.023,.064,grey],[1,.036,.087,pale],[1.072,.028,.062,edge],[1.125,.059,.031,rose]])circle(m,x,y,z+R*d,R*r,R*t,n)
   flower(edge,x,y,z+.074*R,R*.142,8)
 }
 function gable(x,b,z,r,H,rich=false){
   const t=rich?.146:.101
   for(const s of signs){
     beam(pale,[x+s*r,b,z],[x,b+H,z],t)
     beam(edge,[x+s*(r-.32),b,z-.082],[x,b+H-.71,z-.082],t*.528)
     const n=rich?15:7
     for(let i=1;i<n;i++){
       const X=x+s*r*(1-i/n),Y=b+H*i/n
       beam(red(),[X,Y,z],[X+s*t*2.327,Y+t*2.18,z],t*.697,t*1.049)
     }
   }
   pinnacle(x,b+H-.24,z,.259,1.388)
 }
 function gate(x,large){
   const r=large?2.977:2.001,s=large?6.621:5.821,H=r*1.547
   local(0,x,0,49.03,()=>{
     archGlass(shade,0,.82,s,0,r,H)
     for(const k of signs){
       box(door,k*r*.508,(s+.82)/2,.11,r*.922,s-.82,.084)
       for(let j=0;j<6;j++)rect(timber(0x673926,.772+.429*rnd()),k*r*(.135+.147*j),(s+.82)/2,.169,r*.135,s-.82)
       for(let j=0;j<4;j++){
         const y=1.533+j*(s-1.766)/4
         box(brass,k*.49*r,y,.178,r*.89,.089,.076)
         for(const q of signs)for(let i=1;i<=3;i++)beam(brass,[k*r*(.209+i*.161),y,.174],[k*r*(.299+i*.161),y+q*.222,.186],.036,.019)
       }
     }
     for(let j=0;j<3;j++){
       const y=s+j*H*.237,R=r*(sqrt(4-3*((j+1)*.237)**2)-1)
       box(pale,0,y,.191,R*2+.14,.158,.418)
       const n=9-j*2
       for(let i=0;i<n;i++)effigy((i-(n-1)/2)*2*R/n,y+.08,.225,H*.207)
     }
     effigy(0,s+H*.729,.232,H*.241)
     box(pale,0,(s+.78)/2,.261,.451,s-.78,.644)
     effigy(0,2.343,.705,2.223)
     pinnacle(0,4.61,.596,.561,s-4.51,true)
     for(let i=0;i<6;i++){
       const R=r+i*.427,D=.081+i*.437,T=H+i*.51667
       arch(i%2?shade:grey,0,.8,s,D,R,T,.133,.328,14)
       arch(pale,0,.8,s,D+.328,R+.133,T+.161,.12,.12,14)
       arch(red(),0,.8,s,D+.448,R+.253,T+.306,.174,-.011,14)
       for(const k of signs){
         const X=k*(R+.237)
         lathe(red(),X,D+.452,[[.273,.821],[.297,1.1],[.22,1.34],[.118,1.462],[.118,s-.347],[.279,s-.164],[.269,s]],7)
         if(i%2===0){
           effigy(X,2.067,D+.689,2.081)
           pinnacle(X,4.231,D+.709,.32,1.352,true)
         }
         for(let j=0;j<8;j++){
           const t=(j+.36)/8
           const X=k*(R+.06)*(sqrt(4-3*t*t)-1)
           if(i%2===0)effigy(X,s+t*T,D+.277,.506)
           else flower(edge,X,s+t*T,D+.33,.196,5)
         }
       }
     }
     const Y=s+.823,U=r+3.007,L=large?17.141:12.366
     gable(0,Y,3.015,U,L,true)
     for(const k of signs){
       for(let i=1;i<=6;i++){
         const B=k*i*U/7
         const bottom=s+(H+3.1)*sqrt(max(0,(4-(1+abs(B)/(r+2.77))**2)/3))
         const top=Y+L*(1-i/7)-.38
         if(top>bottom)box(pale,B,(top+bottom)/2,3.041,.137,top-bottom,.256)
       }
     }
     if(large)roseWindow(0,18.137,2.473,1.864,9)
     for(const k of signs){
       for(let j=0;j<5;j++){
         const X=k*(r+2.947+.231*j)
         const h=Y+.78-j*.613
         lathe(red(),X,2.606,[[.239,.72],[.227,1.242],[.084,1.631],[.084,h],[.183,h+.158]],6)
         pinnacle(X,h+.123,2.606,.2,1.769)
       }
     }
     for(let j=0;j<6;j++)box(rock(0xc1886a,.878+j*.027),0,.073+j*.146,3.261-j*.16,r*2+6.731-j*.197,.146,6.963-j*.341)
   })
 }
 function west(){
   box(bond,0,32.624,41,47.932,65.248,16)
   box(dry,0,6.773,41.07,49.317,13.546,15.77)
   for(const [y,d,t] of [[.417,.72,.26],[4.87,.29,.141],[13.46,.51,.46],[18.679,.267,.343],[20.71,.241,.416],[38.96,.34,.31],[42.361,.476,.642],[43.061,.355,.32],[63.62,.3,.338],[64.81,.416,.58],[65.511,.641,.846]]){
     box(red(),0,y,41,48.241+t*2,d,16+t*2)
   }
   gate(0,true)
   for(const k of signs)gate(k*16.361,false)
   roseWindow(0,30.175,49.12,6.8,16,true)
   // Recessed quatrefoils in the spandrels of the west rose.
   for(const k of signs){
     for(const j of signs){
       const X=6.756*k,Y=30.175+6.741*j
       circle(pale,X,Y,49.784,1.263,.11,20)
       for(let i=0;i<4;i++)circle(edge,X+.614*cos(PI*i/2),Y+.614*sin(PI*i/2),49.82,.521,.083,11)
       flower(rose,X,Y,49.65,.702,4)
     }
     box(pale,k*8.217,30.13,49.575,.337,17.45,.762)
     box(pale,0,30.135+k*8.347,49.628,16.914,.392,.651)
     const X=k*16.36
     tracery(X,16.643,31.152,49.081,4.16,6.68,4)
     for(let j=-2;j<=2;j++){
       lancet(X+j*1.529,20.47,33.546,50.19,.647,2.537,.142,false)
       pinnacle(X+j*1.529,36.323,50.16,.267,3.167)
       beam(rose,[X+j*1.529,36.384,49],[X+j*1.529,36.384,50.231],.134)
     }
     for(let j=-1;j<=1;j++)tracery(X+j*2.742,44.377,57.429,49.04,1.082,3.767,2,true)
     gable(X,56.153,49.636,4.56,6.814)
     tracery(k*3.714,44.348,56.766,49.047,3.013,5.146,2,true)
   }
   for(let i=-6;i<=6;i++){
     const X=i*1.238
     box(shade,X,40.479,49.117,1.168,2.847,.224)
     effigy(X,39.317,49.586,1.883)
     lancet(X,39.216,41.061,49.912,.498,.862,.098,false)
     pinnacle(X,41.985,49.834,.201,1.311)
   }
   for(const x of [-23.432,-9.563,9.563,23.432]){
     const side=abs(x)>20
     for(const [y,H,D,w] of [[0,13.5,4.25,3.997],[13.5,7.859,3.6,3.518],[21.359,21.636,3.056,2.564],[42.995,20.679,1.841,2.227]]){
       box(red(),x,y+H/2,48.386+D/2,w,H,D)
       box(edge,x,y+H-.249,48.38+D/2,w+.29,.388,D+.414)
       for(const k of signs){
         const X=x+k*(w*.5-.279),Z=48.468+D
         lathe(pale,X,Z,[[.254,y],[.176,y+.935],[.176,y+H-.577],[.349,y+H-.278]],6)
         pinnacle(X,y+H-.127,Z,.461,4.521)
       }
       if(y<43){
         lancet(x,y+H*.14,y+H*.624,48.436+D,w*.286,H*.197,.18,false)
         shrine(x,y+H*.14,48.443+D,H,w)
         for(const k of signs){
           const X=x+k*w*.335
           box(pale,X,y+H*.421,48.533+D,.11,H*.544,.291)
           pinnacle(X,y+H*.699,48.69+D,.213,3.203)
         }
         gable(x,y+H*.64,48.742+D,w*.418,H*.22)
       }else for(let k=-1;k<=1;k++)pinnacle(x+k*.566,57.838,50.724,.324,6.386)
     }
     pinnacle(x,63.539,49.526,.721,side?6.031:5.073,true)
   }
   // A second layer of pointed arches stands clear of the west wall.
   for(const s of signs){
     const X=s*16.363
     for(let i=-4;i<=4;i++){
       const x=X+i*.889
       lancet(x,17.072,32.277-abs(i)*.741,50.618,.394,2.803,.073,false)
       pinnacle(x,35.04-abs(i)*.741,50.613,.158,2.074)
       lancet(x,43.713,58.448-abs(i)*.32,49.774,.371,2.357,.084,false)
       pinnacle(x,60.766-abs(i)*.32,49.827,.167,2.193)
       for(const y of [18.732,30.073,44.173,56.731])beam(rose,[x,y,49.11],[x,y,y<34?50.63:49.813],.076)
     }
     for(let i=-5;i<=5;i++){
       const x=X+i*.799
       lancet(x,39.209,41.049,49.419,.316,.862,.095)
       lancet(x,13.814,15.777,49.553,.316,.789,.093)
     }
     for(let j=-3;j<=3;j++){
       const x=3.811*s+j*.881
       lancet(x,44.491,56.746,49.782,.344,1.766,.074,false)
       beam(red(),[x,56.71,49.052],[x,56.71,49.817],.079)
     }
     for(let j=0;j<6;j++){
       const x=s*(7.877+j*.175)
       box(j%2?pale:rose,x,30.091,49.872+j*.11,.112,16.172,.198)
       pinnacle(x,36.677,49.872+j*.11,.212,4.17-j*.222)
     }
   }
   for(let j=-14;j<=14;j++)lancet(j*.539,18.721,20.748,49.532,.18,.767,.067)
   for(const y of [18.651,21.442,38.611,42.991,63.128]){
     box(pale,0,y,49.697,47.61,.179,1.361)
     for(let i=-56;i<=56;i++)box(red(),i*.412,y-.189,50.057,.188,.196,.278)
   }
   // Returns of the tower and its back, including the balustrade.
   for(const s of signs){
     local(s*PI/2,s*23.966,0,41,()=>{
       for(const j of [-1,0,1]){
         tracery(j*3.858,44.491,57.443,.044,1.426,4.052,2,true)
         tracery(j*3.858,21.962,33.764,.047,1.384,3.66)
         tracery(j*3.858,3.946,13.147,.049,1.361,3.495)
       }
       for(const k of signs){
         box(dry,k*6.991,31.885,.491,1.507,63.77,1.481)
         pinnacle(k*6.991,63.102,.542,.911,6.596)
       }
     })
     local(PI,s*16.386,0,33,()=>{
       for(let i=-1;i<=1;i++)tracery(i*3.683,44.651,57.127,.034,1.301,4.613,2,true)
       tracery(0,22.101,32.34,.032,3.31,6.181,4)
     })
   }
   for(let k=0;k<4;k++)local(k*PI/2,0,0,41,()=>{
     const w=k%2?16.6:48.3,D=k%2?24.31:8.331,n=Math.floor(w/.478)
     box(pale,0,66.453,D,w,.157,.283)
     for(let j=0;j<n;j++)box(red(),w*((j+.5)/n-.5),66.131,D,.131,.829,.188)
   })
 }
 west()
 // Each tread is an annular wedge with a riser and a soffit. Adjacent
 // sectors share a radial face all the way to the cylindrical newel.
 function winding(b,H,R,n,per,mirror=1){
   const core=.224*R,a=mirror*tau/per,dy=H/n
   lathe(shade,0,0,[[core,b-.107],[core,b+H+.104],[0,b+H+.104]],12)
   for(let i=0;i<n;i++){
     const t=mirror===1?i*a:(i+1)*a,f=t+abs(a),Y=b+i*dy
     const q=(s,r,h)=>[sin(s)*r,Y+h*dy,cos(s)*r]
     const m=red()
     // Shared radial boundaries close the underside of each flight.
     const A=q(t,core*.96,1),B=q(f,core*.96,1),C=q(f,R,1),D=q(t,R,1)
     const P=q(t,core*.96,-1.35),Q=q(f,core*.96,-1.35),U=q(f,R,-1.35),V=q(t,R,-1.35)
     face(pale,A,D,C,B)
     face(m,P,Q,U,V)
     face(m,V,U,C,D)
     face(m,P,V,D,A)
     face(m,Q,B,C,U)
   }
 }
 function highTower(){
   const A=PI/8,R=7.459,D=R*cos(A),X=R*sin(A)
   const ring=(m,p)=>lathe(m,0,0,p,8,A,A+tau)
   ring(rose,[[0,65.746],[8.614,65.746],[8.632,66.144],[8.411,66.406],[8.276,66.467],[8.184,66.857],[8.041,66.933],[8.032,67.138],[7.61,67.222],[7.568,68.034],[7.888,68.106],[7.884,68.363],[7.516,68.466],[0,68.466]])
   ring(red(),[[5.187,89.618],[7.226,89.618],[7.69,91.051],[7.671,91.232],[7.858,91.251],[7.882,91.478],[8.031,91.543],[8.042,91.924],[8.27,92.123],[8.287,92.482],[0,92.482]])
   // Serrated ribs spring inward beneath the upper chamber. A complete
   // stone vault closes the octagon above the eight large open bays.
   grid(shade,128,12,(u,v)=>{
     const a=PI*v/2,r=5.759*cos(a)
     return [-r*sin(tau*u),85.817+5.32*sin(a),r*cos(tau*u)]
   },36,8.65)
   around(8,()=>{
     for(const k of signs){
       // Solid arched spandrels with deep reveals and a second order
       // of narrower mouldings on the inner face.
       const edgeX=t=>k*1.864*(sqrt(4-3*t*t)-1)
       const p=(u,v,d)=>[mix(edgeX(v),k*X,u),84.019+5.736*v,d]
       grid(rose,1,24,(u,v)=>p(k>0?u:1-u,v,D),2,5.73)
       grid(shade,1,24,(u,v)=>p(k>0?1-u:u,v,D-2.011),2,5.73)
       grid(grey,1,24,(u,v)=>p(0,v,D-(k>0?1-u:u)*2.011),2,5.736)
       box(red(),k*(X+1.864)*.5,76.14,D-.987,X-1.864,15.82,1.996)
       for(const [r,t,z,m] of [[1.861,.166,.002,pale],[2.027,.143,.137,rose],[2.17,.123,.246,edge],[2.293,.194,.331,rose]]){
         if(k===1)arch(m,0,68.338,84.019,D+z,r,5.736+(r-1.861)*1.21,t,.139,23)
       }
       lathe(pale,k*2.308,D+.436,[[.299,68.104],[.299,68.571],[.332,68.622],[.227,68.831],[.171,69],[.171,83.39],[.228,83.541],[.198,83.663],[.325,83.894],[.331,84.043],[.019,84.147]],10)
       for(let j=0;j<13;j++)box(j%2?grey:shade,k*2.391,69.17+j*1.113,D+.031,.915,.038,.092)
     }
     parapet(68.626,D,1.998,.965,6,false)
     // Deep clustered piers support the upper octagon, with crockets
     // outlining the ogee canopies below the projecting gallery.
     for(let j=-1;j<=1;j++){
       const x=j*1.236
       box(rose,x+.604,76.241,D-.147,.15,13.27,.33)
       lancet(x,69.731,82.813,D+.055,.513,2.354,.138,false)
     }
     circle(pale,0,86.52,D+.231,1.119,.137,24)
     for(let i=0;i<4;i++)circle(edge,.514*cos(PI*i/2),86.52+.514*sin(PI*i/2),D+.237,.469,.089,16)
     gable(0,83.747,D+.55,2.631,6.919)
     // A radial rib and smaller hanging lobes on the intrados.
     grid(pale,34,7,(u,v)=>{
       const a=u*PI*.5,b=tau*v
       return [.171*cos(b),85.813+5.112*sin(a)+.182*sin(b),5.721*cos(a)+.182*sin(b)]
     },8.723,1.172)
     for(let j=0;j<6;j++){
       const a=(j+.51)*PI/12
       orb(rose,0,85.692+5.097*sin(a),5.702*cos(a),.219,.298,.212,10,5)
     }
     // Balustrade of the short storey between the tower and the spire.
     parapet(92.632,7.409,2.841,1.188,7,true)
     for(let k=-1;k<=1;k++)tracery(k*1.505,94.017,97.465,6.199,.509,1.367,2)
     gable(0,97.225,6.822,2.372,3.327)
     pinnacle(X*.881,97.154,6.32,.481,6.048,true)
   })
   around(8,()=>{
     lathe(red(),0,6.527,[[1.628,67.146],[1.548,68.604],[1.28,69.224],[1.28,89.218],[1.504,90.698],[1.578,91.336]],8)
     for(const k of signs)lathe(rose,k*.386,7.649,[[.339,67.179],[.329,68.63],[.22,68.836],[.219,83.9],[.354,84.219],[.341,84.369]],8)
     pinnacle(0,82.69,7.841,.487,8.748,true)
     // The former plinth ran through the lower end of this recess.
     // Spring the arcading above the upper surface of the gallery.
     pinnacle(0,92.07,8.075,.478,5.003,'gallery')
   },A)
   ring(dry,[[6.701,92.391],[6.701,99.384],[6.947,99.626],[7.032,99.976],[7.469,100.163],[7.452,100.474],[7.282,100.547],[7.361,100.762],[0,100.762]])
   // Freestanding stair turrets. Radial wedge treads and a spiral stone
   // parapet make the whole ascent continuous, even very close to the mesh.
   for(const k of signs)for(const j of signs)local(0,k*6.587,0,j*6.587,()=>{
     const b=66.019,H=26.476,N=144,per=18
     winding(b,H,1.682,N,per)
     const section=[[1.538,-.162],[1.759,-.164],[1.797,.103],[1.754,.218],[1.754,.831],[1.805,.88],[1.799,1.021],[1.574,1.022],[1.542,.917],[1.559,.816],[1.538,-.162]]
     grid(red(),N*3,section.length-1,(u,v,i,l)=>{
       const [r,y]=section[l],a=tau*u*N/per
       return [r*sin(a),b+H*u+y,r*cos(a)]
     },83,2.74)
     around(8,()=>{
       // The columns stand at the octagon's vertices. Each lancet
       // lies in the plane connecting two adjacent corner columns.
       box(red(),0,b+H*.512,1.961,.386,H*1.026,.464)
       lathe(pale,0,2.184,[[.148,b],[.118,b+.751],[.102,b+H-.418],[.18,b+H]],9)
       for(let i=0;i<5;i++){
         const y=b+i*5.262
         lathe(red(),0,2.136,[[.136,y+.462],[.211,y+.744],[.167,y+.806],[.118,y+.93],[.118,y+3.464],[.174,y+3.658],[.172,y+3.718]],8)
         if(i%2===0)pinnacle(0,y+4.732,2.221,.177,1.909)
       }
       pinnacle(0,92.462,1.982,.265,3.817)
     },A)
     around(8,()=>{
       for(let i=0;i<5;i++){
         const y=b+i*5.262
         lancet(0,y+.543,y+3.643,1.913,.524,1.279,.124,false)
         for(const k of signs){
           const q=(u,v,d)=>[k*mix(.524*(sqrt(4-3*v*v)-1),.777,u),y+3.643+v*1.279,d]
           grid(rose,1,10,(u,v)=>q(k>0?u:1-u,v,1.904),.783,1.276)
           grid(shade,1,10,(u,v)=>q(0,v,k>0?1.89-.147*u:1.743+.147*u),.147,1.276)
         }
         box(red(),0,y+5.073,1.832,1.542,.321,.146)
         box(pale,0,y+5.24,1.911,1.582,.088,.246)
         for(const k of signs)beam(rose,[k*.52,y+3.671,2.074],[k*.619,y+3.377,2.111],.058,.029)
       }
     })
     for(let i=0;i<6;i++){
       const Y=b+i*5.262
       ring(pale,[[1.693,Y],[2.151,Y+.283],[2.167,Y+.451],[2.136,Y+.512],[1.745,Y+.643]])
     }
     ring(red(),[[0,92.401],[2.13,92.401],[2.074,92.848],[1.888,93.098],[1.819,96.029],[1.979,96.308],[1.984,96.511],[.151,101.864]])
     around(8,()=>{
       lancet(0,93.382,94.693,1.787,.417,.756,.101)
       box(pale,0,93.287,1.706,1.107,.106,.274)
       local(A,0,0,0,()=>{
         beam(pale,[0,96.372,1.974],[0,101.927,.156],.101,.048)
         for(let i=0;i<6;i++)orb(edge,0,96.696+i*.779,1.922-i*.255,.134,.179,.128,6,3)
       })
     })
     pinnacle(0,101.264,0,.456,2.428)
   })
   around(4,()=>{
     for(const y of [92.316,95.697]){
       box(pale,0,y,7.579,1.327,.313,2.703)
       for(const k of signs)box(rose,k*.578,y+.514,7.579,.144,.822,2.748)
     }
   },PI/4)
   // A polygonal pyramid rises through the stair cages. Its upper
   // panels are solid, the lower bays pierced between deep stone ribs.
   const b=100.633,H=31.943,N=8
   const level=i=>b+H*i/N
   const radius=i=>mix(6.587,1.421,i/N)
   around(8,()=>{
     const p=(u,i,d=0)=>[u*radius(i)*sin(A),level(i),radius(i)*cos(A)+d]
     for(let i=0;i<N;i++){
       beam(red(),p(-1,i),p(1,i),.213)
       beam(edge,p(-1,i+.101,.107),p(1,i+.101,.107),.074)
       if(i>=2){
         face(red(),p(-1,i),p(1,i),p(1,i+1),p(-1,i+1))
         for(let j=1;j<6;j++){
           const t=i+j/6
           beam(grey,p(-1,t,.009),p(1,t,.009),.016)
           beam(grey,p(j%2?.21:-.31,t-1/6,.009),p(j%2?.21:-.31,t,.009),.011)
         }
       }
       const R=radius(i)*sin(A)
       for(const k of signs){
         if(i<4)beam(pale,p(.61*k,i+.03,.113),p(.61*k,i+.647,.112),.092)
         for(let j=0;j<10;j++){
           const a=t=>p(k*(sqrt(4-3*t*t)-1)*.625,i+.647+t*.293,.111)
           beam(red(),a(j/10),a((j+1)/10),.109)
         }
       }
       if(i<3){
         beam(rose,p(0,i),p(0,i+.904),.128)
         const [x,y,z]=p(0,i+.622,.132)
         circle(pale,x,y,z,.36*R,.084,18)
         for(const k of signs)circle(edge,x+k*R*.369,y-.772,z+.131,R*.172,.065,12)
       }
     }
   })
   // On each arris a succession of stepped, hooded flights. The projecting
   // hexagonal cages overlap as they climb towards the central lantern.
   around(8,()=>{
     beam(rose,[0,b,6.587],[0,b+H,1.421],.609,.314)
     for(let i=0;i<N;i++){
       const Y=level(i),d=radius(i)+.431,r=.889-i*.038,h=H/N
       local(0,0,Y,d,()=>{
         const a=PI/6
         const rim=(m,p)=>lathe(m,0,0,p,6,a,a+tau)
         rim(red(),[[0,-.21],[r,-.21],[r*1.184,.016],[r*1.198,.181],[r*1.133,.284],[r,.384],[0,.384]])
         winding(.244,h,r*.884,19,19,i%2?1:-1)
         around(6,()=>{
           const X=r*.499,D=r*.865
           box(rose,X,h*.47,D,.177,h*.886,.225)
           box(pale,X,h*.49,D+.118,.092,h*.845,.099)
           lancet(0,.45,h-.918,D,.351*r,.584,.114,false)
           lathe(pale,X,D+.145,[[.116,.304],[.097,.466],[.067,.572],[.065,h-1.12],[.104,h-.97],[.108,h-.884]],6)
           if(i<7)beam(pale,[0,h-.837,D+.101],[0,h+.106,.099],.095,.05)
           box(rose,0,.553,D,r*.997,.099,.189)
           box(pale,0,1.364,D,r*.997,.119,.211)
           for(const k of signs)beam(red(),[k*X,.544,D],[-k*X,1.358,D],.044)
         })
         rim(pale,[[r*.774,h-.382],[r*1.151,h-.309],[r*1.176,h-.16],[r*1.052,h-.062],[r*.121,h+.902]])
         pinnacle(0,h-.959,r*.984,.226,2.316)
         for(const k of signs)pinnacle(k*r*.787,h-.547,r*.419,.154,1.482)
       })
     }
   },A)
   ring(pale,[[0,132.265],[1.633,132.265],[2.257,132.484],[2.319,132.779],[2.146,132.962],[1.492,133.073],[0,133.073]])
   winding(133.067,3.292,1.231,16,16)
   around(8,()=>{
     box(pale,.518,134.811,1.251,.252,3.622,.257)
     lancet(0,133.318,135.221,1.384,.355,.819,.121,false)
     beam(rose,[0,136.39,1.383],[0,138.51,.161],.176,.123)
     pinnacle(0,135.263,1.383,.296,2.279)
     box(pale,0,133.828,2.048,1.698,.131,.119)
     for(let i=-1;i<=1;i++)circle(rose,.514*i,133.459,2.041,.248,.074,12)
   })
   lathe(rose,0,0,[[1.332,136.124],[1.698,136.348],[1.431,136.617],[.384,138.687],[.692,138.887],[.317,139.227],[.202,141.687],[.01,142.11]],8)
   box(pale,0,140.739,0,2.195,.351,.358)
   for(const k of signs)orb(red(),k*1.037,140.739,0,.267)
 }
 local(0,-16.11,0,41,highTower)
 // Seven bays, with paired slopes over the side aisles and masonry
 // flyers springing from the outlying buttresses to the high wall.
 function roof(x,z,w,d,b,H){
   box(tiles,x,b+H*.5,z,w,H,d,.075,d)
   const n=Math.ceil(d/1.922)
   for(const k of signs){
     for(let i=0;i<n;i++){
       const Z=z-d/2+(i+.5)*d/n
       beam(lead,[x+k*w*.5,b,Z],[x,b+H,Z],.045)
     }
     for(let i=0;i<10;i++){
       const t=i/10
       box(lead,x+k*(1-t)*w*.5,b+t*H,z,.089,.127,d+.063)
     }
   }
   box(lead,x,b+H,z,.333,.272,d+.347)
 }
 function nave(){
   const P=40/7
   box(dry,0,16.538,13,16.272,33.076,40)
   box(bond,0,9.351,13,35.671,18.702,40)
   roof(0,13,16.96,40.39,33.146,11.831)
   for(const k of signs)local(k*PI/2,0,0,13,()=>{
     for(let i=0;i<7;i++){
       const x=(i-3)*P
       tracery(x,21.801,27.938,8.183,2.208,3.574,4)
       tracery(x,3.953,12.327,17.891,2.147,3.818,4)
       face(tiles,[x-P*.5,18.785,18.013],[x+P*.5,18.785,18.013],[x+P*.5,21.391,8.124],[x-P*.5,21.391,8.124])
       for(let j=-2;j<=2;j++){
         lancet(x+j*.854,16.74,17.709,17.967,.307,.639,.09,false)
         beam(lead,[x+j*1.113,18.816,18.013],[x+j*1.113,21.443,8.124],.044)
       }
     }
     for(const y of [1.313,3.353,16.396,18.638,21.357,32.286,32.963])box(pale,0,y,y>19?8.262:17.996,40,.273,.589)
     for(let i=0;i<=7;i++){
       const x=(i-3.5)*P
       box(dry,x,10.271,18.664,1.538,20.542,2.871,1.177,2.554)
       for(const y of [1.435,3.363,8.973,14.712,18.759,20.526])box(pale,x,y,18.673,1.683,.226,3.037)
       box(rose,x,23.111,18.672,1.178,5.312,2.398)
       pinnacle(x,24.86,18.762,1.069,6.723,i%2===0)
       beam(edge,[x,24.962,19.356],[x,24.626,21.316],.189,.139)
       box(pale,x,26.954,8.354,.974,12.63,.724)
       pinnacle(x,32.607,8.421,.528,3.291)
       for(let j=0;j<2;j++){
         const Y=19.971+j*3.922
         const p=(u,t,D)=>[x+D,Y+5.968*u+2.618*sin(PI*u)*max(0,1-u)-t*(.946+1.513*(1-u)**5),17.818-9.536*u]
         for(let q=0;q<11;q++){
           const u=q/11,v=(q+1)/11
           for(const k of signs)face(red(),p(u,0,k*.385),p(v,0,k*.385),p(v,1,k*.385),p(u,1,k*.385))
           face(pale,p(u,0,-.385),p(u,0,.385),p(v,0,.385),p(v,0,-.385))
           face(shade,p(u,1,-.385),p(v,1,-.385),p(v,1,.385),p(u,1,.385))
         }
       }
     }
   })
 }
 nave()
 function mitre(){
   const A=PI/8
   lathe(dry,0,0,[[9.372,31.42],[9.372,38.334],[9.518,38.701],[9.162,38.981],[9.162,43.16],[9.526,43.288],[9.48,43.689],[0,43.812]],8,A,A+tau)
   around(8,()=>{
     const z=8.527
     for(let i=-2;i<=2;i++)lancet(i*1.351,39.391,41.59,z,.422,.841,.135)
     face(bond,[-3.569,43.533,z],[3.569,43.533,z],[0,50.623,z])
     roseWindow(0,45.961,z+.065,1.434,8)
     gable(0,43.452,z+.285,3.661,7.303)
     pinnacle(3.537,43.461,z,.371,3.438)
     box(pale,3.432,40.666,z,.381,5.203,.472)
   })
   lathe(tiles,0,0,[[9.515,43.589],[1.699,53.626],[1.974,53.848],[1.84,54.004],[1.297,54.17]],8,A,A+tau)
   around(8,()=>{
     box(pale,0,54.984,1.369,.334,2.193,.411)
     beam(lead,[0,43.632,9.539],[0,53.986,1.787],.064)
   },A)
   lathe(lead,0,0,[[1.91,56.025],[0,60.814]],8)
   orb(brass,0,60.731,0,.249)
 }
 function transept(){
   box(bond,0,16,-17.13,50.413,32,20.273)
   local(PI/2,0,0,-17.13,()=>roof(0,0,21.189,49.917,32.137,12.918))
   for(const k of signs)local(k*PI/2,0,0,-17.13,()=>{
     const Z=25.259
     face(dry,[-10.144,32,Z],[10.144,32,Z],[0,45.031,Z])
     gable(0,31.986,Z+.581,10.274,13.21)
     for(let i=-3;i<=3;i++)lancet(i*1.873,33.023,40.499-abs(i)*1.913,Z+.046,.628,1.011,.164)
     for(let j=0;j<4;j++)lancet((j-1.5)*4.182,10.643,17.011,Z+.057,1.365,2.876,.317)
     for(const j of signs){
       roseWindow(j*4.353,25.591,Z+.056,3.374,10)
       box(dry,j*9.617,16.393,Z+.037,1.498,32.786,1.661)
       pinnacle(j*9.617,32.384,Z+.037,.971,6.214)
       for(let i=0;i<4;i++)lancet(4.761*j,1.251,5.148,Z+.081+i*.173,2.273+i*.268,3.332+i*.291,.231,i===0)
       box(door,j*4.761,3.049,Z+.214,4.107,4.219,.189)
       for(let i=0;i<4;i++)box(brass,j*4.761,1.516+i*1.061,Z+.357,4.11,.103,.157)
       for(const s of signs)local(s*PI/2,10.138*s,0,20.756,()=>{
         tracery(0,11.136,17.312,.049,2.764,3.876,3)
         for(let j=-2;j<=2;j++)lancet(j*1.472,25.829,28.942,.054,.443,.997,.138)
       })
     }
     for(const y of [1.25,9.833,20.379,30.168,31.784])box(pale,0,y,Z+.091,20.551,.314,.626)
     if(k<0){
       // Low work in progress at the Saint-Laurent portal.
       for(let x=-8;x<=8;x+=4){
         box(dry,x,3.971,Z+1.181,1.079,7.942,2.682)
         box(pale,x,7.843,Z+1.181,1.322,.231,2.832)
       }
     }
   })
   local(0,0,0,-17.13,mitre)
 }
 transept()
 // Eastern choir, rectangular east termination and flanking stair towers.
 local(PI,0,0,-41.326,()=>{
   box(dry,0,15.164,0,18.74,30.328,28.089)
   roof(0,0,19.414,28.178,30.436,12.645)
   face(dry,[-9.37,30.328,14.04],[9.37,30.328,14.04],[0,43.088,14.04])
   gable(0,30.266,14.378,9.586,12.716)
   for(let i=-2;i<=2;i++){
     lancet(i*3.127,6.528,14.136,14.081,1.034,1.473,.206)
     lancet(i*3.127,18.162,25.336,14.081,1.132,1.573,.259)
   }
   roseWindow(0,34.397,14.152,2.59,9)
   for(const s of signs){
     const X=s*10.739
     lathe(dry,X,5.056,[[3.146,0],[3.146,31.029],[3.362,31.525],[3.316,31.866],[2.962,32.045],[2.962,38.721],[3.333,39.051],[3.333,39.426,tiles],[.093,49.382]],8,PI/8,PI/8+tau)
     local(0,X,0,5.056,()=>around(8,()=>{
       lancet(0,32.523,36.882,2.777,.747,1.189,.157)
       for(const y of [7,15,23])rect(black,0,y,2.944,.416,1.593)
     }))
     local(s*PI/2,s*9.376,0,0,()=>{
       for(let i=-2;i<=2;i++)tracery(i*5.312,18.061,25.391,.046,1.764,3.161)
       box(dry,-4.26,7.706,2.901,18.224,15.412,6.347)
       roof(-4.26,2.901,18.245,6.434,15.478,4.489)
       for(let i=-1;i<=1;i++)tracery(-4.26+i*5.721,3.223,10.812,6.13,1.968,3.033)
     })
   }
 })
 return finish()
}
