// Stupa 1. All dimensions in metres. The stair axis is local +z.
// Elevations from Marshall, Monuments of Sanchi I, pp. 29–38.
import {atelier,tau,PI,abs,mix,sqrt,sin,cos,polar,round,atan2,hypot} from './carving.js'

export const profile={
  height:16.46,terrace:4.7244,radius:18.3,crown:5.79,
  at(y){
    return sqrt(this.radius**2-(this.radius**2-this.crown**2)*(y/this.height)**2)
  }
}

export function build({mat}){
  const {material,rnd,face,grid,box,rod,orb,lathe,around,local,flower,boss,finish}=atelier(mat,1819)
  const stone=material('stone',1.467,{side:2}),plaster=material('plaster',3.12)
  const grey=stone(0x766459),buff=stone(0xc5ab91),pink=stone(0xb09a89),pale=stone(0xcab6a0)
  const dressed=()=>stone([0xac9784,0xb9a388,0xb99f8a,0xb99e8d,0xbda083,0xa99080][Math.floor(6*rnd())],.877+.233*rnd())
  const rubble=()=>stone([0x987961,0x715f5a,0x806d64,0x957a6f,0x887266,0x755f57][Math.floor(6*rnd())],.824+.284*rnd())
  const {height:H,terrace:B,crown:topR}=profile
  const dome=y=>profile.at(y)
  const T=dome(B)+1.753,F=T+B*.2,G=F+2.9
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=t=>t*t*(3-2*t)
  const hash=(i,j)=>{
    let n=Math.imul(i,16807)^Math.imul(j,160481183)
    n=Math.imul(n^(n>>>16),0x21f0aaad)
    n=Math.imul(n^(n>>>15),0x735a2d97)
    return ((n^(n>>>16))>>>0)/2147483648-1
  }
  function field(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
    return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)
  }
  // The revetment is a succession of shallow sandstone slabs, not fired
  // bricks. Lay a continuous recessed surface beneath the stones. The
  // reversed surface inside the solid mound also occludes the sky when a
  // camera comes too close to the joints on the steep upper courses.
  const core=stone(0x857b73)
  const finishCoat=plaster(0xb1a590)
  function stonework(y0,y1,rad,upper){
    const centre=(y0+y1)/2
    const bed=(a,y,d=0)=>polar(a,y,rad(y)+d)
    grid(core,398,upper?81:32,(u,v)=>bed(u*tau,mix(y0,y1,v),-.019),tau*rad(centre),y1-y0)
    let y=y0,course=0
    const path=(a,h,bias)=>{
      const r=rad(h)
      const x=sin(a)*r,z=cos(a)*r
      const t=field(.331*x+.133*z,.311*z+.121*h)+.43*field(x*.74-z*.137,z*.88-.246*h)
      const w=field(2.638*x+1.927*z,bias*3.041-.569*x+.699*z)
      return h+clamp(Math.min(y1-h,h-y0)*11)*(.046*t+.013*w)
    }
    while(y<y1){
      const high=(y-y0)/(y1-y0)
      const h=(.106+.105*rnd())*(upper?1-.384*high**4:1.101)
      const next=y1-y<h*1.42?y1:y+h
      const total=round(tau*rad(y)/(.516+.327*rnd())),start=tau*rnd()
      let a=start
      const delta=tau/total
      const tint=.972+.089*rnd()
      for(let j=0;j<total;j++){
        const b=start+(j+1+(j===total-1?0:(rnd()-.5)*.762))*delta
        const x=sin((a+b)/2)*rad(y),z=cos((a+b)/2)*rad(y)
        const wet=.07*field(x*.713+.47*z,y*.904+z*.373)+.036*field(3.17*x,y*2.733)
        const stoneTint=(.92+.147*rnd()+wet)*tint
        const brick=stone([0x998a81,0xa49589,0x948b84,0xaba08e,0xa09188,0x93877f][Math.floor(6*rnd())],stoneTint)
        const length=(b-a)*rad(y),height=next-y
        const pitch=(rnd()-.5)*.127
        const d=.001+.017*rnd()
        const chipped=.005+.017*rnd()
        const middle=.221+.573*rnd()
        // Ten irregular corners, with one larger spall on the
        // upper or lower arris and a gradual bevel to the recessed joint.
        const corners=[
          [.013,.12+.12*rnd()],[.065,.02],[middle,.018+.031*rnd()],[.923,.017],
          [.989,.171],[.991,.86],[.947,.98],[1-middle,.977-.05*rnd()],
          [.077,.98],[.013,.744+.18*rnd()]
        ]
        const spall=Math.floor(rnd()*corners.length)
        const anchor=corners.map(([u,v],i)=>{
          const bulk=(i===spall?1.72:.44+.497*rnd())*chipped
          const s=u+pitch*(v-.5)*height/length
          const e=bulk/length,f=.591*bulk/height
          return [s,v,clamp(s+e*(1-2*u)),clamp(v+f*(1-2*v)),.932+.134*rnd()]
        })
        const offsetU=rnd()*5.67,offsetV=rnd()*8.1
        // Give each slab planar metric UVs. A shared centre and ten
        // bevelled edges avoid a seam or pinching across the broad face.
        const {p,indices,uv,colour}=brick.data
        const base=p.length/3
        const rise=hypot(height,rad(y)-rad(next))
        const point=(u,v,d,gain)=>{
          const angle=mix(a,b,u)
          const h=mix(path(angle,y,course),path(angle,next,course+1),v)
          p.push(...bed(angle,h,d))
          uv.push(offsetU+u*length,offsetV+v*rise)
          colour.push(brick.c.r*gain,brick.c.g*gain,brick.c.b*gain)
        }
        for(const [u,v,,,f] of anchor)point(u,v,-.023,.716*f)
        for(const [i,[,,s,t,f]] of anchor.entries())point(s,t,d+.009*(f-.93)-.005*(spall===i),f)
        point(.482,.536,d+.004,1.03)
        for(let k=0;k<10;k++){
          const v=base+k,w=base+(k+1)%10
          indices.push(v,w,w+10,v,w+10,v+10,v+10,w+10,base+20)
        }
        a=b
      }
      y=next;course++
    }
    // Marshall identified patches of the thick levelling coat on the
    // masonry. Clip an independent sheet across many courses and close
    // its eroded edge against the stones. No pencil-straight block edges.
    const nc=504,nr=upper?106:36
    function vertex(i,j){
      const a=(i+.238*hash(i%nc,j))*tau/nc
      const y=mix(y0,y1,clamp((j+.236*hash(j,i%nc))/nr)),[x,,z]=bed(a,y)
      const q=x*.782-z*.477,t=z*.713+.463*x
      const soft=field(t*.287+y*.114,q*.338+y*.36)
      const grain=field(t*1.627-.551*y,q*1.39+.781*y)
      const erosion=.476*field(q*.773+y*.743,t*.717-.115*y)+.241*grain+.135*hash(i%nc,j)
      const h=(upper?.56:.725)-soft-erosion+Math.max(0,1.118-Math.min(j,nr-j)*.21)
      return {a,y,grain,h}
    }
    // Clip triangles, rather than ambiguous four-sided cells, against
    // the worn margin. Shared intersections meet the same undulating bead.
    // The edge tapers into the joint bed beneath the sandstone.
    const skin=(v,thickness,tone)=>[...bed(v.a,v.y,thickness),tone]
    const volume=v=>{
      const t=smooth(clamp(-v.h*4.65))
      return skin(v,-.029+.105*t+.008*v.grain,.86+.094*v.grain+.123*t)
    }
    function crossing(p,q){
      const s=p.h/(p.h-q.h)
      return {a:mix(p.a,q.a,s),y:mix(p.y,q.y,s),grain:mix(p.grain,q.grain,s),h:0}
    }
    const smoothCoat=new Map()
    function coat(a,b,c){
      if(a.h>=0&&b.h>=0&&c.h>=0)return
      const poly=[]
      for(const [p,q] of [[a,b],[b,c],[c,a]]){
        if(p.h<0)poly.push(p)
        if((p.h<0)!==(q.h<0))poly.push(crossing(p,q))
      }
      const verts=poly.map(volume)
      const {p,indices,colour,uv}=finishCoat.data
      const refs=[]
      for(let k=0;k<poly.length;k++){
        const [x,y,z,t]=verts[k],m=finishCoat.c
        const key=Math.round(poly[k].a*1e6)*1e8+Math.round(y*1e6)
        if(!smoothCoat.has(key)){
          smoothCoat.set(key,p.length/3)
          p.push(x,y,z)
          uv.push(poly[k].a*rad(centre),y*1.1)
          colour.push(m.r*t,m.g*t,m.b*t)
        }
        refs.push(smoothCoat.get(key))
      }
      indices.push(refs[0],refs[1],refs[2])
      if(poly.length===4)indices.push(refs[0],refs[2],refs[3])
    }
    let row=Array.from({length:nc+1},(_,i)=>vertex(i,0))
    for(let j=1;j<=nr;j++){
      const next=Array.from({length:nc+1},(_,i)=>vertex(i,j))
      for(let i=0;i<nc;i++){
        const a=row[i],b=row[i+1],c=next[i+1],d=next[i]
        if((i+j)%2){coat(a,b,c);coat(a,c,d)}
        else{coat(b,c,d);coat(b,d,a)}
      }
      row=next
    }
  }
  stonework(.001,B,y=>F-.2*y,false)
  stonework(B,H,dome,true)
  // One exposed surface between the dome and the rail. The landing
  // and first tread of each flight occupy additional radial bays below.
  // Keep the narrow skirt inside the vertical facing of the revetment.
  const lip=T-.015
  lathe(pink,0,0,[[lip-.032,B-.065],[lip-.023,B-.012],[lip,B],[dome(B)-.095,B],[dome(B)-.095,B-.071]],362)
  lathe(grey,0,0,[[topR+.005,H-.041],[topR+.002,H],[0,H]],192)
  function segment(a,b,work){
    const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz)
    local(atan2(-dz,dx),.5*(a[0]+b[0]),(a[1]+b[1])*.5,.5*(a[2]+b[2]),()=>work(len,b[1]-a[1]))
  }
  function shaft(m,x,y,z,w,bar,d){
    const lip=Math.min(w,d)*.108
    const shape=[[-w*.5+lip,d*.5],[w*.5-lip,d*.5],[w*.5,d*.5-lip],[w*.5,lip-d*.5],
      [w*.5-lip,-d*.5],[-w*.5+lip,-d*.5],[-w*.5,lip-d*.5],[-w*.5,d*.5-lip]]
    const base=shape.map(([s,t])=>[x+s,y,z+t])
    const top=shape.map(([s,t])=>[x+s*(.968+.026*rnd()),y+bar,z+t*(.968+.026*rnd())])
    for(let j=0;j<8;j++){
      const k=(j+1)%8
      face(m,base[j],base[k],top[k],top[j])
      face(m,base[k],base[j],[x,y,z]);face(m,top[j],top[k],[x,y+bar,z])
    }
  }
  // Each upright has broad bevels. Crossbars are oval in section, their
  // narrow ends tenoned into the posts in the original construction.
  function rail(a,b,s=1,slope=false,post=true){
    segment(a,b,(len,dy)=>{
      const small=s<.53,bar=small?.721:2.537*s,cap=small?.269:.684*s
      const m=small?buff:dressed(),x=-len/2,y=-dy/2
      if(post){
        const w=small?.237:.443*s,d=small?.205:.405*s
        // Seat each terrace post in its mortise. Its hidden underside
        // must not coincide with a face of the paving.
        const embed=small&&!slope?.047:0
        shaft(m,x,y-embed,0,w,bar+embed,d)
        if(small)flower(pink,x,y+bar*.5,.11,.099,8)
      }
      const count=slope?2:3
      for(let i=0;i<count;i++){
        const z=small?.057:.139*s,ry=bar/(2*count+2)
        const center=bar*(i+1)/(count+1)
        grid(small?buff:dressed(),13,1,(u,v)=>[mix(x,-x,v),center+mix(y,-y,v)+ry*sin(-tau*u),z*cos(tau*u)],tau*ry,len)
      }
      const r=small?.099:.232*s,half=cap*.553
      const stoneCap=dressed()
      const profile=[[-r,bar],...Array.from({length:11},(_,i)=>{
        const a=i*PI/10
        return [-r*cos(a),bar+.008+half+.449*cap*sin(a)]
      }),[r,bar]]
      const rim=(k,i)=>[x*k,y*k+profile[i][1],profile[i][0]]
      for(let i=0;i<profile.length;i++){
        const j=(i+1)%profile.length
        face(stoneCap,rim(1,i),rim(1,j),rim(-1,j),rim(-1,i))
        for(const k of [-1,1])face(stoneCap,rim(k,k>0?j:i),rim(k,k>0?i:j),[x*k,y*k+bar+half,0])
      }
    })
  }
  // Northern quadrants are circular. The southern approach widens out
  // another five feet to make room for the projecting double stair.
  const ground=(a,y=0)=>[G*sin(a),y,G*cos(a)+1.524*Math.max(0,cos(a))**2]
  const gap=.057
  for(let i=0;i<4;i++){
    const a=i*PI/2+gap,b=(i+1)*PI/2-gap
    for(let j=0;j<29;j++)rail(ground(mix(a,b,j/29)),ground(mix(a,b,(j+1)/29)))
    const p=ground(b)
    local(b,...p,()=>{
      shaft(dressed(),0,0,0,.443,2.537,.405)
      box(dressed(),0,2.864,0,.475,.672,.46)
    })
  }
  const land=.071,length=25*.4318/(F+1.112),outer=F+2.254
  // Marshall describes individual flags spanning the whole lower path.
  // Divide them along shared radial joints. The full edge and the raised
  // shoulders leave clear separation from the surrounding ground, even
  // when the shrine is viewed from high above.
  const stair=land+length
  function pave(a,b,count,seed){
    const angle=j=>mix(a,b,(j+(j===0||j===count?0:.194*hash(j,seed)))/count)
    // The southern edge bows out. Continue the joints beneath the
    // stair to keep adjacent flag ends on exactly the same line.
    const r=F-.082
    for(let j=0;j<count;j++){
      const A=angle(j),B=angle(j+1)
      const tint=.977+.092*hash(j,seed+45),shift=.0052*hash(j,seed+113)
      const paving=stone(j%5?0xb69c87:0xb39b85,tint)
      const coords=(v,i)=>{
        const theta=mix(A,B,i),base=polar(theta,0,r),edge=ground(theta)
        return [mix(base[0],edge[0],v),mix(base[2],edge[2],v)]
      }
      const slab=(s,t)=>{
        const [x,z]=coords(t,s)
        const d=clamp(Math.min(s,1-s)*28)
        const wear=.006*field(x*2.77,z*2.37)-.008*sin(PI*t)
        const y=.045+d*(.024+wear+shift)
        return [x,y,z,(.741+d*.279)*(.964+.074*field(x*1.3,z*1.13))]
      }
      const joints=[0,.024,.254,.523,.819,.976,1]
      grid(paving,6,8,(u,v,i)=>slab(joints[i],1-v),G*(B-A),G-r,.37*j,.94*seed)
      grid(paving,6,1,(u,v,i)=>{
        const [x,y,z]=slab(joints[i],1)
        return [x,v?y:-.022,z,v?.847:.511]
      },G*(B-A),.092)
    }
  }
  pave(-stair,stair,24,354)
  pave(stair,tau-stair,115,682)
  for(let i=0;i<138;i++){
    const a=mix(land,tau-land,i/138),b=mix(land,tau-land,(i+1)/138)
    rail(polar(a,B,T-.129),polar(b,B,T-.129),.393)
  }
  // rail() builds the post at the start of each span. The last span
  // terminates at an opening instead of meeting a following span.
  local(-land,...polar(-land,B,T-.129),()=>{
    shaft(buff,0,-.047,0,.237,.768,.205)
    flower(pink,0,.36,.11,.099,8)
    box(buff,0,.853,0,.237,.266,.216)
  })
  lathe(grey,0,0,[[outer,.002],[outer,B],[lip,B]],12,-land,land)
  for(let j=0;j<4;j++)rail(polar(mix(-land,land,j/4),B,outer),polar(mix(-land,land,(j+1)/4),B,outer),.393)
  for(const k of [-1,1]){
    for(let j=0;j<25;j++){
      const a=k*(land+j*length/25),b=a+k*length/25
      const h=B*(25-j)/25
      lathe(rubble(),0,0,[[outer,0],[outer,h-.112,pink],[outer,h,dressed()],[lip,h],[lip,h-.066]],4,Math.min(a,b),Math.max(a,b))
      const low=Math.min(a,b),high=Math.max(a,b)
      const end=k>0?high:low
      const p=(r,y)=>polar(end,y,r)
      const inner=T-.092
      if(k>0)face(pink,p(outer,0),p(inner,0),p(inner,h),p(outer,h))
      else face(pink,p(inner,0),p(outer,0),p(outer,h),p(inner,h))
    }
    for(let j=0;j<15;j++){
      const p=i=>polar(k*(land+i*length/15),B*(1-i/15)+.142,outer-.055)
      const a=p(j),b=p(j+1)
      rod(grey,a,b,.142,.142,4,true)
      rail(k>0?a:b,k>0?b:a,.398,true)
    }
  }
  // Build up the cheek walls of the landing and the two stairs in courses
  // just short of each tread. The solid backing also closes the risers.
  for(let row=0;row<25;row++){
    const a=land+(25-row)*length/25
    const n=round(outer*2*a/(.494+.184*rnd()))
    const left=B*row/25,right=B*(row+1)/25
    let start=-a
    for(let j=0;j<n;j++){
      const end=j===n-1?a:mix(-a,a,(j+1+(rnd()-.5)*.489)/n)
      const d=.005+.015*rnd(),m=dressed()
      const outline=[
        [outer-.006,left+.001],[outer+d,left+.011],[outer+d,right-.016],[outer-.005,right-.004]
      ]
      lathe(m,0,0,outline,2,start+.00008,end-.00008)
      for(const a of [start+.00008,end-.00008]){
        const corners=outline.map(([r,h])=>polar(a,h,r))
        if(a<end-.00008)corners.reverse()
        face(m,...corners)
      }
      start=end
    }
  }
  // Harmika. The coping fixes the eight-post layout on each side.
  const W=6.553
  around(4,()=>{
    for(let j=0;j<7;j++)rail([(j/7-.5)*W,H,W*.5],[((j+1)/7-.5)*W,H,W*.5],.8665)
  })
  lathe(pale,0,0,[[.768,H],[.768,H+.772],[.852,H+.812],[.852,H+.894],[.733,H+1.142],[.31,H+1.306],[0,H+1.306]],36)
  // South torana. Four lions share a single block. The locks of the
  // mane are carved into the chest, with a staggered scallop on each row.
  function lions(x){
    // Shape a complete stone section through the jaw, nose and brows.
    // The height and projection of each successive contour control the
    // profile from below, where the open jaws are particularly clear.
    function shape(m,rings,n,detail=(p)=>p){
      grid(m,n,rings.length-1,(u,v,i,j)=>{
        const a=u*tau,[h,half,z,d]=rings[j]
        return detail([half*sin(a),h,z+d*cos(a)],sin(a),cos(a),h,j)
      },.87,rings.at(-1)[0]-rings[0][0])
    }
    const head=[
      [1.218,.007,.302,.022],[1.231,.095,.337,.115],
      [1.245,.116,.368,.155],[1.26,.126,.387,.166],
      [1.276,.132,.409,.176],[1.288,.133,.411,.179],
      [1.295,.134,.411,.172],[1.301,.134,.399,.15],
      [1.307,.136,.371,.119],[1.323,.139,.376,.118],
      [1.33,.142,.405,.153],[1.334,.145,.411,.177],
      [1.34,.149,.415,.194],[1.351,.152,.415,.197],
      [1.363,.154,.416,.205],[1.375,.156,.414,.208],
      [1.384,.157,.411,.207],[1.396,.16,.414,.203],
      [1.408,.165,.402,.191],
      [1.418,.168,.394,.189],[1.435,.168,.391,.165],
      [1.455,.167,.377,.16],[1.47,.169,.368,.157],
      [1.49,.174,.37,.174],[1.512,.164,.376,.184],
      [1.535,.142,.374,.169],[1.554,.115,.351,.126],
      [1.569,.061,.339,.077],[1.579,.004,.334,.005]
    ]
    function lionFace(){
      const seed=2*rnd()
      shape(buff,head,72,([x,h,z],u,v,y,i)=>{
        const w=Math.max(0,v),side=abs(u)
        const shell=(p,size)=>Math.exp(-(((p-y)/size)**2))
        const snout=shell(1.384,.049)*w
        const eyelid=shell(1.462,.021)*Math.exp(-(((side-.523)/.235)**2))*w
        // The sides stay continuous. Only the centre of the mouth
        // recedes. Its upper and lower edges turn toward one another
        // at the corners under the incised folds of the muzzle.
        const corner=Math.exp(-(((side-.72)/.184)**2))*w
        const chips=.0018*sin(69*x+27*y+seed)+.0014*sin(145*z-64*y+seed)
        const bridge=.045*shell(1.465,.061)*w**16
        const cheek=.038*snout*(1-w**31)*w**2
        const notch=.021*shell(1.34,.042)*w**25
        const flare=.017*shell(1.327,.04)*side**4
        const crease=Math.max(0,cos((side+6*(y-1.396))*51))**2
        const under=clamp((i-5)/3)*clamp((12-i)/3)
        const striation=.009*crease*shell(1.37,.03)*w
        return [x*(1+.061*snout)+Math.sign(x)*flare,
          y+chips*.63+.031*corner*shell(1.31,.051)+notch*.64+.007*side**3*shell(1.288,.027),
          z+bridge-.009*eyelid+cheek+chips+.077*under*(w-w**4)-striation,
          .976+chips*12-.25*eyelid-.773*under*w-11*striation]
      })
      // A shallow tongue and low undercut teeth rise from the mouth.
      shape(pink,[[1.285,.012,.542,.013],[1.295,.072,.545,.035],[1.305,.057,.551,.024],[1.308,.023,.541,.005]],28)
      for(const k of [-1,1]){
        shape(buff,[[1.3,.001,.548,.001],[1.307,.009,.551,.008],[1.322,.012,.55,.012],[1.34,.016,.536,.014],[1.348,.018,.531,.02]],14,
          ([x,y,z])=>[x+k*(.07+.176*(y-1.3)),y,z,.82])
        for(let j=0;j<2;j++)shape(buff,[[1.324,.008,.559,.005],[1.33,.011,.568,.013],[1.35,.013,.571,.015]],12,
          ([x,y,z])=>[x+k*(.012+j*.023),y,z,.74])
        const brow=t=>[k*(.009+.148*t),1.485+.031*sin(PI*t)-.033*t,.548-.164*t**2.91+.012*sin(t*PI)]
        tendril(buff,brow,22,.022)
        // Low relief of the almond socket, paired lids and round pupil.
        const eye=(a,t)=>{
          const x=.079+.04*cos(a)*t,y=1.452+.018*sin(a)*t+.0025*sin(seed+k)
          return [k*x,y,.59-.55*x-.381*(x-.07)**2+.005*cos(a)*sin(a)-.016*t]
        }
        grid(buff,24,9,(u,v)=>{
          const a=-k*tau*u
          const q=eye(a,1.28*v)
          q[2]+=.007*cos(PI*4*v)-.036*v**9
          return [...q,.782+.194*cos(PI*4*v)]
        },.181,.05)
        grid(buff,20,4,(u,v)=>{
          const a=k*tau*u
          return [k*(.079+.008*sin(a)*v),1.452+.007*cos(a)*v+.0025*sin(seed+k),.555-.017*v,.66+.221*v]
        },.061,.011)
        grid(buff,28,9,(u,t)=>{
          const a=k*u*tau,w=1-t
          return [k*(.136+.045*w*cos(a)+.019*w*sin(a)),1.52+.044*w*sin(a),
           .383+.048*sin(t*PI*.957)**.88+.013*cos(a)+.007*cos(t*16),.986-.42*t**3]
        },.276,.11)
        // Recessed rims of the nostrils merge into the nose bridge.
        grid(pink,18,4,(u,v)=>{
          const a=k*u*tau
          return [k*(.025+.013*sin(a)*v),1.397+.006*cos(a)*v,
            .647+.01*sin(PI*v)-.008*sin(a)*v,.516+.36*sin(PI*v)]
        },.063,.023)
      }
      shape(buff,[[1.37,.01,.62,.015],[1.389,.034,.636,.017],[1.407,.043,.627,.033],[1.431,.03,.597,.028],[1.465,.023,.561,.021],[1.489,.027,.556,.023],[1.499,.032,.533,.02]],24)
    }
    local(0,x,3.74,0,()=>{
      lathe(buff,0,0,[[.36,-.082],[.49,.01],[.516,.047],[.499,.068],[.48,.075],[.48,.252],[.517,.263],[.517,.291],[.478,.307],[0,.307]],56)
      around(16,i=>{
        for(const k of [-1,1]){
          leaf(0,.077,.479,k*.081,.145,.033)
          tendril(buff,t=>[k*(.011+.074*sin(1.39*t)),.077+.16*t,.478-.006*t],12,.012)
        }
        if(i%2)leaf(0,.088,.481,.012,.153,.036)
        else{
          orb(buff,0,.15,.482,.054,.042,.02,9,5)
          tendril(buff,t=>[.033*cos(t*PI),.141+.071*t,.496],9,.014)
          leaf(-.015,.193,.493,-.059,.01,.015)
        }
      })
      lathe(buff,0,0,[[.297,.283],[.287,.58],[.323,.781],[.279,1.198],[.273,1.503],[.315,1.581],[.345,1.598],[.356,1.678]],32)
      around(4,()=>{
        for(const s of [-1,1]){
          const leg=[[.301,.132,.372,.081],[.354,.133,.349,.086],[.421,.132,.334,.069],[.542,.137,.327,.074],[.69,.138,.329,.089],[.831,.131,.326,.118],[.905,.121,.288,.122]]
          grid(buff,32,6,(u,v,i,j)=>{
            const [h,x,z,r]=leg[j],a=tau*u
            const groove=.017*sin(7*a)*Math.max(0,cos(a))**3*(1-v)**9
            return [x*s+(r+groove)*sin(a),h,z+(r+groove)*cos(a)+.025*(1-v)**8]
          },.55,.72)
        }
        const section=[[.73,.181,.151],[.795,.244,.206],[.869,.279,.24],[.957,.272,.225],[1.123,.214,.166],[1.261,.179,.134],[1.426,.167,.128]]
        function chest(a,h,d=0){
          const k=Math.max(0,section.findIndex(row=>row[0]>=h)-1)
          const lo=section[k],hi=section[k+1],t=clamp((h-lo[0])/(hi[0]-lo[0]))
          return [(mix(lo[1],hi[1],t)+d)*sin(a),h,.245+(mix(lo[2],hi[2],t)+d)*cos(a)]
        }
        grid(buff,48,19,(u,v)=>chest(u*tau,.73+.691*v),1.35,.69)
        // Carved locks sweep outwards from the throat. Each ends in a
        // rounded, furrowed tip which overlaps the row immediately below.
        for(let j=0;j<9;j++){
          for(let i=-6;i<=6;i++){
            const a=(i+(j%2)*.5)*.243,h=.813+j*.061
            const shift=.183*sin(a*1.46)+.047
            grid(buff,8,6,(u,v)=>{
              const width=.149*(.312+.688*sin(v*2.43)**.423)
              const angle=a+(2*u-1)*width-shift*v
              const y=h+v*.097+.018*(1-sin(PI*u))*(1-v)-.082*cos(angle)
              const lobe=sin(PI*u)**.69*(1-.734*sin(PI*u)**12)
              const d=-.005+.034*lobe*sin(PI*v)**.491
              return [...chest(angle,Math.max(.732,y),d),.822+.197*lobe]
            },.079,.124)
          }
        }
        lionFace()
      },PI/4)
      around(12,()=>leaf(0,1.479,.27,.071,.173,.062))
    })
  }
  // Rounded relief cut on a recessed field. The motif set takes its
  // subjects from the carvings, without attempting a complete narrative.
  function leaf(x,y,z,dx,dy,r,m=buff){
    const norm=r/hypot(dx,dy)
    grid(m,3,4,(u,t)=>{
      const a=(1-u*2),w=(.86+.318*t)*sin(PI*t)**.68+.037
      return [x+dx*t-dy*norm*a*w,y+dy*t+dx*norm*a*w,z-.005+.737*r*w*(1-a*a),.87+.19*w]
    },r*2,hypot(dx,dy))
  }
  function tendril(m,at,n,r){
    grid(m,n,5,(u,v)=>{
      const [x,y,z]=at(u),[a,b]=at(u+.001)
      const t=PI*v,den=hypot(a-x,b-y)||1
      return [x+(b-y)*r*cos(t)/den,y-(a-x)*r*cos(t)/den,z+r*sin(t)]
    },.4,PI*r)
  }
  function relief(x,y,z,type){
    local(0,x,y,z,()=>{
      if(type===0){
        // Stupa, railing and finial
        const bell=Array.from({length:15},(_,i)=>[.175*cos(i*PI/14),.159*sin(i*PI/14)-.061])
        boss(buff,bell,-.007,.074)
        for(let j=0;j<3;j++)box(buff,0,-.077-j*.042,.018,.371+.032*j,.044,.056)
        for(let j=-3;j<=3;j++)box(pale,j*.058,-.118,.046,.025,.111,.032)
        box(buff,0,.109,.011,.137,.042,.04)
        box(buff,0,.162,.011,.023,.123,.036)
        for(let j=0;j<2;j++)orb(buff,0,.156+j*.035,.019,.093-j*.023,.014,.021,8,4)
        for(const s of [-1,1]){
          leaf(.195*s,-.01,0,-.054*s,.12,.039)
          leaf(.195*s,-.01,0,.051*s,.108,.045)
        }
      }else if(type===1){
        const p=(u)=>[.034*sin(6*u),u*.347-.177,.011]
        tendril(buff,p,8,.027)
        box(buff,0,-.166,.014,.358,.057,.045)
        for(let j=-3;j<=3;j++){
          const a=j*.465
          const dx=.214*sin(a),dy=.192*cos(a)
          leaf(0,.012,0,dx,dy,.035)
          leaf(.5*dx,.5*dy,.007,.55*dx,.58*dy,.043,j%2?buff:pale)
        }
        for(const s of [-1,1]){
          tendril(buff,u=>[s*(.206*u),-.09+.135*u*u,.023],6,.017)
          leaf(s*.121,-.041,.004,s*.081,-.083,.044)
        }
      }else{
        for(let j=0;j<12;j++){
          const a=j*PI/6
          leaf(0,0,.002,.201*sin(a),.201*cos(a),.038)
          leaf(0,0,.026,.119*sin(a+PI/12),.119*cos(a+PI/12),.024)
        }
        orb(pale,0,0,.035,.054,.054,.033,9,4)
        tendril(pink,u=>[.207*sin(u*tau),.207*cos(u*tau),.006],18,.013)
        for(const a of [-1,1])for(const b of [-1,1])leaf(.241*a,.185*b,.002,-.086*a,-.048*b,.041)
      }
    })
  }
  function elephant(x,y,z,dir){
    local(0,x,y,z,()=>{
      orb(buff,-dir*.04,.019,.008,.163,.125,.064,12,7)
      for(const k of [-1,1]){
        for(const s of [-1,1]){
          const a=(.096*k+.039*s)*dir-.06*dir
          rod(buff,[a,.017,.022],[a+.029*s,-.165,.024],.044,.031,7)
          orb(buff,a+.029*s+.01*dir,-.167,.021,.046,.023,.037,7,3)
        }
      }
      orb(buff,.123*dir,.062,.023,.107,.099,.071,10,6)
      orb(pale,.061*dir,.066,.07,.066,.068,.037,9,5)
      orb(pink,.147*dir,.082,.091,.012,.01,.008,6,4)
      tendril(buff,u=>[(.186+.036*u+.018*sin(5*u))*dir,.052-.201*u,.026],9,.028)
      leaf(.245*dir,-.044,.034,-.099*dir,.049,.023,pale)
      tendril(buff,u=>[-dir*(.175+.053*sin(2.6*u)),.062-.176*u,.01],7,.012)
      for(const k of [-1,1])leaf(-.064+.076*k,.118,.026,.057*k,.087,.032)
    })
  }
  function vine(x,y,z,s,pitch,seed){
    const h=.121
    const P=u=>[x+(u-.5)*s,y+(u-.5)*pitch+h*sin(u*tau),z]
    tendril(buff,P,14,.022)
    tendril(buff,u=>[x-.128*sin(tau*u),y+.047*cos(tau*u),z+.001],16,.013)
    for(const d of [-1,1]){
      const k=d*.22*s
      const b=y+d*.044
      tendril(buff,u=>[x+k+.104*cos(PI*u),b+d*.097*sin(PI*u),z+.002],7,.014)
      leaf(x+k,b,z+.001,-d*.117,d*.135,.067)
      leaf(x+k,b,z+.003,d*.114,d*.102,.054)
      leaf(x+k,b,z+.004,0,d*.14,.048,seed%3?buff:pale)
      leaf(x+d*.33*s,y-d*.187,z+.003,.084*d,d*.24,.057)
      if(seed%4===1&&d===1){
        orb(buff,x+k,y-.034,z+.02,.085,.049,.033,8,4)
        orb(buff,x+k+.062,y+.025,z+.019,.039,.044,.028,8,4)
        leaf(x+k+.131,y+.023,z+.013,-.061,.011,.024)
      }
    }
  }
  // Animal capitals above each pair of gate posts.
  function carving(x,y,z,type){
    local(0,x,y,z,()=>around(4,()=>{
      orb(pink,0,.339,.242,.248,.257,.324,8,5)
      for(const k of [-1,1]){
        rod(buff,[.12*k,.036,.32],[.154*k,.34,.287],.065,.088,7)
        orb(buff,.133*k,.051,.369,.08,.055,.108,7,4)
      }
      if(type===1||type===2){
        for(const k of [-1,1]){
          orb(buff,.172*k,.479,.465,.103,.161,.037,8,5)
          rod(pale,[.071*k,.359,.548],[.114*k,.289,.741],.037,.006,6)
        }
        orb(buff,0,.466,.477,.185,.19,.18,10,6)
        let prev=[0,.449,.61]
        for(let j=1;j<=9;j++){
          const u=j/9,p=[0,.431-.365*sin(u*1.947),.616+.134*u**3]
          rod(pink,prev,p,.088-.052*(u-.11),.088-.052*u,7)
          prev=p
        }
      }else{
        orb(buff,0,.507,.435,.129,.136,.113,9,6)
        for(const k of [-1,1]){
          rod(pink,[k*.135,.302,.378],[k*.244,.404,.403],.074,.054,7)
          rod(buff,[k*.244,.404,.403],[k*.218,.676,.35],.054,.061,7)
        }
      }
    }))
  }
  function wheel(x,y,z,r,n){
    for(let j=0;j<n;j++){
      const P=a=>[x+r*sin(a*tau/n),y+r*cos(a*tau/n),z]
      rod(buff,P(j),P(j+1),.053,.053,6)
      rod(pink,P(j),[x,y,z],.023,.047,5)
    }
    orb(buff,x,y,z,.117,.117,.128,10,5)
    flower(pink,x,y,z+.134,.092)
  }
  function gate(i){
    for(const k of [-1,1]){
      const x=k*1.432
      const tall=i===0?3.783:4.41
      shaft(pink,x,0,0,.745,tall,.693)
      for(const y of [.124,tall-.106])box(buff,x,y,0,.829,.163,.785)
      local(0,x,0,0,()=>around(4,j=>{
        const z=j%2?.374:.348
        for(let a=0;a<6;a++){
          const len=(tall-.378)/6
          const y=.19+len*(a+.5)
          box(pink,0,y,z,.59,len-.024,.037)
          for(const s of [-1,1]){
            box(buff,s*.278,y,z+.02,.032,len-.023,.042)
            box(buff,0,y+s*(len*.5-.026),z+.021,.547,.033,.047)
          }
          relief(0,y,z+.019,(a+j+i+(k+1)/2)%3)
        }
      }))
      if(i===0)lions(x)
      else{
        box(pink,x,4.472,0,1.036,.224,.953)
        carving(x,4.566,0,i)
        box(buff,x,5.282,0,1.118,.168,1.026)
      }
      box(buff,x,5.426,0,i===0?.801:1.18,.21,i===0?.683:1.026)
      for(let j=0;j<2;j++){
        const y=6.498+j*1.301
        shaft(pink,x,y-.362,0,.753,.724,.675)
        for(const a of [-1,1])local(a===1?0:PI,x,y,0,()=>relief(0,0,.338,(j+i+2)%3))
      }
    }
    for(let j=0;j<3;j++){
      const half=3.465-j*.16,y=5.694+1.301*j
      const rise=x=>.189*(1-(x/half)**2)
      for(let a=0;a<16;a++){
        const x0=(a/8-1)*half,x1=x0+half/8
        const P=(x,h,z)=>[x,y+rise(x)+h,z]
        for(const k of [-1,1]){
          const x=k*x0,b=k*x1,z=k*.287
          face(dressed(),P(x,-.335,z),P(b,-.335,z),P(b,.335,z),P(x,.335,z))
          face(buff,P(x,.335*k,.287),P(b,.335*k,.287),P(b,.335*k,-.287),P(x,.335*k,-.287))
        }
      }
      for(const k of [-1,1]){
        rod(pink,[k*half,y,-.281],[k*half,y,.281],.349,.349,29)
        local(k===1?0:PI,0,0,0,()=>{
          const step=half/5.5
          for(const dir of [-1,1]){
            grid(buff,26,7,(u,v)=>{
              const x=half*(2*u-1),a=PI*(v-.5)
              return [x,y+rise(x)+dir*.285+.046*sin(a),.282+.049*cos(a)]
            },2*half,.15)
          }
          for(let a=-5;a<=5;a++){
            const x=a*step,cy=y+rise(x)
            if((a===0&&i===0&&j===1)||(a===0&&i!==0)||abs(a)===3){
              if(j===0&&abs(a)===3)elephant(x,cy,.289,a<0?1:-1)
              else relief(x,cy,.291,a===0?((i===0||j===1)?0:1):2)
            }else vine(x,cy,.286,step,rise(x+step*.5)-rise(x-step*.5),j+a+i)
          }
          for(const s of [-1,1]){
            const spiral=u=>{
              const a=u*3.423*PI,r=.292*(1-.812*u)
              return [s*(half+r*cos(a)),y+r*sin(a),.282]
            }
            tendril(buff,spiral,53,.051)
          }
        })
      }
      if(j<2)for(const x of [-.567,0,.567])shaft(dressed(),x,y+.482,0,.231,.705,.441)
    }
    box(pink,0,8.927,0,.684,.266,.482)
    wheel(0,9.642,0,.651,16)
    for(const k of [-1,1]){
      box(buff,k*1.801,8.875,0,.742,.205,.539)
      wheel(k*1.801,9.232,0,.291,10)
    }
  }
  around(4,i=>{
    const z=G+(i===0?1.524:0),p=(x,d)=>[x,0,z+d]
    // Offset fences make each entrance turn twice before the lower path.
    for(let j=0;j<3;j++){
      rail(p(-1.316+j*1.194,2.236),p(-1.316+(j+1)*1.194,2.236))
      rail(p(1.316+j*1.094,4.317),p(1.316+(j+1)*1.094,4.317))
    }
    for(let j=0;j<2;j++){
      rail(p(-1.316,j*1.118),p(-1.316,(j+1)*1.118))
      rail(p(4.598,4.317-j*1.04),p(4.598,4.317-(j+1)*1.04))
    }
    for(const [x,d] of [[2.266,2.236],[4.598,2.237]]){
      const m=dressed()
      shaft(m,x,0,z+d,.443,2.537,.405)
      box(m,x,2.864,z+d,.475,.672,.46)
    }
    local(0,0,0,z+4.317,()=>gate(i))
  })
  return finish()
}
