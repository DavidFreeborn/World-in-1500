// South (+z) faces Cathedral Square. The 4 by 3 module is read from
// pilaster centre to pilaster centre, independently of the projecting apses.
import {atelier,PI,sin,cos,abs,max,min,mix,tau,sqrt} from './carving.js'

export function build({mat}){
 const {material,grid,face,box,rect,lathe,local,around,orb,rod,rnd,flower,finish}=atelier(mat,1479)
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
 function chain(x,y,z,n,r,w){
   for(let i=0;i<n;i++){
     const a=(i+.5)*PI/n
     local(0,x+r*cos(a),y+r*sin(a),z,()=>flower(gold,0,0,0,w,6,a))
   }
 }
 function door(){
   const y=4.18,r=1.23
   // Paired doors, raised panel borders, chased rosettes and ring pulls.
   rect(iron,0,(y+.46)/2,.055,r*2,y-.46)
   arch(iron,0,y,.055,0,r,y,0)
   arch(bronze,0,y,.061,.954,.084,y,.039)
   arch(gold,0,y,.077,.918,.036,y,.018)
   arch(bronze,0,y,.071,.325,.069,y,.043)
   chain(0,y,.101,8,.672,.201)
   chain(0,y,.107,17,1.12,.087)
   for(let i=1;i<8;i++){
     const a=PI*i/8
     rod(bronze,[.39*cos(a),y+.39*sin(a),.081],[.945*cos(a),y+.945*sin(a),.081],.022,.022,5)
   }
   box(gold,0,y,.103,2.467,.039,.042)
   for(const k of [-1,1]){
     for(let i=0;i<5;i++)for(let j=0;j<2;j++){
       let x=k*(.313+j*.604),Y=1.01+i*.682
       box(bronze,x,Y,.097,.589,.677,.06)
       box(iron,x,Y,.126,.496,.57,.035)
       flower(gold,x,Y,.154,.191,8,PI/8)
       for(const a of [-1,1])for(const b of [-1,1])orb(gold,x+.254*a,Y+.29*b,.145,.03,.03,.02,6,3)
     }
     const x=.18*k
     orb(gold,x,1.79,.19,.072)
     grid(bronze,22,7,(u,v)=>[x+(.109+.016*cos(v*tau))*cos(u*tau),1.69+(.109+.016*cos(v*tau))*sin(u*tau),.25+.016*sin(v*tau)],.72,.1)
   }
   for(let j=0;j<=6;j++){
     const R=r+j*.27,Z=.07+j*.112
     arch(j%2?ochre:wall,0,y,Z,R,0,.55,.1)
     arch(j%2?base:trim,0,y,Z+.1,R,.27,.55,.012)
     if(j===2||j===5)chain(0,y,Z+.123,38,R+.135,.108)
     else {
       grid(trim,32,8,(u,v)=>{const q=PI*u,s=PI*v,R1=R+.135*(1+cos(s));return [R1*cos(q),y+R1*sin(q),Z+.11+.121*sin(s)]},PI*R,.38)
       for(const k of [-1,1]){
         const X=(R+.135)*k,D=Z+.11
         lathe(trim,X,D,[[.212,.55],[.212,.81],[.16,.87],[.149,.98],[.178,1.02],[.132,1.11],[.132,3.76],[.17,3.82],[.14,3.9],[.217,4.06],[.217,4.18],[0,4.18]],12)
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
       if(hasDoor)door()
       else if(!isEast){
         slit(0,1.49,4.29,.052,.26)
         for(let j=0;j<4;j++)box(j===3?trim:base,0,[.28,.69,.913,1.04][j],.123,pitch,[.56,.26,.185,.08][j],[.47,.378,.326,.401][j])
       }
       // Semicircular zakomary, one to each vault.
       arch(wall,0,h,.012,0,4.25,h,0,32)
       let R=3.32,D=.022
       for(const [m,d,t] of [[base,.04,.131],[trim,.115,.04],[wall,.254,.01],[ochre,.014,.123],[trim,.184,.03],[base,.055,.107],[trim,.167,.052],[lead,.1,.103],[lead,.114,-.743]]){
         arch(m,0,h,D,R,d,h,t,36);R+=d;D+=t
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
   for(let j=0;j<n;j++){
     // Barrel sheeting with standing seams down the fall of the roof.
     const x=(j+.5-n/2)*pitch,D=(n===4?12.75:17)
     for(let k=0;k<21;k++)grid(metal(0x606c74,.87+.22*rnd()),28,2,(u,v)=>[
       x+(4.292+.039*abs(v*2-1))*cos(PI*u),
       h+(4.292+.039*abs(v*2-1))*sin(PI*u),
       -D+(k+v)*D/21
     ],13.5,D/21)
   }
 }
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
     lathe(wall,0,0,[[R+.42,21.1],[R+.42,25.722],[R+.326,25.82],[R+.326,25.94],[R,26.02],[R,y-.91],[R+.07,y-.86],[R+.07,y-.53],[R+.208,y-.45],[R+.208,y-.29],[R+.311,y-.25],[R+.311,y-.094],[R+.415,y-.03],[R+.415,y+.052],[R,y+.052]],84)
     around(n,()=>slit(0,26.738,y-1.72,R+.02,.306),PI/n)
     around(n*6,()=>box(ochre,0,y-.693,R+.119,.199,.219,.137))
     // A pointed helmet over the drum. Treat its sheets as warm-toned
     // metal, without projecting the documented 1550 gilding backwards.
     const section=[[1.073,.001],[1.083,.022],[1.045,.058],[1.027,.131],[.99,.229],[.889,.384],[.728,.512],[.547,.625],[.289,.754],[.13,.874],[.067,1]]
     const point=(k,t,a,d)=>{
       const [r,v]=section[k],[s,w]=section[k+1],D=mix(r,s,t)*R+d
       return [D*sin(a),y+mix(v,w,t)*H,D*cos(a)]
     }
     const sheets=major?48:40
     for(let i=0;i<sheets;i++)for(let k=0;k<section.length-1;k++){
       grid(metal(0xd9ac60,.897+rnd()*.193),4,1,(u,v)=>point(k,v,(i+u)*tau/sheets,u===0||u===1?.037:0),tau*R/sheets,H*(section[k+1][1]-section[k][1]))
     }
     const Y=y+H
     lathe(bronze,0,0,[[.41,Y-.21],[.4,Y+.088],[.29,Y+.146],[.238,Y+.348],[.112,Y+.596]],18)
     orb(gold,0,Y+.662,0,.297,.355,.297,20,10)
     box(gold,0,Y+1.99,0,.125,2.832,.123)
     box(gold,0,Y+2.55,0,1.79,.121,.115)
     box(gold,0,Y+3.095,0,.862,.102,.1)
     rod(gold,[-.53,Y+1.95,0],[.53,Y+1.543,0],.056,.056,4,true)
     around(4,()=>rod(bronze,[0,Y+1.46,0],[0,y+H*.302,R*.945],.013,.013,5),PI/4)
   })
 }
 crown(4.25,0,4.6,34.505,true)
 for(const x of [-4.25,12.75])for(const z of [-8.5,8.5])crown(x,z,3.571,31.63,false)
 return finish()
}
