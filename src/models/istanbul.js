// The nave axis runs north-west (+z, the narthex) to south-east
// (the apsidal end). The wooden minaret sits on the south-west turret.
import {atelier,PI,sin,cos,abs,max,min,mix,tau,sqrt} from './carving.js'

export function build({mat}){
 const {material,grid,face,box,rect,lathe,local,around,orb,rod,rnd,flower,finish}=atelier(mat,562)
 const brick=material('stone',2.14),rock=material('ashlar',2.6),stone=material('marble',1.89)
 const sheet=material('bronze',2.17),wood=material('wood',2.27),gold=material('gold',1.12)(0xebbf72)
 const dark=material('plain',1)(0x202322),frame=stone(0xd5ba99),veal=stone(0x9c7e67)
 const red=brick(0xbf7560),pink=brick(0xd29b7d),burnt=brick(0xa5634d)
 const base=rock(0xbba58c),light=rock(0xddc4a0),lead=sheet(0x889198),seam=sheet(0x58666f)
 const timber=wood(0x714732),bronze=sheet(0x947044)
 const warm=()=>brick(0xc68668,.84+.22*rnd())
 function arch(m,x,y,z,r,w,t,n=16){
   grid(m,n,1,(u,v)=>[x+(r+w*(1-v))*cos(PI*u),y+(r+w*(1-v))*sin(PI*u),z+t*(1-v)],PI*r,Math.hypot(t,w))
 }
 function portal(x,y,z,r){
   const H=y-1.52
   rect(timber,x,(y+.55)/2,z,r*2,y-.55)
   for(let i=-6;i<=6;i++)rect(wood(0x643726,.72+.64*rnd()),x+i*r*.15,(y+.55)/2,z+.014,r*.137,y-.55)
   for(const s of [-1,1]){
     for(let j=0;j<3;j++){
       const X=x+s*r*.49,Y=1.29+j*H*.396
       box(bronze,X,Y,z+.051,r*.838,H*.34,.048)
       box(timber,X,Y,z+.078,r*.749,H*.307,.061)
       for(const k of [-1,1])for(const l of [-1,1])orb(gold,X+k*.392*r,Y+l*H*.16,z+.083,.039,.038,.026,6,3)
       flower(bronze,X,Y,z+.141,r*.28,8,PI/8)
     }
     const X=x+s*.22
     orb(gold,X,1.93,z+.214,.092)
     grid(bronze,21,7,(u,v)=>[X+(.132+.021*cos(v*tau))*cos(u*tau),1.81+(.132+.021*cos(v*tau))*sin(u*tau),z+.256+.021*sin(v*tau)],.83,.134)
   }
   for(const [w,d,m] of [[.13,.08,veal],[.09,.17,frame],[.22,.14,stone(0xc6b294)],[.117,.21,frame]]){
     for(const s of [-1,1])box(m,x+s*(r+.5*w),(y+.45)/2,z+.5*d,w,y-.45,d)
     box(m,x,y+w*.5,z+.5*d,r*2+2*w,w,d)
     r+=w;y+=w
   }
   box(frame,x,y+.13,z+.15,r*2+.38,.261,.32,r*2+.57,.5)
 }
 // Round-headed openings with deep returns, relieving arches and grilles.
 function lightBay(x,b,y,z,r,n=4,ornate=false){
   const d=r*.19+.11,w=r*.171+.094
   rect(dark,x,(b+y)/2,z,r*2,y-b)
   arch(dark,x,y,z,0,r,0)
   arch(veal,x,y,z,r,w*.62,d)
   arch(frame,x,y,z+d,r+w*.62,w*.308,-.037)
   arch(warm(),x,y,z+d-.037,r+w*.928,w*1.4,-d+.05)
   for(const i of [-1,1]){
     box(veal,x+i*(r+w*.331),(b+y)/2,z+d*.418,w*.644,y-b,d*1.08)
     box(frame,x+i*(r+w*.743),(b+y)/2,z+d*.591,w*.323,y-b,d*.738)
     box(light,x+i*(r+w*.701),y,z+d*.62,w*1.69,.117,d*.99)
   }
   if(ornate){
     for(let j=0;j<15;j++){
       const point=(i,k)=>[x+(r+w*(.97+k*1.33))*cos(i*PI/15),y+(r+w*(.97+k*1.33))*sin(i*PI/15),z+mix(d-.023,.035,k)]
       face(j%2?red:pink,point(j,0),point(j,1),point(j+.94,1),point(j+.94,0))
     }
   }
   box(frame,x,b-.081,z+d*.4,r*2+w*2.6,.179,d*1.7)
   const bars=stone(0xac977b),t=r*2/n
   for(let i=1;i<n;i++){
     const X=t*i-r,H=y-b+sqrt(max(0,r*r-X*X))
     rect(bars,x+X,b+H*.5,z+.027,.057,H)
   }
   for(let Y=b+t;Y<y+r;Y+=t)rect(bars,x,Y,z+.023,2*sqrt(max(0,r*r-max(0,Y-y)**2)),.058)
 }
 function cap(R,y,H,half=false,count=48,stretch=1){
   // Nearly spherical shell, raised standing seams and staggered sheet joints.
   const A=(R*R+H*H)/(2*H),a=Math.acos((A-H)/A),span=half?PI:tau
   for(let i=0;i<count;i++){
     const section=half?9:15,shade=.927+rnd()*.089
     for(let j=0;j<section;j++){
       const phi=(i%2)*.23
       grid(sheet(0x8e979f,shade*(.956+rnd()*.083)),4,2,(u,v)=>{
         const t=(i+u)*span/count,F=(1-(j+v)/section)*a
         const q=F+phi*sin(PI*F/a)*sin(PI*u)/section,B=A+.05*(u===0||u===1)+.021*(v===0||v===1)
         return [B*sin(q)*sin(t-span*.5),y+H-A+B*cos(q),B*sin(q)*cos(t-span*.5)*stretch]
       },span*R/count,H*1.72/section)
     }
   }
 }
 function dome(){
   const R=16.667
   lathe(pink,0,0,[[R+.12,32],[R+.12,41.1],[R+.298,41.19],[R+.298,41.36],[R,41.57],[R,45.84],[R+.29,45.93,lead],[R+.29,46.08,lead],[R,46.14]],160)
   around(40,()=>{
     lightBay(0,41.74,44.639,R+.027,.634,4,true)
     local(PI/40,0,0,0,()=>{
       box(red,0,42.679,R+.663,1.08,3.612,2.19,.853,2.19)
       box(frame,0,44.546,R+.792,.96,.17,2.35)
       box(pink,0,45.325,R+.514,.884,1.45,1.723,.802,.674)
       box(lead,0,46.11,R+.516,.95,.196,.874)
       for(let j=0;j<3;j++)rect(light,0,41.258+j*1.15,R+1.768,.873,.159)
     })
   })
   cap(R,46.1,9.9,false,120,.992)
   lathe(gold,0,0,[[.547,55.94],[.6,56.134],[.303,56.376],[.158,56.778],[.173,57.056],[.056,57.17],[0,57.576]],28)
   orb(gold,0,56.919,0,.317,.318,.317,24,12)
 }
 dome()
 box(red,0,18.977,0,32.93,37.954,33.611)
 function eaves(x,z,y,w,d,t=1){
   box(light,x,y-.41,z,w+.18,.32,d+.18)
   box(burnt,x,y-.176,z,w+.51,.135,d+.51)
   box(seam,x,y,z,w+.733,.223,d+.733)
   box(lead,x,y+t*.5,z,w+.696,t,d+.696,max(.1,w-d*.98),.06)
   const n=Math.floor(w/.82)
   for(let j=0;j<n;j++)for(const k of [-1,1]){
     const X=(j-(n-1)/2)*.82
     rod(seam,[x+X,y+.156,z+k*(d*.498+.19)],[x+X,y+max(.114,min(1,(w/2-abs(X))/(d*.49)))*t+.026,z+k*max(0,d*.495-w*.5+abs(X))],.026,.025,4)
   }
 }
 function tower(x,z){
   box(warm(),x,21.89,z,6.16,43.78,6.46)
   local(0,x,0,z,()=>around(4,k=>{
     const D=k%2?3.082:3.232
     for(let j=0;j<58;j++){
       const y=24.501+j*.326
       for(let q=-3;q<=3;q++){
         const X=q*.854+(j%2?.204:-.204)
         rect(brick(0xb57258,.816+.338*rnd()),X,y,D+.002*rnd(),.839,.303)
       }
     }
   }))
   for(let i=0;i<8;i++){
     const Y=26.74+i*2.171
     box(i%3?base:light,x,Y,z,6.277,.344,6.56)
     box(pink,x,Y+.226,z,6.214,.113,6.55)
   }
   eaves(x,z,43.81,6.32,6.64,1.314)
   local(0,x,0,z,()=>around(4,j=>{
     if(j===0||j===1||j===2)lightBay(0,37.86,39.71,j===1?3.159:3.316,.502,3)
     for(let k=-1;k<=1;k++)box(base,k*1.711,42.959,3.144,.352,.691,.61)
   }))
 }
 // The great lateral tympana stand between pairs of massive pier buttresses.
 function flank(){
   box(warm(),0,10.95,26.217,73.5,21.9,17.066)
   eaves(0,26.217,21.93,73.5,17.066,2.04)
   box(warm(),0,12.476,15.6,34,24.95,3)
   arch(pink,0,24.94,17.1,0,16.97,0,64)
   for(const [r,w,d,c] of [[14.36,.49,1.21,burnt],[14.85,.34,.35,light],[15.19,1.272,.113,red],[16.462,.381,.079,light],[16.843,.669,.063,burnt],[17.512,.28,.12,lead]]){
     const z=r===14.36?17.1:r===14.85?18.31:r===15.19?18.66:r===16.462?18.773:r===16.843?18.852:18.915
     arch(c,0,24.94,z,r,w,d,72)
   }
   grid(lead,70,18,(u,v)=>[17.772*cos(u*PI),24.94+17.772*sin(u*PI),11.26+7.76*v],55,7.76)
   for(let i=-3;i<=3;i++)lightBay(i*3.5,24.69,28.347,17.119,1.149,6,true)
   for(let i=-2;i<=2;i++)lightBay(i*4.367,30.913,36.649-2.039*abs(i),17.123,1.569,7,true)
   box(frame,0,30.394,17.35,26.628,.214,.675)
   for(let i=-4;i<=4;i++){
     if(abs(i)===2)continue
     const X=i*7.94
     local(0,X,0,34.75,()=>{
       for(let j=-1;j<=1;j++){
         lightBay(j*2.085,2.102,6.12,.039,.681)
         lightBay(j*2.085,13.545,17.667,.039,.723)
       }
       for(const y of [6.137,17.684]){
         arch(red,0,y,.052,3.121,.408,.202,26)
         arch(light,0,y,.254,3.529,.111,-.119,26)
       }
       for(const k of [-1,1])box(base,k*3.761,10.836,.214,.493,21.675,.54)
     })
   }
   for(const [y,t,d] of [[.78,1.56,.57],[1.657,.201,.674],[10.84,.23,.36],[11.41,.883,.26],[11.999,.23,.514],[13.201,.17,.314]]){
     box(y===11.41?warm():light,0,y,34.75,73.534,t,d)
   }
   for(const s of [-1,1]){
     tower(18.673*s,18.69)
     // Medieval thrust blocks. Later Ottoman props are excluded.
     for(let j=0;j<2;j++){
       const x=s*(15.27+5.931*j),Y=27.614+j*1.61
       box(warm(),x,Y/2,29.431,5.8,Y,15.973,5.182,15.032)
       for(let k=0;k<13;k++)box(k%2?base:light,x,.955+k*2.03,29.431,5.937-k*.044,.221,16.112-k*.073)
       eaves(x,29.431,Y,5.218,15.164,1.42)
       rod(red,[x,Y+.103,29],[x,36.498,19.116],1.876,2.032,4,true)
       rod(lead,[x,Y+1.49,30.599],[x,38.52,20.52],.219,.257,6)
       lightBay(x,20.31,22.871,37.184,.47,3)
     }
   }
 }
 function halfDome(x,z,y,R,H,small){
   local(0,x,0,z,()=>{
     lathe(small?red:warm(),0,0,[[R,19.372],[R,y-.492],[R+.119,y-.406,light],[R+.119,y-.271],[R+.293,y-.258,lead],[R+.293,y],[R,y+.045]],64,-PI/2,PI/2)
     cap(R,y,H,true,small?24:52)
     const n=small?5:11
     for(let i=0;i<n;i++)local(((i+.5)/n-.5)*PI,0,0,0,()=>{
       lightBay(0,y-(small?2.339:3.401),y-1.581,R+.051,small?.446:.688,3)
       local(PI/(2*n),0,0,0,()=>{
         box(pink,0,y-2.612,R+.01,.821,4.269,1.558,.644,1.246)
         box(lead,0,y-.496,R+.1,.927,.161,1.478)
       })
     })
   })
 }
 function end(front){
   const D=front?43.95:36.75
   box(warm(),0,11.5,(16+D)/2,40.71,23,D-16)
   eaves(0,(16+D)/2,23,40.68,D-16,.756)
   halfDome(0,16.804,28.86,16.733,12.656,false)
   for(const k of [-1,1]){
     local(k*.452,k*12.71,0,26.02,()=>halfDome(0,0,25.792,7.69,6.302,true))
     for(let i=0;i<2;i++){
       const X=k*(25.183+i*7.203)
       for(const y of [1.841,13.94])for(let j=-1;j<=1;j++)lightBay(X+j*1.959,y,y+4.431,36.808,.617)
       arch(pink,X,18.37,36.86,2.899,.446,.072,28)
     }
   }
   if(front){
     // Outer narthex and the higher inner vestibule behind it.
     box(warm(),0,5.042,46.204,63.28,10.084,4.68)
     eaves(0,46.204,10.1,63.28,4.68,.93)
     for(let i=-4;i<=4;i++){
       const x=i*6.83
       for(let j=0;j<42;j++){
         const y=.539+j*.219
         for(let q=-4;q<=4;q++){
           const X=q*.697+(j%2?.166:-.166)
           if(abs(X)<2.51&&y<7.301)continue
           rect(brick(0xc38161,.786+.382*rnd()),x+X,y,48.558+.004*rnd(),.685,.207)
         }
       }
       if(abs(i)<3){
         portal(x,i?4.583:5.036,48.644,i?1.158:1.389)
         lightBay(x,i?5.544:5.957,6.842,48.626,i?1.711:1.946,9,true)
       }else for(let j=-1;j<=1;j++)lightBay(x+j*1.891,2.491,6.911,48.588,.549)
       arch(burnt,x,6.163,48.639,2.926,.357,.093,24)
       for(const s of [-1,1])box(base,x+s*3.1,4.833,48.643,.442,9.666,.614)
       for(let j=0;j<3;j++)box(stone(0xd1b99c),x,.077+j*.156,49.31-j*.232,6.787,.154,1.82-j*.461)
     }
     for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)lightBay(i*7.724+j*2.114,13.301,18.495,44.023,.652)
   }else {
     halfDome(0,34.778,26.524,8.704,7.366,true)
     const R=8.855,d=PI/6
     lathe(pink,0,34.778,[[R,0],[R,23.361],[R-.06,24.841]],6,-PI/2,PI/2)
     local(0,0,0,34.778,()=>{
       for(let i=-2.5;i<=2.5;i++)local(i*d,0,0,0,()=>{
         for(const j of [-1,1])lightBay(j*.889,3.188,9.783,R*cos(d*.5)+.047,.547)
         lightBay(0,14,19.72,R*cos(d*.5)+.047,1.047)
         box(light,0,12,R*cos(d*.5)+.158,4.75,.563,.762)
       })
     })
     for(let i=-3;i<=3;i++)if(abs(i)>=2)lightBay(i*4.743,13.745,18.519,36.844,.935)
   }
   for(const s of [-1,1]){
     const X=14.01*s,Y=16.77
     if(front)for(let j=0;j<49;j++){
       const y=.731+j*.316
       for(let k=-1;k<=1;k++){
         const d=50.989-.02747*y
         rect(rock(0xb69d80,.822+.413*rnd()),X+k*1.041+(j%2?.117:-.117),y,d+.028,.991,.307)
       }
     }
     box(base,X,Y/2,front?45.88:36.418,3.519,Y,front?10.218:7.266,3.317,front?9.296:6.82)
     for(let i=0;i<8;i++)box(pink,X,1.221+i*2.072,front?45.88:36.418,3.607,.377,front?10.252-i*.113:7.297-i*.054)
     eaves(X,front?45.88:36.418,Y,3.317,front?9.296:6.82,.867)
     if(front){
       rod(pink,[X,17.308,48.372],[X,23.136,42.241],1.073,1.158,4,true)
       rod(seam,[X,18.365,49.26],[X,24.03,43.023],.095,.095,5)
     }
   }
 }
 for(const s of [-1,1]){
   local(s*PI/2,0,0,0,flank)
   local(s<0?PI:0,0,0,0,()=>end(s>0))
 }
 // Timber minaret on the turret. Its gallery, roof and detail are conjectural.
 local(0,18.69,0,18.673,()=>{
   lathe(timber,0,0,[[1.755,43.729],[1.755,45.374],[1.498,45.811],[1.157,46.158],[1.018,50.98],[1.24,51.247],[1.935,51.86],[2.04,51.939],[2.04,52.151],[.892,52.151],[.892,55.814],[1.205,55.861,lead],[.11,59.91,gold],[.108,60.163],[.001,60.522]],20)
   orb(gold,0,60.167,0,.183)
   around(20,()=>{
     rod(wood(0xa57a54),[0,45.906,1.311],[0,51.112,1.009],.062,.049,4,true)
     rod(timber,[0,50.401,1.01],[0,51.881,1.932],.066,.128,4,true)
     for(const k of [-1,1]){
       box(wood(0x966747),k*.136,52.714,1.921,.073,1.146,.073)
       rod(timber,[k*.27,52.205,1.922],[-k*.27,53.106,1.922],.032,.032,5)
     }
     box(wood(0xb38256),0,53.232,1.931,.628,.105,.127)
     rod(seam,[0,55.87,1.199],[0,59.91,.111],.029,.02,4)
   })
 })
 return finish()
}
