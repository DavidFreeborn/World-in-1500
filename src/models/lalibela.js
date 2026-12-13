// Biete Giyorgis. The same stone extends from the outer faces into each
// moulding and reveal. Units are metres. The three doors face west (+z).
// Historical sources and the limits of the reconstruction in research/lalibela.md.
import * as T from 'three'

const {sin,cos,PI,abs,max,min,round,ceil,hypot,floor}=Math
const signs=[-1,1],tau=2*PI
const stone=0xb7897c,edge=0xbf997e,deep=0x815e54,shade=0x614941
const rim=0x9d7a69,cliff=0x896f64,earth=0xba8c75,black=0x1a130f
const clamp=q=>max(0,min(1,q))
const smooth=x=>x*x*(3-2*x)
function mix(a,b,t){return a+t*(b-a)}
function value(i,j){
  let h=Math.imul(i,12973081)^Math.imul(j,7700693)
  h=Math.imul(h^h>>>16,0x7feb352d)
  return ((h^h>>>15)>>>0)/2147483648-1
}
function noise(x,y){
  const i=floor(x),j=floor(y),a=smooth(x-i),b=smooth(y-j)
  return mix(mix(value(i,j),value(i+1,j),a),mix(value(i,j+1),value(i+1,j+1),a),b)
}
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function interp(a,b,t){
  return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
}
function direction(a,b,c){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const i=c[0]-a[0],j=c[1]-a[1],k=c[2]-a[2]
  const nx=abs(y*k-z*j),ny=abs(z*i-x*k),nz=abs(x*j-y*i)
  return ny>=nx&&ny>=nz?1:nx>=nz?0:2
}

// The blocks in this building are not jointed masonry. Use a continuous
// field of small deviations across the entire monolith, including its trim.
function deform(x,y,z){
  const s=x*.931+z*.414,t=z*.86-x*.385,r=y*.72
  const grit=.0045*noise(5.2*s+2*r,6.1*t-4*r)
  const ax=.019*noise(t*.63,r*.67)+grit
  const ay=.014*noise(s*.65,t*.74)+.002*noise(3.9*s,4.4*t)
  const az=.017*noise(s*.77,r*.66)-grit
  return [x+ax+.0026*y,y+ay,z+az+.0028*x]
}

function fabric(mat,court){
  const root=new T.Group(),channels=new Map(),palette=new Map()
  let group
  function use(kind){
    if(!channels.has(kind))channels.set(kind,{pos:[],rgb:[],uv:[],idx:[]})
    group=channels.get(kind)
  }
  use('stone')
  function append(p,col,axis,tint=1){
    const [x,y,z]=p
    const v=court?[x,y,z]:deform(x,y,z)
    group.pos.push(...v)
    if(!palette.has(col))palette.set(col,new T.Color(col))
    const color=palette.get(col)
    let a=color.r,b=color.g,c=color.b
    if(!court&&col!==black){
      const along=x+z,streak=noise(.97*along,y*.142+(axis===1?z*.493:0))
      const grain=noise(8.3*along,9.8*y+x*6.45)
      const mottling=noise(.39*along,.47*y-x*.153)
      const h=clamp((y-8.72)/3.96),weather=smooth(h)
      const damp=clamp(.67*streak+.59*mottling-.147+.274*h)
      const scale=tint*(1+grain*.127+.18*mottling+.142*streak)*(1-.245*weather)*(1-.51*damp)
      a*=scale*(1-weather*.222);b*=scale;c*=scale*(1+weather*.284)
    }else{
      a*=tint;b*=tint;c*=tint
    }
    group.rgb.push(a,b,c)
    group.uv.push(axis===0?z:x,axis===1?z:y)
  }
  function grid(n,m,fn,col,k=1,skip=null){
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const v=group.pos.length/3
      const p=fn(i/n,j/m)
      append(p,col,k,p[3]??1)
      if(i&&j&&!skip?.(i,j))group.idx.push(v-n-2,v-n-1,v,v-n-2,v,v-1)
    }
  }
  function quad(a,b,c,d,col,step=.183){
    const n=max(1,ceil(max(distance(a,b),distance(c,d))/step))
    const m=max(1,ceil(max(distance(a,d),distance(b,c))/step))
    const k=direction(a,b,d)
    grid(n,m,(u,v)=>interp(interp(a,b,u),interp(d,c,u),v),col,k)
  }
  function finish(){
    for(const [kind,g] of channels){
      const shape=new T.BufferGeometry()
      shape.setAttribute('position',new T.Float32BufferAttribute(g.pos,3))
      shape.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2))
      shape.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3))
      shape.setIndex(g.idx)
      shape.computeVertexNormals()
      const period=kind==='wood'?.97:court?2.35:1.58
      root.add(new T.Mesh(shape,mat(kind,0xffffff,period,{vertexColors:true})))
    }
    return root
  }
  return {grid,quad,use,finish}
}

const radius=5.99,arm=2.273,landing=1.644
// Clockwise in plan looking down, with a usual outward normal for the
// vertical wall above each edge. Offset both coordinates at a mitre.
function cross(d=0,R=radius,A=arm){
  const a=A+d,r=R+d
  return [[-a,r],[a,r],[a,a],[r,a],[r,-a],[a,-a],[a,-r],[-a,-r],[-a,-a],[-r,-a],[-r,a],[-a,a]]
}
function facade(W,i){
  const vertices=cross(),a=vertices[i],b=vertices[(i+1)%12]
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,len=distance([...a,0],[...b,0])
  const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len
  const P=(u,y,r=0)=>[x+u*dx-r*dz,y,z+u*dz+r*dx]
  function q(a,b,c,d,col=stone,step){W.quad(P(...a),P(...b),P(...c),P(...d),col,step)}
  function rect(l,r,low,high,t=0,col=stone,step){
    if(r>l&&high>low)q([l,low,t],[r,low,t],[r,high,t],[l,high,t],col,step)
  }
  // Four sides of a rectangular reveal, which may be stepped inward or
  // project outwards. The last contour can be left open for a door.
  function frame(u,rows,fill=null,step=.165){
    let previous
    for(const [w,low,high,t,col] of rows){
      const points=[[u-w,low,t],[u+w,low,t],[u+w,high,t],[u-w,high,t]]
      if(previous)for(let k=0;k<4;k++){
        const m=(k+1)%4
        q(previous[k],previous[m],points[m],points[k],col,step)
      }
      previous=points
    }
    if(fill)q(...previous,fill,step)
  }
  function boss(u,v,w,h,depth,col=stone,back=-.042){
    frame(u,[[w/2,v-h/2,v+h/2,back],
      [w/2,v-h/2,v+h/2,depth-.024,col],
      [w/2-.019,v-h/2+.021,v+h/2-.018,depth,edge]],col,.116)
  }
  // A low relief cut from the face of the wall. A single profile sweeps
  // from the recessed field over the rounded lip and the narrow inner rib.
  function bead(track,r,col=edge,mitre=false){
    const profile=[[1,-.37],[.944,.22],[.831,.64],[.653,.824],[.46,.758],
      [.294,.711],[.178,.874],[0,.946]]
    W.grid(14,track.length-1,(u,v)=>{
      const j=round(v*(track.length-1)),p=track[j]
      const a=track[max(0,j-1)],b=track[min(track.length-1,j+1)]
      const L=hypot(b[0]-a[0],b[1]-a[1])||1
      const i=round(u*14),[w,h]=profile[min(i,14-i)]
      const width=r*(p[3]??1)
      const d=w*(i>7?-1:1)*width
      let t=(b[1]-a[1])/L,n=(b[0]-a[0])/L
      // Both halves of the arch meet on a vertical cut at the apex.
      if(mitre&&j===track.length-1){t=0;n=1/n}
      const point=P(p[0]-d*t,p[1]+d*n,p[2]+width*h)
      point.push(.854+.154*(h+.25))
      return point
    },col,abs(dx)>.5?2:0)
  }
  function blank(y0,y1,w,bottom,top){
    const l=len/2
    rect(-l,-w,y0,y1);rect(w,l,y0,y1)
    rect(-w,w,y0,bottom);rect(-w,w,top,y1)
  }
  return {P,q,rect,frame,boss,bead,blank,len}
}

// Nine lower windows imitate a frame with the cut ends of square beams.
// A solid back is visible through their shallow successive rebates.
function lower(F){
  F.blank(landing,5.617,.758,2.773,4.603)
  F.frame(0,[
    [.758,2.773,4.603,0],
    [.743,2.787,4.589,-.071,deep],
    [.591,2.989,4.392,-.071,edge],
    [.565,3.014,4.365,-.122,deep],
    [.447,3.157,4.239,-.122,stone],
    [.427,3.182,4.216,-.224,deep]
  ],stone)
  for(const s of signs)for(const y of [2.883,4.488])F.boss(s*.648,y,.251,.251,.14,rim,-.097)
}
function door(W,F,main){
  const {blank,frame,boss,rect}=F
  const a=main?1.341:.857,h=main?5.123:4.638,b=main?.74:.679
  blank(landing,5.617,a,landing,h)
  const layers=[[a,landing,h,0]]
  if(main)layers.push(
    [1.338,landing+.002,5.122,.478,rim],
    [1.317,landing+.013,5.102,.508,edge],
    [1.194,landing+.033,4.958,.51,stone],
    [1.171,landing+.034,4.931,.472,deep],
    [1.096,landing+.037,4.869,.472,rim],
    [1.068,landing+.039,4.841,.514,stone],
    [.921,landing+.052,4.68,.516,stone],
    [.895,landing+.062,4.646,.469,edge],
    [.874,landing+.09,4.621,-.014,deep])
  layers.push([.835,1.758,4.573,-.028,rim],
    [b-.107,1.936,4.359,-.032,edge],
    [b-.127,1.962,4.335,-.064,rim],
    [b-.187,2.014,4.294,-.233,deep],
    [b-.191,2.014,4.291,-.409,shade])
  frame(0,layers)
  for(const s of signs)for(const y of [1.884,4.444])boss(b*s,y,.319,.317,.191,rim,-.089)
  // Álvares found the church locked. The grain and individual planks
  // are illustrative. The date and construction of today's leaves vary.
  W.use('wood')
  const w=b-.19
  rect(-w,w,2.006,4.3,-.421,black)
  for(let k=0;k<5;k++){
    const l=-w+k*2*w/5
    rect(l+.004,l+.4*w-.004,2.026,4.29,-.402,k%2?0x543425:0x4d3223)
  }
  W.use('stone')
}

function upper(F){
  const {blank,frame,q,rect,boss,bead}=F
  const sill=8.418,spring=9.379,peak=9.924,pr=-.027
  blank(8.235,10.813,1.028,sill,10.538)
  frame(0,[[1.028,sill,10.538,0],[1.019,sill+.009,10.532,pr,rim]])
  const base=sill+.009
  // Recess the entire outline, including its two little projecting
  // shoulders. The reveal ends in shadow inside the church.
  rect(-.438,.438,sill-.013,peak+.07,-.714,black)
  q([-.367,base,pr],[.367,base,pr],[.367,base,-.724],[-.367,base,-.724],rim)
  const width=v=>.367*(1-v**1.75)*(1-.21*v)
  const rise=v=>mix(spring,peak,v)+.029*sin(tau*v)
  const list=[[.367,base],[.367,spring]]
  for(let j=1;j<=27;j++)list.push([width(j/27),rise(j/27)])
  for(const s of signs){
    for(let i=1;i<list.length;i++){
      const [a,y]=list[i-1],[b,h]=list[i]
      const side=[[s*a,y,pr],[s*1.019,y,pr],[s*1.019,h,pr],[s*b,h,pr]]
      const jamb=[[s*a,y,pr],[s*b,h,pr],[s*b,h,-.719],[s*a,y,-.719]]
      q(...(s>0?side:side.reverse()),stone,.142)
      q(...(s>0?jamb:jamb.reverse()),deep,.173)
    }
    boss(.36*s,9.326,.339,.157,.093,rim,-.217)
    boss(.715*s,9.337,.569,.122,.042,rim,-.034)
    for(let k=0;k<2;k++){
      const d=.078+k*.097,track=[]
      for(let j=0;j<=36;j++){
        const t=j/36
        track.push([s*(width(t)+d*(1-t**3)),rise(t)+t*d,-.023])
      }
      const r=k?.038:.048
      bead(track,r,k?edge:rim,true)
      const foot=[]
      for(let j=0;j<=21;j++)foot.push([s*(.367+d),mix(base-.017,spring-.042,j/21),-.021])
      bead(foot,r,k?edge:stone)
    }
    // Start each scroll in the stem. Following the tangent at each branch
    // keeps the curl continuous, even under a raking view from below.
    function shoot(start,curves,r,tone){
      const track=[]
      let a=start
      for(const [b,c,d,n] of curves){
        for(let i=track.length?1:0;i<=n;i++){
          const t=i/n,f=1-t
          const Y=j=>f**3*a[j]+3*f*f*t*b[j]+3*t*t*f*c[j]+t**3*d[j]
          track.push([s*Y(0),10+Y(1),-.023,mix(a[2],d[2],smooth(t))])
        }
        a=d
      }
      bead(track,r,tone)
    }
    shoot([0,.115,1.02],[
      [[.119,.242],[.194,.361],[.333,.355,1.10],21],
      [[.508,.347],[.567,.173],[.702,.173,1],23],
      [[.862,.173],[.979,.211],[.946,.324,.95],19],
      [[.911,.454],[.738,.408],[.757,.295,.914],18],
      [[.765,.24],[.843,.232],[.859,.283,1.13],12],
      [[.866,.309],[.85,.322],[.832,.317,0],8]
    ],.039,edge)
    shoot([.481,.302,1],[
      [[.37,.403],[.196,.245],[.287,.151,1.09],21],
      [[.366,.065],[.481,.179],[.409,.23,.943],17],
      [[.372,.256],[.336,.216],[.361,.2,0],9]
    ],.031,rim)
    // The folded leaf emerges below the return of the scroll.
    for(const f of signs){
      const a=.551
      shoot([a,.233,1],[
        [[a+.056+f*.051,.148+f*.035],[.619+f*.061,.071+f*.038],[.725,.05,.05],20]
      ],.024,edge)
    }
  }
  rect(-1.019,1.019,peak,10.532,pr,stone)
  // The four flaring arms share their inside corners. Follow the curved
  // returns through the bevel and fold them into the bed of the carving.
  const centre=10.35
  rect(-.031,.031,centre-.031,centre+.031,.038,edge)
  for(let k=0;k<4;k++){
    const a=k*PI*.5
    const pt=(u,r,d)=>[u*cos(a)-r*sin(a),centre+u*sin(a)+r*cos(a),d]
    const layers=[
      [.064,.104,.157,-.05],[.054,.096,.15,.005],
      [.049,.086,.142,.023],[.043,.078,.135,.029],
      [.037,.067,.126,.028],[.031,.059,.118,.038]
    ]
    let last
    for(const [core,w,h,z] of layers){
      const edgeAt=(i,sign)=>{
        const t=i/5
        return pt(sign*mix(core,w,t*t),mix(core,h,t),z)
      }
      const points=[]
      for(let i=0;i<=5;i++)points.push(edgeAt(i,1))
      for(let i=5;i>=0;i--)points.push(edgeAt(i,-1))
      if(last)for(let i=1;i<points.length;i++){
        q(last[i-1],last[i],points[i],points[i-1],z<.02?rim:edge,.042)
      }
      last=points
    }
    for(let i=0;i<5;i++)q(last[11-i],last[i],last[i+1],last[10-i],edge,.046)
  }
}

// Join two contours without hidden horizontal surfaces or coplanar faces.
function between(W,a,y,b,h,col,step=.196){
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    W.quad([a[i][0],y,a[i][1]],[a[j][0],y,a[j][1]],
      [b[j][0],h,b[j][1]],[b[i][0],h,b[i][1]],col,step)
  }
}
function mould(W,rows){
  for(let i=1;i<rows.length;i++){
    const [y,d]=rows[i-1],[h,r,col]=rows[i]
    between(W,cross(d),y,cross(r),h,col)
  }
}
function crown(W){
  mould(W,[
    [5.371,-.017],[5.375,.122,deep],[5.402,.152,stone],
    [5.634,.149,stone],[5.676,.124,edge],[5.685,-.018,rim]
  ])
  const comb=(y,d)=>{
    const a=[[y,-.021],[y,.124*d,deep]]
    for(let k=0;k<3;k++){
      const h=y+k*.078
      a.push([h+.014,.151*d,rim],[h+.061,.151*d,stone],[h+.078,.128*d,edge])
    }
    a.push([y+.246,-.019,stone])
    mould(W,a)
  }
  comb(8.043,1)
  mould(W,[
    [10.741,-.015],[10.749,.108,deep],[10.772,.14,stone],
    [10.893,.14,stone],[10.935,.109,edge],[10.941,-.018,rim]
  ])
  comb(11.616,.37)
  // A channel separates the first two crosses. The third sits proud
  // of both. Each is cut into the same uneven surface as the cornice.
  mould(W,[
    [12.395,0],[12.403,.081,deep],[12.429,.102,stone],
    [12.7,.093,rim],[12.751,.045,edge],[12.763,-.665,stone],
    [12.743,-.689,edge],[12.574,-.7,deep],[12.563,-1.174,rim],
    [12.737,-1.197,stone],[12.76,-1.223,edge]
  ])
  const little=cross(0,2.082,.324)
  between(W,cross(-1.223),12.76,little,12.771,stone,.109)
  between(W,little,12.771,cross(-.012,2.082,.324),12.957,stone)
  between(W,cross(-.012,2.082,.324),12.957,cross(-.035,2.082,.324),12.985,edge)
  function flat(l,r,b,t){
    W.quad([l,12.985,t],[r,12.985,t],[r,12.985,b],[l,12.985,b],stone,.092)
  }
  flat(-.289,.289,-2.047,2.047)
  flat(-2.047,-.289,-.289,.289)
  flat(.289,2.047,-.289,.289)
  for(let i=0;i<12;i+=3){
    const F=facade(W,i)
    F.boss(0,12.396,.288,.135,.369,rim)
    for(const s of signs)F.boss(.103*s,12.483,.084,.115,.383,stone,.077)
  }
}
function base(W){
  // The broader west and side landings are integral with the three
  // steps circling the pedestal. Return each corner around the stairs.
  function plinth(d){
    const r=radius+d,a=arm+d,e=5.399+d*.51
    const l=1.557+d*.67,b=3.357+d*.628
    return [[-l,r+.387],[l,r+.387],[l,r],[a,r],[a,b],
       [e,b],[e,a],[r,a],[r,-a],[a,-a],[a,-r],
       [-a,-r],[-a,-a],[-r,-a],[-r,a],[-e,a],[-e,b],[-a,b],[-a,r],[-l,r]]
  }
  const rows=[[-.04,1.047],[1.119,1.032,deep],[1.155,1.007,edge],
    [1.165,.788,rim],[1.299,.788,stone],[1.32,.768,edge],
    [1.331,.534,rim],[1.457,.534,stone],[1.479,.508,edge],
    [1.49,.268,rim],[1.618,.268,stone],[landing,.245,edge]]
  for(let i=1;i<rows.length;i++){
    const [y,d]=rows[i-1],[h,r,col]=rows[i]
    between(W,plinth(d),y,plinth(r),h,col)
  }
  // Cap the platform immediately below the walls using the full
  // stepped plan for the recesses at the two smaller entrances.
  between(W,plinth(.245),landing,plinth(-.028),landing,stone)
  function top(l,r,b,t,y=landing){
    W.quad([l,y,t],[r,y,t],[r,y,b],[l,y,b],stone,.115)
  }
  top(-1.53824,1.53824,radius-.028,radius+.359)
  for(const s of signs)top(s>0?arm-.028:-5.38472,s>0?5.38472:-arm+.028,arm-.028,3.339416)
  // The ground falls away towards the west. Each tread has a small
  // worn bevel, cut on the edge nearest the first visitor.
  const face=facade(W,0),n=8,depth=.431
  const low=-.039
  for(let k=0;k<n;k++){
    const a=1.531,b=k===0?.587:1.073+(k-1)*depth,c=1.073+k*depth
    const y=landing+.012-(landing+.012)*k/n,h=k===n-1?low:y-(landing+.012)/n
    face.q([-a,y,c-.027],[a,y,c-.027],[a,y,b],[-a,y,b],stone,.1)
    face.q([-a,y-.024,c],[a,y-.024,c],[a,y,c-.027],[-a,y,c-.027],edge,.117)
    face.rect(-a,a,h,y-.024,c,rim,.106)
    for(const s of signs){
      const p=[[s*a,low,c-.027],[s*a,low,b],[s*a,y,b],[s*a,y,c-.027]]
      face.q(...(s>0?p:p.reverse()),deep)
      const lip=[[s*a,low,c],[s*a,low,c-.027],[s*a,y,c-.027],[s*a,y-.024,c]]
      face.q(...(s>0?lip:lip.reverse()),deep)
    }
  }
}

export function build({mat,variant}){
  if(variant==='lalibela-court')return court(mat)
  const W=fabric(mat,false)
  base(W)
  for(let i=0;i<12;i++){
    const F=facade(W,i)
    if(i===0||i===2||i===10)door(W,F,i===0)
    else lower(F)
    F.rect(-F.len/2,F.len/2,5.617,8.235)
    upper(F)
    F.rect(-F.len/2,F.len/2,10.813,12.395)
  }
  crown(W)
  return W.finish()
}

// A second, separately loaded mesh keeps the court out of the height
// comparison. The boundaries and cavities are indicative. Their extent
// in 1500 cannot be read off photographs of the surviving court.
function court(mat){
  const W=fabric(mat,true)
  const edge=12.47
  function top(x,z){
    return 12.67-z*.113+x*.034+.29*noise(x*.34,z*.22)+.103*noise(x*1.12,z*1.16)+.056*noise(4.1*x,4.3*z)
  }
  W.grid(104,104,(u,v)=>{
    const x=mix(-16,16,u),z=mix(16,-16,v)
    const soil=noise(x*.394,z*.483),gravel=noise(3.1*x,3.8*z)
    const damp=smooth(clamp((max(abs(x),abs(z))-10.77)/1.53))
    return [x,.014*soil+.008*gravel,z,(1+.236*soil+.133*gravel)*(1-.427*damp)]
  },earth,1,(i,j)=>i>48&&i<=56&&j<=10)
  // Entrances and tomb recesses in the walls. The passage under the
  // western rim opens into a trench. No underground rooms are reconstructed.
  const cavities=[
    [[-5.96,1.1,1.252,1.372,1.348],[7.44,.761,.788,.869,1.15],
     [9.09,1.713,.636,.582,.98],[7.514,2.417,.65,.617,1.239],[-8.8,1.83,.488,.53,.989]],
    [[6.293,1.413,.681,.455,1.413],[4.51,1.322,.814,.409,1.242],
      [1.012,1.733,.961,.678,1.564],[-.64,1.844,.755,.391,.985],[.014,3.966,.816,.779,1.722],
      [-2,2.454,.717,.699,1.392],[-4.103,1.347,1.107,.892,1.883]],
    [[4.255,.873,.901,1.277,2.16],[9.749,1.05,.582,.561,1.174],[-7.756,1.84,.821,.582,.816]],
    [[-6.143,2.654,.681,.581,1.44],[-8.053,2.096,.421,.438,.911],[-6.751,1.13,.547,.428,1.584],
     [-4.485,1.13,.863,.775,1.533],[-2.37,2.409,.591,.462,1.193],[5.41,2.1,.809,.808,.872]]
  ]
  for(let k=0;k<4;k++){
    const dx=round(cos(k*PI*.5)),dz=round(sin(k*PI*.5))
    const world=(s,y,r,a)=>[dx*s-dz*r,y,dz*s+dx*r,a]
    function lip(s){
      const [x,,z]=world(s,0,edge)
      return top(x,z)
    }
    function recess(s,y){
      if(y>5.5)return 0
      let depth=0
      for(const [x,h,w,l,d] of cavities[k]){
        if(abs(s-x)>w*1.57||abs(y-h)>l*1.58)continue
        const t=(abs((s-x)/w)**3.7+abs((y-h)/l)**3.7)**(1/3.7)
        depth=max(depth,d*smooth(clamp((1.173-t+.075*noise(s*3.2,y*2.88))/.293)))
      }
      return depth
    }
    function bank(s,y,v){
      const q=s+k*57.43
      const chip=noise(q*3.275,y*2.7),crack=noise(q*2.06,y*.362)
      const irregular=noise(q*.583,y*.438),strata=noise(q*.311,y*1.716)
      const c=recess(s,y)
      const split=abs(noise(q*1.23+.07*y,y*.315)+.086*chip)
      const bedding=noise(q*.41,y*3.39+.19*crack)
      const d=.157*irregular+.061*chip+.101*crack+.064*strata+.141*sin(2.9*v)
        +.055*bedding+.057*smooth(clamp((.105-split)/.094))+.029*noise(q*4.2,y*5.23)
      const shore=smooth(clamp((edge-abs(s))/1.796))
      const r=edge+shore*(c+d)
      const tone=(1+.122*chip+.169*crack+.119*strata+.164*irregular)*(.881+.17*v)
      return world(s,y,r,tone/(1+1.762*c))
    }
    W.grid(276,152,(u,v)=>{
      const s=mix(edge,-edge,u),y=mix(-.06,lip(s),v)
      return bank(s,y,v)
    },cliff,k%2?0:2,k===0?(i,j)=>i>126&&i<=150&&j<=34:null)
    // Give all banks the same rim profile. The last row on the west
    // bank is also the first row of the approach, including the lip.
    const mouth=18.58,half=12*edge/138,rock=(x,z)=>{
      const d=max(abs(x),abs(z))
      const close=smooth(clamp((d-12.93)/2.814))
      const outside=smooth(clamp((d-16.74)/1.82))
      const ridge=smooth(clamp((z-16.51)/1.77))*smooth(clamp((2.75-abs(x))/1.09))
      const bank=mix(top(x,z),12.067+.074*noise(.64*x,.63*z)+.022*noise(3*x,3*z),close)
      return mix(mix(bank,11.978,outside),12.035+.042*noise(x*1.8,z*2),ridge)
    }
    const drift=(x,z)=>.853+.22*noise(.415*x,.396*z)+.097*noise(x*3.76,z*3.22)
    const width=1.289
    const endX=s=>abs(s)<half?s*width/half:Math.sign(s)*mix(width,mouth,(abs(s)-half)/(edge-half))
    W.grid(276,23,(u,v)=>{
      const s=mix(edge,-edge,u),a=bank(s,lip(s),1)
      const t=v**1.55
      const b=world(k===0?endX(s):mouth*s/edge,12,mouth)
      const [x,,z]=interp(a,b,t)
      return [x,rock(x,z)+mix(a[1]-top(a[0],a[2]),0,smooth(clamp(v*3))),z,drift(x,z)]
    },rim)
    if(k!==0)continue

    // Start the tunnel at the exposed edges of the actual cut, so
    // irregularities in the cliff can never leave daylight around it.
    function opening(t,v){
      const s=t*half,f=v*34/152
      return bank(s,mix(-.06,lip(s),f),f)
    }
    const light=z=>.626+.198*smooth(clamp((abs(z-15.58)-1.3)/2))
    function tunnel(t,v){
      const [x,y,z]=opening(t,1)
      const b=mix(z,mouth,v)
      const blend=smooth(clamp(v*6))
      const Y=mix(y,2.193+.29*(1-t**4)+.037*noise(t*4,b*2.8)+.057*noise(t,b),blend)
      return [mix(x,t*1.044,blend),Y,b,light(b)]
    }
    W.grid(24,46,(u,v)=>tunnel(2*u-1,v),cliff)
    for(const sign of signs){
      W.grid(46,34,(u,v)=>{
        const a=sign===1?u:1-u,b=opening(sign,v)
        const top=tunnel(sign,a)
        const y=mix(-.06,top[1],v),z=mix(b[2],mouth,a)
        const x=sign*(1.044+sin(v*PI)*(.065*noise(4*z,2*y)+.085*noise(z,.51*y))*smooth(clamp((1-a)*6)))
        return [mix(b[0],x,smooth(clamp(a*6))),mix(b[1],y,smooth(clamp(a*6))),z,light(z)]
      },cliff,0)
    }

    // Hewn face above the tunnel mouth. Return the same transverse
    // section down both long faces of the trench.
    function brow(t,v){
      const [x,y,z]=tunnel(t,1)
      const X=mix(x,t*width,v**3)
      const Y=mix(y,rock(t*width,mouth),v)
      const d=sin(v*PI)
      return [X,Y,z+d*(.086*noise(X*2,Y*3)+.149*noise(X,Y*.7)-.122*v),.673+.328*v+.114*noise(X*3,Y)]
    }
    W.grid(24,64,(u,v)=>brow(2*u-1,v),cliff,2)
    const upper=38.27,run=upper-mouth
    const widthAt=z=>width+.046*noise(z*.63,.14)*smooth(clamp((z-mouth)*1.84))
    const crest=(s,z)=>mix(rock(s*widthAt(z),z),12.069,smooth(clamp((z-36)/1.89)))
    for(const sign of signs){
      // Side of the unroofed stair. Its lower corners pass below the
      // treads. Match both tunnel grids at their first station.
      W.grid(142,98,(u,v)=>{
        const a=sign>0?u:1-u,z=mouth+run*a
        const j=v*98
        const start=j<34?[sign*1.044,mix(-.06,tunnel(sign,1)[1],j/34),mouth]:brow(sign,(j-34)/64)
        const f=j<=34?j/34*.186:.186+.814*(j-34)/64
        const base=max(-.06,12*a-.47)
        const y=mix(base,crest(sign,z),f)
        const bump=.095*noise(z*.67,y*.6)+.043*noise(z*4,y*1.9)+.041*noise(z*1.8,y*4)
        const x=widthAt(z)-.224*(1-f**3)+bump*(1-f**8)
        const p=interp(start,[sign*x,y,z],smooth(clamp(a*18)))
        p[2]=z+(start[2]-mouth)*(1-smooth(clamp(a*18)))
        return [...p,.687+.295*f+.136*noise(z*.82,y*1.42)]
      },cliff,0)
      W.grid(142,12,(u,v)=>{
        const z=mouth+run*(sign>0?u:1-u)
        const x=sign*mix(widthAt(z),2.93,v)
        const h=mix(crest(sign,z),11.976,smooth(clamp((v-.17)/.77)))
        const y=mix(rock(x,mouth),h+sin(v*PI)*.057*noise(2.78*x,1.51*z),smooth(clamp((z-mouth)*2)))
        return [x,y,z,drift(x,z)]
      },rim)
    }
    // A shallow channel in the treads marks wear underfoot. Keep the
    // risers and treads on separate UV planes, joined through a worn lip.
    const count=61
    const toe=(i,t)=>{
      const foot=smooth(clamp((1-abs(t))/.72))
      const z=18.79+i*(19.025/(count-1))
      return [1.485*t,12*i/count+.033+.012*noise(i*1.74,t*4)-.027*foot,
        z+.039*foot+.021*noise(i*.934,t*3)]
    }
    const step=(i,t,d)=>{
      const [x,y,z]=toe(i,t)
      const rise=12/count
      return [x,y+d[0]*rise,z+d[1],d[2]]
    }
    const sections=[[0,0,.868],[.69,.011,.842],[.903,.031,.985],[1,.072,1.093]]
    for(let i=0;i<count;i++){
      const section=(u,j)=>step(i,1-2*u,sections[j])
      W.grid(22,3,(u,v)=>section(u,round(v*3)),cliff,2)
      W.grid(22,3,(u,v)=>{
        const p=section(u,3),q=i===count-1?[p[0],11.973,upper]:step(i+1,1-2*u,sections[0])
        const [x,y,z]=interp(p,q,v)
        return [x,y+.009*sin(PI*v)*noise(x*6,z*5),z,.933+.086*noise(x*2,z)+.071*noise(x*4,z*3)]
      },rim)
    }
    W.grid(22,59,(u,v)=>{
      const t=1-2*u,[x,y,z]=toe(0,t)
      const Z=mix(12.13,z,v)
      return [x,mix(-.057+.012*noise(x*5,Z*4),y,smooth(clamp(v*13))),Z,light(Z)]
    },earth)
  }
  return W.finish()
}
