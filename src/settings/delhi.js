// Delhi • Quwwat al-Islam, its extensions and adjacent monuments.
// +x is west, +z north, centred on the Minar. Local facades face +z.
// Setting-out follows Page, plates I–V, VII, VIII. Firm and dotted
// outlines on those drawings have very different evidential weight.
// See research/delhi.md before treating any restored roof as extant.
import * as T from 'three'

// Small indexed solids with hard edges, for the common precinct batcher.
function cutStone(build) {
  const pos=[], indices=[]
  function quad(a,b,c,d) {
    const i=pos.length/3
    pos.push(...a,...b,...c,...d)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  build(quad)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// A series of concentric square sections, from foot to capital. Most of
// the older supports are two reused members, with a ledge at their join.
function shaft(profile) {
  return cutStone(quad=>{
    for(let i=1;i<profile.length;i++) {
      const [y,r]=profile[i-1],[top,R]=profile[i]
      const a=r*.5,b=R*.5
      if(y===.21||y===.627) {
        // Fillets on the long shaft panels stand for the carved relief.
        const moulding=[[-a,a],[-a*.66,a],[-a*.49,a+.033],[-a*.33,a],[a*.33,a],[a*.49,a+.033],[a*.66,a],[a,a]]
        for(let j=0;j<4;j++) {
          const p=(i,h)=>{
            const [x,z]=moulding[i]
            return [[x,h,z],[z,h,-x],[-x,h,-z],[-z,h,x]][j]
          }
          for(let k=1;k<moulding.length;k++)quad(p(k-1,y),p(k,y),p(k,top),p(k-1,top))
        }
      } else for(const s of [-1,1]) {
        quad([-s*a,y,s*a],[s*a,y,s*a],[s*b,top,s*b],[-s*b,top,s*b])
        quad([s*a,y,s*a],[s*a,y,-s*a],[s*b,top,-s*b],[s*b,top,s*b])
      }
    }
  })
}

// The opening is a void through the wall. Split off its stonework below
// the spring line so navigation can pass between the jambs.
function head(style,band=0,steps=8) {
  const side=style==='shoe'?1.10:1
  function point(t,r) {
    const k=Math.abs(t),u=1-k
    let x,y
    if(style==='round') {
      x=Math.sin(k*Math.PI*.5);y=Math.cos(k*Math.PI*.5)
    } else if(style==='shoe') {
      x=1+u*(.64-u*1.64);y=u*(1.10-.10*u)
    } else {
      x=1-u*u*(1.48-.48*u);y=u*(1.15-.15*u)
    }
    return [Math.sign(t)*x*r,y*r]
  }
  return cutStone(quad=>{
    for(let i=-steps;i<steps;i++) {
      const a=point(i/steps,1),b=point((i+1)/steps,1)
      const c=band?point((i+1)/steps,1+band):[b[0]*side,1.005]
      const d=band?point(i/steps,1+band):[a[0]*side,1.005]
      // Keep the top edge monotone even with a re-entrant horseshoe.
      if(!band&&side>1) {
        c[0]=side*(i+1)/steps
        d[0]=side*i/steps
      }
      quad([...a,.5],[...b,.5],[...c,.5],[...d,.5])
      if(!band)quad([...a,-.5],[...d,-.5],[...c,-.5],[...b,-.5])
      quad([...a,-.5],[...b,-.5],[...b,.5],[...a,.5])
      if(band)quad([...d,.5],[...c,.5],[...c,-.5],[...d,-.5])
    }
  })
}

export function delhi({batch,part,block,post,cyl,PI,tau,sin,cos,rand,pale,dark}) {
  const red=0x9f5140, wine=0x764234, russet=0xa4664c, ochre=0xbe8862
  const quartz=0x958376, ashlars=0xb19782, buff=0xc9a380, honey=0xc89467
  const plaster=0xdbc4a5, slate=0x75665c, paving=0xbd9c7d, iron=0x493930
  const E=-PI/2, W=PI/2, N=0, S=PI
  const spolia=shaft([[0,1.02],[.053,1.02],[.069,.86],[.12,.86],[.15,.70],[.20,.67],[.21,.57],[.404,.57],[.429,.75],[.466,.75],[.48,.87],[.513,.87],[.537,.60],[.60,.63],[.627,.53],[.822,.53],[.833,.74],[.884,.74],[.925,1.05],[.954,.94],[1,.94]])
  const column=shaft([[0,.97],[.053,.97],[.079,.59],[.132,.59],[.14,.5],[.795,.46],[.805,.61],[.84,.61],[.87,.52],[.936,.94],[1,.94]])
  const miniature=shaft([[0,1],[.12,1],[.2,.59],[.79,.58],[.845,.77],[.89,.77],[.96,1.13],[1,1.13]])
  const bud=new T.LatheGeometry([[.5,0],[.493,.28],[.291,.73],[.012,1]].map(p=>new T.Vector2(...p)),6)
  const finial=new T.LatheGeometry([[.48,0],[.5,.09],[.49,.18],[.44,.42],[.36,.64],[.17,.86],[.07,.92],[.01,1]].map(p=>new T.Vector2(...p)),16)
  const onion=new T.LatheGeometry([[.48,0],[.5,.17],[.48,.35],[.41,.57],[.31,.76],[.18,.90],[.005,1]].map(p=>new T.Vector2(...p)),20)
  // Shallow, slightly conical profiles of the corbelled stone roofs.
  const corbel=new T.LatheGeometry([[.5,0],[.499,.065],[.45,.223],[.35,.47],[.21,.73],[.025,1],[.001,1]].map(p=>new T.Vector2(...p)),16)
  const heads=new Map()
  function mould(style,band=0,steps=8) {
    const key=style+','+band+','+steps
    if(!heads.has(key))heads.set(key,head(style,band,steps))
    return heads.get(key)
  }

  // A second local frame lets all four fronts of a gate share one draw.
  let ox=0,oz=0,orientation=0
  function face(x,z,a,build) {
    ox=x;oz=z;orientation=a
    build()
    ox=0;oz=0;orientation=0
  }
  function piece(g,x,y,z,w,h,d,c,a=0,tilt=0,roll=0) {
    const co=cos(orientation),si=sin(orientation)
    const X=ox+x*co+z*si,Z=oz+z*co-x*si
    if(g)part(g,X,y,Z,w,h,d,c,a+orientation,tilt,roll)
    else block(X,y,Z,w,h,d,c,a+orientation,tilt,roll)
  }
  // Bounding planes, not centre sizes, keep adjacent courses flush.
  function wall(x0,x1,y0,y1,z0,z1,c) {
    if(x1-x0<.001||y1-y0<.001||z1-z0<.001)return
    piece(null,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c)
  }
  function shaftAt(x,z,b,t,type=column,w=.78,col=ashlars) {
    piece(type,x,b,z,w,t-b,w,col)
  }
  function strip(x,b,t,z,w,d,c) {
    wall(x-w/2,x+w/2,b,t,z-d/2,z+d/2,c)
  }
  function arch(x,z,b,w,h,d,r,spring,rise,c,style='point',steps=8) {
    const v=z-d/2,V=z+d/2,l=x-w/2,L=x+w/2,edge=style==='shoe'?r*1.10:r
    wall(l,x-r,b,b+spring,v,V,c)
    wall(x+r,L,b,b+spring,v,V,c)
    wall(l,x-edge,b+spring,b+spring+rise*1.005,v,V,c)
    wall(x+edge,L,b+spring,b+spring+rise*1.005,v,V,c)
    piece(mould(style,0,steps),x,b+spring,z,r,rise,d,c)
    wall(l,L,b+spring+rise*1.005,b+h,v,V,c)
  }
  function trim(x,z,b,r,spring,rise,c,k=.1,d=.12,style='point',steps=8) {
    // The lip slightly overhangs the cut face of the reveal.
    r-=.016
    const foot=b+.011,neck=b+spring+.023
    piece(mould(style,k,steps),x,neck,z,r,rise,d,c)
    for(const s of [-1,1])strip(x+s*r*(1+k/2),foot,neck,z,k*r,d,c)
  }
  function frame(x,z,b,w,h,k,d,c,sill=false) {
    const bottom=b+.014+d*.05
    for(const s of [-1,1])strip(x+s*(w-k)/2,bottom,b+h-k,z,k,d,c)
    strip(x,b+h-k,b+h,z,w,d,c)
    if(sill)strip(x,bottom,b+k,z,w-k*2,d,c)
  }
  function steps(x,z,b,rise,w,length,n) {
    for(let j=0;j<n;j++) {
      const lo=z+length*j/n
      wall(x-w/2,x+w/2,b-.025,b+rise*(1-j/n)-.012,lo,lo+length/n,paving)
    }
  }
  function cap(x,z,y,w,h,c=ochre,type=corbel) {
    piece(type,x,y,z,w,h,w,c)
    post(x,y+h+.042,z,w*.085,.132,honey)
  }
  function chamber(x,z,y,w,h,c=ashlars) {
    post(x,y+.27,z,w,.54,c)
    post(x,y+.52,z,w*1.053,.16,honey)
    cap(x,z,y+.6,w,h,c,onion)
    piece(finial,x,y+h+.65,z,.58,.52,.58,ochre)
  }

  const axis=40.25, plinth=1.23, west=70.55, east=4.78
  const half=22.72, first=axis-half, last=axis+half
  const south=-17.05,north=97.55,outerEast=-14.25
  const screenX=57.84, gateX=30.2

  // Lower, flat-ceiled walks. The inner walls have rectangular light
  // openings. The later southeastern continuation has arched lights.
  function lights(l,r,z,t,b,h,count,c,arched=false) {
    const len=(r-l)/count
    for(let j=0;j<count;j++) {
      const x=l+(j+.5)*len
      if(arched) {
        wall(x-len/2,x+len/2,b,b+.54,z-t,z,c)
        arch(x,z-t/2,b+.54,len,h-.54,t,.52,1.83,.74,c,'point',5)
        trim(x,z+.028,b+.54,.52,1.83,.74,honey,.2,.085,'point',5)
        for(let m=-1;m<=1;m++)strip(x+m*.235,b+.54,b+2.91-Math.abs(m)*.14,z-.28,.064,.079,russet)
        for(let m=0;m<5;m++)strip(x,b+.81+m*.357,b+.88+m*.357,z-.32,1.04,.07,red)
      } else {
        const bottom=b+.52,w=Math.min(1.16,len*.42),top=bottom+1.97
        wall(x-len/2,x+len/2,b,bottom,z-t,z,c)
        wall(x-len/2,x-w/2,bottom,top,z-t,z,c)
        wall(x+w/2,x+len/2,bottom,top,z-t,z,c)
        wall(x-len/2,x+len/2,top,b+h,z-t,z,c)
        strip(x,top-.025,top+.16,z+.04,w+.35,.13,ochre)
        strip(x,bottom-.12,bottom+.014,z+.04,w+.26,.145,ashlars)
        if(t>1.3)strip(x,bottom,top,z-.42,.16,.25,buff)
      }
    }
  }
  function flatRoof(l,r,z,d,t,h,c=ashlars) {
    wall(l,r,t,t+h,z-d,z+.04,c)
    wall(l+.005,r-.005,t+h,t+h+.13,z-d-.105,z+.105,buff)
    wall(l+.027,r-.027,t+h+.13,t+h+.37,z-d+.07,z-d+.35,quartz)
    wall(l+.027,r-.027,t+h+.13,t+h+.37,z-.35,z-.07,quartz)
  }
  function innerDoor(x,z,projection,kind) {
    const w=kind==='east'?6.08:5.14
    const t=kind==='east'?7.94:7.42
    const r=1.49, top=plinth+3.78
    // Split lintel from outer arched recess so the stair can descend
    // through the gate without a collision box across its opening.
    for(const s of [-1,1]) {
      const u=x+s*(w/2+r)/2
      strip(u,0,t,z+(projection-1.43)/2,w/2-r,projection+1.43,quartz)
      strip(x+s*(r+.23),0,top,z+projection+.015,.25,.21,ochre)
      strip(u,.071,.243,z+projection+.079,w/2-r+.16,.261,russet)
      strip(u,plinth-.151,plinth+.027,z+projection+.061,w/2-r+.118,.192,honey)
      strip(x+s*(r+.23),top-.46,top-.31,z+projection+.076,.49,.27,buff)
    }
    const depth=Math.max(.56,projection-.71)
    strip(x,top-.31,t,z+(projection-depth-1.43)/2,r*2,projection-depth+1.43,ashlars)
    arch(x,z+projection-depth/2,top,2*r,t-top,depth,r,0,1.66,ashlars)
    strip(x,t,t+.24,z+(projection-1.43)/2,w+.36,projection+1.67,buff)
    strip(x,t+.24,t+.62,z+(projection-1.43)/2,w,projection+1.43,quartz)
    trim(x,z+projection+.065,0,r,top,1.66,ochre,.094,.19)
    frame(x,z+projection+.025,0,w-.28,t-.1,.12,.115,russet)
    steps(x,z+.043,0,plinth,2*r,Math.min(3.21,projection+2.02),7)
    cap(x,z-3.72,5.55,kind==='east'?5.95:2.94,kind==='east'?2.23:1.34)
  }

  // First mosque, 214 × 149 ft, raised above its later surroundings.
  // A single terrace keeps both sets of stairs and the walking surface
  // at precisely the same height. Iron Pillar stands on the east axis.
  batch(0,0,0,()=>{
    wall(east,west,-.065,.24,first,last,slate)
    wall(east-.136,west+.136,.24,.43,first-.136,last+.136,buff)
    wall(east,west,.43,1.0,first,last,quartz)
    wall(east-.113,west+.113,1.0,1.13,first-.113,last+.113,ochre)
    wall(east-.043,west+.043,1.13,plinth,first-.043,last+.043,paving)
    // Balasubramaniam’s overall 23 ft 6 in less 1 ft 7 in below the
    // old courtyard. Beglar's later stone pedestal is deliberately absent.
    const profile=[[.216,0],[.211,.33],[.194,1.15],[.154,5.64],[.206,5.66],[.213,5.74],[.19,5.8],[.235,5.81],[.235,5.88],[.197,5.92],[.218,5.96],[.215,6.04],[.166,6.08],[.254,6.12],[.246,6.17],[.203,6.24],[.19,6.34],[.238,6.44],[.244,6.49],[.205,6.52],[.218,6.58],[.244,6.62],[.239,6.68],[.005,6.68]]
    const ironPillar=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),20)
    part(ironPillar,46.14,plinth,axis,1,1,1,iron)
    for(let j=0;j<16;j++) {
      const a=tau*j/16
      part(cyl,46.14+.194*sin(a),plinth+6.315,axis+.194*cos(a),.057,.281,.063,iron,a)
    }
  })

  // East side, including the two-level end galleries and the axial gate.
  batch(east,axis,E,()=>{
    const b=plinth,t=5.07
    for(const s of [-1,1]) {
      const c=s*(half-4.08)
      strip(c,b,6.81,-.715,8.16,1.43,quartz)
      strip(c,b+3.48,b+5.33,.022,1.14,.075,slate)
      frame(c,.07,b+3.39,1.4,2.04,.137,.131,buff,true)
      const L=s>0?half-8.16:-half,R=s>0?half:-half+8.16
      flatRoof(L,R,0,8.03,6.81,.45)
      wall(L+(s<0?1.426:0),R-(s>0?1.426:0),3.71,3.96,-7.92,-1.43,ashlars)
      cap(c,-4.04,7.39,4.85,1.83)
      for(const x of [L+(s<0?1.75:.43),c-1.12,c+1.12,R-(s>0?1.75:.43)]) {
        for(const z of [-7.51,-5.01,-2.26]) {
          shaftAt(x,z,b,3.71,miniature,.76)
          shaftAt(x,z,3.96,6.81,miniature,.77)
        }
      }
      strip(c,3.7,4.27,-7.82,8.15,.26,honey)
      const l=s>0?3.04:-half+8.16,r=s>0?half-8.16:-3.04
      lights(l,r,0,1.43,b,t-b,2,quartz)
      for(let j=0;j<6;j++) {
        const x=s*(3.49+j*2.075)
        for(const z of [-7.52,-5.12,-2.81])shaftAt(x,z,b,t,spolia,.76,buff)
      }
      for(const k of [0,1])shaftAt(s*1.69,-7.52-k*2.13,b,t,spolia,.83,honey)
    }
    for(const z of [-7.52,-5.12,-2.81])strip(0,t-.083,t+.19,z,29.12,.74,quartz)
    flatRoof(-half+8.16,half-8.16,0,8.03,t+.19,.16)
    // The little porch projects into the court on two further
    // supports immediately in front of the domed entrance bay.
    for(const s of [-1,1])strip(1.69*s,t-.079,t+.18,-8.956,.76,2.14,quartz)
    wall(-2.08,2.08,t+.18,t+.47,-10.12,-8.136,ashlars)
    wall(-2.20,2.20,t+.47,t+.57,-10.26,-8.15,buff)
    innerDoor(0,0,4.48,'east')
  })
  for(const side of [-1,1]) {
    const a=side<0?S:N
    batch(0,side<0?first:last,a,()=>{
      const X=side*gateX, b=plinth, t=5.07
      const e=side*east,end=side*52.31
      const l=Math.min(e,end),r=Math.max(e,end)
      // The end bays adjoin the two east galleries.
      strip(side*(east+4.73),b,6.81,-.713,6.6,1.426,quartz)
      lights(Math.min(e+8.03*side,X-side*2.57),Math.max(e+8.03*side,X-side*2.57),0,1.43,b,t-b,4,ashlars)
      lights(Math.min(X+side*2.57,end),Math.max(X+side*2.57,end),0,1.43,b,t-b,5,ashlars)
      for(let i=0;i<=18;i++) {
        const x=side*(13.51+i*2.09)
        if(Math.abs(x-X)<1.38)continue
        for(const z of [-6.38,-3.63])shaftAt(x,z,b,t,spolia,.77,i%3===0?honey:ashlars)
      }
      for(const z of [-6.38,-3.63])strip((l+r)/2+side*4.015,t-.08,t+.19,z,r-l-8.03,.73,quartz)
      flatRoof(l+(side>0?8.03:0),r-(side<0?8.03:0),0,6.86,t+.19,.16)
      innerDoor(X,0,side>0?.92:3.17,side>0?'north':'south')
      if(side<0) {
        // Remains of the narrow raised strip east of the south entry.
        wall(-27.63,-12.84,0,.98,.01,2.68,quartz)
        wall(-27.67,-12.79,.98,plinth-.015,.02,2.73,ashlars)
      }
    })
  }

  // Western prayer halls. The screen is a freestanding facade in front
  // of a roofed hall. Its inner face is distinct from the qibla wall.
  function mihrabs(l,r,b,t,centres,large) {
    const edge=screenX-west
    let start=l
    for(const x of centres) {
      const isMain=x===0, R=isMain?1.35:.87
      wall(start,x-R,b,t,edge,edge+1.38,quartz)
      const h=isMain?3.29:2.63,k=isMain?1.25:.86
      arch(x,edge+.69,b,R*2,t-b,1.38,R*.73,h,k,ochre)
      strip(x,b,t,edge-.387,R*2+.23,.774,ashlars)
      trim(x,edge+1.407,b,R*.73,h,k,honey,.14,.14)
      frame(x,edge+1.434,b,2*R+.35,h+k+.49,.13,.17,russet)
      if(isMain) {
        strip(x,b+.009,t+.17,edge-.793,2*R+.43,.19,quartz)
        if(large)strip(x,-.06,t+.19,edge-.91,2*R+.68,.13,ashlars)
      }
      start=x+R
    }
    wall(start,r,b,t,edge,edge+1.38,quartz)
    strip((l+r)/2,b+.17,b+.35,edge+.045,r-l-.022,.25,ashlars)
    strip((l+r)/2,t-.47,t-.25,edge-.015,r-l-.022,.3,buff)
  }
  function portal(x,b,w,h,r,spring,rise,d,upper=false,late=false) {
    const shade=late?russet:ochre
    const front=d/2
    const low=upper?8.62:h
    arch(x,0,b,w,low,d,r,spring,rise,shade)
    trim(x,front+.047,b,r,spring,rise,late?honey:buff,.058,.16)
    trim(x,front+.051,b,r*1.058,spring,rise*1.058,late?wine:russet,.04,.176)
    const ribbons=Math.max(.136,(w-2.24*r)*.106)
    for(let j=0;j<3;j++) {
      const depth=[.236,.19,.123][j]
      frame(x,front+depth*.47,b,w-.043-j*ribbons*2.36,h-.19-j*ribbons*1.28,ribbons,depth,[ashlars,russet,honey][j])
    }
    if(upper) {
      arch(x,0,b+low,w,h-low,d,r*.916,1.65,1.36,ochre)
      trim(x,front+.054,b+low,r*.916,1.65,1.36,russet,.11,.16)
      strip(x,b+low-.18,b+low+.036,front+.11,w-.015,.31,buff)
      strip(x,b+low-.32,b+low-.18,front+.08,w-.012,.22,russet)
    }
    for(const s of [-1,1]) {
      const a=x+s*(r*1.117+.071)
      piece(cyl,a,b+spring/2,front+.128,.205,spring,.205,buff)
      for(const Y of [.22,spring-.246])strip(a,b+Y,b+Y+.21,front+.147,.35,.34,ochre)
      if(late&&w>10) {
        const u=x+s*(w*.392)
        strip(u,b+.26,b+.54,front+.25,2.63,.62,honey)
        strip(u,b+.54,b+.72,front+.25,2.34,.55,buff)
        arch(u,front+.192,b+.72,1.32,2.2,.16,.34,1.25,.56,honey,'point',5)
        trim(u,front+.32,b+.72,.34,1.25,.56,russet,.24,.13,'point',5)
        strip(u,b+.714,b+2.46,front+.106,.69,.05,wine)
      }
    }
    strip(x,b+h,b+h+.116,0,w,d+.324,buff)
    strip(x,b+h+.116,b+h+.235,0,w-.058,d+.11,russet)
  }
  batch(screenX,axis,E,()=>{
    const b=plinth,h=5.54,t=7.94
    portal(0,b,9.82,15.02,3.286,9.8,3.42,2.43)
    for(const s of [-1,1]) {
      for(const j of [0,1])portal(s*(7.69+5.56*j),b,5.56,13.02,1.52,6.01,1.68,2.42,true)
      const x=s*19.375
      // End chambers of the original prayer hall and their entresols.
      strip(s*(half-.721),b,t-.42,-2.90,1.442,16.86,quartz)
      for(const z of [5.11,2.6,.24,-2.37,-5.13,-8.23]) {
        for(const u of [16.44,18.91,21.22]) {
          shaftAt(s*u,z,b,3.71,miniature,.71,buff)
          shaftAt(s*u,z,3.96,t-.42,miniature,.68,ashlars)
        }
      }
      strip(x-s*.724,3.71,3.96,-2.864,5.24,16.65,ashlars)
      strip(x,3.96,4.55,5.21,6.67,.25,ochre)
      flatRoof(x-3.345,x+3.345,5.53,18.24,t-.42,.37)
      cap(x,2.79,t+.07,4.56,1.76,ochre)
      cap(x,-5.86,t+.07,6.11,2.61,ashlars)
      face(2.614,s*(half+.043),s===1?N:S,()=>steps(0,0,0,plinth,5.89,2.59,7))
    }
    mihrabs(-half,half,b,h+.28,[-11.76,-6.86,0,6.86,11.76],false)
    for(const s of [-1,1])for(const x of [3.75,5.81,8.32,13.67,15.62]) {
      for(const z of [-1.94,-4.84,-7.71,-10.42])shaftAt(s*x,z,b,h,spolia,.84,buff)
    }
    for(const z of [-1.94,-4.84,-7.71,-10.42])strip(0,h-.03,h+.25,z,32.06,.74,quartz)
    flatRoof(-16.018,16.018,-1.253,11.457,h+.28,.25)
    for(const x of [-11.28,-6.28,0,6.28,11.28]) {
      const w=x===0?7.16:Math.abs(x)>10?5.84:4.01
      cap(x,-6.76,h+.67,w,w*.49,ashlars)
    }
  })

  // Two detached groups of three arches. Page inferred the closed
  // lattice above the central bays from sockets behind the screen.
  for(const s of [-1,1])batch(screenX,axis+s*40.18,E,()=>{
    const b=0,t=5.71,h=9.39
    const x0=s<0?-17.12:-17.46,x1=s<0?17.46:17.12
    portal(0,b,13.23,18.13,3.72,10.87,4.09,2.46,false,true)
    for(const k of [-1,1])portal(k*10.28,b,7.33,12.22,1.96,8.23,2.09,2.43,false,true)
    mihrabs(x0,x1,b,t+.21,[-10.39,0,10.39],true)
    strip(s*16.30,b,t+.21,-5.665,1.64,11.33,quartz)
    // Roof across the short passage between the last pier and the
    // enclosing wall. Both side walks run up to the prayer chamber.
    strip(s*15.53,4.698,4.953,.006,3.165,2.472,ashlars)
    strip(s*15.53,4.953,5.077,.006,3.113,2.472,buff)
    for(const z of [-2.21,-4.25,-7.05,-10.5]) {
      for(const k of [-1,1])for(const u of [4.01,7.16,13.49,15.34])shaftAt(k*u,z,b,t,column,.88)
      strip(0,t-.02,t+.21,z,30.9,.75,quartz)
    }
    for(const k of [-1,1]) {
      const x=k*10.28
      strip(x,t-.12,t+.23,-6.93,7.62,.48,quartz)
      cap(x,-6.89,t+.61,6.98,3.3,ashlars)
      for(const z of [-1.77,-10.42])shaftAt(k*1.39,z,b,t,column,.88,buff)
    }
    flatRoof(x0,x1,-1.24,11.46,t+.21,.25)
    wall(-4.67,4.67,t+.61,t+.88,-11.78,-1.28,ochre)
    for(const k of [-1,1]) {
      for(const f of [0,1,2,3]) {
        shaftAt(4.17*k,-2-f*2.92,t+.88,h,miniature,.77,ashlars)
        shaftAt(-4.17+2.78*f,-6.38+4.38*k,t+.88,h,miniature,.69,buff)
      }
      for(let i=-9;i<=9;i++) {
        strip(i*.416,t+.92,h,-6.38+4.36*k,.115,.166,russet)
        strip(4.15*k,t+.92,h,-6.38+i*.433,.18,.112,russet)
      }
      for(let i=0;i<7;i++) {
        strip(0,t+1.07+i*.36,t+1.16+i*.36,-6.38+4.42*k,8.23,.093,honey)
        strip(4.22*k,t+1.07+i*.36,t+1.16+i*.36,-6.38,.093,8.68,honey)
      }
    }
    wall(-4.68,4.68,h,h+.39,-11.7,-1.34,ashlars)
    wall(-4.81,4.81,h+.39,h+.52,-11.87,-1.19,buff)
    cap(0,-6.52,h+.52,8.63,4.18,ochre,onion)
  })

  // Iltutmish's second ring of walks is lower than the original court.
  // At the tower, two ranks of pillars give way to the circular plinth.
  const A=-18.09,B=-23.71,G=17.22/2
  const edge=B+G
  function gate(x,z,D) {
    const w=6.922,t=7.08
    for(const k of [-1,1]) {
      piece(cyl,x+k*4.05,t/2,z+.98,2.28,t,2.28,quartz)
      for(const y of [.28,t-.48,t+.04])piece(cyl,x+k*4.05,y,z+.98,2.47,.21,2.47,buff)
    }
    arch(x,z+.145,0,w,t,3.65,1.58,3.95,1.85,quartz)
    trim(x,z+2.02,0,1.58,3.95,1.85,ochre,.127,.195)
    frame(x,z+2.004,0,5.55,6.48,.196,.14,ashlars)
    strip(x,t,t+.23,z+.14,w+.42,3.98,buff)
    strip(x,t+.23,t+.49,z+.14,w+.1,3.72,quartz)
    cap(x,z-D*.565,5.03,D*.82,D*.345,ashlars)
  }
  function aisle(l,r,z,D,later=false) {
    const b=0,t=later?(l===south?4.45:4.41):4.54,decks=2
    const span=2.38
    const count=Math.max(1,Math.round((r-l)/span))
    for(let k=0;k<decks;k++) {
      const Z=z-D+.468+k*(D-2.96)/(decks-1)
      for(let i=0;i<count;i++) {
        const x=l+(r-l)*(i+.5)/count
        shaftAt(x,Z,b,t,column,.764,k===0?buff:ashlars)
      }
      strip((l+r)/2,t-.07,t+.158,Z,r-l-.061,.673,quartz)
    }
    flatRoof(l,r,z,D,t+.158,.25,later?russet:ashlars)
  }
  for(const side of [-1,1])batch(0,side>0?north:south,side>0?N:S,()=>{
    const X=side*gateX,H=side>0?outerEast:-(A+G)
    const inner=side>0?outerEast+9.4:-(outerEast+9.4)
    const w=side*screenX
    lights(Math.min(H,X-side*3.44),Math.max(H,X-side*3.44),0,1.64,0,4.698,side>0?12:10,quartz)
    lights(Math.min(X+side*3.44,w),Math.max(X+side*3.44,w),0,1.64,0,4.698,7,ashlars)
    const end=w-side*1.242
    const l=Math.min(inner,end),r=Math.max(inner,end)
    aisle(l,X-3.44,0,6.75)
    aisle(X+3.44,r,0,6.75)
    flatRoof(X-3.44,X+3.44,0,6.75,4.698,.25)
    for(const k of [-1,1])for(const z of [-6.27,-3.17])shaftAt(X+2.82*k,z,0,4.72,column,.87,buff)
    gate(X,0,6.75)
  })

  batch(outerEast,0,E,()=>{
    const d=9.4
    lights(edge,axis-3.44,0,1.64,0,4.698,14,quartz)
    lights(axis+3.44,north-1.64,0,1.64,0,4.698,14,quartz)
    // A narrow structural return where the Darwaza cuts into the corner.
    wall(edge,south+1.99,0,4.74,-4.74,-1.64,quartz)
    for(const [l,r] of [[south,-7.65],[-7.65,7.65],[7.65,axis-3.44],[axis+3.44,north]]) {
      const notch=l===-7.65,depth=notch?6.12:d
      const n=Math.round((r-l)/2.18)
      for(const x of [-11.61,-9.42,-5.33]) {
        if(notch&&x>-8)continue
        const Z=outerEast-x
        for(let i=0;i<n;i++) {
          const z=l+(r-l)*(i+.5)/n
          if(z>north-1.57||z<edge&&x<A+G||Math.hypot(x,z)<9.78)continue
          shaftAt(z,Z,0,4.54,column,.764,x>-8?buff:ashlars)
        }
        const lo=l===south?south+1.64:l,hi=r===north?north-1.64:r
        strip((lo+hi)/2,4.47,4.698,Z,hi-lo-.13,.673,quartz)
      }
      flatRoof(l,r,0,depth,4.698,.216)
    }
    flatRoof(axis-3.44,axis+3.44,0,d,4.698,.216)
    for(const k of [-1,1])for(const z of [-8.95,-5.87,-2.49])shaftAt(axis+2.83*k,z,0,4.72,column,.852,buff)
    gate(axis,0,d)
  })

  // Only the short southeast return, not the full perimeter in Page's
  // bird’s-eye depiction, is carried up to the roof in this model.
  const easternLimit=-63.42
  batch(0,south,S,()=>{
    const l=-(A-G),r=-easternLimit
    lights(l,r-1.61,0,1.67,0,4.56,11,quartz,true)
    aisle(l,r-6.75,0,6.75,true)
  })
  batch(easternLimit,0,E,()=>{
    lights(south,.8,0,1.61,0,4.56,5,quartz,true)
    aisle(south,.8,0,6.75,true)
    // Broken end of the surviving return, where the survey stops.
    wall(.8,2.84,0,1.82,-1.55,0,quartz)
    wall(2.84,3.85,0,.56,-1.42,-.06,ashlars)
  })

  // Alai Darwaza. Three true horseshoes and the quieter round arch
  // towards the mosque. The taller frontal parapet follows plate VII.
  batch(A,B,N,()=>{
    const b=.62,H=b+9.02,t=3.30
    const roundel=cutStone(quad=>{
      for(let i=0;i<16;i++) {
        const a=tau*i/16,b=tau*(i+1)/16
        const r=i%2?.34:.50,R=.84-r
        quad([0,0,.48],[r*cos(a),r*sin(a),.1],[R*cos(b),R*sin(b),.10],[0,0,-.19])
      }
    })
    wall(-G-.18,G+.18,-.07,.21,-G-.18,G+.18,red)
    wall(-G-.07,G+.07,.21,.45,-G-.07,G+.07,pale)
    wall(-G,G,.45,b,-G,G,russet)
    for(const a of [N,E,S,W])face(0,0,a,()=>{
      const z=G,style=a===N?'round':'shoe'
      const rise=a===N?1.91:2.75,r=a===N?1.83:1.60
      const spring=a===N?3.27:4.9
      const faceWidth=7.02
      const ht=H+(a===N?-.18:1.02)
      arch(0,z-t/2,b,faceWidth,ht-b,t,r,spring,rise,red,style,12)
      if(a===N) {
        steps(0,z+.18,0,b,3.8,1.12,3)
        trim(0,z+.06,b,r,spring,rise,buff,.132,.172,style)
      } else {
        steps(0,z+.16,0,b,3.29,1.52,4)
        trim(0,z+.157,b,r,spring,rise,pale,.15,.336,style,12)
        trim(0,z+.28,b,r*1.15,spring,rise*1.15,wine,.054,.167,style,12)
        trim(0,z+.112,b,r*1.213,spring,rise*1.213,ochre,.134,.24,style,12)
        for(const k of [-1,1]) {
          for(let i=1;i<16;i++) {
            const u=i/16
            const x=k*r*(1+u*(.64-1.64*u)),y=b+spring+rise*u*(1.1-.1*u)
            const roll=Math.atan2(k*r*(.64-3.28*u),rise*(1.1-.2*u))
            piece(bud,x,y,z+.232,.15,.239,.15,russet,0,0,roll+k*PI/2)
          }
          const u=k*(r+.258)
          piece(cyl,u,b+spring/2,z+.236,.208,spring,.208,honey)
          for(const y of [.28,2.45,spring-.3])strip(u,b+y,b+y+.179,z+.28,.325,.376,pale)
          // Roundels in the spandrels.
          piece(cyl,k*1.97,b+7.87,z+.089,.39,.13,.39,pale,0,PI/2)
          piece(cyl,k*1.97,b+7.87,z+.176,.251,.086,.251,russet,0,PI/2)
        }
        frame(0,z+.018,b,6.99,9.61,.275,.211,pale)
        frame(0,z+.035,b,6.22,9.23,.16,.196,ochre)
        frame(0,z+.041,b,5.75,8.98,.217,.188,pale)
        strip(0,b+9.64,b+9.84,z+.03,7.36,.41,wine)
      }

      // Corners are shared by adjoining faces. Keep solid returns,
      // then set the arched grilles a little way into their deep jambs.
      for(const k of [-1,1]) {
        const u=k*(faceWidth/2+(G-faceWidth/2)/2)
        const w=(G-faceWidth/2)/2
        const x=k*(faceWidth/2+w/2)
        // Solid corner blocks stand behind the outer blind openings.
        // The inner pair are open through the thickness of the wall.
        const transverse=a===E||a===W
        if(transverse)strip(k*(6.70),b,H,6.70,2.78,2.78,red)
        arch(k*4.41,z-(t+.52)*.5,b,1.80,H-b,t-.52,.61,2.44,.85,russet,'point',6)
        for(let j=0;j<2;j++) {
          const p=x+j*k*w,cut=j===1&&transverse?.52:0
          if(cut)strip(k*(6.06+cut*.5),b,H,z-.26,cut,.52,red)
          arch(p,z-.26,b,w-2*cut,H-b,.52,.66,2.44,.85,red,'point',6)
          trim(p,z+.056,b,.66,2.44,.85,pale,.22,.136,'point',6)
          frame(p,z+.031,b+.019,2.25,3.97,.131,.086,pale)
          if(j===1)strip(p,b+.025,b+3.4,z-.499,1.36,.039,wine)
          for(const sign of [-1,1])for(let j=-2;j<12;j++) {
            // Diagonal bars clipped to the reveal.
            const y=.271*j+.315
            const lo=Math.max(-.67,.161-y),hi=Math.min(.67,3.18-y)
            if(hi<=lo)continue
            piece(null,p+sign*(lo+hi)/2,b+y+(lo+hi)/2,z-.225+sign*.022,.062,Math.SQRT2*(hi-lo),.05,buff,0,0,-sign*PI/4)
          }
          strip(p,b+.12,b+.31,z-.17,1.33,.28,pale)
          strip(p,b+6.196,b+6.286,z+.061,1.34,.14,ochre)
          frame(p,z+.037,b+4.48,2.16,3.85,.24,.115,pale,true)
          frame(p,z+.047,b+4.81,1.48,3.19,.165,.126,honey,true)
          frame(p,z+.063,b+5.06,.98,2.69,.12,.135,pale,true)
          for(const q of [-1,1])piece(roundel,p,b+6.336+q*.565,z+.022,.62,.62,.18,ochre)
        }
        for(const Y of [.42,4.14,8.53,8.82])strip(u,b+Y,b+Y+.173,z+.047,w*2-.195,.275,pale)
      }
      for(let j=0;j<29;j++) {
        const x=(j-14)*.554
        const y=Math.abs(x)<3.51?ht:H
        strip(x,y-.031,y+.262,z-.146,.282,.318,red)
      }
      if(a!==N)trim(0,z-t-.017,b,r,spring,rise,ochre,.14,.111,style,12)
    })

    // Squinches and the circular drum above the square chamber.
    for(let j=0;j<4;j++) {
      const a=(j+.5)*PI/2
      face(0,0,a,()=>{
        arch(0,5.41,b+4.86,4.73,4.1,1.36,1.51,.59,2.58,russet,'shoe')
        trim(0,4.704,b+4.86,1.51,.59,2.58,honey,.106,.185,'shoe')
      })
    }
    const shoulder=cutStone(quad=>{
      for(let i=0;i<32;i++) {
        const a=tau*i/32,b=tau*(i+1)/32
        const edge=t=>Math.max(Math.abs(sin(t)),Math.abs(cos(t)))
        function ring(t,r,h) {return [r*sin(t),h,r*cos(t)]}
        for(const h of [-.21,.14])quad(ring(a,5.28,h),ring(a,5.41/edge(a),h),ring(b,5.41/edge(b),h),ring(b,5.28,h))
      }
    })
    part(shoulder,0,H,0,1,1,1,russet)
    const drumProfile=[[5.21,0],[6.56,0],[6.56,.39],[5.21,.39],[5.21,0]]
    part(new T.LatheGeometry(drumProfile.map(p=>new T.Vector2(...p)),32),0,H-.19,0,1,1,1,ochre)
    // Exterior cap, inner shell and top knob.
    const cup=new T.LatheGeometry([[5.1,-.37],[5.3,.11],[5.18,1.1],[4.71,2.4],[3.78,3.51],[2.71,4.32],[1.28,5.11],[.01,5.28],[.01,5.64],[1.48,5.47],[2.76,4.96],[4.29,4.07],[5.61,2.6],[6.12,1.42],[6.31,.53],[6.35,0],[5.1,-.37]].map(p=>new T.Vector2(...p)),40)
    part(cup,0,H,0,1,1,1,plaster)
    piece(finial,0,H+5.34,0,3.17,1.36,3.17,plaster)
    post(0,H+6.53,0,1.19,.26,russet)
    cap(0,0,H+6.66,1.11,.39,ochre,onion)
  })

  // Domed colonnade immediately inside the Alai Darwaza.
  batch(A,edge,0,()=>{
    const w=4.56
    flatRoof(-w,w,8.81,8.81,5.87,.52)
    for(const k of [-1,1]) {
      for(const i of [0,1,2,3])shaftAt(k*4.08,1.02+i*2.39,0,5.9,column,.83,buff)
      for(const z of [1.02,8.19])shaftAt(k*1.74,z,0,5.9,column,.83,buff)
      strip(k*4.08,5.74,6.07,4.565,.77,8.21,honey)
    }
    cap(0,4.39,6.54,8.12,3.37,plaster)
  })

  // Chamber west of the north prayer wing, attributed to Iltutmish.
  // Its original dome is lost and the date of loss remains uncertain.
  batch(83.12,93.27,N,()=>{
    const L=6.44,t=8.41,b=.305
    wall(-L-.53,L+.53,-.07,b,-L-.53,L+.53,ashlars)
    for(const a of [E,W,N,S])face(0,0,a,()=>{
      const w=(a===E||a===W)?2*L:2*L-3.8
      if(a===W) {
        strip(0,b,t,L-.95,w,1.9,quartz)
        for(const x of [-2.79,0,2.79]) {
          strip(x,b+.015,b+5.17,L-1.966,2.26,.16,red)
          trim(x,L-2.11,b,.693,2.61,1.54,pale,.21,.31)
          frame(x,L-2.04,b,2.28,4.93,.215,.26,honey)
        }
      } else {
        arch(0,L-.95,b,w,t-b,1.9,1.21,3.44,1.57,quartz)
        arch(0,L+.093,b,5.17,t-b,.186,1.21,3.44,1.57,russet)
        trim(0,L+.212,b,1.21,3.44,1.57,honey,.212,.17)
        frame(0,L+.19,b,4.19,6.4,.19,.19,ochre)
        frame(0,L+.164,b,4.92,6.86,.16,.148,buff)
      }
      for(const y of [.58,5.69,7.8])strip(0,y,y+.18,L+.007,L*2-.19,.188,honey)
    })
    wall(-L-.14,L+.14,t,t+.24,-L-.14,L+.14,buff)
    cap(0,0,t+.24,9.78,3.48,plaster)
    for(const [Y,w,d] of [[b,1.99,3.31],[.55,1.59,2.82],[.81,1.32,2.57],[1.1,1.11,2.45]])strip(0,Y,Y+.284,0,w,d,pale)
  })

  // Madrasa and associated tomb, southwest. The skew court is
  // simplified. Page VIII and Cohn figs. 7–8 distinguish the lost
  // northern portal, western cells and the three southern chambers.
  const college=0x978273
  function bay(x,z,w,d,h,r,high=false) {
    const front=z+d/2
    arch(x,front-.57,0,w,h,1.14,r,h*.43,r*1.16,college)
    trim(x,front+.039,0,r,h*.43,r*1.16,ashlars,.12,.144)
    for(const k of [-1,1])strip(x+k*(w-.72)/2,0,h,z-.11,.72,d-2.06,college)
    strip(x,0,h,z-d/2+.46,w,.92,quartz)
    strip(x,h,h+.38,z,w,d,ashlars)
    strip(x,h+.38,h+.59,z,w-.009,d+.097,buff)
    if(high)chamber(x,z,h+.59,w*.788,w*.377,plaster)
  }
  batch(120.42,-15.1,E,()=>{
    wall(24.55,25.655,0,4.44,-.01,.98,college)
    const centres=[-22.68,-17.42,-11.53,-5.64,-.38,4.88,10.77,16.66,21.92]
    for(let j=0;j<centres.length;j++) {
      const taller=j===2||j===6
      const w=taller?6.52:5.26
      bay(centres[j],3.67,w,7.34,taller?5.84:4.29,.99,taller)
    }
  })
  batch(99.14,-49.62,N,()=>{
    for(const j of [-1,0,1]) {
      const centre=j===0
      const w=centre?14.91:8.331
      const x=j*13.66
      bay(x,0,w,16.04,centre?8.09:6.41,centre?1.69:1.126,true)
    }
    // Projecting vestibule on the north face of the presumed tomb.
    arch(0,14.85,0,8.12,6.28,1.07,1.71,2.54,2.01,quartz)
    for(const k of [-1,1])strip(k*3.48,0,6.28,11.17,1.16,6.29,quartz)
    strip(0,6.28,6.68,11.704,8.21,7.36,ashlars)
    cap(0,11.7,6.69,5.71,2.33,plaster,onion)
    strip(0,0,4.46,-14.07,43.06,1.41,quartz)
    strip(0,4.46,4.66,-14.07,43.31,1.66,buff)
    strip(20.47,0,4.54,-2.0775,1.62,22.575,college)
    strip(-20.47,0,4.54,-2.0875,1.62,22.555,college)
    for(const k of [-1,1])strip(k*13.07,0,3.37,-11.36,.15,4.36,ashlars)
  })
  batch(99.14,15.97,N,()=>{
    for(const k of [-1,0,1]) {
      const w=k===0?11.27:8.66,d=k===0?13.48:11.07,h=k===0?7.36:5.91
      const x=11.12*k
      for(const a of [N,S])face(x,0,a,()=>{
        arch(0,d/2-.87,0,w,h,1.74,1.63,h*.475,1.92,quartz)
        trim(0,d/2+.025,0,1.63,h*.475,1.92,ashlars,.132,.138)
      })
      for(const l of [-1,1])strip(x+l*(w-.94)/2,0,h,0,.94,d-3.48,college)
      strip(x,h,h+.35,0,w+.19,d+.19,buff)
      chamber(x,0,h+.35,w*.72,w*.338,plaster)
    }
    for(const k of [-1,1]) {
      strip(k*6.21,0,4.36,.03,1.16,10.85,college)
      strip(k*18.42,0,4.29,.26,5.94,11.35,college)
    }
  })
  batch(78.41,0,W,()=>{
    wall(-10.56,23,0,4.21,-.91,.91,quartz)
    arch(25.62,0,0,5.24,4.21,1.82,.99,2.43,1.15,quartz)
    trim(25.62,.954,0,.99,2.43,1.15,ashlars,.132,.127)
    wall(28.24,40.43,0,4.21,-.91,.91,quartz)
    wall(-10.56,40.43,4.21,4.39,-1.04,1.04,ashlars)
    for(let j=0;j<9;j++) {
      if(j===6)continue
      const x=-8.03+j*5.44
      trim(x,.96,.1,.89,1.54,1.34,ashlars,.179,.26)
    }
    bay(25.62,-4.27,6.62,6.72,5.66,.99,true)
  })

  // Alauddin's uncompleted second tower. Surviving core, broad plinth,
  // 32 flanges, eastern doorway, and an annulus open at the top.
  batch(0,154.5,E,()=>{
    const n=128
    const rim=Array.from({length:n},(_,i)=>{
      const a=tau*i/n
      return 24.08+.32*sin(a*5)+.41*cos(a*3)+.52*(rand()-.5)
    })
    const windows=[]
    const rubble=cutStone(quad=>{
      const rows=[1.4,2.2,3.9,5.3,6.6,8.1,9.45,11,12.61,14.1,15.5,16.91,18.4,19.9,21.2,22.61,24]
      const profile=[0,.24,.71,.28]
      const shell=rows.map((y,j)=>Array.from({length:n},(_,i)=>{
        const a=tau*i/n+.009*(rand()-.5)
        const r=13.04-.102*y+profile[i%4]+.34*(rand()-.5)
        return [r*sin(a),j===rows.length-1?rim[i]:y+(j===0?.042:.66)*(rand()-.5),r*cos(a)]
      }))
      // Higher lights rise with the ramp. The arrangement in the
      // irregular masonry is indicative, not a stone-by-stone survey.
      for(let q=0;q<4;q++) {
        const i=q*32,j=q+8
        for(const k of [1,n-1])shell[j+2][(i+k)%n][1]-=.59
        const rim=[[i,j],[i+1,j],[i+1,j+1],[i+1,j+2],[i,j+2],[i-1,j+2],[i-1,j+1],[i-1,j]].map(([u,v])=>shell[v][(u+n)%n])
        const inset=rim.map(([x,y,z])=>[x*.84,y,z*.84])
        windows.push(inset)
        for(let m=0;m<8;m++) {
          const next=(m+1)%8
          quad(rim[m],rim[next],inset[next],inset[m])
        }
      }
      for(let j=0;j<shell.length-1;j++)for(let i=0;i<n;i++) {
        const k=(i+1)%n
        if((i<2||i>=n-2)&&j<4)continue
        const sill=8+Math.round(i/32)%4
        if((i%32===0||k%32===0)&&j>=sill&&j<sill+2)continue
        quad(shell[j][i],shell[j][k],shell[j+1][k],shell[j+1][i])
      }
      for(let i=0;i<n;i++) {
        const k=(i+1)%n,a=tau*i/n,b=tau*k/n
        const u=[6.69*sin(a),rim[i]-.23,6.69*cos(a)]
        const v=[6.69*sin(b),rim[k]-.23,6.69*cos(b)]
        quad(shell.at(-1)[i],shell.at(-1)[k],v,u)
        quad(u,v,[v[0],18,v[2]],[u[0],18,u[2]])
      }
    })
    post(0,.684,0,28.31,1.521,slate)
    post(0,18.03,0,13.42,.29,slate)
    part(rubble,0,0,0,1,1,1,0x886653)
    const backing=cutStone(quad=>{
      for(const a of windows) {
        quad(a[0],a[1],a[2],a[3]);quad(a[0],a[3],a[4],a[5]);quad(a[0],a[5],a[6],a[7])
      }
    })
    part(backing,0,0,0,1,1,1,dark)
    post(0,21.31,0,7.92,7.38,ashlars)
    const R=1.32
    strip(0,1.42,6.8,10,3.28,.46,dark)
    for(const k of [-1,1])strip(k*R,1.44,6.53,11.55,.56,3.39,slate)
    strip(0,6.36,6.88,11.59,2.65,3.46,slate)
    steps(0,14.12,0,1.417,3.91,2.58,7)
  })

  // Loose masonry cores mark the unrealised continuation beyond the
  // northern court. No projecting eastern gates or full outer ring.
  batch(screenX,north,E,()=>{
    const piers=[[2.29,4.05,2.5],[13.14,4.85,2.4],[24.15,4.73,2.41],[36.02,7.89,3.79],
      [47.56,4.25,3.84],[65.27,4.19,3.8],[76.79,7.82,3.75],[88.53,4.82,2.38],[99.62,4.71,2.4],[110.11,4.03,2.39]]
    for(const [u,w,d] of piers) {
      const h=.91+.95*rand()
      strip(u,-.022,h,0,w,d,quartz)
      for(const s of [-1,1])strip(u+s*w*.231,h,h+.48+.94*rand(),-.19,w*.439,d-.62,quartz)
    }
  })
  batch(gateX,212.38,N,()=>{
    for(const s of [-1,1])for(const k of [-1,1]) {
      strip(s*5.31,-.072,.47,k*5.28,5.43,5.69,slate)
      strip(s*5.31,.47,.92+rand(),k*5.28,4.66,4.71,quartz)
    }
  })
}
