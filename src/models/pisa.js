// The campanile of Pisa Cathedral, c.1500. See research/pisa.md for evidence.
// Build directly into indexed, UV-mapped meshes, one per physical material.
import * as THREE from 'three'

const { sin, cos, PI, hypot, ceil } = Math
const TAU = 2 * PI
const levels = [0, 10.65, 16.53, 22.51, 28.49, 34.33, 40.28, 46.84, 55.82]

// The lower drum and first galleries share a tilt. The masons began to
// compensate in the upper galleries, especially at the step into the belfry.
// Keep sections circular by turning both the centreline and its normal.
function axis() {
  const knots = [[0,4.5], [levels[4],4.5], [levels[5],4.34],
    [levels[6],4.14], [levels[7],3.9], [47.88,2.9], [56,2.9]]
  let south = 0, up = 0
  const segments = []
  for (let i=1; i<knots.length; i++) {
    const [y0, a] = knots[i-1], [y1,b] = knots[i]
    const slope = (b-a)*PI/180/(y1-y0)
    segments.push({ y0, y1, south, up, rad:a*PI/180, slope })
    south += sin((a+b)*PI/360)*(y1-y0)
    up += cos((a+b)*PI/360)*(y1-y0)
  }
  const azimuth = PI*2/3 // +z at the portal, south towards +x and −z
  const sx = sin(azimuth), sz = cos(azimuth)
  return ([x,y,z]) => {
    const seg = segments.find(s=>y<=s.y1) || segments.at(-1)
    const d = y-seg.y0
    const a = seg.rad + d*seg.slope
    const mid = 0.5*(seg.rad+a)
    const run = x*sx + z*sz
    const shift = seg.south + d*sin(mid) + run*(cos(a)-1)
    return [x + sx*shift, seg.up + d*cos(mid) - run*sin(a), z + sz*shift]
  }
}

function fabric(mat) {
  const transform = axis()
  const meshes = new Map()
  const tones = new Map()
  const materials = {
    marble:mat('marble',0xffffff,2.72,{vertexColors:true}),
    granite:mat('stone',0xffffff,1.56,{vertexColors:true}),
    wood:mat('wood',0xffffff,1.6,{vertexColors:true}),
    bell:mat('bronze',0x736146,1,{vertexColors:true})
  }
  let active
  function use(which) {
    if (!meshes.has(which)) meshes.set(which,{ pos:[], uv:[], col:[], idx:[], seams:[] })
    active = meshes.get(which)
  }
  use('marble')
  function vertex(p, tone, u, v) {
    if (!tones.has(tone)) tones.set(tone,new THREE.Color(tone))
    const c=tones.get(tone)
    const [x,y,z]=transform(p)
    const i = active.pos.length / 3
    active.pos.push(x,y,z)
    active.col.push(c.r,c.g,c.b)
    active.uv.push(u,v)
    return i
  }
  function tri(a,b,c,tone) {
    const i = vertex(a,tone,0,0)
    vertex(b,tone,0.3,0)
    vertex(c,tone,0.15,0.3)
    active.idx.push(i,i+1,i+2)
  }
  function quad(a,b,c,d,tone,w,h,u=0,v=0) {
    const i = vertex(a,tone,u,v)
    vertex(b,tone,u+w,v)
    vertex(c,tone,u+w,v+h)
    vertex(d,tone,u,v+h)
    active.idx.push(i,i+1,i+2, i,i+2,i+3)
  }
  // A pair of matching edges, with arc length in metres as the texture u.
  function strip(n, edge, tone, width, height, u=0,v=0, wrap=false) {
    const base = active.pos.length/3
    for (let i=0; i<=n; i++) {
      const [a,b]=edge(i/n)
      const k=vertex(a,tone,u+i*width/n,v)
      vertex(b,tone,u+i*width/n,v+height)
      if (i) active.idx.push(k-2,k,k+1, k-2,k+1,k-1)
    }
    if(wrap) active.seams.push(base,base+n*2,base+1,base+n*2+1)
  }
  function surface(n,m,point,tone,w,h) {
    for(let j=0;j<=m;j++){
      const begin=active.pos.length/3
      for(let i=0;i<=n;i++){
        const k=vertex(point(i/n,j/m),tone,w*i/n,h*j/m)
        if(i&&j) active.idx.push(k-n-2,k-n-1,k, k-n-2,k,k-1)
      }
      active.seams.push(begin,begin+n)
    }
  }
  function finish() {
    const root = new THREE.Group()
    root.name = 'Pisa • Campanile'
    for (const [key, {pos,col,uv,idx,seams}] of meshes) {
      const g = new THREE.BufferGeometry()
      for (const [attr, data, size] of [['position',pos,3],['color',col,3],['uv',uv,2]])
        g.setAttribute(attr, new THREE.Float32BufferAttribute(data,size))
      g.setIndex(idx)
      g.computeVertexNormals()
      const normal=g.getAttribute('normal')
      const n = new THREE.Vector3(), m = new THREE.Vector3()
      for(let i=0; i<seams.length; i+=2) {
        n.fromBufferAttribute(normal,seams[i]).add(m.fromBufferAttribute(normal,seams[i+1])).normalize()
        normal.setXYZ(seams[i],n.x,n.y,n.z)
        normal.setXYZ(seams[i+1],n.x,n.y,n.z)
      }
      const mesh = new THREE.Mesh(g,materials[key])
      mesh.name = key
      mesh.castShadow = mesh.receiveShadow = true
      root.add(mesh)
    }
    return root
  }
  return { use, tri, quad, strip, surface, finish }
}

function polar(a,y,r) { return [r*sin(a),y,r*cos(a)] }
function frame(a,r) {
  const s=sin(a), c=cos(a)
  return (x,y,z)=>[x*c+(z+r)*s,y,(z+r)*c-x*s]
}
const origin = (x,y,z)=>[x,y,z]
const ivory=0xfaf5e9, pale=0xf8f6f0, edge=0xe7dfd1
const cool=0xe1e0de, shade=0xb2aa9d, slate=0x757677

export function build({mat}) {
  const {use,tri,quad,strip,surface,finish} = fabric(mat)
  let seed = 1173
  function noise() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  function pick(palette) { return palette[Math.floor(noise()*palette.length)] }
  const facing=[pale,0xfef9ef,0xeee9dd,0xe4e3e1,0xf3efea,0xe9e7df,0xf3f2ef,0xf3f0ec,0xf1ede1]
  const limestone = [0xe8e1d5,0xefebde,0xf3efe7,0xd2d0c8,0xd9d4ca]

  // Local x is tangent to the building. Local +z points outside.
  function block(p,x,y,z,w,h,d,tone,open=false) {
    const l=x-w/2, r=x+w/2, f=z+d/2, b=z-d/2, t=y+h
    quad(p(l,y,f),p(r,y,f),p(r,t,f),p(l,t,f),tone,w,h,x,y)
    if(!open) quad(p(r,y,b),p(l,y,b),p(l,t,b),p(r,t,b),tone,w,h)
    quad(p(l,y,b),p(l,y,f),p(l,t,f),p(l,t,b),tone,d,h)
    quad(p(r,y,f),p(r,y,b),p(r,t,b),p(r,t,f),tone,d,h)
    quad(p(l,t,f),p(r,t,f),p(r,t,b),p(l,t,b),tone,w,d)
    quad(p(l,y,b),p(r,y,b),p(r,y,f),p(l,y,f),tone,w,d)
  }

  // The profile controls the beads, hollows, fillets and sloping cornices.
  // Ascending profiles face outwards, descending profiles face inwards.
  function lathe(p, profile, n, tone, start=0, extent=TAU) {
    let h=profile[0][1]
    for(let j=1; j<profile.length; j++) {
      const [r,y]=profile[j-1], [s,t,colour]=profile[j]
      const length=hypot(r-s,y-t)
      strip(n,f=>{
        const a=start+extent*f
        return [p(sin(a)*r,y,cos(a)*r),p(sin(a)*s,t,cos(a)*s)]
      },colour??tone,extent*(s+r)/2,length,start*r,h,extent===TAU)
      h+=length
    }
  }
  // Fit curved stone faces around a shell. A very shallow bed of mortar
  // remains visible through the joints on the lower, accessible masonry.
  function courses(radius,base,top,pattern,perCourse,palette,detail) {
    const height=pattern.reduce((s,[v])=>s+v,0)
    const width=TAU/perCourse
    const gap=detail?0.0035:0
    const r=radius-(detail?.014:.025)
    lathe(origin,[[r,base],[r,top]],detail?150:90,0xb1aaa0)
    let y=base
    for(const [rise,colour] of pattern) {
      const h=rise*(top-base)/height
      if(colour) {
        lathe(origin,[[radius,y],[radius,y+h]],detail?120:90,colour)
      } else {
        const offset=noise()*width
        for(let i=0;i<perCourse;i++) {
          const a=offset+i*width+gap/radius
          const u=noise()*2.9, v=noise()*2.8
          strip(detail?3:2, t=>{
            const angle=a+t*(width-2*gap/radius)
            return [polar(angle,y+gap,radius),polar(angle,y+h-gap,radius)]
          },pick(palette),width*radius,h,u,v)
        }
      }
      y+=h
    }
  }
  function leaf(p,a,r,y,h,width,tone) {
    const s=sin(a), c=cos(a)
    const at=(x,k,z)=>p(c*x+s*z,y+h*k,c*z-s*x)
    const base=at(0,0,r*.72), top=at(0,1,r*1.08)
    const centre=at(0,.72,r*1.19)
    const l=at(-width,.58,r), b=at(width,.58,r)
    tri(l,base,centre,tone)
    tri(base,b,centre,tone)
    tri(centre,b,top,tone)
    tri(l,centre,top,tone)
  }
  // Two staggered ranks of leaves grow out of the bell of the capital.
  // Keep the lower tips rolled clear of the taller leaves behind them.
  function capital(p,z,r,major) {
    const twist=(noise()-.5)*.085
    const point=a=>{
      const c=cos(a), s=sin(a)
      return (x,y,d)=>p(r*(c*x+s*d),z+r*y,r*(c*d-s*x))
    }
    for (const high of [true,false]) for(let i=0;i<8;i++){
      const at=point((i+(high?0:.5))*PI/4+twist)
      const length=(high?1.76:1.04)+.06*noise()
      const reach=(high?1.646:1.402)+.047*noise()
      surface(major?14:high?10:8,major?17:high?12:10,(u,v)=>{
        const a=u*TAU, w=sin(a), c=cos(a)
        const t=Math.max(0,(v-.72)/.28), fan=Math.sin(PI*v)
        const lobe=(.16+.89*fan**.68)*(1+.174*sin(5.5*PI*v))
        const x=(high?.392:.353)*w*lobe*Math.sqrt(Math.max(0,1-t**3))
        const y=-2.306+length*(v-.184*t*t)-.157*w*w*fan
        const spine=(.145*Math.max(0,c)**14+.062*Math.sin(a)**12)*fan
        const d=.916+(reach-.916)*(.64*v+.227*v*v+.13*sin(PI*.72*t))+(.027+.088*fan)*c*Math.sqrt(Math.max(0,1-t**4))+spine
        return at(x,y,d)
      },high?edge:ivory,.94*r,length*r)
    }
    // Curls under the corners of the abacus, in a plane through each diagonal.
    for(let i=0;i<4;i++){
      const at=point((i+.5)*PI/2)
      surface(major?10:7,major?18:11,(u,v)=>{
        const a=u*TAU, t=v*6.84-2.21, R=.29-.266*v
        const k=(.14-.069*v**4)*(1-v**18)
        const y=-.82+(R+k*cos(a))*sin(t)-.607*(1-v)**5
        const d=1.66+(R+k*cos(a))*cos(t)-.44*(1-v)**6
        return at(k*sin(a)*1.53,y,d)
      },pale,1.4*r,2.43*r)
    }
    // Recessed fillet below the overhang and a splayed, square abacus.
    block(p,0,z-.63*r,0,2.86*r,.162*r,2.86*r,edge)
    block(p,0,z-.47*r,0,2.736*r,.128*r,2.736*r,shade)
    for(let i=0;i<4;i++){
      const f=point(i*PI/2)
      quad(f(-1.366,-.363,1.366),f(1.366,-.363,1.366),f(1.566,-.161,1.566),f(-1.566,-.161,1.566),pale,2.94*r,.28*r)
    }
    block(p,0,z-.164*r,0,3.14*r,.164*r,3.14*r,ivory)
  }

  function column(p, bottom, spring, r, major, granite=false, figured=false) {
    const q=major?32:22
    const y=bottom
    const z=spring
    // Slab, paired tori and a subtly tapering shaft.
    block(p,0,y,0,2.76*r,r*.39,2.76*r,pale)
    lathe(p,[[1.15*r,y+r*.34],[1.33*r,y+r*.54],[1.14*r,y+r*.8],
      [1.19*r,y+r],[r,y+r*1.18]],q,ivory)
    if(granite) use('granite')
    lathe(p,[[r,y+r*1.18],[.91*r,z-r*2.59]],q,granite?0xc8c2b7:pick(facing))
    use('marble')
    lathe(p,[[.91*r,z-r*2.59],[.982*r,z-r*2.571],[1.03*r,z-r*2.492],
      [1.03*r,z-r*2.418],[.962*r,z-r*2.346],[.94*r,z-r*2.29],
      [(figured?1:1.37)*r,z-r*(figured?.37:.52),major?cool:0xd1cabd]],q,edge)
    if (figured) {
      pairedFigures(p,z)
      block(p,0,z-.15,0,1.055,.15,1.177,pale)
      return
    }
    capital(p,z,r,major)

  }

  // The masonry follows a cylinder even above the openings. Each arch
  // includes the soffit, forward face, frame, spandrel and rear face.
  function arch(a,count,spring,top,front,back,span,inner,n,major=false) {
    const half=PI/count, depth=front-back
    const curve=(f,r,R,y=0)=>polar(a-r*cos(f*PI)/span*half,spring+r*sin(f*PI)+y,R)
    const upper=(f,R)=>polar(a-half*cos(f*PI),top,R)
    const band=(r,s,z,w,tone)=>strip(n,f=>[curve(f,r,z),curve(f,s,w)],tone,
      PI*(r+s)/2,hypot(r-s,z-w),a*front,spring)
    band(inner,inner,back,front-.066,edge)
    band(inner,inner+.064,front-.066,front-.066,ivory)
    band(inner+.064,inner+.094,front-.066,front,shade)
    band(inner+.094,span,front,front,pick(facing))
    band(span,span,front,front-.078,edge)
    strip(n,f=>[curve(f,span,front-.078),upper(f,front-.078)], major?0x9c9d9d:0xd4d1c7,
      2*span,top-spring,a*front,spring)
    if (!major) {
      strip(n,f=>[upper(f,back),curve(f,inner,back)],edge,
        2*span,top-spring,a*front,spring)
    }
    // Pale lozenges let into the spandrels.
    const k = a-half, h=top-spring
    const tip = (dx,dy)=>polar(k+dx/front,top-h*dy,front-.065)
    const w = major?.27:.121
    quad(tip(-w,.33),tip(0,.57),tip(w,.33),tip(0,.08),ivory,w*2,h*.49)
    // Leave a connexion to the narrow gallery roof behind the archivolt.
    if (!major) {
      const p=frame(a-half,front-depth/2)
      block(p,0,spring-.012,-.52,.26,.31,1.42,0xe6dfd4)
    }
  }

  function cornice(y,k) {
    const p= k===1?8.16:8.00
    const footing = k===1?7.52:6.1
    lathe(origin,[[footing,y-.5],[p-.125,y-.5],[p-.125,y-.42],
      [p,y-.355,edge],[p,y-.21],[p+.14,y-.12,ivory],[p+.14,y-.035],
      [p+.22,y],[k===7?4.91:6.1,y,0xdad3c7]],120,pale)
    if(k===1) return
    for(let i=0;i<60;i++) {
      const f=frame(i*TAU/60,p)
      block(f,0,y-.631,-.007,.142,.295,.229,ivory,true)
    }
  }

  function gallery(k) {
    const base=levels[k], top=levels[k+1]
    const spring=top-1.595
    const drum=6.365, r=7.635
    const walls=Array.from({length:13},()=>[.96+.23*noise()])
    courses(drum,base,top-.48,walls,27,limestone,false)
    // Six large apertures illuminate the well at the uppermost gallery.
    const openings=k===6?6:1
    for(let i=0;i<openings;i++) {
      const a=TAU*i/openings+(k===6?.2:-k*1.79)
      const p=frame(a,drum)
      const w=k===6?.87:.75, h=k===6?2.63:2.05
      block(p,0,base+.012,-.03,w,h,.113,0x403931,true)
      block(p,0,base+.081,.035,w*.81,h-.126,.019,0x241f19,true)
    }
    for(let i=0;i<30;i++) {
      const a=TAU*i/30
      column(frame(a,r),base,spring,.222,false)
      arch(a+PI/30,30,spring,top-.495,7.97,7.33,r*PI/30,.558,19)
    }
    cornice(top,k+1)
  }

  // Coloured marble in the rhombi over each blind bay.
  function inlay(a,y) {
    const point=(x,h,r)=>polar(a+x/7.76,y+h,r)
    const layers=[[1.15,7.767],[1.128,7.84,edge],[1.012,7.84,pale],
      [.967,7.793,shade],[.924,7.793,slate],[.9,7.837,pale],
      [.79,7.837,ivory],[.755,7.789,shade],[.692,7.789,cool],
      [.664,7.805,slate],[.58,7.805,pale],[.55,7.817,slate]]
    for(let i=0;i<4;i++) {
      const u=i*PI/2, v=(i+1)*PI/2
      const x=(t,j)=>point(cos(t)*layers[j][0],sin(t)*layers[j][0],layers[j][1])
      for(let j=1;j<layers.length;j++)
        quad(x(u,j-1),x(v,j-1),x(v,j),x(u,j),layers[j][2],1.56,.18)
    }
    // A rosette inscribed in a two-coloured triangular lattice.
    const dot=(u,v)=>point(.1375*(u+v),.1375*(v-u),7.82)
    for(let j=-2;j<2;j++) for(let i=-2;i<2;i++) {
      const mid=dot(i+.5,j+.5)
      const a=dot(i,j),b=dot(i+1,j),c=dot(i+1,j+1),d=dot(i,j+1)
      tri(a,b,mid,ivory)
      tri(b,c,mid,slate)
      tri(c,d,mid,ivory)
      tri(d,a,mid,slate)
    }
    for(let i=0;i<10;i++) {
      const p=(j,r)=>point(.211*sin(j*TAU/10),.211*cos(j*TAU/10),r)
      tri(p(i,7.828),point(0,0,7.963),p(i+1,7.828),i%2?pale:edge)
    }
  }

  function firstOrder() {
    const top = levels[1], spring=8.07
    lathe(origin,[[8.63,-.76],[8.63,-.44],[8.43,-.44],[8.43,-.225],
      [8.23,-.225],[8.23,.028],[7.89,.028],[7.89,.135],
      [7.801,.226],[7.842,.294],[7.78,.37],[7.72,.37]],150,edge)
    const pattern=[]
    for(let k=0;k<6;k++) {
      pattern.push([.376],[.321],[.379],[.382],[.127,0x8b8a86])
    }
    pattern.push([.27])
    courses(7.75,.33,top-.46,pattern,38,facing,true)
    for(let i=0;i<15;i++) {
      const a=i*TAU/15
      const stone=i===0 || i===1 || i===2 || i===14
      column(frame(a-PI/15,7.75),.025,spring,.392,true,stone,i===9)
      arch(a,15,spring,top-.49,8.185,7.712,7.75*PI/15,1.235,22,true)
      inlay(a,spring)
    }
    cornice(top,1)
  }

  // A miniature relief built with swept sections, reserved for the tympanum.
  // These shapes suggest the composition without copying any modern cast.
  function relief(x,y,z,w,h,d,tone,n=12,roll=0,place=origin) {
    const c=cos(roll),s=sin(roll)
    const v=(a,t)=>{
      const dx=w*sin(a)*cos(t),dy=h*sin(t)
      return place(x+c*dx-s*dy,y+c*dy+s*dx,z+d*cos(a)*cos(t))
    }
    surface(n,n/2,(f,g)=>v(f*TAU,3.134*g-1.567),tone,TAU*w,h*PI)
  }
  // The two seated monkeys and the griffin on the seventh capital to the
  // left of the door. Sculptural detail follows the motif, not a 3D scan.
  function pairedFigures(p,spring) {
    const piece=(x,y,z,w,h,d,angle=0,c=ivory,n=12)=>
      relief(x,spring+y,z,w,h,d,c,n,angle,p)
    piece(0,-.267,.405,.089,.095,.107)
    piece(0,-.349,.485,.047,.068,.058,0,pale)
    for (let j=0;j<4;j++) {
      const y=spring-.409-.044*j
      surface(8,8,(u,v)=>{
        const a=TAU*u,b=TAU*v
        return p((.021+.009*cos(a))*sin(b),y+(.033+.009*cos(a))*cos(b),.491+.009*sin(a))
      },edge,.06,.18)
    }
    for(const d of [-1,1]) {
      piece(.038*d,-.274,.501,.016,.014,.01,0,shade,8)
      piece(.183*d,-.435,.404,.149,.211,.128,-d*.547,edge,16)
      piece(.276*d,-.337,.445,.104,.139,.119,-d*.299,pale)
      piece(.347*d,-.282,.452,.098,.111,.094,.12*d)
      piece(.36*d,-.306,.535,.063,.063,.045,0,pale)
      piece(.433*d,-.248,.456,.026,.044,.028)
      for(const e of [-1,1]) {
        piece((.356+.039*e)*d,-.253,.541,.013,.012,.014,0,shade,8)
        piece((.361+.019*e)*d,-.308,.576,.006,.006,.006,0,shade,8)
      }
      piece(.383*d,-.359,.552,.043,.039,.041)
      piece(.207*d,-.463,.516,.062,.129,.056,d*.26)
      piece(.296*d,-.46,.543,.039,.144,.041,-d*.843)
      piece(.389*d,-.408,.564,.035,.063,.028,d*.187)
      piece(.148*d,-.619,.402,.106,.122,.099,0,ivory,16)
      piece(.218*d,-.583,.461,.081,.158,.087,-d*1.12,ivory,16)
      piece(.264*d,-.656,.469,.051,.131,.048,-d*.582)
      piece(.263*d,-.752,.402,.089,.038,.059,-d*.357)
      for(let j=0;j<4;j++) leaf(p,d*(.27+j*.293),.375,spring-.882,.227,.071,pale)
    }
  }
  function carving(x,y,s,sense,veil=false) {
    const z=7.86
    const piece=(a,b,c,w,h,d,tone=ivory,n=10,angle=0)=>
      relief(x+s*a,y+s*b,z+s*c,w*s,h*s,d*s,tone,n,angle)
    const fig=(x1,y1,z1)=>[x+s*x1,y+s*y1,z+s*z1]
    // Mantle, angled forearms and folds over the bust.
    const rows=[[.191,0],[.197,.05],[.218,.115],[.222,.14],[.226,.195],
      [.221,.224],[.216,.237],[.206,.258],[.18,.277],[.087,.312],[.06,.371]]
    surface(40,rows.length-1,(f,g)=>{
      const a=f*TAU
      const [r,h]=rows[Math.round(g*(rows.length-1))]
      const fluting=.014*sin(13*a+19*h)+.006*cos(5*a-h*43)
      return fig(r*sin(a),h,cos(a)*(.57*r+fluting)+.022)
    },ivory,1.14,.4)
    for(let k=0;k<3;k++) {
      // An overlapping draped fold, with a narrow roll of stone along the hem.
      const x=.013*k-.034
      piece(x,.241-.029*k,.121,.121,.013,.018,ivory,10,-.24-.041*k)
    }
    if (veil) {
      piece(0,.404,.0,.131,.174,.102,pale,16)
      for(const d of [-1,1]){
        piece(d*.102,.352,.058,.035,.154,.059,ivory,14,d*.255)
        piece(d*.123,.354,.069,.017,.122,.037,pale,12,d*.24)
        piece(d*.177,.144,.074,.064,.117,.055,ivory,14,-d*.173)
        piece(d*.134,.108,.118,.054,.115,.062,pale,14,d*.932)
        piece(d*.12,.086,.151,.04,.088,.029,ivory,14,d*.964)
      }
      piece(-.034,.169,.165,.061,.031,.036,ivory,12,.254)
      for(let j=0;j<4;j++) piece(.003,.147+.011*j,.193,.035,.006,.009,pale,8,.18)
      piece(.143,.086,.189,.045,.034,.021)
      // Child seated on the left arm of the central figure.
      piece(.112,.147,.183,.058,.092,.058,pale,14)
      piece(.114,.273,.191,.046,.063,.045,ivory,14)
      piece(.11,.269,.238,.009,.016,.01,ivory,8)
      piece(.102,.249,.228,.024,.012,.011,pale,8)
      for(let k of [-1,1]) piece(.111+.015*k,.284,.233,.012,.004,.006,edge,8)
      piece(.073,.060,.188,.077,.026,.041,pale,10,.24)
      piece(.113,.038,.193,.032,.058,.036)
      piece(.059,.177,.209,.021,.061,.021,pale,10,-1.09)
      piece(.167,.168,.198,.018,.052,.023,pale,10,-.23)
      piece(.145,.141,.223,.019,.043,.018,pale,10,1.16)
    } else {
      piece(.135*sense,.095,.115,.072,.148,.06,edge,14,.878*sense)
      piece(-.093*sense,.139,.113,.048,.176,.055,cool,14,-.72*sense)
      piece(.045*sense,.194,.156,.048,.06,.041,ivory,10,.85*sense)
      for(let j=0;j<4;j++)
        piece(.02*sense,.202+.012*j,.194,.045,.006,.009,pale,8,-.2*sense)
      for(let i=-4;i<=4;i++)
        piece(.016*i,.329+.004*i*i,.116,.018,.054-.002*i*i,.029,edge,8,i*.083)
      for(let j=0;j<11;j++)
        piece(.086*cos(j*PI/10),.448+.093*sin(j*PI/10),.05,.021,.036,.045,ivory,8)
    }
    // Facial planes, eyes, bridge of nose, ears, hair and chin.
    piece(0,.435,.071,.09,.12,.079,pale,20)
    piece(.011*sense,.387,.111,.059,.054,.034,ivory,12)
    for(let k of [-1,1]){
      piece(.084*k,.421,.075,.017,.027,.01,pale,8)
      piece(.03*k,.441,.143,.026,.009,.011,edge,8,k*.17)
      piece(.027*k,.43,.145,.017,.005,.005,shade,8)
    }
    piece(.005*sense,.42,.149,.013,.035,.016,pale,10,.1*sense)
    piece(.006*sense,.382,.146,.026,.006,.008,edge,8)
  }
  function portal() {
    const p=frame(0,7.75)
    const red=0xc78c77, deep=0x4e5753, black=0x252321
    // The timber leaves are conjectural. The surround follows the surviving
    // nested doorcase, polychrome lintel and sculpture above it.
    use('wood')
    block(p,0,.13,.04,1.575,3.297,.092,black,true)
    for(let k of [-1,1]) {
      const x=.392*k
      block(p,x,.153,.085,.766,3.266,.052,0x714e36,true)
      for(const [lo,hi] of [[.352,1.645],[1.828,3.207]]) {
        const w=.618, h=hi-lo
        const shape=[[0,.112],[.03,.137],[.043,.142],[.071,.118],[.106,.121]]
        const corner=(j,i)=>{
          const [dx,z]=shape[j]
          return p(x+(i===0||i===3? -1:1)*(w*.5-dx),i<2?lo+dx:hi-dx,z)
        }
        for(let j=1;j<shape.length;j++)
          for(let i=0;i<4;i++){
            const q=(i+1)%4
            quad(corner(j-1,i),corner(j-1,q),corner(j,q),corner(j,i),
              j===3?0x60412e:0x815e40,i%2?h:w,.031)
          }
        quad(corner(4,0),corner(4,1),corner(4,2),corner(4,3),0x8a674d,w-.21,h-.21)
      }
    }
    use('marble')
    block(p,0,.04,.27,1.68,.131,.75,edge,true)
    for(let k of [-1,1]) {
      const x=.982*k
      block(p,x,.014,.06,.438,.257,.402,ivory,true)
      block(p,x,.268,.06,.422,.078,.44,edge,true)
      block(p,x,.346,.037,.399,2.766,.349,pale,true)
      block(p,x,3.096,.049,.432,.051,.387,edge,true)
      block(p,x,3.147,.055,.411,.251,.402,0xd4ccbf,true)
      block(p,x,3.399,.046,.493,.047,.475,ivory,true)
      for(let i=-3;i<=3;i++) {
        const local=(u,v,w)=>p(u+x+.059*i,v,.244+w)
        leaf(local,0,.039,3.153,.202,.03,pale)
        relief(x+.059*i,3.344,8.031,.028,.025,.022,ivory,8)
      }
    }
    const bands=[[3.444,.056,.266,edge],[3.5,.044,.286,ivory],
      [3.544,.091,.223,cool],[3.635,.394,.23,pale],[4.029,.12,.238,edge],
      [4.149,.084,.277,ivory],[4.233,.142,.283,cool],[4.375,.08,.314,ivory],
      [4.455,.05,.272,edge]]
    for(const [b,h,r,c] of bands) block(p,0,b,(r-.06)/2,2.393,h,.06+r,c,true)

    // Marble tesserae are geometry, so both scale and grazing light survive
    // the transition from a whole-building view to the door.
    function diamond(x,y,z,w,h,c) {
      quad(p(x-w,y,z),p(x,y-h,z),p(x+w,y,z),p(x,y+h,z),c,w*2,h*2)
    }
    for(let i=0;i<18;i++) {
      const x=(i-8.5)*.128
      for(let k of [-1,1]) {
        const y=3.835+.105*k
        const colour=i%2?red:deep
        const at=(l,h)=>p(x+l,y+h,.236)
        quad(at(-.028,-.027),at(.028,-.027),at(.028,.027),at(-.028,.027),colour,.056,.054)
        tri(at(-.028,-.027),at(0,-.046),at(.028,-.027),colour)
        tri(at(-.028,.027),at(.028,.027),at(0,.046),colour)
        diamond(x,3.835+.174*k,.236,.05,.022,deep)
        if(i!==17) diamond(x+.064,y,.236,.029,.054,i%2?deep:red)
      }
      diamond(x,3.835,.236,.04,.049,i%2?deep:red)
      if(i!==17) diamond(x+.064,3.835,.236,.027,.026,edge)
    }
    for(let i=0;i<42;i++){
      const x=(i-20.5)*.055
      diamond(x,3.59,.231,.025,.034,slate)
      diamond(x,4.08,.248,.025,.043,slate)
      const at=(u,h,z)=>p(u+x,h,z+.273)
      leaf(at,0,.032,4.236,.133,.027,pale)
    }
    const centre=4.678
    const arc=(f,r,z)=>p(-cos(f*PI)*r,centre+r*sin(f*PI),z)
    const moulding=[[.79,.02],[.79,.247,edge],[1.08,.247,ivory],
      [1.11,.284,pale],[1.16,.284,cool],[1.181,.304,ivory],
      [1.206,.304,pale],[1.224,.23,slate],[1.224,-.122,edge]]
    for(let j=1;j<moulding.length;j++){
      const [r,z]=moulding[j-1], [s,t,c]=moulding[j]
      strip(48,f=>[arc(f,r,z),arc(f,s,t)],c,r*PI,hypot(r-s,z-t))
    }
    for(let i=0;i<54;i++) {
      const f=(i+.5)/54
      quad(arc(f-.007,1.137,.291),arc(f,1.113,.288),
        arc(f+.007,1.137,.291),arc(f,1.161,.288),shade,.05,.05)
    }
    for(let i=0;i<40;i++) {
      const f0=i/40, f1=(i+1)/40
      const l=p(-.79*cos(f0*PI),centre,.032)
      const r=p(-.79*cos(f1*PI),centre,.032)
      if(i===0) tri(l,r,arc(f1,.79,.032),0xc7baab)
      else if(i===39) tri(l,r,arc(f0,.79,.032),0xc7baab)
      else quad(l,r,arc(f1,.79,.032),arc(f0,.79,.032),0xc7baab,r[0]-l[0],
        .79*sin((f0+f1)*PI/2),l[0],0)
      quad(arc(i/40,.682,.042),arc((i+1)/40,.682,.042),
        arc((i+1)/40,.788,.042),arc(i/40,.788,.042),pale,.056,.106)
      const f=(i+.5)/40
      quad(arc(f-.011,.732,.049),arc(f,.688,.049),
        arc(f+.011,.732,.049),arc(f,.779,.049),i%2?deep:red,.044,.088)
    }
    block(p,0,4.505,.0,1.633,.182,.16,0xc7baab,true)
    for (let k of [-1,1]) {
      block(p,.986*k,4.495,.025,.44,.147,.401,0xe6d2bf,true)
      block(p,.986*k,4.64,.049,.475,.049,.439,pale,true)
    }
    block(p,0,4.505,.107,.473,.225,.249,pale,true)
    block(p,0,4.531,.236,.369,.134,.023,red,true)
    block(p,0,4.73,.108,.51,.037,.333,ivory,true)
    carving(0,4.764,1.078,1,true)
    carving(-.499,4.514,.88,-1)
    carving(.499,4.514,.88,1)
  }

  // Two ships above the bull panel. These small, shallow carvings follow the
  // curvature of the wall and rely on raking light for their relief.
  function frieze(side) {
    const point=(x,y,z)=>polar(side*TAU/15+x/7.75,y,7.776+z)
    const panel=(y,w,h)=>{
      strip(24,f=>[point((f-.5)*w,y,0),point((f-.5)*w,y+h,0)],0xeae9e5,w,h)
      for (const j of [0,1]) {
        const base=y+j*h
        strip(24,f=>[point((f-.5)*w,base,j?0:-.04),point((f-.5)*w,base,j?-.04:0)],
          edge,w,.04)
      }
    }
    function line(points,w,z=.004,d=.018) {
      const count=points.length
      for (const s of [-1,1]) {
        strip(count-1,f=>{
          const i=Math.round(f*(count-1))
          const [x,y]=points[i]
          const [a,b]=points[Math.max(0,i-1)], [c,e]=points[Math.min(i+1,count-1)]
          const length=hypot(c-a,e-b)
          const valley=point(x+(b-e)*w*s/length,y+(c-a)*w*s/length,z)
          const ridge=point(x,y,z+d)
          return s<0?[valley,ridge]:[ridge,valley]
        },ivory,1,w)
      }
    }
    function ship(direction) {
      const s=direction, x=s*.465
      // Two raised ends, the hull carved with two parallel strakes.
      for (let j=0;j<3;j++) {
        const stroke=Array.from({length:20},(_,k)=>{
          const t=k/9.5-1
          return [x+t*.31,5.292+.118*t*t+.016*s*t+.026*j]
        })
        line(stroke,.019,.004,.024)
      }
      for(const k of [-1,1]){
        const v=x+k*.284
        const y=5.445+.018*k*s
        line([[v-.097,y],[v+.097,y]],.014)
        line([[v-.097,y+.06],[v+.097,y+.06]],.012)
        for(let j=-2;j<=2;j++) line([[v+.039*j,y],[v+.039*j,y+.066]],.009)
      }
      line([[x+.12*s,5.36],[x+.12*s,5.536]],.013)
      line([[x+.12*s,5.536],[x-.16*s,5.446]],.012)
    }
    if(side===1) {
      panel(5.186,1.98,.381)
      ship(-1)
      ship(1)
      for(let j=0;j<3;j++) line(Array.from({length:96},(_,k)=>[
        (k/95-.5)*1.79,5.211+.03*j+.012*sin(k*PI/5)]),.012,.002,.013)
      line([[-.103,5.263],[-.097,5.466],[.097,5.466],[.103,5.263]],.023)
      line([[-.044,5.471],[-.046,5.549],[.046,5.549],[.044,5.471]],.02)
      line([[-.03,5.26],[-.03,5.366],[.03,5.366],[.03,5.26]],.017)
    }
    panel(4.011,2.392,.377)
    const stone=(x,y,w,h,r=0,z=.026,d=.045,tone=pale,n=10)=>
      relief(x*side,y,z,w,h,d,tone,n,r*side,point)
    const draw=(pts,width,z,d)=>line(pts.map(([x,y])=>[x*side,y]),width,z,d)
    // A ram to the left of the door and a bull to the right.
    stone(-.862,4.209,.199,.109,0,.019,.06,ivory,16)
    stone(-.674,4.21,.095,.084,-.39)
    stone(-.581,4.157,.055,.034,-.55)
    for(let j=0;j<2;j++) {
      const a=-.963+.206*j
      draw([[a,4.184],[a+.038,4.109],[a+.034,4.06],[a+.081,4.056]],.024,.033,.026)
      draw([[a-.028,4.184],[a-.041,4.109],[a-.069,4.064],[a-.028,4.055]],.018,.013,.021)
      if (side===1) draw([[-.632,4.245],[-.623+.052*j,4.289],[-.646+.098*j,4.339]],.014,.044,.024)
    }
    if(side===-1) draw(Array.from({length:22},(_,i)=>[
      -.658+(.068-i*.0023)*sin(i*.33),4.249+(.068-i*.0023)*cos(i*.33)]),.017,.071,.015)
    draw([[-1,4.287],[-1.077,4.258],[-1.104,4.127],[-1.084,4.064]],.014,.027)
    // The middle animal has a curling tail.
    draw(Array.from({length:32},(_,i)=>[.016+i*.019,4.148+.056*sin(i*.41)]),.031,.011,.031)
    stone(-.119,4.172,.205,.073,-.07,.018,.055,pale,12)
    stone(-.328,4.221,.055,.092,.41)
    stone(-.387,4.282,.076,.058,.035)
    stone(-.455,4.257,.047,.021)
    stone(-.09,4.248,.191,.043,-.227,.054,.041,cool)
    for(let j=0;j<4;j++) draw([[-.224+j*.016,4.234],[-.048+j*.053,4.259-j*.014]],.008,.082,.012)
    // Crouching bear at the end of the panel.
    stone(.872,4.202,.171,.117,-.158,.019,.068,ivory,14)
    stone(.99,4.164,.089,.108)
    stone(.715,4.246,.093,.086,.16)
    stone(.664,4.267,.066,.067,0,.045)
    stone(.604,4.234,.047,.033,0,.067)
    for(const k of [-1,1]) {
      stone(.661+.039*k,4.316,.023,.025,0,.051,.019)
      stone(.674+.034*k,4.268,.012,.009,0,.09,.011,shade,8)
      draw([[.785,4.199],[.702,4.159],[.674,4.087+.023*k],[.611,4.075+.023*k]],.023,.03,.029)
    }
    draw([[.992,4.173],[1.009,4.1],[1.014,4.065],[.932,4.062]],.024,.041,.032)
    draw([[.887,4.149],[.905,4.085],[.91,4.065],[.845,4.062]],.021,.017,.022)
  }

  // The eccentric stair at the base of the bell chamber has a different
  // number of treads on each side. See Burland et al. (2003), figure 4.
  function terrace() {
    const east=PI/6, dr=.472, dy=.26
    for(let i=0;i<4;i++) {
      const r=7.88-i*dr, y=levels[7]+dy*i
      const outline=[[r,y],[r,y+dy],[r-dr,y+dy]]
      if(i%2===0) {
        lathe(origin,outline,120,ivory)
      } else {
        lathe(origin,outline,60,ivory,east+PI,PI)
        lathe(origin,[[r,y],[r,y+dy*.5],[r-dr*.5,y+dy*.5],
          [r-dr*.5,y+dy],[r-dr,y+dy]],60,ivory,east,PI)
        for (const a of [east,east+PI]) {
          const p=frame(a,r)
          const s=a===east?0:-dr*.5, t=-dr*.5-s
          quad(p(0,y+dy*.5,s),p(0,y+dy*.5,t),p(0,y+dy,t),p(0,y+dy,s),edge,dr*.5,dy*.5)
        }
      }
    }
  }

  function bell(a,w,y) {
    const p=frame(a,4.91)
    const local=(x,h,z)=>p(x*w,y+h*w,z*w)
    use('wood')
    block(p,0,y+1.13*w,0,w*3.1,.193,.239,0x715242)
    block(p,0,y+w,0,1.11*w,.186,.248,0x5c422f)
    use('bell')
    lathe(local,[[.34,.08],[.467,-.01],[.5,.018],[.496,.049],[.445,.069],
      [.433,.096],[.43,.112],[.395,.151],[.332,.296],[.3,.49],
      [.28,.652],[.28,.678],[.292,.7],[.27,.75],[.233,.811],
      [.125,.845],[.097,.873],[.095,1.13]],24,0xf8f4e2)
    lathe(local,[[.252,.729],[.245,.525],[.263,.312],[.34,.08]],20,0xbcb09a)
    lathe(local,[[.005,-.105],[.065,-.045],[.056,.022],[.026,.064],[.031,.779]],10,edge)
    for(const dir of [-1,1]) block(local,.108*dir,.806,0,.065,.292,.085,0xfff7e9)
    use('marble')
  }

  function chamberBay(a,isTall) {
    const R=5.665, back=4.025
    const pitch=isTall?PI/9:PI/18
    const span=isTall?.905:.337
    const base=47.88, sill=isTall?base:51.77
    const spring=isTall?51.27:53.79
    const top=55.035
    const a0=a-pitch, a1=a+pitch, dx=span/R
    const n=isTall?28:16
    // Courses on the jambs, with a solid lower wall in the short bays.
    const masonry=(l,r,b,t,colour)=>{
      const N=Math.max(2,ceil((r-l)*14))
      const point=(dy,radius)=>f=>polar(l+f*(r-l),dy,radius)
      const v0=point(b,R),v1=point(t,R),v2=point(t,back),v3=point(b,back)
      strip(N,f=>[v0(f),v1(f)],colour,(r-l)*R,t-b,l*R,b)
      strip(N,f=>[v2(f),v3(f)],edge,(r-l)*back,t-b,l*back,b)
    }
    const rising=(l,r,from,to)=>{
      const step=.515
      let y=from
      while (y<to-.001){
        const t=Math.min(y+step,to)
        masonry(l,r,y,t,pick(facing))
        y=t
        if(y>=to-.001) break
        const u=Math.min(y+.14,to)
        masonry(l,r,y,u,0x999792)
        y=u
      }
    }
    if(!isTall) {
      rising(a0,a1,base,sill)
      lathe(origin,[[R+.025,sill-.053],[R+.025,sill],[back-.024,sill],
        [back-.024,sill-.053]],9,ivory,a0,a1-a0)
    }
    rising(a0,a-dx,sill,spring)
    rising(a+dx,a1,sill,spring)
    for (let k of [-1,1]) {
      const b=a+k*dx, r=k===1?back:R, s=k===1?R:back
      quad(polar(b,sill,r),polar(b,sill,s),polar(b,spring,s),polar(b,spring,r),
        edge,R-back,spring-sill)
      const p=frame(b+k*.112/R,R)
      block(p,0,sill,0,.245,spring-sill,.244,pale,true)
      block(p,0,spring-.139,0,.39,.155,.457,ivory,true)
    }
    // Through-arches with three orders of cut stone around each opening.
    const p=(f,rad,z)=>polar(a-rad*cos(PI*f)/R,spring+rad*sin(PI*f),z)
    const curve=(r,s,z,w,c)=>strip(n,f=>[p(f,r,z),p(f,s,w)],c,PI*r,hypot(s-r,w-z),a*R,sill)
    const cap=isTall?span+.479:span+.257
    curve(span,span,back,R+.115,edge)
    curve(span,span+.164,R+.115,R+.115,ivory)
    curve(span+.164,span+.213,R+.115,R+.194,shade)
    curve(span+.213,cap,R+.194,R+.194,pale)
    curve(cap,cap,R+.194,R,edge)
    strip(n,f=>[p(f,span,R),polar(a-dx*cos(PI*f),top,R)],cool,span*2,top-spring)
    strip(n,f=>[polar(a-dx*cos(PI*f),top,back),p(f,span,back)],ivory,span*2,top-spring)
    for(const d of [-1,1]) {
      const l=d===1?a+dx:a0
      const r=d===1?a1:a-dx
      masonry(l,r,spring,top,pick(facing))
    }
  }

  function belfry() {
    terrace()
    const base=47.88
    // An open cell surrounds the opening through the crown of the vault.
    lathe(origin,[[5.992,base],[1.27,base],[1.27,46.76]],72,edge)
    lathe(origin,[[1.59,base],[1.59,base+.166],[1.38,base+.166],
      [1.38,base-.86]],6,cool)
    lathe(origin,[[1.59,base-.49],[.01,base-.49]],6,0x453f36)
    for (let i=-5;i<=5;i++) {
      const w=2.63-.163*Math.abs(i)
      block(origin,0,base-.065,i*.22,w,.036,.039,0x5e5648)
      block(origin,i*.215,base-.107,0,.04,.043,w,0x5e5648)
    }
    for(let i=0;i<6;i++) {
      const a=i*PI/3
      chamberBay(a,true)
      chamberBay(a+PI/6,false)
      for(const s of [-1,1])
        column(frame(a+s*PI/9,5.658),base,54.045,.221,false)
    }
    // Smaller blind arches follow the upper cornice around its perimeter.
    for(let i=0;i<18;i++) {
      const h=.974, a=i*TAU/18+PI/18
      const spring=54.045, top=55.09
      const arc=(f,w,r)=>polar(a-PI/18*w*cos(PI*f),spring+h*w*sin(f*PI),r)
      const band=(w,z,v,r,c)=>strip(12,f=>[arc(f,w,z),arc(f,v,r)],c,PI*h,hypot((v-w)*h,z-r))
      band(.71,5.53,.71,5.891,edge)
      band(.71,5.891,.81,5.891,ivory)
      band(.81,5.891,.82,6.004,shade)
      band(.82,6.004,1,6.004,pale)
      strip(12,f=>[arc(f,1,6.004),polar(a-PI/18*cos(PI*f),top,6.004)],
        0xb9b5ae,2*h,top-spring)
      if(i%3===0) {
        const q=frame(a-PI/18,5.742)
        block(q,0,53.856,0,.465,.194,.55,edge,true)
        block(q,0,53.706,0,.272,.168,.41,ivory,true)
      }
    }
    lathe(origin,[[5.62,55.031],[6.027,55.031],[6.027,55.18],[6.116,55.257],
      [6.116,55.447],[6.285,55.626],[6.285,55.703],[6.357,55.703],[6.357,levels[8]],
      [6.208,levels[8]],[6.208,55.794],[3.61,55.794,shade],[3.61,levels[8]],
      [3.51,levels[8]],[3.51,55.303],[4.009,54.76]],108,ivory)
    for(let i=0;i<3;i++) {
      const count=24+i*6
      for(let j=0;j<count;j++) {
        const a=(j+i*.26)*TAU/count
        const r=3.607+i*.866
        strip(4,f=>[polar(a+TAU*f/count,levels[8],r+.866),
          polar(a+TAU*f/count,levels[8],r+.011)],pick(limestone),TAU*r/count,.855)
      }
    }
    // Indicative medieval bronzes. Later recast bells and their inscriptions
    // are deliberately absent. Locations within the bays are uncertain.
    bell(0,1.21,49.42)
    bell(-PI/2,.612,52.454)
  }

  firstOrder()
  portal()
  frieze(-1)
  frieze(1)
  for(let k=1;k<7;k++) gallery(k)
  belfry()
  return finish()
}
