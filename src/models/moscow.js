import {fittings} from './fittings.js'
// South (+z) faces Cathedral Square. The 4 by 3 module is read from
// pilaster centre to pilaster centre, independently of the projecting apses.
import {atelier,PI,sin,cos,abs,max,min,mix,tau,sqrt} from './carving.js'

export function build({mat}){
 const {material,grid,face,box,rect,lathe,local,around,orb,rod,rnd,flower,finish}=atelier(mat,1479)
 const {ring,pull,rosette}=fittings(grid,orb)
 const stone=material('stone',2.32),metal=material('bronze',1.89),gilt=material('gold',1.6)
 const glass=material('plain',1)(0x222929),trim=stone(0xf2e9d6),wall=stone(0xe7e1d5)
 const base=stone(0xc2b69e),ochre=stone(0xd4bd97),dark=stone(0x766451)
 const lead=metal(0x5b666c),iron=metal(0x393631),bronze=metal(0x847049),gold=gilt(0xe5b45c)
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
 function chain(x,y,z,n,r,w,fine=false){
   for(let i=0;i<n;i++){
     const a=(i+.5)*PI/n
     const X=x+r*cos(a),Y=y+r*sin(a)
     if(fine)rosette(gold,bronze,X,Y,z,w,7,a)
     else flower(gold,X,Y,z,w,7,a)
   }
 }
 function door(principal){
   const y=4.18,r=1.23,N=principal?96:48
   // Set the panel faces back from a continuous border. The lunette's
   // ribs pass between the roundels and terminate at concentric beads.
   rect(iron,0,(y+.46)/2,.055,r*2,y-.46)
   arch(iron,0,y,.055,0,r,y,0,N)
   function bead(m,R,w,Z){
     grid(m,N,8,(u,v)=>[(R+w*cos(v*tau))*cos(u*PI),y+(R+w*cos(v*tau))*sin(u*PI),Z+w*sin(v*tau)],R*PI,tau*w)
   }
   for(const R of [.292,.351,.935,1.018,1.211])bead(R===.935?gold:bronze,R,.019,.086)
   arch(bronze,0,y,.058,.943,.059,y,.024,N)
   for(let i=0;i<7;i++){
     const a=PI*(i+.5)/7,X=.656*cos(a),Y=y+.656*sin(a)
     if(principal){
       ring(bronze,X,Y,.083,.132,.008,38,8)
       rosette(gold,bronze,X,Y,.088,.114,8,a,true)
     }else flower(gold,X,Y,.087,.127,8,a)
     if(i>0){
       const t=PI*i/7
       rod(bronze,[.347*cos(t),y+.347*sin(t),.078],[.942*cos(t),y+.942*sin(t),.078],.015,.012,8)
     }
   }
   chain(0,y,.087,17,1.115,.075,principal)
   for(let j=0;j<8;j++){
     const q=(j+.5)*PI/8
     orb(gold,.215*cos(q),y+.215*sin(q),.077,.031,.031,.018,10,6)
   }
   box(bronze,0,y,.108,2.467,.064,.104)
   box(gold,0,y+.024,.157,2.467,.015,.024)
   for(const k of [-1,1]){
     box(bronze,k*.607,2.421,.079,1.202,3.439,.054)
     for(let i=0;i<5;i++)for(let j=0;j<2;j++){
       const x=k*(.309+j*.591),Y=1.041+i*.688
       box(iron,x,Y,.118,.527,.617,.039)
       for(const a of [-1,1]){
         box(bronze,x+.25*a,Y,.142,.016,.587,.024)
         box(bronze,x,Y+.289*a,.143,.496,.016,.027)
         for(const b of [-1,1])orb(gold,x+.286*a,Y+.301*b,.113,.02,.02,.016,14,8)
       }
       if(j===0&&i===1){
         pull(gold,bronze,x,Y,.148,.126,principal?2:1)
       }else if(principal){
         ring(bronze,x,Y,.148,.219,.009,54,9)
         rosette(gold,bronze,x,Y,.139,.195,8,PI/8,true)
         for(let j=0;j<8;j++){
           const a=PI*j/4
           orb(bronze,x+.176*cos(a),Y+.176*sin(a),.149,.018,.018,.014,7,4)
         }
       }else rosette(gold,bronze,x,Y,.139,.189,6,PI/8)
     }
   }
   for(let j=0;j<=6;j++){
     const R=r+j*.27,Z=.07+j*.112
     arch(j%2?ochre:wall,0,y,Z,R,0,.55,.1,N)
     arch(j%2?base:trim,0,y,Z+.1,R,.27,.55,.012,N)
     if(j===2||j===5)chain(0,y,Z+.118,32,R+.135,.083,principal)
     else {
       grid(trim,N,14,(u,v)=>{const q=PI*u,s=PI*v,R1=R+.135*(1+cos(s));return [R1*cos(q),y+R1*sin(q),Z+.11+.121*sin(s)]},PI*R,.38)
       for(const k of [-1,1]){
         const X=(R+.135)*k,D=Z+.11
         lathe(trim,X,D,[[.212,.55],[.212,.81],[.16,.87],[.149,.98],[.178,1.02],[.132,1.11],[.132,3.76],[.17,3.82],[.14,3.9],[.217,4.06],[.217,4.18],[0,4.18]],24)
         flower(ochre,X,4,D+.209,.11,5)
       }
     }
   }
   for(const k of [-1,1])box(trim,k*2.153,4.191,.5,2.02,.16,1.11)
   for(let j=0;j<4;j++)box(stone(0xc4b79f,1+.036*j),0,.082+j*.164,1-j*.153,7.5-.35*j,.164,2.31-j*.3)
 }
 function belt(w,bayDoor){
   for(const [y,d,t] of [[7.17,.115,.23],[7.35,.14,.16],[11.67,.112,.13],[11.82,.16,.22],[12.1,.31,.137],[12.32,.115,.25]]){
     if(bayDoor&&y<8)continue
     box(trim,0,y,t*.44,w,d,t*1.12)
   }
   const n=7,step=(w-1.83)/n
   for(let j=0;j<=n;j++){
     const x=(j-n/2)*step
     lathe(trim,x,.168,[[0,7.36],[.05,7.39],[.168,7.68],[.173,7.81],[.101,7.87],[.135,7.95],[.09,8.02],[.09,10.75],[.14,10.8],[.127,10.91],[.206,11.035],[.206,11.09],[0,11.09]],8)
     if(j===n)continue
     const X=x+step/2
     arch(base,X,11.08,.14,step*.395,.074,11.08,.143,12)
     arch(trim,X,11.08,.283,step*.395+.074,.094,11.08,-.106,12)
     arch(wall,X,11.08,.177,step*.395+.168,.081,11.08,-.155,12)
     if(j===3)slit(X,8.09,10.72,.047,.206)
     else if(bayDoor)rect(stone(0xc7a775),X,9.48,.019,.651,3.1)
   }
   for(let j=-13;j<=13;j++)box(ochre,j*.239,12.02,.155,.127,.165,.124)
 }
 function front(n,aisle){
   const isEast=aisle===1
   for(let i=0;i<n;i++){
     const x=(i+.5-n/2)*pitch
     const hasDoor=!isEast&&(n===3?i===1:i===(aisle===0?2:1))
     local(0,x,0,0,()=>{
       for(let j=0;j<47;j++){
         const y=j*h/47
         for(let a=-4.25;a<4.24;){
           const b=min(a+.68+rnd()*.62,4.25)
           // Distinct stone courses with shallow raked joints.
           const col=stone(j<4?0xc4bba7:0xe6dfce,.932+rnd()*.113)
           const z=.008+.009*rnd(),p=a+.005,q=b-.005
           face(col,[p,y+.006,z,.83],[q,y+.006,z,.83],[q,y+h/47-.005,z],[p,y+h/47-.005,z],a,y)
           a=b
         }
       }
       if(!isEast)belt(pitch,hasDoor)
       if(hasDoor)door(aisle===0)
       else if(!isEast){
         slit(0,1.49,4.29,.052,.26)
         for(let j=0;j<4;j++)box(j===3?trim:base,0,[.28,.69,.913,1.04][j],.123,pitch,[.56,.26,.185,.08][j],[.47,.378,.326,.401][j])
       }
       // Semicircular zakomary, one to each vault.
       arch(wall,0,h,.012,0,4.25,h,0,112)
       let R=3.32,D=.022
       for(const [m,d,t] of [[base,.04,.131],[trim,.115,.04],[wall,.254,.01],[ochre,.014,.123],[trim,.184,.03],[base,.055,.107],[trim,.167,.052],[lead,.1,.103],[lead,.114,-.743]]){
         arch(m,0,h,D,R,d,h,t,112);R+=d;D+=t
       }
       for(let j=0;j<45;j++){
         const a=(j+.5)*PI/45
         const xy=(r,b)=>[r*cos(a+b),h+r*sin(a+b),.347]
         face(trim,xy(3.52,-.02),xy(3.727,-.02),xy(3.727,.02),xy(3.52,.02))
       }
       slit(0,15.18,20.11,.042,.353)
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
 function vault(){
   const A=pitch/2,R=4.324,T=Math.asin(A/R),n=112
   const iron=metal(0x778590),lip=metal(0x8e9da5),fold=metal(0x4e5a61)
   function point(a,v,d=0){
     return [(R+d)*sin(a),h+(R+d)*cos(a),v]
   }
   // Smooth sheets with shallow variations in tone. Their borders and
   // the seams above them share the same circular section.
   for(let i=0;i<4;i++)local(i*PI/2,0,0,0,()=>{
     grid(iron,n,12,(u,v)=>{
       const a=T*(1-2*u),x=abs(R*sin(a))
       return [...point(a,mix(x,A,v)),.976+.033*cos(a*7)+.017*sin(64*v+.91*a)]
     },2*R*T,A)
     // Cap the uphill edge of each diagonal joint once. The narrow
     // trough sits between two folded rims on the adjoining leaves.
     const seam=[[-.113,.012],[-.078,.046],[-.059,.058],[-.045,.055],[-.034,.034],[0,.028],[.034,.034],[.045,.055],[.059,.058],[.078,.046],[.113,.012]]
     grid(fold,64,seam.length-1,(u,v,j,k)=>{
       const [offset,r]=seam[k],a=T*u,w=R*sin(a)
       const d=offset*min(1,u*18,(1-u)*72)
       return [w+d,h+sqrt(R*R-(w-abs(d))**2)+r,w-d]
     },7,.23)
     // Long standing seams are tucked into the valley at each end.
     for(let k=1;k<=7;k++){
       const v=k*A/7,a=Math.asin((v-.034)/R)
       const section=[[-.037,.001],[-.014,.013],[-.012,.049],[.006,.052],[.011,.011],[.029,.001]]
       grid(lip,8*k,section.length-1,(u,t,_,j)=>point(a*(1-2*u),v+section[j][0],section[j][1]),2*a*R,.127)
     }
     for(let j=-5;j<=5;j++){
       const a=T*j/6,x=abs(R*sin(a))+.013
       grid(fold,2,1,(u,v)=>point(a+.0024*(1-2*u),mix(x,A,v),.011*(1-abs(2*u-1))+.003),.022,A-x)
     }
   })
   orb(lip,0,h+R+.012,0,.143,.054,.143,16,5)
 }
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)local(0,(i-1.5)*pitch,0,(j-1)*pitch,vault)
 box(base,0,h/2,0,34,h,25.5)
 for(let i=0;i<4;i++)local(i*PI/2,[0,17,0,-17][i],0,[12.75,0,-12.75,0][i],()=>front(i%2?3:4,i))
 local(PI/2,17,0,0,()=>{
   for(let k=-2;k<=2;k++){
     const x=k*4.89,H=15.05-abs(k)*.67
     local(0,x,0,.33,()=>{
       box(wall,0,H/2,-.227,4.83,H,.541)
       lathe(wall,0,0,[[2.614,0,base],[2.614,.74],[2.51,.82],[2.51,.991],[2.422,1.06],[2.422,H-.5],[2.54,H-.38],[2.54,H-.11],[2.681,H-.03,lead],[2.68,H,lead],[0,H+1.17]],52)
       slit(0,4.73,8.21,2.435,.23)
       for(let j=-6;j<=6;j++)local(j*.232,0,0,0,()=>{
         arch(trim,0,H-1.02,2.449,.239,.095,H-1.02,.053,8)
         box(trim,.29,H-1.41,2.426,.091,.811,.122)
       })
     })
   }
 })
 function crown(x,z,R,y,major){
   local(0,x,0,z,()=>{
     const n=major?12:8,H=major?7.09:5.72
     // Web flashing wraps the cylinder where the vaulted roof runs into
     // the drum. The bedding rings rise from that line to the window belt.
     lathe(wall,0,0,[[R+.386,21.1],[R+.386,25.469,lead],[R+.442,25.539,lead],[R+.447,25.672,lead],[R+.318,25.783],[R+.304,25.871],[R+.286,25.91],[R+.274,25.94],[R+.242,25.948],[R+.204,25.997],[R+.071,26.021],[R+.069,26.087],[R,26.123],[R,y-1.011],[R+.062,y-.943],[R+.062,y-.891],[R+.111,y-.86],[R+.111,y-.549],[R+.172,y-.546],[R+.196,y-.5],[R+.216,y-.452],[R+.219,y-.332],[R+.302,y-.302],[R+.326,y-.222],[R+.334,y-.111],[R+.415,y-.03],[R+.415,y+.052],[R,y+.052]],192)
     const courses=major?17:11,D=(y-27.15)/courses
     for(let i=1;i<=courses;i++){
       const Y=26.128+i*D
       lathe(stone(0xc7baa1),0,0,[[R+.004,Y-.008],[R+.006,Y],[R+.004,Y+.005]],128)
       around(n*2,()=>rect(base,0,Y-D*.5,R+.006,.011,D),i*.167)
     }
     around(n*6,()=>{
       box(trim,0,y-.693,R+.143,.199,.231,.119)
       box(ochre,0,y-.792,R+.175,.211,.076,.096,.192,.082)
     })
     around(n,()=>{
       // Splayed limestone reveal recessed into an outer dressed frame.
       const b=26.646,t=y-1.871,Z=R+.019,r=.321
       rect(glass,0,(b+t)/2,Z,r*2,t-b)
       arch(glass,0,t,Z,0,r,t,0,26)
       let w=r,z=Z
       for(const [m,d,e] of [[bronze,.032,.016],[dark,.023,.051],[base,.119,.117],[trim,.055,.04],[wall,.091,-.018],[base,.018,-.066],[trim,.087,-.023],[wall,.045,-.174]]){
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
     // A smoothly interpolated helmet, with folded joint caps as separate
     // relief. Their highlights remain narrow even near a grazing view.
     const meridian=[[1.067,0],[1.082,.018],[1.078,.031],[1.044,.065],[1.025,.141],[.991,.233],[.892,.383],[.739,.515],[.547,.625],[.299,.755],[.139,.869],[.081,.943],[.068,1]]
     const interpolate=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
     function point(a,t,delta=0){
       const q=t*(meridian.length-1),k=min(meridian.length-2,Math.floor(q))
       const at=j=>interpolate(meridian[max(0,k-1)][j],meridian[k][j],meridian[k+1][j],meridian[min(k+2,meridian.length-1)][j],q-k)
       const radius=R*at(0)+delta
       return [radius*sin(a),y+at(1)*H,radius*cos(a)]
     }
     const sheets=major?48:40
     grid(metal(0xdeb46e),sheets*5,76,(u,v)=>{
       const k=Math.floor(u*sheets+.0001),f=.974+.027*cos(k*2.37)+.021*sin(k*7.46+2*v)
       return [...point(u*tau,v),f]
     },tau*R,H*1.221)
     around(sheets,()=>{
       const ridge=[[-.033,.001],[-.009,.023],[.009,.025],[.029,.001]]
       grid(metal(0xd5a358),3,48,(u,v,i)=>point(ridge[i][0]/R,v,ridge[i][1]*min(1,2*(1.07-v))),.071,H*1.21)
     })
     for(const f of [.194,.329,.448,.553,.646,.74,.861])grid(metal(0xb98c4a),sheets*3,2,(u,v)=>point(u*tau,f+.0018*(2*v-1),.004+.009*sin(PI*v)),tau*R,.03)
     lathe(bronze,0,0,[[R+.16,y-.01],[R*1.076,y+.017],[R*1.086,y+.034],[R*1.087,y+.097],[R*1.075,y+.15]],176)
     const Y=y+H
     lathe(bronze,0,0,[[.41,Y-.21],[.4,Y+.088],[.29,Y+.146],[.238,Y+.348],[.112,Y+.596]],18)
     orb(gold,0,Y+.662,0,.297,.355,.297,20,10)
     box(gold,0,Y+1.99,0,.125,2.832,.123)
     box(gold,0,Y+2.55,0,1.79,.121,.115)
     box(gold,0,Y+3.095,0,.862,.102,.1)
     rod(gold,[-.53,Y+1.95,0],[.53,Y+1.543,0],.056,.056,4,true)
     around(4,()=>{
       const end=point(0,.437,.011)
       grid(bronze,6,31,(u,v)=>[.015*sin(tau*u),mix(Y+1.46,end[1],v)-.31*sin(PI*v),v*end[2]+.015*cos(tau*u)],.092,H)
       orb(gold,0,end[1],end[2],.065,.063,.049,8,5)
     },PI/4)
   })
 }
 crown(4.25,0,4.6,34.505,true)
 for(const x of [-4.25,12.75])for(const z of [-8.5,8.5])crown(x,z,3.571,31.63,false)
 return finish()
}
