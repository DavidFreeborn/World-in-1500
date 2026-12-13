import * as T from 'three'

// Dome of the Rock. +z south, +x east. All heights in metres above the paved
// court. See research/jerusalem.md for the al-ʿUmarī text, drawings and limits.
const {PI,sin,cos,tan,abs,max,min,sqrt,hypot}=Math
const TAU=2*PI, d=24.8, side=2*d*tan(PI/8), drum=11.36
const mix=(a,b,t)=>a+(b-a)*t
const V=(...p)=>new T.Vector3(...p)
const polar=(a,y,r)=>V(sin(a)*r,y,cos(a)*r)
const white=0xf4eadc,ivory=0xe1d4bf,cream=0xc4b492,ochre=0x9b7a50,slate=0x626569,
 shadow=0x514839,green=0x577266,black=0x393f43,rose=0xad7561
const atlas={
 vine:[4,7,508,1145], ivy:[516,7,1020,1145], copper:[1028,5,1532,1146],
 sheet:[1544,6,2040,1146], jewels:[0,1155,2048,1277],
 flowers:[0,1283,2048,1405], scroll:[0,1411,2048,1533],
 slab:[0,1546,1528,2037], blossom:[1542,1542,2041,2041]
}

export function build({mat}){
 const root=new T.Group()
 const marble=c=>mat('marble',c,2.18,{roughness:.62})
 const stone=c=>mat('stone',c,1.8)
 const iron=c=>mat('bronze',c,2,{roughness:.52,metalness:.45})
 const glass=c=>mat('plain',c,2,{roughness:.28,metalness:.13})
 const lead=mat('jerusalem',0xffffff,1,{roughness:.59,metalness:.25})
 const gold=mat('jerusalem',0xffffff,1,{roughness:.46,metalness:.24})
 const panel=mat('jerusalem',0xffffff,1,{roughness:.65})
 let seed=693
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const tone=(v=.12)=>new T.Color().setScalar(1-v*rand())
 const fromHex=c=>new T.Color(c)
 const bodies=new Map()
 function mesh(g,m,x=0,y=0,z=0,a=0){
  const o=new T.Mesh(g,m)
  o.position.set(x,y,z)
  o.rotation.y=a
  root.add(o)
  return o
 }
 // Rectangles in the atlas are in image pixels, with their origin at top left.
 // A patch maps one quad. Optional uv pairs allow clipping exactly to an arch.
 function patch(m,A,B,C,D,tile=null,c=null,range=[0,0,1,1],pairs=null,normals=null){
  if(!bodies.has(m))bodies.set(m,{p:[],n:[],v:[],rgb:[],i:[]})
  const {p,n,v,rgb,i}=bodies.get(m),base=p.length/3
  const [x,y,w,h]=range||[0,0,1,1]
  pairs=pairs||[[x,y],[w,y],[w,h],[x,h]]
  const rect=atlas[tile]
  const N=normals?null:B.clone().sub(A).cross(D.clone().sub(A)).normalize()
  for(const [k,P] of [A,B,C,D].entries()){
   const normal=normals?normals[k]:N
   p.push(P.x,P.y,P.z);n.push(normal.x,normal.y,normal.z)
   const [u,t]=pairs[k]
   if(rect)v.push(mix(rect[0],rect[2],u)/2048,1-mix(rect[3],rect[1],t)/2048)
   else v.push(u,t)
   rgb.push(c?.r??1,c?.g??1,c?.b??1)
  }
  i.push(base,base+1,base+3,base+3,base+1,base+2)
 }
 const boxCache=new Map()
 function box(m,x,y,z,w,h,t,a=0){
  const key=[w,h,t].join(',')
  if(!boxCache.has(key))boxCache.set(key,new T.BoxGeometry(w,h,t))
  return mesh(boxCache.get(key),m,x,y,z,a)
 }
 function lathe(m,x,z,rows,n=24){
  const geo=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n)
  const uv=geo.attributes.uv,rmax=max(...rows.map(r=>r[0]))
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*TAU*rmax,geo.attributes.position.getY(i)+.3*x)
  return mesh(geo,m,x,0,z)
 }
 function bead(m,Q,w,h,t=w,segments=10,steps=6){
  const o=mesh(new T.SphereGeometry(1,segments,steps),m,...Q.toArray())
  o.scale.set(w,h,t)
  return o
 }
 // Local façade coordinates. The drum takes arc length in place of x.
 function frame(a,r=d,circular=false){
  const P=(x,y,z=0)=>circular?polar(a+x/r,y,r+z):V(x*cos(a)+(r+z)*sin(a),y,(r+z)*cos(a)-x*sin(a))
  function block(m,x,y,z,w,h,t,turn=0){
   const Q=P(x,y,z)
   return box(m,Q.x,Q.y,Q.z,w,h,t,a+turn+(circular?x/r:0))
  }
  function face(m,x,X,y,Y,z,tile,c,range,div=1){
   const [u,t,v,b]=range||[0,0,1,1]
   for(let k=0;k<div;k++){
    const l=mix(x,X,k/div),h=mix(x,X,(k+1)/div)
    patch(m,P(l,y,z),P(h,y,z),P(h,Y,z),P(l,Y,z),tile,c,[mix(u,v,k/div),t,mix(u,v,(k+1)/div),b])
   }
  }
  function band(x,X,y,Y,z,tile,div=1){
   face(gold,x,X,y,Y,z,tile,null,[0,0,(X-x)/(Y-y)/16,1],div)
  }
  // Profile swept along the wall. Cornices mitre exactly at the eight arrises.
  function course(m,y,Y,z,Z){
   const end=s=>side/2+s*tan(PI/8)
   patch(m,P(-end(z),y,z),P(end(z),y,z),P(end(Z),Y,Z),P(-end(Z),Y,Z),null,null,[0,0,side,hypot(Y-y,Z-z)])
  }
  function ring(m,x,y,b,t,z,Z,tile,n=20,colour=null){
   const arc=(i,R,q)=>P(x-R*cos(i*PI/n),y+R*sin(i*PI/n),q)
   const repeats=tile?PI*t/(16*hypot(t-b,Z-z)):PI*t
   for(let i=0;i<n;i++)patch(m,arc(i,b,z),arc(i+1,b,z),arc(i+1,t,Z),arc(i,t,Z),
    tile,colour,[i/n*repeats,0,(i+1)/n*repeats,tile?1:hypot(t-b,Z-z)])
  }
  // Masonry, spandrel and recessed reveal. Smaller niches use the same
  // round-headed construction as the openings below the rain spouts.
  function niche(x,half,y,Y,s,R,blind=false,tiny=false,gate=false){
   const n=tiny?18:30,recess=tiny?-.12:-.29
   const west=x-half,east=x+half,L=x-R,H=x+R
   const tile=tiny?'blossom':rand()>.47?'vine':'ivy',shade=tone(.2)
   const cuts=circular?5:1
   const finish=blind?gold:glass(circular?0x786248:0x475057)
   const grilleBase=gate?6.319:y
   face(finish,L,H,grilleBase,Y,recess,blind?tile:null,tone(.16),[0,0,1,1],circular?5:1)
   if(gate){
    face(gold,L,H,y,grilleBase,recess,'blossom',tone(.15))
    band(L,H,grilleBase-.109,grilleBase,recess+.02,'flowers')
    block(marble(cream),x,grilleBase,-.163,H-L,.078,.308)
   }
   const ribbon=tiny?'flowers':'scroll'
   for(const h of [-1,1]){
    const inside=x+h*R,outer=x+h*half,edge=x+h*(R+(tiny?.064:.11))
    const l=min(inside,outer),r=max(inside,outer)
    const u=h===1?[0,0,.5,1]:[.5,0,1,1]
    // Non-drum piers carry a single composition spanning both half bays.
    const pattern=tiny?'vine':circular?(h===1?'ivy':'vine'):abs(Math.round(x/(2*half)+.5*h+.5))%2?'ivy':'vine'
    face(gold,l,r,y,Y,0,pattern,tone(.12),circular?[0,0,1,1]:u,cuts)
    const e=min(inside,edge),f=max(inside,edge)
    patch(gold,P(e,y,.017),P(f,y,.017),P(f,s,.017),P(e,s,.017),ribbon,null,null,
     [[0,0],[0,1],[(s-y)/(f-e)/16,1],[(s-y)/(f-e)/16,0]])
    const z=h===1?recess:0,Z=h===1?0:recess
    patch(gold,P(inside,y,z),P(inside,y,Z),P(inside,s,Z),P(inside,s,z),
     'jewels',null,null,[[0,0],[0,1],[(s-y)/(-recess)/16,1],[(s-y)/(-recess)/16,0]])
   }
   ring(gold,x,s,R,R,recess,0,'jewels',n)
   ring(gold,x,s,R,R+(tiny?.064:.11),.017,.017,ribbon,n)
   const arc=k=>[x-R*cos(k*PI/n),s+R*sin(k*PI/n)]
   const uv=([a,b])=>[(a-L)/(2*R),(b-s)/(Y-s)]
   for(let j=0;j<n;j++){
    const A=arc(j),B=arc(j+1),C=[B[0],Y],D=[A[0],Y]
    patch(gold,P(...A),P(...B),P(...C),P(...D),'blossom',shade,null,[A,B,C,D].map(uv))
   }
   if(tiny)return
   // The sash is set into the opening, with square iron bars outside it.
   if(!blind){
    const count=circular?4:5, pitch=R/(count+.37)
    const base=grilleBase
    const middle=(base+s+R)/2
    block(iron(circular?0xb68849:0x585954),x,middle,-.135,.052,s+R-base,.056)
    for(let i=-count;i<=count;i++){
     const offset=pitch*i,H=s+sqrt(R*R-offset*offset)
     block(iron(black),x+offset,(H+base)/2,-.109,.026,H-base,.034)
    }
    for(let i=1;i<(s+R-base)/pitch;i++){
     const t=base+pitch*i,Ri=sqrt(max(0,R*R-max(0,t-s)**2))
     if(i%5===0)bead(iron(circular?0xd7a455:0x837059),P(x,t,-.16),.056,.056,.056,7,5)
     if(!circular)block(iron(black),x,t,-.138,Ri*2,.027,.031)
     else for(let q=-2;q<=2;q++)block(iron(black),x+q*Ri*.4,t,-.138,Ri*.402,.027,.031)
    }
   }
   for(const h of [-1,1]){
    block(iron(ochre),x+h*(R-.018),(y+s)/2,-.135,.051,s-y,.085)
   }
   ring(iron(ochre),x,s,R-.055,R,-.089,-.089,null,n)
   const t=y+.005
   patch(marble(cream),P(L,t,0),P(H,t,0),P(H,t,recess),P(L,t,recess))
  }
  return {P,block,face,band,course,ring,niche}
 }

 // Marble revetment with thin corner margins, a double fillet and mirrored
 // vein patterns. Slab lengths vary without breaking the rhythm of the bays.
 function panelling(F,x,w,b,t,z,index){
  const {face,block}=F,h=t-b,top=t-.12,bottom=b+.12
  const shade=fromHex([0xfffbee,0xefebde,0xe8e4d8,0xfffbf6,0xf6f7fb][Math.floor(rand()*5)])
  const left=x-w/2,right=x+w/2
  face(panel,left,right,b,t,z,'slab',shade,[.05,0,.484,1])
  const u=rand()*.657,v=u+.293
  for(const k of [-1,1]){
   const l=x+k*(w/2-.137),offset=k===1?.005:-.005
   face(panel,min(l,x+offset),max(l,x+offset),bottom,top,z+.019,
    'slab',shade,k===1?[u,0,v,1]:[v,0,u,1])
   block(marble(cream),x+k*(w/2-.103),(b+t)/2,z+.023,.028,h-.14,.04)
   block(marble(white),x+k*(w/2-.072),(b+t)/2,z+.034,.035,h-.10,.045)
  }
  for(const y of [b+.083,t-.083]){
   block(marble(cream),x,y,z+.023,w-.16,.029,.04)
   block(marble(white),x,y+(y<t-.12?-.032:.032),z+.034,w-.106,.034,.045)
  }
  if(!(index%2)&&w>1.6){
   // Stone roundels set within contrasting fillets.
   const centre=(top+bottom)/2,r=min(w,h)*.333
   const disk=(depth,R,col,last=false)=>{
    const M=new T.CylinderGeometry(R,R,.026,52)
    const q=F.P(x,centre,z+depth)
    if(last){
     const uv=M.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,.33*uv.getX(i)+u*.56,.013+uv.getY(i)*.22)
    }
    const o=mesh(M,last?panel:marble(col),q.x,q.y,q.z)
    o.quaternion.setFromUnitVectors(V(0,1,0),F.P(x,0,1).sub(F.P(x,0,0)).normalize())
   }
   disk(.03,r,0x8a8071);disk(.048,r-.034,0xf5ece3)
   disk(.063,r-.097,0xb7aa93);disk(.08,r-.117,0xd3c9bc,true)
  }
 }
 function outer(i){
  const F=frame(i*PI/4),{P,block,face,band,course,niche}=F
  const gate=i%2===0
  const w=side/2
  // The plinth, wall core behind the glass, the parapet and its back wall.
  face(stone(0x645a50),-w,w,0,4.44,-.017)
  face(stone(shadow),-w,w,4.4,12.01,-.43)
  for(const [y,Y,z,Z,c] of [
   [0,.105,.108,.108,0xbfb098],[.105,.152,.108,.065,cream],
   [.152,.68,.065,.065,0xd4c5b3],[.68,.745,.065,.09,white],
   [.745,.801,.09,.09,ivory],[.801,.852,.09,-.008,cream]
  ]){
   if(gate){
    for(const h of [-1,1]){
     const E=h*(w+z*tan(PI/8)),e=h*(w+Z*tan(PI/8))
     const l=h*1.28
     patch(marble(c),P(min(l,E),y,z),P(max(l,E),y,z),P(max(l,e),Y,Z),P(min(l,e),Y,Z),null,null,[0,0,w-1.28,Y-y])
    }
   }else course(marble(c),y,Y,z,Z)
  }
  // Arch bays are nearly evenly spaced. The central entrance occupies the
  // place of the middle panel on the four cardinal sides.
  const pitch=side/7
  for(let j=-3;j<=3;j++){
   const x=j*pitch,e=gate&&j===0
   if(!e){
    panelling(F,x,pitch-.43,.817,4.412,0,j)
    for(const h of [-1,1]){
     block(marble(white),x+h*(pitch/2-.179),2.618,.061,.066,3.57,.1)
    }
   }
   if(j!==-3){
    const mid=x-pitch/2
    block(marble(0xf1ece4),mid,2.61,.025,.291,3.58,.24)
    block(marble(0xb7a995),mid,4.323,.042,.365,.13,.29)
    block(marble(0xd5cbbe),mid,.896,.042,.35,.157,.284)
   }
   niche(x,pitch/2,4.44,8.95,7.63,.977,abs(j)===3,false,e)
  }
  // The corner joint has a pale stone quoin running down its arris.
  for(const h of [-1,1])face(marble(white),min(h*w,h*(w-.15)),max(h*w,h*(w-.15)),.829,4.44,.003)
  for(const [y,Y,z,Z,c] of [
   [4.34,4.382,-.017,.115,ivory],[4.382,4.428,.115,.115,white],
   [4.428,4.44,.115,-.03,cream],[8.95,9.008,0,.058,ivory],[9.008,9.067,.058,0,cream],
   [9.38,9.464,0,.166,ivory],[9.464,9.52,.166,.166,cream],[9.52,9.59,.166,0,ivory],
   [9.99,10.04,0,.06,cream],[10.04,10.105,.06,0,white],
   [11.804,11.89,0,.111,ivory],[11.89,12.027,.111,.111,cream],
   [12.027,12.1,.111,.028,white],[12.1,12.1,.028,-.72,ivory]
  ])course(marble(c),y,Y,z,Z)
  band(-w,w,9.067,9.38,0,'flowers')
  band(-w,w,9.59,9.99,0,'jewels')
  const w2=(side-.68)/13
  for(let j=-6;j<=6;j++){
   const x=j*w2
   niche(x,w2/2,10.105,11.804,11.08,.487,true,true)
   block(marble(cream),x,10.123,.027,1.12,.077,.179)
  }
  for(const h of [-1,1]){
   face(gold,min(h*w,h*(w-.34)),max(h*w,h*(w-.34)),10.105,11.804,0,'vine')
  }
  // Six outlets between the seven bays, following Bozkurt's description.
  // Transfer of the later spacing to the medieval fabric is conjectural.
  for(const j of [-2.5,-1.5,-.5,.5,1.5,2.5]){
   const x=(i===0&&j===-2.5)?-6.766:j*pitch
   block(marble(cream),x,9.43,.113,.46,.319,.255)
   block(iron(slate),x,9.491,.507,.254,.112,1.03)
   for(const h of [-1,1])block(iron(0x808381),x+h*.117,9.574,.514,.041,.14,1.019)
   block(iron(0x575a58),x,9.38,.962,.249,.184,.11)
  }
  // Interior parapet surface faces the lead roof.
  const u=w-.72*tan(PI/8)
  patch(stone(0xb5ac95),P(u,9.35,-.72),P(-u,9.35,-.72),P(-u,12.1,-.72),P(u,12.1,-.72),null,null,[0,0,side,2.75])
  if(gate)porch(F,i)
 }

 function column(F,x,z,c,short=false){
  const {block,P}=F,center=P(x,0,z)
  const columnLathe=(m,rows,n=22)=>lathe(m,center.x,center.z,rows,n)
  const dark=marble(0xb29b76),mar=marble(ivory)
  block(mar,x,.21,z,.65,.42,.65)
  block(dark,x,.468,z,.685,.096,.685)
  columnLathe(mar,[[.307,.5],[.321,.53],[.322,.575],[.291,.603],[.264,.616],
   [.261,.64],[.272,.666],[.279,.7],[.265,.728],[.228,.753]])
  const h=short?3.08:4.015
  columnLathe(marble(c),[[.238,.72],[.234,.754],[.22,.774],[.212,1.18],[.207,2.39],[.189,h-.106],[.204,h-.069],[.203,h]])
  columnLathe(mar,[[.212,h-.072],[.219,h-.054],[.218,h-.022],[.205,h],[.234,h+.171],
   [.296,h+.318],[.31,h+.336],[.307,h+.361],[.335,h+.392]])
  for(let i=0;i<8;i++){
   // Two staggered collars of projecting foliage with curling tips.
   for(let row=0;row<2;row++){
    const a=(i+row*.5)*PI/4
    const m=marble(row?0xe6d6b5:0xcabda4)
    const r=.214+row*.056,y=h+.005+row*.13
    const rows=[[0,0,.016],[.018,.056,.057],[.025,.081,.046],[.032,.106,.071],[.046,.139,.054],[.064,.156,.048],[.087,.159,.034],[.093,.139,.026],[.085,.125,.017]]
    const Q=(j,side)=>{
     const [R,H,W]=rows[j],w=side/2
     const vein=side===0?.003:abs(side)===1?-.011:-.005
     return V(center.x,y+H,center.z).add(polar(a+W*w/r,0,r+R+vein))
    }
    for(let j=1;j<rows.length;j++)for(let side=-2;side<2;side++){
     patch(m,Q(j-1,side),Q(j-1,side+1),Q(j,side+1),Q(j,side),null,null,[0,0,.059,.072])
    }
   }
   if(!(i%2))continue
   const end=center.clone().add(polar(i*PI/4,h+.318,.367))
   bead(dark,end,.076,.075,.076,11,7)
   const whorl=new T.TorusGeometry(.056,.015,10,22)
   for(const axis of [i-1,i+1]){
    const p=end.clone().add(polar(axis*PI/4,0,.053))
    const spiral=mesh(whorl,mar,p.x,p.y,p.z,axis*PI/4)
    spiral.rotateZ(PI/8)
    bead(mar,end.clone().add(polar(axis*PI/4,0,.071)),.023,.023,.023,7,5)
   }
  }
  block(mar,x,h+.409,z,.673,.082,.673)
  block(dark,x,h+.464,z,.706,.048,.706)
 }
 function door(F,z,outer=false){
  const {block,face,P}=F
  const h=outer?4.17:4.315,r=outer?1.24:1.307
  block(iron(black),0,h/2,z-.053,2*r+.13,h,.106)
  block(marble(0xbbad98),0,.06,z+.079,2*r+.17,.12,.171)
  for(const k of [-1,1]){
   const x=k*r/2
   face(gold,x-r/2+.014,x+r/2-.014,.113,h-.06,z+.033,'copper',tone(.085))
   for(const w of [-1,1])block(iron(0xb58644),x+w*(r/2-.025),h/2,z+.042,.037,h-.13,.042)
   for(const y of [.167,h-.107])block(iron(0xab7948),x,y,z+.053,r-.059,.067,.041)
   for(let j=0;j<3;j++){
    const q=P(x,mix(.113,h-.06,.218+j*.282),z+.033)
    bead(iron(0xd6a050),q,.086,.086,.088)
   }
   const p=P(k*.266,1.515,z+.053)
   bead(iron(0xe3b969),p,.089,.089,.084)
   const Q=P(k*.266,1.425,z+.138),D=P(k*.266,1.425,z+1.138).sub(Q)
   const knob=mesh(new T.TorusGeometry(.128,.02,7,20),iron(0xdba856),Q.x,Q.y,Q.z)
   knob.quaternion.setFromUnitVectors(V(0,0,1),D)
   for(const [a,b,e,c] of [[.037,.092,.096,cream],[.182,.198,.068,white],[.319,.071,.122,ivory],[.394,.083,.085,cream]]){
    block(marble(c),k*(r+a),h/2,z+e/2,b,h,e)
   }
  }
  block(marble(white),0,h+.072,z+.05,r*2+.78,.151,.218)
  block(marble(cream),0,h+.162,z+.053,r*2+.88,.048,.281)
 }
 function porch(F,i){
  const {P,block,face,band,ring}=F
  const south=i===0,spring=4.69,reach=south?3.17:3.04
  const R=1.45,cap=1.692,extent=south?7.79:i===2?4.48:i===4?4.58:4.44
  door(F,south?.005:reach-.17,!south)
  if(south){
   // The two nearly black shafts at the ends flank four green shafts
   // and a speckled reddish pair. Their exact order is a choice.
   for(const h of [-1,1])for(const [offset,col] of [[7.52,black],[6.012,green],[3.498,rose],[1.793,green]]){
    column(F,offset*h,2.795,col)
   }
   // Relief basin placed in the western gap. Its survival in 1500 is uncertain.
   const q=P(-6.766,0,3.301)
   lathe(marble(ivory),q.x,q.z,[[.359,0],[.36,.119],[.32,.146],[.251,.182],[.244,.238],[.29,.283],
    [.34,.316],[.415,.417],[.435,.574],[.459,.61],[.46,.671],[.402,.676],[.375,.63],[.341,.504],[.22,.43],[.035,.415],[.034,.391],[.007,.391]],28)
   for(let j=0;j<20;j++){
    const a=j*TAU/20
    bead(marble(0xe5d8c3),q.clone().add(polar(a,.436,.401)),.043,.107,.043,10,8)
   }
  }else{
   for(const h of [-1,1]){
    const x=h*(extent+1.57)/2,w=extent-1.57
    block(marble(0xd4c8b4),x,2.265,1.377,w,4.53,reach-.364)
    panelling(F,x,w-.19,.671,4.388,reach-.171,0)
    block(marble(0xe7d8bd),x,.314,1.472,w+.073,.626,reach-.269)
    block(marble(cream),x,.647,1.477,w+.09,.087,reach-.238)
    for(const j of [-1,1])block(marble(0xf3e9db),x+j*(w/2-.056),2.534,reach-.127,.155,3.68,.245)
    block(marble(white),x,4.445,1.48,w+.108,.165,reach-.201)
   }
  }
  // Axial vaulted bay of the porch with mosaic soffit under a lead cap.
  const n=32
  for(let k=0;k<n;k++){
   const arc=(j,r,z)=>P(-r*cos(j*PI/n),spring+r*sin(j*PI/n),z)
   if(i===2){
    // A limited checkerboard survives over the east entrance.
    for(let j=0;j<21;j++){
     const z=reach*j/21,Z=reach*(j+1)/21
     patch(marble((k+j)%2?0x426153:0xcda355),arc(k,R,z),arc(k+1,R,z),arc(k+1,R,Z),arc(k,R,Z),null,tone(.12))
    }
   }else patch(gold,arc(k,R,0),arc(k+1,R,0),arc(k+1,R,reach),arc(k,R,reach),'vine',tone(.11),
    [k%8/8,0,(k%8+1)/8,1])
   patch(lead,arc(k+1,cap,0),arc(k,cap,0),arc(k,cap,reach),arc(k+1,cap,reach),'sheet',tone(.15),
    [0,0,.38,1])
  }
  ring(gold,0,spring,R,cap,reach,reach,'jewels',n)
  ring(iron(0xc39854),0,spring,R-.03,R+.024,reach-.013,reach+.031,null,n)
  ring(marble(white),0,spring,cap-.026,cap+.034,reach+.016,reach+.02,null,n)
  // The transom closes the far end of the vault. The doors on the other
  // three sides have a second, outer pair of leaves in front of the passage.
  function transom(z){
   const radial=(k,r)=>P(-r*cos(k*PI/n),spring+r*sin(k*PI/n),z)
   for(let j=0;j<n;j++){
    const uv=(k,r)=>[.5-r*cos(k*PI/n)/2,r*sin(k*PI/n)*.5+.5]
    patch(gold,radial(j,.01),radial(j+1,.01),radial(j+1,R),radial(j,R),'blossom',null,null,
     [uv(j,.01),uv(j+1,.01),uv(j+1,1),uv(j,1)])
   }
   ring(iron(0xbc8e4f),0,spring,R-.102,R,z+.029,z+.029,null,24)
   block(marble(0xc2af8b),0,4.489,z-.123,3.15,.398,.26)
   band(-1.46,1.46,4.503,spring,z+.037,'flowers')
  }
  transom(south?.167:reach-.115)
  for(const h of [-1,1]){
   const outer=extent+.118,x=h*(outer+R)/2,w=outer-R
   block(marble(ivory),x,4.594,(reach-.103)/2,w,.178,reach+.082)
   block(marble(cream),x,4.733,(reach-.07)/2,w,.111,reach+.126)
   band(x-w/2,x+w/2,4.516,4.676,reach-.001,'flowers')
   // Painted ceiling under a near-flat falling roof.
   const count=south?10:5,span=w/count
   for(let k=0;k<count;k++){
    const left=x-w/2+k*span,right=left+span
    patch(gold,P(left,4.499,.09),P(right,4.499,.09),P(right,4.499,reach-.15),P(left,4.499,reach-.15),
     k%2?'vine':'ivy',tone(.12))
    patch(lead,P(left,4.767,reach+.029),P(right,4.767,reach+.029),P(right,4.895,-.046),P(left,4.895,-.046),
     'sheet',tone(.09),[0,0,.43,1])
    const seam=block(iron(0x727579),left+.01,4.847,(reach-.017)/2,.035,.038,reach+.076)
    seam.rotateX(.128/(reach+.075))
   }
   block(iron(0x686565),x,4.724,(reach+.057)/2,w,.08,reach+.015)
  }
  if(i===2)easternAccess(F)
 }
 function easternAccess(F){
  // Al-ʿUmarī describes two green columns and gilded roof access. The actual
  // enclosure has been rebuilt. The surveyed plan locates its outer edge.
  const {block,face,band}=F
  for(const x of [-9.25,-5.27])column(F,x,1.209,green,true)
  const x=-7.256
  block(marble(ivory),-7.256,3.555,.735,4.813,.131,1.669)
  block(stone(0xac9671),x,6.362,.674,4.701,5.597,1.519)
  for(const [y,c] of [[3.63,ivory],[3.936,cream],[8.755,ivory],[9.108,cream]]){
   block(marble(c),x,y,.752,4.841,.218,1.65)
  }
  for(let k=-2;k<=2;k++)face(gold,x+k*.907-.397,x+k*.907+.397,4.122,8.623,1.457,k%2?'ivy':'vine',tone(.27))
  band(x-2.25,x+2.25,3.74,3.814,1.47,'flowers')
  band(x-2.25,x+2.25,8.879,8.98,1.47,'scroll')
  block(iron(slate),x,9.236,.757,4.89,.101,1.739)
 }

 function ambulatory(){
  // Eight low-pitched planes fan into the drum. The lead runs under the
  // parapet coping. Raised seams meet the rolls at each octagonal hip.
  for(let j=0;j<8;j++){
   const {P}=frame(j*PI/4)
   const n=28,r=d-.635
   const pt=(q,t)=>{
    const angle=(q-.5)*PI/4
    const dist=mix(r/cos(angle),drum-.048,t)
    return P(dist*sin(angle),mix(9.475,13.06,t),dist*cos(angle)-d)
   }
   for(let k=0;k<n;k++){
    const colour=tone(.15)
    const start=k/n,end=(k+1)/n
    for(let l=0;l<7;l++){
     const bottom=l/7,top=(l+1)/7
     const off=rand()*.56,t=rand()*.22
     const uv=rand()>.5?[off,t,off+.41,t+.73]:[off+.41,t,off,t+.73]
     patch(lead,pt(start,bottom),pt(end,bottom),pt(end,top),pt(start,top),'sheet',
      colour.clone().multiplyScalar(.914+.086*rand()),uv)
    }
    const crown=t=>pt(start,t).add(V(0,.066,0))
    const line=(t,u)=>pt(start+u*.038/n,t).add(V(0,-.008,0))
    patch(iron(0x818689),line(0,-1),crown(0),crown(1),line(1,-1))
    patch(iron(0x797e81),crown(0),line(0,1),line(1,1),crown(1))
   }
  }
 }
 function lantern(){
  // Drum of the rotunda. The exterior radius is set by its recorded girth,
  // not by the 20.44 m internal span.
  const rev=(m,profile)=>lathe(m,0,0,profile,128)
  rev(stone(shadow),[[drum-.46,12.46],[drum-.46,20.55]])
  rev(iron(0x73777d),[[drum-.081,12.644],[drum+.126,13.024],[drum+.124,13.243],[drum,13.317]])
  rev(marble(cream),[[drum-.03,14.431],[drum+.137,14.494],[drum+.133,14.604],[drum-.058,14.677]])
  rev(marble(white),[[drum-.023,18.31],[drum+.11,18.362],[drum+.124,18.45],[drum-.023,18.504]])
  rev(iron(0x847f72),[[drum-.01,19.63],[drum+.157,19.72],[drum+.293,19.835],
    [drum+.426,19.875],[drum+.43,20.06],[drum+.37,20.147],[drum+.19,20.174],
    [drum+.172,20.317],[drum+.213,20.405],[drum+.195,20.46],[drum-.04,20.49]])
  const w=drum*PI/16
  for(let i=0;i<16;i++){
   const {band,niche,face,block}=frame((i+.5)*PI/8,drum,true)
   band(-w,w,13.264,13.782,0,'scroll',10)
   band(-w,w,13.782,14.505,0,'flowers',10)
   niche(0,w,14.601,18.38,17.2,.7)
   band(-w,w,18.43,19.106,0,'jewels',10)
   band(-w,w,19.106,19.702,0,'scroll',10)
   if(i%4===3){
    // Four structural piers read as shallow projections on the drum.
    block(marble(cream),w,16.486,.04,1.29,6.43,.22)
    face(gold,w-.583,w+.583,13.38,19.606,.18,'ivy',tone(.08),null,4)
    block(marble(white),w,19.62,.055,1.43,.32,.346)
    block(marble(cream),w,13.3,.068,1.44,.263,.367)
   }
  }
 }
 function cupola(){
  const ribCount=96,rows=30
  // Elliptical timber envelope. The last few centimetres are covered by
  // the finial shoe. Model the standing folds along with the lead panels.
  const geometry=(i,j,offset=0,raise=0)=>{
   const angle=TAU*(i+offset)/ribCount,q=(PI/2-.012)*j/rows
   const r=11.39*cos(q)+.313*sin(2*q)
   const y=20.4+14.9*sin(q)-.53*sin(q)*cos(q)
   const dr=-11.39*sin(q)+.626*cos(2*q)
   const dy=14.9*cos(q)-.53*cos(2*q)
   const N=polar(angle,-dr,dy).normalize()
   const point=polar(angle,y,r).addScaledVector(N,raise)
   return {N,point}
  }
  for(let i=0;i<ribCount;i++){
   const tint=tone(.128)
   let u,v,g,h,finish
   for(let j=0;j<rows;j++){
    if(j%3===0){
     const offset=rand()*.55
     v=rand()*.238
     u=offset+(rand()>.5?.416:0)
     g=u===offset?offset+.416:offset
     h=(.695+rand()*.063)/3
     finish=tint.clone().multiplyScalar(1-.148*rand())
    }
    const A=geometry(i,j),B=geometry(i+1,j),C=geometry(i+1,j+1),D=geometry(i,j+1)
    patch(lead,A.point,B.point,C.point,D.point,'sheet',finish,[u,v+j%3*h,g,v+(j%3+1)*h],
      null,[A.N,B.N,C.N,D.N])
    if(j>=rows-1)continue
    if(j>0&&!(j%3)){
     // Slight lip on the downslope edge of each course.
     const p=geometry(i,j,0,.014).point,q=geometry(i+1,j,0,.014).point
     const r=geometry(i+1,j+.041,0,-.004).point,s=geometry(i,j+.041,0,-.004).point
     patch(iron(0x797b7c),p,q,r,s)
     patch(iron(0x494c4c),A.point,B.point,q,p)
    }
    const H=geometry(i,j,0,.043).point,K=geometry(i,j+1,0,.043).point
    const edge=(k,h)=>geometry(i,k,h*min(.127,.034/cos(k*PI/rows/2)),-.01).point
    patch(iron(0x898a86),edge(j,-1),H,K,edge(j+1,-1))
    patch(iron(0x747678),H,edge(j,1),edge(j+1,1),K)
   }
  }
 }
 function finial(){
  const brass=iron(0xb98c4d),amber=iron(0xe2b259),bronze=iron(0x906642)
  lathe(bronze,0,0,[[.437,35.23],[.443,35.32],[.385,35.38],[.228,35.415],
   [.187,35.56],[.101,35.591],[.079,38.332]],32)
  for(const [y,r] of [[35.87,.289],[36.785,.344],[37.691,.196]]){
   bead(brass,V(0,y,0),r,r*1.118,r,24,12)
   lathe(amber,0,0,[[r*.946,y-.039],[r*1.06,y-.016],[r*1.06,y+.014],[r*.946,y+.038]],24)
   for(const h of [-1,1])lathe(brass,0,0,[[.09,y+h*r*1.18-.057],[.153,y+h*r*1.18-.019],
    [.154,y+h*r*1.18+.024],[.092,y+h*r*1.18+.056]],20)
  }
  // Open crescent tapered towards its two horns.
  const length=PI*1.806
  const C=(n,k)=>{
   const a=(n-.5)*length,r=.103*max(.057,1-(2*n-1)**2),q=k*TAU
   return V((.563+r*cos(q))*sin(a),38.854-(.563+r*cos(q))*cos(a),r*sin(q))
  }
  for(let k=0;k<16;k++)for(let j=0;j<48;j++){
   const p=j/48,q=(j+1)/48,h=k/16,H=(k+1)/16
   patch(amber,C(p,h),C(q,h),C(q,H),C(p,H))
  }
 }
 for(let i=0;i<8;i++)outer(i)
 ambulatory()
 lantern()
 cupola()
 finial()
 for(const [m,b] of bodies){
  const g=new T.BufferGeometry()
  for(const [name,arr,len] of [['position',b.p,3],['normal',b.n,3],['uv',b.v,2],['color',b.rgb,3]])
   g.setAttribute(name,new T.Float32BufferAttribute(arr,len))
  g.setIndex(b.i)
  mesh(g,m)
 }
 return root
}
