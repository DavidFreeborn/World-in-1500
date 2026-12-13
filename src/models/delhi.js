import * as THREE from 'three'

// Qutb Minar, Mehrauli. Ground and balcony doors face north (+z).
// See research/delhi.md for dimensions, documentary sources and limits.
const { sin, cos, PI, abs, max, min, round } = Math
const TAU = 2 * PI, sector = TAU / 24
const Y = [.6096, 29.5402, 44.9961, 57.4294, 65.151, 71.9582, 76.4794]
const radii = [7.005, 4.88, 3.52, 2.48, 1.9, 1.46]
const offsets = [.107, .112, .107, 0, 0]
// Ventilation slits follow the staircase. These offsets indicate their changing
// heights around the shaft, without implying a survey of individual openings.
const stairLights=[
  [0,5,2.8],[0,11,6.9],[0,17,8.1],[0,23,8.87],[0,7,12.15],
  [0,15,13.55],[0,21,15.1],[0,3,18.49],[0,13,19.28],[0,23,19.82],
  [1,2,31.07],[1,11,31.68],[1,19,34.9],[1,7,35.3],[1,16,36.76],[1,22,39.82],
  [2,8,46.91],[2,20,47.12],[2,2,50.07],[2,15,50.8],[2,6,53.15],[2,21,53.62]
]
const rock = [0xe79a79, 0xefbc9b, 0xcf886c, 0xc37861, 0xcf8165]
const red = 0xd78d6b, dark = 0xa96249, pale = 0xe9a478, white = 0xfff6e7
const V = (x,y,z) => new THREE.Vector3(x,y,z)
const polar = (a,y,r) => V(r*sin(a),y,r*cos(a))
const mix = (a,b,x) => a + (b-a)*x
const between = (a,b,x) => a.clone().lerp(b,x)
const normal = (a,b,c) => b.clone().sub(a).cross(c.clone().sub(a)).normalize()
const colours = new Map()
function colour(hex) {
  if (!colours.has(hex)) colours.set(hex,new THREE.Color(hex))
  return colours.get(hex)
}

// Normalised horizontal coordinates may span several repeats of the relief atlas.
const textures = {
  flower:[4,124], braid:[132,220], swag:[227,316], star:[325,507], leaf:[517,666],
  a:[675,749], b:[755,829], c:[835,909], d:[915,989], e:[995,1069],
  ashlar:[1074,1534], f:[1539,1613], g:[1619,1693], solid:[1700,1948]
}
const u = (tile,s) => tile==='solid'?.125+s*.124:s
const v = (tile,t) => 1-mix(textures[tile][1],textures[tile][0],t)/1952

// The walls and projecting bands use 24 continuous bays. A pair of planar
// half-facets meets at a sharp edge on each angular rib. On a rounded rib the
// same endpoints carry an elliptical arc, with the broad axis tangent to the wall.
function radius(k,y) {
  return mix(radii[k],radii[k+1],(y-Y[k])/(Y[k+1]-Y[k]))
}
function form(k,j) {
  if(k===0) return j%2?'point':'round'
  if(k===1) return 'round'
  if(k===2) return 'point'
  if(k===-1) return 'flat'
  return 'circle'
}
function point(k,j,t,y,r) {
  const type=form(k,j), a=j*sector
  if(type==='circle')return polar(a+(t-.5)*sector,y,r)
  const depth=offsets[k]||0, basal=(1-depth)*r
  const half=basal*sin(sector/2), z0=basal*cos(sector/2)
  const s=2*t-1
  const x=half*(type==='round'?sin(s*PI*.5):s)
  const dz=type==='round'?cos(s*PI*.5):type==='point'?1-abs(s):0
  const z=mix(z0,r,dz)
  return V(z*sin(a)+x*cos(a),y,z*cos(a)-x*sin(a))
}

class Shell {
  position=[]
  rgb=[]
  normals=[]
  uv=[]
  index=[]

  vertex(p,n,c,s,t,intensity=1) {
    this.position.push(p.x,p.y,p.z)
    this.normals.push(n.x,n.y,n.z)
    this.rgb.push(c.r*intensity,c.g*intensity,c.b*intensity)
    this.uv.push(s,t)
    return this.position.length/3-1
  }
  face(points,hex,tile='solid',coords=[[0,0],[1,0],[1,1],[0,1]],light=1) {
    const n=normal(points[0],points[1],points[2]), c=colour(hex)
    if(n.lengthSq()<.1)return
    const base=this.position.length/3
    if(tile==='solid') {
      const horizontal=abs(n.y)>.8
      const center=points.reduce((t,p)=>t+(horizontal?p.z:p.y),0)/points.length
      const scale=max(1.45,...points.map(p=>2.04*abs((horizontal?p.z:p.y)-center)))
      for(const p of points){
        const s=(abs(n.x)>.74?p.z:p.x)/8.5
        const t=.5+((horizontal?p.z:p.y)-center)/scale
        this.vertex(p,n,c,s,v(tile,t),light)
      }
    }else{
      points.forEach((p,i)=>this.vertex(p,n,c,u(tile,coords[i][0]),v(tile,coords[i][1]),light))
    }
    this.index.push(base,base+1,base+2)
    if(points.length===4)this.index.push(base+2,base+3,base)
  }
  finish(material) {
    const g=new THREE.BufferGeometry()
    for(const [attribute,data,n] of [
      ['position',this.position,3],['normal',this.normals,3],['color',this.rgb,3],['uv',this.uv,2]
    ])g.setAttribute(attribute,new THREE.Float32BufferAttribute(data,n))
    g.setIndex(this.index)
    const mesh=new THREE.Mesh(g,material)
    mesh.name='Qutb Minar'
    return mesh
  }
}

export function build({mat}) {
  const skin=new Shell()
  let state=7593
  function rand(){
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
  const shade=()=>.92+rand()*.15

  // Cut the opening out of the masonry itself. Preserve the coarse arc segments
  // at the joints between courses so that the extra cuts never leave a light leak.
  function vent(k,j,y0,r0,y1,r1,hex,count,rep,opt,at) {
    const w=k===0?.265:.19,h=k===0?.225:.137
    const t0=min(y1-y0-h-.035,max(.035,at-y0))/(y1-y0),t1=t0+h/(y1-y0)
    const pointy=form(k,j)==='point'
    const halfPoint=point(k,j,.5,y0,r0), start=point(k,j,pointy?0:.5-1/count,y0,r0)
    const halfWidth=w*.5/(halfPoint.distanceTo(start)*(pointy?2:count))
    const L=.5-halfWidth,R=.5+halfWidth
    const pos=(u,v)=>point(k,j,u,mix(y0,y1,v),mix(r0,r1,v))
    const atOuter=(x,y)=>{
      const t=Math.floor(x*count)/count, rem=(x-t)*count
      return between(pos(t,y),pos(t+1/count,y),rem)
    }
    const uv=(x,y)=>[((j+x-.5)/24+.5)*rep+opt.offset,mix(opt.base,opt.top,y)]
    const bay=(s,t,a,b)=>skin.face([atOuter(s,a),atOuter(t,a),atOuter(t,b),atOuter(s,b)],
      hex,'ashlar',[uv(s,a),uv(t,a),uv(t,b),uv(s,b)])
    for(let i=0;i<count;i++){
      const s=i/count,t=(i+1)/count
      if(t<=L||s>=R)bay(s,t,0,1)
      else{
        if(s<L)bay(s,L,0,1)
        const a=max(s,L),b=min(t,R)
        bay(a,b,0,t0)
        bay(a,b,t1,1)
        if(t>R)bay(R,t,0,1)
      }
    }
    const deep=(x,y)=>atOuter(x,y).sub(polar(j*sector,0,.48))
    const a=atOuter(L,t0),b=atOuter(R,t0),c=atOuter(R,t1),d=atOuter(L,t1)
    const e=deep(L,t0),f=deep(R,t0),g=deep(R,t1),h0=deep(L,t1)
    skin.face([a,e,h0,d],dark)
    skin.face([f,b,c,g],dark)
    skin.face([a,atOuter(.5,t0),b],red)
    skin.face([c,atOuter(.5,t1),d],dark)
    skin.face([a,b,f,e],red)
    skin.face([h0,g,c,d],dark)
    skin.face([e,f,g,h0],0x281510)
  }

  // A continuous band from one horizontal profile to another. For mouldings set
  // both heights equal. Smooth normals across each arc, never across a sharp fold.
  function strip(k,y0,r0,y1,r1,hex,tile='solid',reps=1,opt={}) {
    const {offset=0,gap=0,light=1,base=0,top=1}=opt
    for(let j=0;j<24;j++){
      if(min(j,24-j)<gap)continue
      const style=form(k,j)
      const count=style==='round'?32:style==='point'?2:style==='flat'?1:4
      const hard=style==='point', tint=colour(hex), amount=light*shade()
      if(opt.vents){
        const aperture=stairLights.find(([l,b,y])=>k===l&&b===j&&y>=y0&&y<y1)
        if(aperture) {
          vent(k,j,y0,r0,y1,r1,hex,count,reps,opt,aperture[2])
          continue
        }
      }
      for(let a=0;a<(hard?2:1);a++){
        let prev
        for(let b=0;b<=(hard?1:count);b++){
          const t=(b+a)/count, du=.0001
          const p=point(k,j,t,y0,r0), q=point(k,j,t,y1,r1)
          const l=point(k,j,hard?a/2:t-du,y0,r0)
          const h=point(k,j,hard?(a+1)/2:t+du,y0,r0)
          const n=h.sub(l).cross(q.clone().sub(p)).normalize()
          const half=(j+6)%24
          const extended=tile==='a'||tile==='b'
          const pattern=extended&&half>=12?(tile==='a'?'f':'g'):tile
          // The ten scrolls in one image have centres on its endpoints.
          // End each fluted bay on the valley between two scrolls.
          const leaves=k===0?(style==='round'?4:2):k===1?3:2
          const s=tile==='leaf'&&k>=0&&k<3?(t*leaves+.5)/10:extended?((half%12)+t)/12
            :tile==='solid'?(j+t)/24*max(1,round(r0*.82))
            :((j+t-.5)/24+.5)*reps+(tile==='e'?.5:offset)
          const edge=(style==='round'||hard)?1-.23*(2*abs(t-.5))**6:1
          const idx=skin.vertex(p,n,tint,s,v(pattern,base),amount*edge)
          skin.vertex(q,n,tint,s,v(pattern,top),amount*edge)
          if(b)skin.index.push(prev,idx,idx+1,idx+1,prev+1,prev)
          prev=idx
        }
      }
    }
  }
  function cover(k,y,r,hex,inner=0) {
    const c=V(0,y,0)
    for(let j=0;j<24;j++){
      if(k===-1&&j===0)continue
      const n=form(k,j)==='round'?12:form(k,j)==='point'?2:form(k,j)==='flat'?1:4
      for(let t=0;t<n;t++){
        const a=point(k,j,t/n,y,r), b=point(k,j,(t+1)/n,y,r)
        if(inner>0)skin.face([a,b,point(k,j,(t+1)/n,y,inner),point(k,j,t/n,y,inner)],hex)
        else skin.face([a,b,c],hex)
      }
    }
  }
  function course(k,y0,y1,hex,gap=0) {
    const count=max(1,round((y1-y0)/2.34))
    for(let a=0;a<count;a++){
      const bottom=mix(y0,y1,a/count), top=mix(y0,y1,(a+1)/count)
      const layers=max(1,min(10,round((top-bottom)/.23)))
      const shift=Math.floor(rand()*(11-layers))*.1
      strip(k,bottom,radius(k,bottom),top,radius(k,top),hex,'ashlar',[6,4,3,2,1][k],
        {gap,offset:rand(),base:shift,top:shift+.1*layers,vents:k<3})
    }
  }
  function belt(k,y0,y1,tile,hex=rock[k]) {
    const parts=[
      [0,0],[.03,.072],[.112,.072,'swag',.27],[.129,.104],[.208,.104,'flower',.21],
      [.22,.073],[.25,.073,'braid',.105],[.265,.037],[.735,.037,tile,.76],
      [.75,.073],[.78,.073,'braid',.105],[.792,.104],[.871,.104,'flower',.21],
      [.888,.072],[.97,.072,'swag',.27],[1,0]
    ]
    const small=min(1,(y1-y0)*.7), circumference=radius(k,y0)*TAU*1.21
    for(let j=1;j<parts.length;j++) {
      const [a,ra]=parts[j-1], [b,rb,t='solid',d=1]=parts[j]
      const ya=mix(y0,y1,a), yb=mix(y0,y1,b)
      const text=t.length===1
      const count=t==='leaf'?10:t==='star'?12:16
      const rep=text?1:max(1,round(circumference/(count*d)))
      strip(k,ya,radius(k,ya)+ra*small,yb,radius(k,yb)+rb*small,hex,t,rep,
        {offset:text?.26:0,light:t==='solid'?.94:1})
    }
  }
  function wall(k,segments) {
    let y=Y[k]
    for(const [end,texture,hue,skip] of segments){
      if(texture)belt(k,y,end,texture,hue)
      else course(k,y,end,hue||rock[k],skip)
      y=end
    }
  }
  // The entrance door interrupts the 24-sided plinth. The stair is not modelled.
  strip(-1,0,7.16,.19,7.16,red,'ashlar',5,{gap:1,base:.061,top:.154})
  strip(-1,.19,7.16,.29,7.118,pale,'solid',1,{gap:1})
  strip(-1,.29,7.118,.50,7.118,red,'ashlar',5,{gap:1,base:.41,top:.53})
  strip(-1,.50,7.118,Y[0],7.03,dark,'solid',1,{gap:1})
  cover(-1,Y[0],7.03,red,5.65)
  wall(0,[
    [3.44,null,red,1],[4.10],[4.80,'leaf'],[6.35,'a'],
    [10.16],[11.86,'star'],[15.66],[17.70,'b'],[20.90],
    [22.96,'leaf'],[25.13,'star']
  ])
  wall(1,[[31.83,null,null,1],[32.64],[34.02,'c'],[37.25],[38.93,'leaf'],[40.60]])
  wall(2,[[47.40,null,null,1],[47.95],[49.23,'d'],[51.65],[52.64,'star'],[54.29]])
  wall(3,[[59.09,null,null,2],[61.05,null,white]])
  wall(4,[[66.83,null,null,2]])

  // Each bay of a balcony is a sequence of ribbed muqarnas cells. The large
  // cells have recessed, cusped arches with true reveals and carved backs.
  function niches(k,y0,r0,y1,r1,nRound,nPoint,mini=false) {
    const profile=mini
      ? [[.09,0],[.09,.57],[.23,.79],[.50,.93]]
      : [[.105,.055],[.105,.54],[.125,.63],[.19,.66],[.16,.73],[.20,.78],
         [.29,.805],[.30,.85],[.39,.87],[.50,.945]]
    const edges=[...profile,...profile.slice(0,-1).reverse().map(([x,y])=>[1-x,y])]
    const outer=[[0,0],...edges,[1,0],[1,1],[.667,1],[.333,1],[0,1]]
    const triangles=points=>THREE.ShapeUtils.triangulateShape(points.map(([x,y])=>new THREE.Vector2(x,y)),[])
    const outline=triangles(outer),rear=triangles(edges)
    const lip=edges.map(([x,y],i)=>{
      const [x0,y0]=edges[max(0,i-1)], [x1,y1]=edges[min(i+1,edges.length-1)]
      const length=Math.hypot(x1-x0,y1-y0)
      return [x-.051*(y1-y0)/length,y+.031*(x1-x0)/length]
    })
    // Seat the projecting cell walls on a return above the carved
    // strip. The bases formerly met the strip with an open underside.
    strip(k,y0,r0-.46,y0,r0,dark)
    // Back the pierced ornament with the shaft. This also covers submillimetre
    // differences between the curves tessellated for adjacent masonry courses.
    strip(k,y0-.12,r0-.46,y1+.12,r1-.46,dark)
    for(let j=0;j<24;j++){
      const count=form(k,j)==='round'?nRound:nPoint
      for(let i=0;i<count;i++) {
        const frameColour=rand()>.73?pale:red
        const here=(x,y,recess=0)=>point(k,j,(i+x)/count,mix(y0,y1,y),mix(r0,r1,y)-recess)
        const z=mini?.091:min(.31,(y1-y0)*.25)
        const uv=([x,y])=>[(.5+x)/12,y]
        for(const triangle of outline)skin.face(triangle.map(n=>here(...outer[n])),frameColour)
        for(const triangle of rear)skin.face(triangle.map(n=>here(...edges[n],z)),dark,'star',
          triangle.map(n=>uv(edges[n])),.83)
        // Surround and line the recess. Points on the left proceed upwards,
        // then down the right jamb. The plane of each cut is slightly splayed.
        const across=edges.length-1
        for(let s=0;s<across;s++){
          const a=edges[s], b=edges[s+1]
          const p=here(...a,mini?0:-.022),q=here(...b,mini?0:-.022)
          const ap=here(...a,z), bp=here(...b,z)
          skin.face([p,ap,bp,q],dark,'solid',undefined,.89)
          if(!mini){
            const span=(s===0||s===across-1)?.59:.083
            skin.face([here(...lip[s],-.003),p,q,here(...lip[s+1],-.003)],pale,'braid',
              [[0,.06],[0,.94],[span,.94],[span,.06]])
          }
        }
        const a=edges[0], b=edges[across]
        if(!mini)skin.face([here(0,0),here(1,0),here(...b),here(...a)],frameColour)
        skin.face([here(...a),here(...b),here(...b,z),here(...a,z)],red)
        if(!mini){
          // Stepped flanks divide the large honeycomb cells.
          for(const side of [0,1]){
            const flank=(w,h,d)=>here(side===0?w:1-w,h,-d)
            const row=[[.019,.06,.017],[.048,.26,.031],[.049,.53,.049],[.076,.67,.058],[.084,.80,.064],[.115,.91,.067]]
            for(let n=0;n<row.length-1;n++){
              const [w0,h0,d0]=row[n], [w1,h1,d1]=row[n+1]
              const piece=[flank(0,h0,d0),flank(w0,h0,d0),flank(w1,h1,d1),flank(0,h1,d1)]
              const edge=[flank(w0,h0,d0),flank(w0,h0,-.006),flank(w1,h1,-.006),flank(w1,h1,d1)]
              skin.face(side?piece.reverse():piece,red,'flower',[[.029,.05],[.056,.05],[.056,.95],[.029,.95]])
              skin.face(side?edge.reverse():edge,dark)
            }
            const cap=[flank(0,.91,.067),flank(.115,.91,.067),flank(.115,.91,-.006),flank(0,.91,-.006)]
            skin.face(side?cap.reverse():cap,pale)
          }
        }
      }
    }
  }
  // Offset strings of carved stone above and below each balcony.
  function courses(k,steps) {
    for(let i=1;i<steps.length;i++){
      const [y,r]=steps[i-1], [end,d,hex=red,tile='solid',repeat=1]=steps[i]
      strip(k,y,r,end,d,hex,tile,repeat)
    }
  }
  // Stepped merlons (kanguras). The entrance preserves part of the original
  // cresting. Its use on the balconies follows J.A. Page's conjecture, pl. XIII.
  function merlon(a,x,y,z,w,h) {
    const p=(s,t,d=0)=>V(x+w*s,y+h*t,z+d).applyAxisAngle(V(0,1,0),a)
    const face=(u,v)=>[.1+u*.1,v]
    const shape=[[.415,.0],[.49,.33],[.362,.33],[.437,.66],[.213,.66],[.288,1]]
    const depth=.145
    for(let i=1;i<shape.length;i++){
      const [u,t]=shape[i-1], [v,b]=shape[i]
      if(b>t){
        skin.face([p(-u,t),p(u,t),p(v,b),p(-v,b)],red,'leaf',[face(-u,t),face(u,t),face(v,b),face(-v,b)])
        skin.face([p(u,t,-depth),p(-u,t,-depth),p(-v,b,-depth),p(v,b,-depth)],red)
      }
      skin.face([p(u,t),p(u,t,-depth),p(v,b,-depth),p(v,b)],dark)
      skin.face([p(-u,t,-depth),p(-u,t),p(-v,b),p(-v,b,-depth)],red)
    }
    const w0=shape.at(-1)[0]
    skin.face([p(-w0,1),p(w0,1),p(w0,1,-depth),p(-w0,1,-depth)],pale)
  }
  function crest(k,y,r,nRound,nPoint,height) {
    for(let j=0;j<24;j++){
      const n=form(k,j)==='round'?nRound:nPoint
      for(let i=0;i<n;i++){
        const l=point(k,j,i/n,y,r), b=point(k,j,(i+1)/n,y,r)
        const p=point(k,j,(i+.5)/n,y,r)
        const a=Math.atan2(l.z-b.z,b.x-l.x)
        merlon(a,p.x*cos(a)-p.z*sin(a),y-.028,p.x*sin(a)+p.z*cos(a)-.035,l.distanceTo(b)*.91,height)
      }
    }
  }
  function slab(k,y,r,inside) {
    courses(k,[
      [y-.21,r-.044],[y-.14,r+.025,pale],[y-.046,r+.025,red,'braid',9],[y,r,pale]
    ])
    cover(k,y,r,red,inside)
  }
  courses(0,[
    [25.13,radius(0,25.13)],[25.19,5.36],[25.34,5.36,pale,'flower',12],
    [25.39,5.45],[25.55,5.45,red,'swag',10],[25.57,5.51],[25.68,5.51,pale,'braid',12]
  ])
  niches(0,25.68,5.51,26.33,5.85,10,8,true)
  courses(0,[[26.33,5.85],[26.38,5.89],[26.56,5.89,pale,'leaf',10]])
  niches(0,26.56,5.89,27.92,6.41,4,2)
  courses(0,[[27.92,6.41],[28.075,6.41,pale,'flower',11]])
  niches(0,28.075,6.41,Y[1]-.21,6.41,4,2)
  slab(0,Y[1],6.454,3.9)
  crest(0,Y[1],6.454,4,2,.78)

  courses(1,[
    [40.60,radius(1,40.60)],[40.75,3.98,dark],[40.90,3.98,pale,'braid',8],
    [41.12,3.99,red,'leaf',7],[41.22,4.12],[41.42,4.12,red,'swag',8],[41.53,4.18]
  ])
  niches(1,41.53,4.18,41.98,4.34,7,6,true)
  niches(1,41.98,4.34,42.46,4.445,7,6,true)
  courses(1,[[42.46,4.445],[42.59,4.445,pale,'braid',11],[42.94,4.49,red,'star',7],
    [43.03,4.54,pale,'braid',9]])
  niches(1,43.03,4.54,Y[2]-.21,4.78,2,2)
  slab(1,Y[2],4.824,2.82)
  crest(1,Y[2],4.824,2,2,.72)

  courses(2,[
    [54.29,radius(2,54.29)],[54.43,2.82,pale],[54.57,2.82,red,'braid',8],
    [54.67,2.91],[54.92,2.91,red,'star',4],[55.02,3],[55.28,3,red,'leaf',4]
  ])
  niches(2,55.28,3,55.79,3.18,4,4,true)
  niches(2,55.79,3.18,Y[3]-.21,3.53,2,2)
  slab(2,Y[3],3.574,2.19)
  crest(2,Y[3],3.574,2,2,.66)

  // The last two storeys change to smooth red stone and bands of pale marble.
  courses(3,[
    [61.05,radius(3,61.05)],[61.09,2.23,white],[61.42,2.21,white,'braid',5],
    [61.49,2.238,white],[62.065,2.20,white,'e',1],[62.12,2.17,white],
    [62.42,2.15,white,'braid',5],[62.48,2.17,white],[63.01,2.13,dark,'star',2],
    [63.08,2.09,white],[63.36,2.07,white,'braid',5],[63.78,2.04,white],
    [63.92,2.15,red,'swag',5]
  ])

  function pendent(k,n,y0,r0,y1,r1) {
    // Small circular bosses below the fourth and fifth decks.
    for(let i=0;i<n;i++){
      const a=i*TAU/n, s=TAU*r1/n*.54
      const rows=[[0,.24],[.11,.49],[.27,.69],[.40,.59],[.54,.62],[.68,.84],[.75,.85],[.83,.99],[1,1]]
      const at=(j,b)=>{
        const [t,scale]=rows[j]
        const mid=polar(a,mix(y0,y1,t),mix(r0,r1,t))
        return mid.add(polar(b,0,scale*s))
      }
      for(let j=1;j<rows.length;j++)for(let p=0;p<24;p++){
        const a0=TAU*p/24, a1=TAU*(p+1)/24
        skin.face([at(j-1,a0),at(j-1,a1),at(j,a1),at(j,a0)],j===5?pale:dark)
        if(j===1)skin.face([at(0,a1),at(0,a0),polar(a,y0,r0)],dark)
      }
    }
  }
  courses(3,[
    [63.92,2.15],[64.08,2.155,dark],[64.78,2.45,dark],[64.89,2.495,red,'flower',6],
    [Y[4]-.21,2.53]
  ])
  pendent(3,40,64.02,2.18,64.78,2.36)
  slab(3,Y[4],2.574,1.66)
  crest(3,Y[4],2.574,1,1,.67)

  function marbleScallops(y0,y1,reverse=false) {
    for(let j=0;j<24;j++){
      const p=(s,t,z=0)=>polar((j+s)*sector,mix(y0,y1,t),mix(1.724,1.621,t)+z)
      const height=x=>reverse?.14+.16*sin(PI*x):.76+.20*sin(PI*x)
      for(let n=0;n<6;n++){
        const s=n/6, t=(n+1)/6, f=height(s), h=height(t), d=reverse?-.09:.065
        const rim=[p(s,f),p(t,h),p(t,h+d),p(s,f+d)]
        skin.face(reverse?rim.reverse():rim,white)
        const low=reverse?d:0, high=reverse?0:d
        skin.face([p(s,f+low,-.11),p(t,h+low,-.11),p(t,h+low),p(s,f+low)],pale)
        skin.face([p(s,f+high),p(t,h+high),p(t,h+high,-.11),p(s,f+high,-.11)],white)
      }
      if(!reverse){
        const l=p(-.20,.76,.009), b=p(0,.44,.009), r=p(.20,.76,.009)
        skin.face([b,r,l],white)
        skin.face([p(0,.44,-.08),p(.2,.76,-.08),r,b],white)
        skin.face([p(-.2,.76,-.08),p(0,.44,-.08),b,l],white)
        skin.face([l,r,p(.2,.76,-.08),p(-.2,.76,-.08)],white)
      }
    }
  }
  const yA=66.83, rA=radius(4,yA)
  courses(4,[[yA,rA],[66.9,1.785,white]])
  strip(1,66.9,1.70,66.9,1.971,white)
  for(let i=0;i<3;i++) {
    const y=66.9+.238*i
    courses(1,[[y,1.971],[y+.029,1.991,white],[y+.195,1.981,white],[y+.238,1.971,pale]])
  }
  cover(1,67.614,1.971,white,1.62)
  courses(4,[
    [67.614,1.77],[67.76,1.79,white],[68.075,1.79,dark],
    [68.31,1.855,white,'swag',3],[68.77,1.795,dark],
    [68.86,1.775,white],[68.96,1.689,white],[70.44,1.585,red,'ashlar',1],
    [70.55,1.68,dark],[70.70,1.68,white],[70.78,1.745,red]
  ])
  marbleScallops(68.96,70.44)
  marbleScallops(68.96,70.44,true)
  courses(4,[[70.78,1.745],[71.11,1.79,dark,'braid',4],[71.51,1.951,dark],
    [Y[5]-.21,2.015,red,'swag',3]])
  pendent(4,32,70.94,1.78,71.51,1.878)
  slab(4,Y[5],2.059,1.15)

  function block(x,y,z,w,h,depth,hex,tile='solid',repeat=1,turn=0,t0=.0,t1=1) {
    const p=(u,v,d)=>V(x+w*(u-.5),y+h*v,z-d*depth).applyAxisAngle(V(0,1,0),turn)
    const a=p(0,0,0), b=p(1,0,0), c=p(1,1,0), d=p(0,1,0)
    const e=p(0,0,1), f=p(1,0,1), l=p(1,1,1), m=p(0,1,1)
    skin.face([a,b,c,d],hex,tile,[[0,t0],[repeat,t0],[repeat,t1],[0,t1]])
    skin.face([f,e,m,l],hex)
    skin.face([e,a,d,m],hex)
    skin.face([b,f,l,c],hex)
    skin.face([d,c,l,m],hex)
    skin.face([a,e,f,b],hex)
  }

  function roundel(x,y,z,w) {
    const p=(a,r,depth)=>V(x+r*cos(a),y+r*sin(a),z+depth)
    for(let i=0;i<16;i++){
      const a=TAU*i/16, b=TAU*(i+1)/16
      const uv=t=>[(1+.45*cos(t))/16,.5+.45*sin(t)]
      skin.face([p(a,w,.02),p(b,w,.02),p(b,w*.82,.06),p(a,w*.82,.06)],pale)
      skin.face([p(a,w*.82,.06),p(b,w*.82,.06),V(x,y,z+.06)],red,'flower',
        [uv(a),uv(b),[1/16,.5]])
      skin.face([p(a,w,-.01),p(b,w,-.01),p(b,w,.02),p(a,w,.02)],dark)
    }
  }
  function portal(k,z,width,clear,spring,rise,upper,ornate) {
    const y0=k===0?0:Y[k]
    const thickness=(width-clear)*.5
    const jamb=k===4?white:rock[k], height=spring+rise, back=k===0?2.18:1.23
    const h0=y0+spring
    // Deep shadow in the opening. The exterior is explorable, the stairs are omitted.
    block(0,Math.max(0,y0-.015),z-back+.012,width,height+.042,.09,0x473631,'ashlar',.3)
    block(0,y0+.005,z,clear,.052,back,dark)
    for(const side of [-1,1]){
      const x=side*(clear+thickness)*.5
      block(x,y0,z,thickness,height,back,jamb,'ashlar',thickness/6.3)
      if(!ornate)continue
      block(x,y0,z+.055,thickness+.035,.15,.16,dark)
      block(x,h0-.091,z+.047,thickness+.075,.065,.17,pale)
      block(x,h0-.029,z+.072,thickness+.103,.036,.17,dark)
      block(side*(clear/2+.04),y0+.14,z+.025,.057,spring-.22,.075,red)
    }
    if(rise>0){
      const arc=(t,r=0,d=0)=>V((clear*.5+r)*t,h0+(rise+r)*(1-abs(t)**1.88)**.72,z+d)
      for(let i=0;i<24;i++){
        const a=i/12-1,b=(i+1)/12-1
        const p=arc(a), q=arc(b), l=arc(a,0,-back), m=arc(b,0,-back)
        const top=(p)=>V(p.x,y0+height+.126,z)
        skin.face([p,q,top(q),top(p)],jamb)
        skin.face([p,l,m,q],dark)
        skin.face([arc(a,.0,.027),arc(b,.0,.027),arc(b,.069,.049),arc(a,.069,.049)],pale)
        skin.face([arc(a,.069,.049),arc(b,.069,.049),arc(b,.069),arc(a,.069)],dark)
        skin.face([p,q,arc(b,.0,.027),arc(a,.0,.027)],red)
      }
      for(const side of [-1,1])roundel(side*(clear*.5+.133),h0+rise*.81,z,.13)
    }
    const y=y0+height
    if(ornate){
      block(0,y,z+.032,width+.059,.122,.23,dark,'swag',.72)
      block(0,y+.121,z+.064,width+.09,.047,.29,pale)
      block(0,y+.168,z+.01,width,.223,back,upper?white:red,'leaf',.55)
      block(0,y+.391,z+.226,width+.395,.077,back+.21,dark)
      block(0,y+.468,z+.198,width+.31,.063,back+.19,pale,'braid',.74)
      const repetitions=k===0?7:5
      for(let i=0;i<repetitions;i++)merlon(0,((i+.5)/repetitions-.5)*width,y+.538,z+.094,
        width/repetitions*.905,k===0?.41:.321)
    }else{
      block(0,y,z+.003,width,.104,back,jamb)
      block(0,y+.103,z+.127,width+.238,.071,back+.15,white)
    }
  }
  // No colonial metal grilles or 1503 inscription.
  portal(0,7.159,2.696,1.226,2.09,.864,false,true)
  portal(1,5.036,1.65,.914,1.405,.597,true,true)
  portal(2,3.721,1.79,.943,1.488,.544,true,true)
  portal(3,2.573,1.79,.881,1.635,0,true,false)
  portal(4,1.965,1.469,.81,1.63,0,true,false)

  // Narrow lights in the upper two storeys.
  block(0,61.076,2.248,.172,.965,.154,0x321d14)
  block(0,69.29,1.684,.188,.565,.16,0x321d14,'solid',1,sector/2)

  // Lost crown. A plain circular lantern, following Page's erratum (p. 25 n. 3)
  // and the analogue he gives at Khirki Masjid, instead of the superseded plate XII.
  const base=Y[5]
  courses(5,[
    [base,1.375],[base+.22,1.375,dark],[base+.28,1.415,pale],[base+.41,1.415,red],
    [base+.485,1.375,pale],[base+1.01,1.3425,red,'ashlar',1]
  ])
  const bottom=base+1.01, lip=base+2.81
  function crownPoint(a,t,inside=false){
    return polar(a,mix(bottom,lip,t),mix(1.3425,1.281,t)-(inside?.265:0))
  }
  for(let i=0;i<4;i++){
    const axis=i*PI/2, edge=.387, steps=36
    for(let j=0;j<steps;j++){
      const t=j/steps, f=(j+1)/steps
      const angle=t=>axis+(2*t-1)*edge
      const arch=t=>.53+.293*(1-abs(2*t-1)**1.72)**.61
      const p=angle(t), q=angle(f), s=arch(t), r=arch(f)
      const front=crownPoint(p,s), end=crownPoint(q,r)
      const startBack=crownPoint(p,s,true), endBack=crownPoint(q,r,true)
      skin.face([front,end,crownPoint(q,1),crownPoint(p,1)],red,'ashlar',
        [[p/TAU,s],[q/TAU,r],[q/TAU,1],[p/TAU,1]])
      skin.face([endBack,startBack,crownPoint(p,1,true),crownPoint(q,1,true)],dark)
      skin.face([front,startBack,endBack,end],dark)
      skin.face([crownPoint(p,0),crownPoint(q,0),crownPoint(q,0,true),crownPoint(p,0,true)],pale)
      const a=mix(axis+edge,axis+PI/2-edge,t), b=mix(axis+edge,axis+PI/2-edge,f)
      skin.face([crownPoint(a,0),crownPoint(b,0),crownPoint(b,1),crownPoint(a,1)],red,'ashlar',
        [[a/TAU,0],[b/TAU,0],[b/TAU,1],[a/TAU,1]])
      skin.face([crownPoint(b,0,true),crownPoint(a,0,true),crownPoint(a,1,true),crownPoint(b,1,true)],dark)
    }
    for(const a of [axis-edge,axis+edge]){
      const side=[crownPoint(a,0),crownPoint(a,0,true),crownPoint(a,.53,true),crownPoint(a,.53)]
      skin.face(a<axis?side:side.reverse(),dark)
    }
  }
  for(let i=0;i<96;i++){
    const a=i*TAU/96,b=(i+1)*TAU/96
    skin.face([polar(a,bottom,1.089),polar(b,bottom,1.089),V(0,bottom,0)],dark)
    skin.face([polar(b,lip,1.089),polar(a,lip,1.089),V(0,lip,0)],dark)
  }
  courses(5,[
    [lip,1.281],[lip+.07,1.365,pale],[lip+.133,1.365,dark],
    [lip+.2,1.398,red],[lip+.268,1.398,pale],[lip+.316,1.315,red]
  ])
  const spring=lip+.316
  const roof=[]
  for(let i=0;i<=19;i++){
    const t=i*PI/40
    roof.push([spring+(Y[6]-spring)*sin(t),1.315*cos(t),red,'ashlar',1])
  }
  for(let i=0;i<19;i++){
    const [a,r]=roof[i], [b,s]=roof[i+1]
    strip(5,a,r,b,s,red,'ashlar',1,{base:i/20,top:(i+1)/20})
  }
  const [yTip,rTip]=roof.at(-1)
  for(let i=0;i<96;i++){
    skin.face([polar(i*TAU/96,yTip,rTip),polar((i+1)*TAU/96,yTip,rTip),V(0,Y[6],0)],red)
  }

  const group=new THREE.Group()
  group.add(skin.finish(mat('delhi',0xffffff,1)))
  return group
}
