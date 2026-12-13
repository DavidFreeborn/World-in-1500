// The nave axis runs north-west (+z, the narthex) to south-east
// (the apsidal end). The wooden minaret sits on the south-west turret.
import {atelier,PI,sin,cos,abs,max,min,mix,tau,sqrt} from './carving.js'

import {fittings} from './fittings.js'

export function build({mat,variant}){
 const first=variant==='istanbul-537',church=first||variant==='istanbul-562'
 const {material,grid,face,box,rect,lathe,local,around,orb,rod,rnd,flower,finish}=atelier(mat,562)
 const {pull,chased}=fittings(grid,orb)
 const brick=material('stone',2.14),rock=material('ashlar',2.6),stone=material('marble',1.89)
 const sheet=material('bronze',2.17,{metalness:.24,roughness:.722}),wood=material('wood',2.27),gold=material('gold',1.12)(0xebbf72)
 const dark=material('plain',1)(0x202322),frame=stone(0xd5ba99),veal=stone(0x9c7e67)
 const red=brick(0xbf7560),pink=brick(0xd29b7d),burnt=brick(0xa5634d)
 const base=rock(0xbba58c),light=rock(0xddc4a0),lead=sheet(0x858885),seam=sheet(0x666962)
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
       chased(bronze,gold,X,Y,z+.109,r*.28,8,PI/8)
     }
     const X=x+s*.22
     pull(bronze,gold,X,1.93,z+.086,.125)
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
   arch(veal,x,y,z-.108,r,0,.108)
   arch(veal,x,y,z,r,w*.62,d)
   arch(frame,x,y,z+d,r+w*.62,w*.308,-.037)
   arch(warm(),x,y,z+d-.037,r+w*.928,w*1.4,-d+.05)
   arch(burnt,x,y,z+.013,r+w*2.328,0,-.143)
   for(const i of [-1,1]){
     box(veal,x+i*(r+w*.321),(b+y)/2,z+d*.491-.051,w*.661,y-b,d*.994+.112)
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
     box(bars,x+X,b+H*.5,z+.026,.044,H,.045)
   }
   for(let Y=b+t;Y<y+r;Y+=t)box(bars,x,Y,z+.022,2*sqrt(max(0,r*r-max(0,Y-y)**2)),.046,.042)
 }
 // Rolled ribs follow meridians of the roof. The folded edges of the
 // sheets lie on the same spherical surface and meet at the ribs.
 function cap(R,y,H,half=false,count=48,stretch=1){
   const A=(R*R+H*H)/(2*H),a=Math.acos((A-H)/A),span=half?PI:tau
   const length=a*A,rows=Math.ceil(length/1.313),arc=span/count
   function point(t,q,h=0,tone=1){
     const d=(A+h)*sin(q)
     return [d*sin(t),y+H-A+(A+h)*cos(q),d*cos(t)*stretch,tone]
   }
   const fold=[[0,.047,1.021],[.013,.042,.981],[.024,.017,.827],[.046,.003,.831],[.294,0,.998],[.656,.001,1.01],[.955,.003,.884],[.979,.017,.84],[.988,.041,.956],[1,.047,1.021]]
   for(let i=0;i<count;i++){
     const start=i*arc-span*.5,shade=.927+rnd()*.112
     for(let row=0;row<rows;row++){
       const value=shade*(.934+rnd()*.111)
       // Uniform-width rolls on each meridian. Both panels share the
       // entire edge, including a gradual return into the crown.
       grid(sheet(0x91918b,value),fold.length-1,6,(u,v,j,k)=>{
         const [t,d,patina]=fold[j]
         const q=(1-(row+(k===5?.982:v))/rows)*a
         const width=A*sin(q)*arc,scale=min(1,width/.18)
         const f=t<.05||t>.95?.783/max(.783,width):1
         const dx=(t>.5?1-(1-t)*f:t*f)
         const ripple=j===4||j===5?.0042*sin((i+row+j)*2.04+v*3.2)*sin(PI*v):0
         const h=(k===0||k===6?.014:k===5?.004:.005)+d*scale+ripple
         return point(start+dx*arc,q,h,patina*(k===5?.852:k===0?1.042:1))
       },arc*A*sin((1-(row+.5)/rows)*a),length/rows,i*.873,row*length/rows)
     }
   }
   const stop=half?.319:.591
   grid(lead,count,6,(u,v)=>point((u-.5)*span,(1-v)*stop/A,.057-.064*(1-v)**11),stop*span,stop)
   grid(seam,count*3,4,(u,v)=>point((u-.5)*span,a+.045*cos(PI*v)/A,.061*sin(PI*v)),span*R,.134)
 }
 function cross(y){
   lathe(gold,0,0,[[.427,y-.063],[.444,y+.131],[.304,y+.205],[.118,y+.382],[.101,y+.571]],56)
   orb(gold,0,y+.49,0,.161,.144,.161,28,16)
   box(gold,0,y+1.61,0,.131,2.149,.126)
   box(gold,0,y+1.937,0,1.466,.131,.129)
   for(const s of [-1,1])box(gold,s*.714,y+1.937,0,.076,.176,.154)
   box(gold,0,y+2.663,0,.176,.074,.154)
   orb(gold,0,y+1.937,0,.129,.129,.123,24,12)
 }
 function dome(){
   const R=16.667
   // The twenty Byzantine feet refer to the difference at the crown.
   // The split between the height of the ring and the curvature of the
   // vault is a reconstruction. The earlier profile is deliberately low.
   const crown=first?49.76:56,ring=first?44.06:46.1
   const spring=first?42.867:44.639
   const top=ring-1.571
   lathe(pink,0,0,[[R+.12,32],[R+.12,39.69],
     [R+.498,39.73],[R+1.758,40.633,light],[R+1.852,40.704],[R+1.852,40.847,lead],[R+.298,41.19],[R+.298,41.36],[R,41.57],[R,ring-.26],[R+.29,ring-.17,lead],[R+.29,ring-.02,lead],[R,ring+.04]],160)
   around(40,()=>{
     lightBay(0,41.74,spring,R+.027,first?.548:.634,4,true)
     local(PI/40,0,0,0,()=>{
       box(red,0,(40.873+top)/2,R+.663,1.08,top-40.873,2.19,.853,2.19)
       box(frame,0,top+.017,R+.792,.96,.17,2.35)
       box(pink,0,ring-.775,R+.514,.884,1.45,1.723,.802,.674)
       box(lead,0,ring+.01,R+.516,.95,.196,.874)
       for(let h=41.258;h<top;h+=1.15)rect(light,0,h,R+1.768,.873,.159)
     })
   })
   cap(R,ring,crown-ring,false,120,.992)
   if(church)cross(crown)
   else{
     lathe(gold,0,0,[[.547,55.94],[.6,56.134],[.303,56.376],[.158,56.778],[.173,57.056],[.056,57.17],[0,57.576]],36)
     orb(gold,0,56.919,0,.317,.318,.317,32,18)
   }
 }
 dome()
 box(red,0,18.977,0,32.93,37.954,33.611)
 box(lead,0,37.971,0,33.013,.069,33.743)
 // Each plane of the hip is clad separately. Inside a pan the uphill
 // extent is clipped to both mitres. End every raised fold at a hip or
 // ridge roll, including those on the short ends of very long roofs.
 function eaves(x,z,y,w,d,t=1){
   box(light,x,y-.41,z,w+.18,.32,d+.18)
   box(burnt,x,y-.176,z,w+.51,.135,d+.51)
   box(seam,x,y-.046,z,w+.572,.138,d+.572,w+.657,d+.657)
   box(lead,x,y+.053,z,w+.673,.08,d+.673,w+.736,d+.736)
   const W=w/2+.362,D=d/2+.362,H=min(W,D)
   const L=Math.hypot(H,t),pitch=t/H
   local(0,x,y+.091,z,()=>{
     around(4,i=>{
       const A=i%2?D:W,B=i%2?W:D
       const end=X=>min(H,A-abs(X))
       const point=(X,s,h=0,k=1)=>[X,s*pitch+h,B-s,k]
       const n=Math.max(1,Math.round(2*A/.783))
       const rails=Array.from({length:n+1},(_,j)=>mix(-A,A,j/n))
       const rows=Math.ceil(L/1.425)
       for(let j=0;j<n;j++){
         const a=rails[j],b=rails[j+1],shade=.94+.108*rnd()
         const cuts=[a,...new Set([H-A,A-H].filter(X=>X>a+.001&&X<b-.001)),b]
         for(let k=1;k<cuts.length;k++){
           const u=cuts[k-1],v=cuts[k]
           for(let l=0;l<rows;l++){
             const foot=H*l/rows,head=H*(l+1)/rows
             const X=max(u,foot-A),Y=min(v,A-foot)
             if(X>=Y-.0004)continue
             // Where the head also meets the hip, cut the sheet there.
             const breaks=[X,...[head-A,A-head].filter((p,j)=>p>X+.001&&p<Y-.001&&(!j||head!==A)),Y]
             const pan=sheet(0x8c8d88,shade*(.895+.196*rnd()))
             for(let k=1;k<breaks.length;k++){
               const p=breaks[k-1],q=breaks[k]
               if(q-p<.0001)continue
               const r=min(head,end(p)),s=min(head,end(q))
               // Fold the lower lip under the sheet and splay the lap
               // in the direction of drainage. It ends at the mitre.
               const lap=min(r,s)-foot>.064&&l
               const height=lap?[0,.013,.03,null,null]:[0,null,null]
               grid(pan,2,height.length-1,(U,V,j,t)=>{
                 const X=mix(p,q,U),length=mix(r,s,U)-foot
                 const mid=t===height.length-2
                 const span=mid?length*.52:t===height.length-1?length:height[t]
                 const wave=mid&&j===1?.009*sin(1.84*X+.992*foot):0
                 const rise=lap&&t===1?.013:lap&&t===2?.009:.005
                 return point(X,foot+span,rise+wave,(mid?1.023:t===0&&lap?.793:t===1?1.034:.972)*(j===0||j===2?.932:1))
               },q-p,(r+s)*.5-foot,p,foot)
             }
           }
         }
         if(j)rod(sheet(0x80807a,shade),point(a,0,.013),point(a,end(a),.013),.021,.022,10)
       }
       rod(sheet(0x777872),point(-A,0,.001),point(A,0,.001),.022,.022,10)
       rod(sheet(0x868783),point(A,0,.006),point(A-H,H,.006),.041,.043,12)
       if(i<2&&A-H>.001)rod(sheet(0x868783),point(H-A,H,.003),point(A-H,H,.003),.048,.048,12)
     })
   })
 }
 // A brick slope over the medieval counterforts. Its sides meet in
 // horizontal beds and its lead cap follows the actual pitch.
 function ramp(x,width,z0,z1,high,low){
   const depth=z1-z0,rise=high-low,run=Math.hypot(depth,rise)
   const n=Math.ceil(rise/.143),d=width/2
   const wall=rock(0xc78268)
   const foot=low-1.64
   for(const s of [-1,1]){
     const X=x+s*d
     const side=(m,a,b,c,d,u,v)=>s>0?face(m,b,a,d,c,u,v):face(m,a,b,c,d,u,v)
     side(wall,[X,foot,z0],[X,foot,z1],[X,low,z1],[X,high,z0])
     // Show thin, offset brick courses on the sloping return. Avoid
     // stretching a square texture across a triangular face.
     for(let i=0;i<n;i++){
       const y=mix(low,high,i/n),h=mix(low,high,(i+1)/n)
       const a=mix(z1,z0,i/n),b=mix(z1,z0,(i+1)/n)
       for(let z=z0-(i%2)*.19;z<a;z+=.381){
         const far=min(z+.375,a),farTop=min(z+.375,b),near=max(z,z0)
         if(near>=far-.002)continue
         const x0=X+s*.007
         side(brick(0xbc785c,.86+.265*rnd()),[x0,y+.004,near],[x0,y+.004,far],
           [x0,h-.004,max(near,farTop)],[x0,h-.004,near],near,y)
       }
     }
   }
   rect(wall,x,(foot+low)/2,z1,width,low-foot)
   face(wall,[x+d,foot,z0],[x-d,foot,z0],[x-d,high,z0],[x+d,high,z0])
   const g=d+.094
   const p=(X,s,h=0)=>[x+X,mix(low,high,s)+h,mix(z1,z0,s)]
   const count=Math.ceil(width/.783),rows=Math.ceil(run/1.321)
   for(let i=0;i<count;i++){
     const a=mix(-g,g,i/count),b=mix(-g,g,(i+1)/count)
     for(let j=0;j<rows;j++){
       const r=j/rows,t=(j+1)/rows
       face(sheet(0x90928c,.917+.134*rnd()),p(a,r,.043),p(b,r,.043),p(b,t,.043),p(a,t,.043),a,r*run)
       if(j)rod(sheet(0x737674),p(a,r,.048),p(b,r,.048),.009,.009,5)
     }
     if(i)rod(sheet(0x80817e),p(a,0,.05),p(a,1,.05),.034,.034,7)
   }
   for(const s of [-1,1]){
     face(seam,p(s*g,0,-.108),p(s*g,1,-.108),p(s*g,1,.046),p(s*g,0,.046))
     face(seam,p(s*g,1,.046),p(s*g,1,-.108),p(s*g,0,-.108),p(s*g,0,.046))
     rod(lead,p(s*g,0,.043),p(s*g,1,.043),.048,.048,8)
   }
   for(const t of [0,1])face(seam,p(-g,t,-.104),p(g,t,-.104),p(g,t,.05),p(-g,t,.05))
   rod(lead,p(-g,0,.037),p(g,0,.037),.062,.062,10)
   box(lead,x,low-.144,z1,g*2+.049,.077,.132)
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
 // The pink mortar contains crushed brick and its beds can be thicker
 // than the bricks. Keep all these faces in a single wall plane, with
 // colour breaks along the joints, even when seen from directly below.
 function brickwork(a,b,bottom,top,z){
   const n=Math.round((top-bottom)/.096)
   const quad=(m,p,q,y,t)=>face(m,[p,y,z,.954],[q,y,z,.97],[q,t,z,1.027],[p,t,z],p,y)
   for(let j=0;j<n;j++){
     const y=mix(bottom,top,j/n),t=mix(bottom,top,(j+1)/n),h=y+.036+.006*rnd()
     const mortar=brick(0xbd8a72,.949+.095*rnd())
     quad(mortar,a,b,h,t)
     for(let p=a;p<b-.0001;){
       const q=min(b,p+((p===a&&j%2)?.171:.322)+.042*rnd())
       const e=q<b?min(b,q+.017+.015*rnd()):b
       quad(brick(0xb57458,.819+.296*rnd()),p,q,y,h)
       if(q<e)quad(mortar,q,e,y,h)
       p=e
     }
   }
 }
 // The great lateral tympana stand between pairs of massive pier buttresses.
 function flank(){
   box(warm(),0,6.601,26.217,73.5,13.202,17.066)
   // Recess the backing by a mortar bed behind the gallery face.
   box(burnt,0,17.551,26.217,73.48,8.698,17.046)
   // Continue the gallery wall round the corner to the narthex.
   brickwork(-36.75,36.75,13.202,21.9,34.75)
   for(const side of [-1,1])local(side*PI/2,side*36.75,0,26.217,()=>brickwork(-8.533,8.533,13.202,21.9,0))
   local(PI,0,0,17.684,()=>rect(warm(),0,17.551,0,73.5,8.698))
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
     if(!church&&abs(i)===2)continue
     const X=i*7.94
     local(0,X,0,34.75,()=>{
       for(let j=-1;j<=1;j++){
         lightBay(j*2.085,2.102,6.12,.039,.681)
         lightBay(j*2.085,13.545,17.667,.039,.723)
       }
       for(const y of [6.137,17.684]){
         arch(burnt,0,y,-.012,3.121,0,.083,42)
         arch(red,0,y,.071,3.121,.408,.068,42)
         arch(light,0,y,.139,3.529,.111,-.031,42)
         arch(veal,0,y,.108,3.64,0,-.124,42)
       }
       for(const k of [-1,1])box(base,k*3.761,10.836,.214,.493,21.675,.54)
     })
   }
   for(const [y,t,d] of [[.78,1.56,.57],[1.657,.201,.674],[10.84,.23,.36],[11.41,.883,.26],[11.999,.23,.514],[13.201,.17,.314]]){
     box(y===11.41?warm():light,0,y,34.75,73.534,t,d)
   }
   for(const s of [-1,1]){
     tower(18.673*s,18.69)
     if(church)continue
     // Medieval thrust blocks. Later Ottoman props are excluded.
     for(let j=0;j<2;j++){
       const x=s*(15.27+5.931*j),Y=27.614+j*1.61
       box(warm(),x,Y/2,29.431,5.8,Y,15.973,5.182,15.032)
       for(let k=0;k<13;k++)box(k%2?base:light,x,.955+k*2.03,29.431,5.937-k*.044,.221,16.112-k*.073)
       eaves(x,29.431,Y,5.218,15.164,1.42)
       ramp(x,3.784,20.279,34.095,38.74,Y+1.601)
       lightBay(x,20.31,22.871,37.184,.47,3)
     }
   }
 }
 function halfDome(x,z,y,R,H,small,extension=0){
   local(0,x,0,z,()=>{
     lathe(small?red:warm(),0,0,[[R,19.372],[R,y-.492],[R+.119,y-.406,light],[R+.119,y-.271],[R+.293,y-.258,lead],[R+.293,y],[R,y+.045]],64,-PI/2,PI/2)
     cap(R,y,H,true,small?24:52)
     // The vertical back of each shell rises above the adjoining roof
     // near its shoulders. Close those exposed lunettes to the eaves.
     const radius=(R*R+H*H)/(2*H),angle=Math.acos((radius-H)/radius)
     grid(red,80,2,(u,v)=>{
       const a=angle*(1-2*u)
       return [radius*sin(a),mix(19.371,y+H-radius+radius*cos(a),v),-.038]
     },2*R,H)
     grid(seam,80,1,(u,v)=>{
       const a=angle*(1-2*u)
       return [(radius+.038)*sin(a),y+H-radius+(radius+.038)*cos(a),v*.115-.049]
     },2*R,.115)
     if(extension){
       // Carry the apse roof back into the great eastern half-dome.
       // Its rear edge would otherwise hang above the sanctuary roof.
       const n=32
       const vault=(t,z,d=0)=>[sin(t)*(radius+d),y+H-radius+cos(t)*(radius+d),z]
       box(red,0,(y+19.372)/2,-extension*.5,R*2,y-19.372,extension)
       for(let i=0;i<n;i++){
         const a=angle*(2*i/n-1),b=angle*(2*(i+1)/n-1)
         grid(sheet(0x92928c,.906+.153*rnd()),4,3,(u,v)=>vault(mix(a,b,u),-extension*v),radius*(b-a),extension,i*.741,0)
         rod(sheet(0x7d807c),vault(a,.03,.024),vault(a,-extension,.024),.03,.03,7)
       }
       for(let j=1;j<extension/1.261;j++)
         grid(seam,104,1,(u,v)=>vault((2*u-1)*angle,-1.261*j-.028*v,.006),2*radius*angle,.028)
     }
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
   if(front){
     for(const side of [-1,1])local(side*PI/2,side*20.355,0,40.35,()=>brickwork(-3.604,3.604,10.1,22.981,.009))
     brickwork(-20.364,20.364,10.1,22.981,D+.009)
   }
   eaves(0,(16+D)/2,23,40.68,D-16,.756)
   halfDome(0,16.804,28.86,16.733,12.656,false)
   for(const k of [-1,1]){
     local(k*.452,k*12.71,0,26.02,()=>halfDome(0,0,25.792,7.69,6.302,true))
     for(let i=0;i<2;i++){
       const X=k*(25.183+i*7.203)
       for(const y of [1.841,13.94])for(let j=-1;j<=1;j++)lightBay(X+j*1.959,y,y+4.431,36.808,.617)
       arch(veal,X,18.37,36.741,2.899,0,.079,42)
       arch(pink,X,18.37,36.82,2.899,.446,.036,42)
       arch(burnt,X,18.37,36.856,3.345,0,-.117,42)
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
     halfDome(0,34.778,26.524,8.704,7.366,true,7.99)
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
   if(church)return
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
       ramp(X,2.22,42.526,48.593,24.413,17.816)
     }
   }
 }
 for(const s of [-1,1]){
   local(s*PI/2,0,0,0,flank)
   local(s<0?PI:0,0,0,0,()=>end(s>0))
 }
 // Twin west stair turrets flanking the western half-dome. A short
 // wooden shaft and balcony rise from the southern one in the model.
 for(const s of [-1,1])local(0,s*11.91,0,34.872,()=>{
   box(red,0,25.769,0,5.692,8.29,6.163)
   for(let j=0;j<5;j++)box(j%2?pink:frame,0,24.236+j*1.274,0,5.79,.19,6.262)
   lightBay(0,25.714,27.735,3.19,.541,3,true)
   eaves(0,0,29.996,5.677,6.172,.423)
   lathe(warm(),0,0,[[2.372,29.841],[2.372,31.948],[2.508,32.092],[2.467,32.227],[2.255,32.241,lead],[2.327,32.411,lead],[1.669,33.226,lead],[.966,33.646,lead],[0,33.878]],16)
   around(8,()=>lightBay(0,30.777,31.248,2.384,.216,2))
 })
 if(!church)local(0,11.91,-7,34.872,()=>{
   lathe(timber,0,0,[[1.786,39.684],[1.786,40.633],[1.325,41.157],[1.152,41.477],[1.023,50.98],[1.242,51.247],[1.935,51.86],[2.04,51.939],[2.04,52.151],[.892,52.151],[.892,55.814],[1.205,55.861,lead],[.11,59.91,gold],[.108,60.163],[.001,60.522]],20)
   orb(gold,0,60.167,0,.183)
   for(const y of [41.417,44.073,47.241,50.648])lathe(bronze,0,0,[[1.136,y-.088],[1.226,y-.053],[1.225,y+.051],[1.061,y+.108]],20)
   around(20,i=>{
     const post=wood(0x936242,.791+rnd()*.449)
     rod(post,[0,41.296,1.172],[0,51.112,1.009],.062,.049,4,true)
     rod(timber,[0,50.401,1.01],[0,51.881,1.932],.066,.128,4,true)
     rod(post,[0,51.658,1.719],[0,52.081,1.418],.052,.061,4,true)
     if(!((i+1)%4))rect(dark,0,49.567,1.042,.191,.584)
     for(const k of [-1,1]){
       box(wood(0x966747),k*.136,52.714,1.921,.073,1.146,.073)
       rod(timber,[k*.27,52.205,1.922],[-k*.27,53.106,1.922],.032,.032,5)
     }
     box(wood(0xb38256),0,53.232,1.931,.628,.105,.127)
     box(bronze,0,52.318,1.931,.623,.068,.123)
     rod(seam,[0,55.87,1.199],[0,59.91,.111],.029,.02,4)
   })
   box(timber,0,53.132,.914,.799,1.956,.12)
   for(let j=-2;j<=2;j++)box(wood(0x835336),j*.14,53.132,.996,.13,1.896,.036)
 })
 // The 1493 storm illustration suggests a second minaret. Represent it
 // in brick on a buttress at the apse end. Neither attribution nor the
 // survival of fifteenth-century material in this corner is certain.
 if(!church)local(0,34.44,0,-36.05,()=>{
   box(base,0,7.422,0,7.842,14.844,7.644,7.24,7.174)
   for(let j=0;j<12;j++)box(j%2?burnt:pink,0,.781+j*1.209,0,7.962-j*.052,.271,7.733-j*.04)
   box(light,0,15.139,0,7.543,.807,7.43,7.667,7.553)
   local(0,0,15.54,0,()=>{
     lathe(base,0,0,[[3.177,0],[3.177,.42],[3.023,.52],[3.022,3.431],[3.183,3.534],[3.151,3.747],[1.793,6.434],[1.854,6.539],[1.854,6.771],[1.647,6.847]],12)
     lathe(burnt,0,0,[[1.648,6.841],[1.648,25.051],[1.697,25.091],[1.692,25.387],[1.729,25.501],[2.266,26.517],[2.438,26.551],[2.438,26.844],[1.346,26.844],[1.346,33.389],[1.517,33.511],[1.517,33.609]],112)
     // Staggered courses on the shaft and smaller upper chamber.
     for(const [Y,top,R,n,rows] of [[6.847,25.076,1.651,35,163],[26.831,33.376,1.35,31,60]]){
       for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
         const point=(a,t,d=0)=>{
           const q=(i+(j%2)*.5+a)*tau/n
           return [(R+d)*sin(q),mix(Y,top,(j+t)/rows),(R+d)*cos(q)]
         }
         const m=brick(0xbd674d,.731+.453*rnd())
         face(m,point(.017,.069),point(.984,.069),point(.984,.936),point(.017,.936),i*tau*R/n,j*.113)
       }
     }
     for(const y of [6.861,7.157,24.711,24.985,25.324,26.611,26.851,33.307,33.491]){
       const R=y>32?1.419:y>26?2.422:1.69
       lathe(frame,0,0,[[R-.078,y-.116],[R+.061,y-.076],[R+.087,y+.013],[R+.022,y+.081],[R-.081,y+.108]],72)
     }
     for(let i=0;i<6;i++)local(.664+i*1.713,0,0,0,()=>{
       rect(dark,0,9.097+i*2.819,1.679,.176,.616)
       box(frame,0,8.723+i*2.819,1.711,.328,.071,.202)
     })
     around(24,i=>{
       // Polygonal balcony with a stepped corbel course, carved parapet
       // and stone coping. Use the same spacing for supports and panels.
       for(let j=0;j<3;j++)local(j%2?PI/24:0,0,0,0,()=>{
         const y=25.436+j*.339,D=1.852+j*.19
         box(i%2?frame:light,0,y,D,.139,.617,.181,.384,.285)
         arch(veal,0,y+.019,D+.129,.115,.069,.032,9)
       })
       box(light,0,27.353,2.326,.609,1.066,.175)
       for(const s of [-1,1]){
         box(frame,s*.264,27.353,2.42,.073,1.065,.092)
         rod(veal,[0,26.955,2.422],[s*.214,27.342,2.422],.028,.029,4)
         rod(veal,[0,27.739,2.422],[s*.214,27.342,2.422],.028,.029,4)
       }
       flower(frame,0,27.342,2.459,.145,6)
       box(frame,0,27.906,2.339,.652,.143,.347)
       rod(seam,[0,33.621,1.64],[0,43.948,.097],.032,.016,5)
     })
     lightBay(0,26.863,28.573,1.368,.372,3,true)
     lathe(lead,0,0,[[1.422,33.566],[1.653,33.585],[1.659,33.738],[.109,43.969]],48)
     lathe(gold,0,0,[[.227,43.834],[.233,44.03],[.071,44.129],[.064,44.854],[0,44.96]],24)
     orb(gold,0,44.376,0,.203,.217,.203)
   })
 })
 return finish()
}
