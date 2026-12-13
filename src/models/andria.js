import * as T from 'three'
import {workshop,tau} from './workshop.js'

// The east portal faces the viewer. The north side has three lights.
export function build({mat}){
 const {root,group,wall,rock,box,panel,cylinder,arch,frame,mesh}=workshop(mat,1240)
 const stone=0xeadac1,trim=0xd5b491,red=0xb67960
 const ivory=mat('marble',0xeedebe,2.4),dark=0x312923
 const outer=20.6,inside=8.93,tower=3.72
 const t=Math.tan(tau/16),rad=tower/Math.cos(tau/16)
 function band(g,r,y,d,w,c=trim){box(g,0,y,r-d*.41,2*t*(r+d*.19),d,d*1.34,c)}
 // Follow a sequence of mouldings along a pointed or cusped arch.
 // Widths run from outside to inside, depths from the face of the wall.
 // Every lobe stays inside its half-bay. The paired cusps turn inward
 // and the moulded returns meet over the abacus without crossing it.
 const cusp=a=>1-.202*Math.sin(a)*Math.exp(-6.231*Math.min(Math.abs(a-Math.PI/3),Math.abs(a-2*Math.PI/3)))
 function arc(g,x,y,z,rise,c,section,trefoil=false){
   const p=[],uv=[],index=[],n=trefoil?96:52
   for(let i=0;i<=n;i++){
     const a=Math.PI*i/n
     const lobes=trefoil?cusp(a):1
     const u=Math.cos(a),v=Math.sin(a)*Math.sqrt((1+.49*Math.abs(u))/(1+Math.abs(u)))
     for(let j=0;j<section.length;j++){
       const [r,d]=section[j],k=p.length/3,s=section.length
       p.push(r*lobes*u,r*lobes*v*rise,d)
       uv.push(u*r,v*r*rise+d)
       if(i&&j)index.push(k-s-1,k-1,k,k-s-1,k,k-s)
     }
   }
   const a=new T.BufferGeometry()
   a.setAttribute('position',new T.Float32BufferAttribute(p,3))
   a.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   a.setIndex(index);a.computeVertexNormals()
   mesh(g,a,typeof c==='number'?rock(c):c,x,y,z)
 }
 function aperture(g,x,y,z,w,h,rise,c,trefoil=false){
   const r=w*.5
   const N=trefoil?96:52
   const pts=Array.from({length:N+1},(_,i)=>{
     const a=Math.PI*i/N,u=Math.cos(a)
     const s=trefoil?cusp(a):1
     return [r*u*s,h+rise*r*s*Math.sin(a)*Math.sqrt((1+.49*Math.abs(u))/(1+Math.abs(u)))]
   })
   panel(g,x,y,z,[[r,0],...pts,[-r,0]],.012,c,0)
 }
 function shaft(g,x,y,z,r,h,c){
   const material=typeof c==='number'?rock(c):c
   function turned(list){
     mesh(g,new T.LatheGeometry(list.map(([w,H])=>new T.Vector2(w*r,H)),24),material,x,y,z)
   }
   box(g,x,y+.019,z,3.169*r,.038,3.169*r,material)
   turned([[1.55,.036],[1.589,.049],[1.526,.074],[1.418,.087],[1.273,.093],[1.156,.115],
     [1.185,.128],[1.322,.131],[1.329,.146],[1.218,.158],[1.053,.171],[.982,h-2.41*r],
     [1.089,h-2.326*r],[1.096,h-2.217*r],[.993,h-2.143*r],[1.069,h-1.724*r],
     [1.246,h-.989*r],[1.387,h-.595*r],[1.465,h-.551*r],[1.463,h-.471*r],[0,h-.451*r]])
   // Curl the leading edges of the leaves back below the square abacus.
   const positions=[],uv=[],indices=[]
   for(let i=0;i<9;i++){
     const a=tau*i/9
     for(let j=0;j<=6;j++)for(let q=0;q<=4;q++){
       const u=q*.5-1,v=j/6,angle=a+.303*u*(.61+.39*Math.sin(Math.PI*v))
       const d=(1.015+.417*v+.197*v*v+.107*Math.cos(Math.PI*u)*v)*r
       const k=positions.length/3
       positions.push(d*Math.sin(angle),r*(-2.123+1.971*v-.431*v**5-.301*v*u*u),d*Math.cos(angle))
       uv.push(r*u*.43,r*1.718*v)
       if(j&&q)indices.push(k-6,k-5,k,k-6,k,k-1)
     }
   }
   const leaves=new T.BufferGeometry()
   leaves.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   leaves.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   leaves.setIndex(indices)
   leaves.computeVertexNormals()
   mesh(g,leaves,material,x,y+h,z)
   box(g,x,y+h-.348*r,z,2.894*r,.237*r,2.894*r,material)
   box(g,x,y+h-.124*r,z,3.301*r,.249*r,3.301*r,material)
 }
 function window(g,x,y,z,n,w){
   const triple=n===3,multi=n>1,r=w/2,spring=multi?1.65:1.73
   const rise=multi?1.494:1.39
   const R=r+(multi?.099:0),coral=rock(0xb98b71)
   const opening=multi?ivory:rock(dark)
   aperture(g,x,y,z,2*R,spring,rise,opening)
   // Three nested orders, the middle one in red breccia.
   arc(g,x,y+spring,z,rise,stone,[[R+.334,.004],[R+.297,.116],[R+.24,.12],[R+.224,.082]])
   arc(g,x,y+spring,z,rise,coral,[[R+.224,.082],[R+.19,.165],[R+.134,.18],[R+.117,.119],[R+.085,.148],[R+.048,.149],[R,.036]])
   for(const a of [-1,1]){
     box(g,x+a*(R+.174),y+spring/2,z+.037,.342,spring,.093,stone)
     shaft(g,x+a*(R+.123),y,z+.139,multi?.113:.088,spring,coral)
   }
   if(multi){
     const pitch=w/n,p=.5*pitch-.077
     for(let j=0;j<n;j++){
       const b=x+(j-(n-1)/2)*pitch
       aperture(g,b,y,z+.016,2*p,spring,1.397,dark,true)
       arc(g,b,y+spring,z,1.397,ivory,[[p+.077,.026],[p+.068,.078],[p+.06,.103],[p+.051,.113],[p+.043,.111],[p+.032,.094],[p+.027,.081],[p+.017,.098],[p+.009,.097],[p,.027]],true)
     }
     for(let j=0;j<=n;j++){
       const b=x+w*(j/n-.5)
       shaft(g,b,y,z+.098,j===0||j===n?.083:.069,spring,ivory)
     }
     if(triple){
       // Small upper light with two round lobes in the north lunette.
       box(g,x,y+2.624,z+.026,.728,.872,.03,dark)
       for(const a of [-1,1]){
         const b=x+.182*a
         cylinder(g,b,y+3.056,z+.031,.141,.016,rock(dark),36).rotation.x=tau/4
         arc(g,b,y+3.056,z,1,ivory,[[.182,.022],[.178,.058],[.17,.085],[.158,.094],[.143,.086],[.137,.041]])
         shaft(g,x+.39*a,y+2.178,z+.094,.047,.887,ivory)
       }
       box(g,x,y+2.15,z+.074,.917,.064,.148,ivory)
     }else{
       const cy=y+2.642
       cylinder(g,x,cy,z+.021,.437,.02,rock(0x754f40),42).rotation.x=tau/4
       mesh(g,new T.TorusGeometry(.435,.049,10,54),ivory,x,cy,z+.078)
       for(let j=0;j<4;j++){
         const u=x+.236*Math.cos(j*tau/4),v=cy+.236*Math.sin(j*tau/4)
         cylinder(g,u,v,z+.039,.141,.016,rock(dark),36).rotation.x=tau/4
         mesh(g,new T.TorusGeometry(.141,.024,9,32),ivory,u,v,z+.077)
       }
     }
   }
   for(const [dy,h,d,extra] of [[-.042,.084,.384,.725],[-.121,.075,.303,.68],[-.173,.05,.244,.617]]){
     box(g,x,y+dy,z+d*.45,w+extra,h,d,stone)
   }
   if(multi){
     const count=triple?9:7
     for(let i=0;i<count;i++){
       const b=x+(i-(count-1)/2)*(w+.49)/(count-1)
       box(g,b,y-.286,z+.068,.146,.184,.155,trim)
       box(g,b,y-.228,z+.099,.186,.079,.214,stone)
     }
   }
 }
 for(let i=0;i<8;i++){
   const side=group(root,i*tau/8)
   const back=group(side,Math.PI)
   // Omit masonry enclosed by a tower or by the body of the castle.
   wall(side,outer*t*2-2*rad+.51,20.5,0,outer,stone,.43,1.101)
   wall(back,inside*t*2,20.5,0,-inside,0xe7d7bb,.427,1.04)
   for(const s of [side,back]){
     const out=s===side,z=out?outer:-inside,r=Math.abs(z)
     for(let [y,d] of [[9.47,.19],[9.65,.12],[20.04,.16],[20.29,.23]])box(s,0,y,z,r*t*2+.05,d,d*1.77,trim)
     window(s,0,12.4,z+.015,out&&i===2?3:2,out&&i===2?2.125:2.062)
     if(out&&i!==0&&i!==4)window(s,0,4.03,z+.021,1,1.14)
     if(!out){
       for(let sign of [-1,1])box(s,sign*2.64,7.61,z+.02,.25,.42,.66,trim)
       if([0,2,5].includes(i))arch(s,0,.02,z+.02,1.4,4.54,.27,red,dark,.41)
       else window(s,0,3.4,z+.02,1,1.21)
     }
   }
   // The top walk is an annular octagon, open to the court.
   for(let j=0;j<9;j++){
     const z=inside+(j+.5)*(outer-inside)/9,d=(outer-inside)/9
     const m=panel(side,0,20.5,0,[[-(z-d/2)*t,z-d/2],[(z-d/2)*t,z-d/2],[(z+d/2)*t,z+d/2],[-(z+d/2)*t,z+d/2]],.11,0xcab297,0)
     m.rotation.x=tau/4
   }
   const turret=group(side,tau/16,outer,outer*t)
   for(let j=0;j<8;j++){
      const f=group(turret,j*tau/8)
      const concealed=j>=3&&j<=5
      wall(f,tower*t*2,concealed?3.54:24,concealed?20.46:0,tower,stone,.438,1.06)
      for(const [y,d] of [[3.49,.28],[3.74,.23],[9.47,.19],[9.65,.12],[23.68,.13],[23.86,.22]])if(!concealed||y>20)band(f,tower,y,d,tower*t*2)
      if(!concealed)for(let q=0;q<10;q++)band(f,tower+(10-q)*.039,.175+q*.34,.348,0,stone)
      if([0,1,7].includes(j)){
        for(let k=0;k<3;k++){
          const y=5.75+6.41*k+(j===0?0:j===1?1.2:-1.18)
          frame(f,0,y,tower,.43,1.49,.115,.14,trim)
          box(f,0,y,tower+.021,.222,1.267,.059,dark)
        }
      }
   }
   cylinder(turret,0,23.912,0,tower/Math.cos(tau/16),.165,rock(0xcdb799),8).rotation.y=tau/16
   if(i===4)arch(side,0,.04,outer+.02,1.37,4.63,.37,trim,dark,.4)
 }
 // Portal. The lintelled opening sits behind a second, pointed arch.
 const z=outer,coral=0xc2977e,rosy=0xd4ac92
 const wood=mat('wood',0x4c3123,2)
 const sill=1.204,top=sill+3.27
 box(root,0,5.149,z+.042,7.737,7.897,.128,rosy)
 aperture(root,0,sill,z+.122,4.48,4.704,1.13,0x6b4734)
 aperture(root,0,sill,z+.14,3.38,3.85,1.2,0x362620)
 arc(root,0,sill+3.85,z,1.2,coral,[[1.916,.197],[1.857,.333],[1.781,.298],[1.757,.354],[1.689,.317],[1.682,.146]])
 arc(root,0,sill+4.704,z,1.13,rosy,[[2.73,.098],[2.65,.562],[2.24,.564],[2.238,.137]])
 box(root,0,top+.244,z+.234,3.54,.488,.231,rosy)
 box(root,0,top+.526,z+.262,3.65,.077,.283,coral)
 for(let i=0;i<12;i++){
   const x=(i-5.5)*2.3/12
   box(root,x,(top+sill)/2,z+.179,.184,3.268,.051,wood)
   for(let j=0;j<6;j++)box(root,x,sill+.34+.513*j,z+.214,.034,.034,.031,0x896042).rotation.z=tau/8
 }
 for(const s of [-1,1]){
   box(root,s*1.44,(top+sill)/2,z+.208,.565,3.27,.194,coral)
   shaft(root,s*1.719,sill,z+.288,.127,3.85,rock(coral))
   shaft(root,s*2.282,sill,z+.481,.194,4.704,rock(rosy))
   for(let j=0;j<3;j++)box(root,s*1.427,top-.231+.091*j,z+.269,.548+.073*j,.093,.318+.044*j,rosy)
   // The large fluted pilasters stand clear of the inner columns.
   const x=s*3.358
   for(let j=0;j<3;j++)box(root,x,(j+.5)*sill/3,z+.324,1.45,sill/3-.004,.831,trim)
   box(root,x,4.815,z+.255,1.027,7.222,.633,coral)
   for(let j=-3;j<=3;j++)cylinder(root,x+j*.144,4.769,z+.562,.065,5.776,rock(rosy),10)
   for(let i=0;i<4;i++){
     box(root,x,sill+.091+i*.163,z+.319,1.341-.1*i,.167,.786-i*.067,rosy)
     box(root,x,8.239+i*.149,z+.29,1.181+.139*i,.151,.744+i*.074,i%2?rosy:coral)
   }
   for(let j=-3;j<=3;j++){
     const m=cylinder(root,x+j*.155,7.983,z+.551,.036,.644,rock(rosy),6,.093)
     m.rotation.x=.336;m.rotation.z=-j*.055
   }
   box(root,s*3.677,10.459,z+.08,.132,2.646,.211,stone)
   box(root,s*3.841,10.472,z+.064,.212,2.643,.151,trim)
 }
 for(const [y,h,w,d,c] of [[8.841,.177,8.371,.814,coral],[8.981,.104,8.51,.892,rosy],[11.716,.157,7.941,.331,stone],[11.864,.124,8.082,.421,trim]]){
   box(root,0,y,z+.394*d,w,h,d,c)
 }
 // The raking cornice turns horizontally above each pilaster.
 const pitch=.615,run=3.01,angle=Math.atan(pitch)
 panel(root,0,9.018,z,[[0,2.564],[-run,.713],[-run,0],[run,0],[run,.713]],.356,stone,0)
 for(const sign of [-1,1]){
   for(const [y,h,d,c] of [[9.23,.137,.456,rosy],[9.381,.17,.587,coral],[9.594,.345,.527,0xae8069],[9.809,.15,.723,rosy],[9.927,.094,.826,coral]]){
     box(root,sign*run/2,y+run*pitch/2,z+d*.425,run/Math.cos(angle)+.067,h,d,c).rotation.z=-sign*angle
     box(root,sign*3.625,y,z+d*.425,1.26,h,d,c)
   }
   for(let j=0;j<12;j++){
     const u=.149+j*.364
     const y=9.585+Math.max(0,run-u)*pitch
     box(root,u*sign,y,z+.615,.159,.247,.331,rosy).rotation.z=u<run?-sign*angle:0
   }
 }
 for(let i=0;i<7;i++)box(root,0,(i+.5)*.172,z+1.79-.16*i,5.38,.172,3.62-.32*i,stone)
 return root
}
