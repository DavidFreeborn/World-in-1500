// Central Java. The main approach, local +z, is east.
// Dimensions and counts after Borobudur dalam Data and UNESCO's
// Restoration of Borobudur, section 2.2. All lengths in metres.
import {atelier,tau,PI,mix,cos,sin,hypot,atan2,round,abs,polar} from './carving.js'

export function build({mat}){
  const {material,rnd,face,box,rect,orb,lathe,boss,rod,around,local,finish}=atelier(mat,825)
  const rock=material('stone',1.83)
  const deep=rock(0x3d3936),umber=rock(0x5a5148),brown=rock(0x72624e),pale=rock(0xa69b83)
  const grey=rock(0x837f74),warm=rock(0x918271)
  const basalt=()=>rock([0x83796a,0x7a7366,0x958671,0x776b5d,0x837d6f,0x978975,0x857b69][Math.floor(rnd()*7)],.846+.24*rnd())
  const k2=[-1,1]
  // At this scale the seated figures are small. Rotate the main hand
  // towards the knee or chest. Retain the crossed legs and hair knot.
  function seated(x,y,z,gesture,inside=false){
    const s=inside?1.232:1,m=basalt()
    const ell=(a,b,c,d,e,f,n=5,j=3)=>orb(m,x+s*a,y+s*b,z+s*c,s*d,s*e,s*f,n,j)
    ell(0,.139,0,.561,.147,.354,7)
    ell(0,.514,-.045,.293,.433,.202,6,4)
    ell(0,1.031,-.024,.178,.234,.185,6,4)
    ell(0,1.244,-.046,.086,.103,.092)
    for(const k of k2){
      const hand=gesture===4||gesture===5||gesture===1&&k>0
      const at=(u,v,w)=>[x+u*s,y+v*s,z+w*s]
      const e=at(k*.34,.424,.081)
      rod(m,at(k*.205,.761,-.041),e,.093*s,.067*s,4)
      rod(m,e,at(k*(hand?.111:.276),hand?.57:.24,.26),.068*s,.071*s,4)
    }
  }
  function pinnacle(x,y,z,r,h){
    lathe(basalt(),x,z,[[r,y],[.834*r,y+.338*h],[.62*r,y+.473*h],[.361*r,y+.502*h],[.356*r,y+.681*h],[.077*r,y+h]],5)
  }
  function shrine(x,y,z,gesture,extra){
    const s=basalt()
    rect(deep,x,y+.782,z,1.6,1.566)
    for(const k of k2){
      box(s,x+.799*k,y+.645,z+.186,.225,1.297,.555)
      box(grey,x+.814*k,y+1.279,z+.207,.357,.164,.654)
      pinnacle(x+k*.793,y+1.554,z+.166,.276,.649)
    }
    box(warm,x,y+.077,z+.211,1.901,.156,.812)
    seated(x,y+.157,z+.296,gesture)
    for(let j=0;j<7;j++){
      const p=(i,k,d)=>[x-k*cos(i*PI/7),y+1.272+k*.734*sin(i*PI/7),z+d]
      face(s,p(j,.671,.513),p(j+1,.671,.513),p(j+1,.934,.426),p(j,.934,.426))
      face(umber,p(j,.671,.513),p(j,.671,-.01),p(j+1,.671,-.01),p(j+1,.671,.513))
    }
    box(s,x,y+1.904,z+.18,.895,.244,.702,.789,.649)
    pinnacle(x,y+2.019,z+.177,.357,.931)
    if(extra)pinnacle(x+1.39,y+1.354,z+.039,.202,.599)
  }
  // Reliefs stand in recessed fields. The shallow lozenges and curls
  // locate ornament without attempting to recreate narrative scenes.
  function panel(x,y,z,w,h){
    const stone=basalt()
    rect(umber,x,y+h/2,z+.031,w-.044,h-.112)
    rect(stone,x,y+h/2,z+.062,w-.236,h-.282)
    for(let k=-1;k<=1;k++){
      const ux=x+k*w*.262,ry=h*.259,rx=w*.118
      boss(k?warm:pale,[[ux-rx,y+h*.5],[ux,y+h*.5-ry],[ux+rx,y+h*.5],[ux,y+h*.5+ry]],z+.073,.106)
    }
    box(grey,x-w/2+.048,y+h/2,z+.068,.084,h,.223)
  }

  // Double returns on either side of each stair. The first 7 m setback
  // leaves the broad outer path. The upper passages are much narrower.
  function corner(r,j,d=0){
    const a=.267*r+d,b=.606*r+d,c=.834*r+d,e=.91*r+d
    return [[1.65,r+d],[a,r+d],[a,e],[b,e],[b,c],[c,c]][j]
  }
  function ring(r,profile){
    around(4,()=>{
      for(const sign of k2)for(let j=0;j<5;j++){
        const at=(k,row)=>{
          const [x,z]=corner(r,k,row[1])
          return [sign*x,row[0],z]
        }
        const i=sign>0?j:j+1,l=sign>0?j+1:j
        for(let k=1;k<profile.length;k++){
          const a=profile[k-1],b=profile[k]
          face(a[2]||grey,at(i,a),at(l,a),at(l,b),at(i,b))
        }
        const top=profile.at(-1),h=top[0]
        face(warm,at(i,top),at(l,top),[0,h,0])
      }
    })
  }
  function segments(r,fn,d=0){
    around(4,side=>{
      for(const k of k2)for(let j=0;j<5;j++){
        const [x,z]=corner(r,k>0?j:j+1,d),[a,b]=corner(r,k>0?j+1:j,d)
        const w=hypot(x-a,b-z)
        local(atan2(z-b,k*(a-x)),k*(x+a)*.5,0,(b+z)*.5,()=>fn(w,j,side))
      }
    })
  }
  function course(w,y,h,z,len){
    let a=-w/2
    while(a<w/2-.003){
      let b=a+len*(.654+.649*rnd())
      if(b>w/2-.256*len)b=w/2
      const d=z+.018*rnd()
      face(basalt(),[a+.011,y+.011,d],[b-.011,y+.011,d],[b-.011,y+h-.011,d],[a+.011,y+h-.011,d],a,y)
      a=b
    }
  }
  ring(61.5,[[0,0,deep],[.442,0,grey],[.607,-.119,umber],[1.171,-.119,warm],[1.257,.016,pale],
    [1.424,.014,brown],[1.5,-.073],[1.5,-3,umber],[1.741,-3,grey],[1.947,-3.124,deep],[3.282,-3.124],
    [3.467,-3,grey],[3.61,-2.889,umber],[3.743,-2.884,pale],[3.896,-2.761,warm],[4,-2.835]])
  segments(61.5,(w)=>{
    course(w,0,.438,.021,.967)
    course(w,.628,.528,-.097,1.037)
  })
  segments(61.5,w=>{
    const n=round(w/1.097)
    for(let k=0;k<n;k++){
      const x=w*((k+.5)/n-.5)
      const z=.026
      rect(basalt(),x,2.637,z,w/n-.026,1.344)
      for(const s of k2)box(umber,x+s*w*.247/n,2.66,z+.048,w*.434/n,1.16,.153)
      box(basalt(),x,3.024,z+.07,w*.88/n,.215,.27)
      box(basalt(),x,2.261,z+.07,w*.88/n,.219,.27)
    }
  },-3.124)
  const level=[4,8.079,11.673,15.18,18.531,21.335]
  const span=[54.5,49.61,44.72,40.317,36.045,31.08]
  // Count per half-side. Across the whole monument 104,104,88,72,64.
  const bays=[[3,1,5,1,3],[3,1,5,1,3],[2,1,4,1,3],[2,1,3,1,2],[2,1,3,0,2]]
  for(let i=0;i<5;i++){
    const r=span[i],a=level[i],b=level[i+1],y=b-1.419
    ring(r,[[a,.111,brown],[a+.176,.14,warm],[a+.246,.097,umber],[a+.379,0,deep],
      [y-.397,0],[y-.309,.183,umber],[y-.249,.164,warm],[y-.074,.271,pale],[y,.288,brown],
      [y,-.284,umber],[b+.114,-.284,grey],[b+.318,-.404,umber],[b+.414,-.627,warm],[b+.476,-.746,grey],
      [b+.476,-1.522,brown],[b+.291,-1.637,umber],[b+.177,-1.719,warm],[b,-1.745]])
    segments(r,(w,j,side)=>{
      const n=bays[i][j],p=round(w/2.06)
      for(let k=0;k<p;k++){
        const x=((k+.5)/p-.5)*w
        panel(x,a+.366,0,w/p,y-a-.735)
        if(!j||j===2)for(const s of k2)box(roseStone(),x+s*.338,y-.185,.185,.264,.248,.31,.406,.397)
      }
      for(let j=0;j<3;j++)course(w,y+j*.453,.453,-.269,1.154)
      for(let k=0;k<n;k++)shrine(w*((k+.5)/n-.5),y,-.226,i===4?4:side,i===0||i===3)
    })
  }
  function roseStone(){return rnd()<.38?grey:brown}
  // Paving at the tops of the galleries, including the broad walkway
  // between the last rectangular return and the first ring of bells.
  function inside(x,z,r,d){
    const a=Math.max(x,z),b=Math.min(x,z)
    return a<r+d&&(b<.267*r+d||a<.91*r+d&&b<.606*r+d||a<.834*r+d)
  }
  for(let i=-1;i<5;i++){
    const r=i<0?61.5:span[i],d=i<0?-2.841:-1.751,y=level[i+1]+.021
    const size=.886
    for(let x=0;x<r;x+=size)for(let z=0;z<r;z+=size){
      if(Math.min(x,z)<1.6||!inside(x+size,z+size,r,d))continue
      if(i===4?hypot(x,z)<27.96:inside(x,z,span[i+1],-.473))continue
      around(4,()=>{
        const w=size-.019
        face(rock(0x988a7b,.746+.277*rnd()),[x,y,z+w],[x+w,y,z+w],[x+w,y,z],[x,y,z],x,z)
      })
    }
  }
  // Five carved spouts on each quadrant. The snout projects beyond the
  // wall while the open throat and two brows read from the path below.
  for(let i=0;i<5;i++){
    const h=level[i+1]-.531
    around(4,()=>{
      for(let j=1;j<6;j++){
        const [x,z]=corner(span[i],j)
        local((j===2||j===4?-.15:.41),x,h,z,()=>{
          box(umber,0,0,.169,.503,.311,.82)
          box(grey,0,-.107,.531,.419,.157,.679)
          box(deep,0,.019,.611,.281,.091,.538)
          for(const k of k2){
            box(basalt(),k*.19,.061,.537,.128,.175,.681)
            orb(warm,k*.177,.231,.375,.143,.164,.191,5,3)
          }
          orb(brown,0,.315,.481,.138,.311,.126,5,3)
        })
      }
    })
  }
  // Lions stand at the start of the stairs and guard successive landings.
  function lion(x,y,z){
    const m=basalt()
    box(m,x,y+.1235,z,.963,.247,1.33)
    orb(m,x,y+.684,z-.078,.417,.49,.562,8,5)
    orb(m,x,y+1.074,z+.189,.301,.479,.256,8,5)
    orb(m,x,y+1.528,z+.266,.343,.341,.394,9,5)
    orb(grey,x,y+1.428,z+.497,.29,.187,.293,8,5)
    orb(deep,x,y+1.376,z+.658,.229,.066,.154,8,4)
    for(const k of k2){
      rod(m,[x+k*.194,y+.284,z+.381],[x+k*.193,y+.922,z+.248],.136,.161,6)
      orb(m,x+k*.208,y+.329,z+.471,.185,.096,.226,6,4)
      orb(m,x+k*.219,y+1.723,z+.197,.172,.19,.104,7,4)
      orb(deep,x+k*.161,y+1.589,z+.584,.064,.063,.042,7,4)
    }
  }
  function portal(){
    for(const k of k2){
      const x=k*1.695
      box(umber,x,1.48,0,.919,2.96,1.299)
      for(let j=0;j<8;j++)box(basalt(),x,(j+.5)*.372,0,1.054,.363,1.43)
      for(const y of [.199,.433,2.379,2.496,2.672,2.872])box(basalt(),x,y,0,1.263,.129,1.597)
      box(grey,x,.942,.747,.601,.98,.147)
      for(const d of k2)box(warm,x+.364*d,1.425,.817,.114,1.742,.281)
      for(let j=0;j<6;j++){
        const y=3.044+j*.247
        box(basalt(),k*(1.684-.171*j),y,0,1.301+.118*j,.259,1.535)
      }
      pinnacle(k*2.141,3.226,0,.302,.934)
      for(let j=0;j<6;j++)orb(warm,k*(1.864-.209*j),3.297+.184*j,.821,.238,.231,.194,6,4)
    }
    // The lost lintels are represented by a stepped corbel arch with
    // a broad brow, round eyes and carved curls over the passage.
    box(brown,0,4.294,0,2.782,.4,1.769)
    for(let j=0;j<4;j++)box(basalt(),0,4.623+j*.224,0,2.456-j*.433,.235,1.546-j*.192)
    for(const k of k2){
      orb(umber,k*.294,3.946,.892,.365,.278,.197,9,5)
      orb(pale,k*.302,3.95,1.065,.161,.154,.093,9,5)
      for(let j=0;j<5;j++)box(grey,k*(.065+j*.124),3.591+.093*j/5,.906,.109,.248,.213)
    }
    pinnacle(0,5.413,0,.421,1.132)
  }
  function stair(y,h,len,n){
    for(let j=0;j<n;j++){
      const step=h*(j+1)/n,z=len*(1-(j+.5)/n)
      box(basalt(),0,y+step/2,z,3.426,step,len/n+.002)
      box(basalt(),0,y+step-.039,z+.5*len/n,3.445,.07,.073)
    }
    for(const k of k2){
      const x=k*1.848
      rod(warm,[x,y+.39,len],[x,y+h+.39,0],.235,.235,4,true)
      for(let j=0;j<n;j++)box(basalt(),x,Math.max(.352,y+h*(j+.5)/n),len*(1-(j+.5)/n),.405,.704,len/n)
    }
  }
  around(4,()=>{
    local(0,0,0,61.307,()=>stair(0,4,5.926,20))
    box(umber,0,2,57.68,3.411,4,7.326)
    for(const k of k2)lion(k*2.535,0,66.421)
    for(let i=0;i<5;i++){
      const z=span[i]
      local(0,0,level[i],z+.206,portal)
      local(0,0,0,span[i+1],()=>stair(level[i],level[i+1]-level[i],z-span[i+1],i?15:18))
      if(i===0||i===2||i===4)for(const k of k2)lion(k*2.67,level[i],z+1.326)
    }
    box(brown,0,20.809,29.451,3.4,1.052,3.306)
  })
  // The lattice in each bell has open reveals. A seated figure can be
  // seen through the holes, square above and lozenge-shaped below.
  function bell(square){
    lathe(basalt(),0,0,[[1.886,0],[1.9,.114],[1.824,.269],[1.539,.388],[1.459,.411],[0,.411]],20)
    seated(0,.394,0,5,true)
    const n=16
    for(let row=0;row<4;row++){
      const P=(i,t,v,d=0)=>{
        const h=(row+v)/4
        const r=1.464-.54*h-.301*h**3
        return polar(tau*(i+t)/n,.41+1.766*h,r-d)
      }
      for(let i=0;i<n;i++){
        const corners=[[0,0],[1,0],[1,1],[0,1]]
        const hole=square?[[.22,.196],[.78,.196],[.78,.804],[.22,.804]]:[[.5,.063],[.896,.5],[.5,.937],[.104,.5]]
        const m=basalt()
        for(let k=0;k<4;k++){
          const j=(k+1)%4
          face(m,P(i,...corners[k]),P(i,...corners[j]),P(i,...hole[j]),P(i,...hole[k]))
          face(umber,P(i,...hole[k]),P(i,...hole[j]),P(i,...hole[j],.179),P(i,...hole[k],.179))
        }
      }
    }
    lathe(grey,0,0,[[.632,2.174],[.581,2.244],[.442,2.326],[.452,2.401],[0,2.401]],16)
    rod(warm,[0,2.351,0],[0,2.71,0],.302,.379,square?8:4,true)
    lathe(basalt(),0,0,[[.316,2.699],[.277,2.821],[.248,2.881],[.169,3.22],[.098,3.661],[0,3.7]],12)
  }
  const rings=[[28.459,23.953,32],[21.463,18.03,24],[15.563,12.112,16]]
  let y=21.335
  for(const [j,[r,c,n]] of rings.entries()){
    lathe(brown,0,0,[[r,y-.175],[r,y+.132],[r-.164,y+.172],[r-.192,y+.739],[r-.103,y+.815],[r-.179,y+.924],[0,y+.924]],112)
    const m=round(tau*r/.861)
    for(let i=0;i<m;i++){
      const a=tau*i/m,b=tau*(i+.989)/m
      face(basalt(),polar(a,y+.194,r-.175),polar(b,y+.194,r-.175),polar(b,y+.729,r-.175),polar(a,y+.729,r-.175))
    }
    y+=.924
    const inner=j===2?6: rings[j+1][0]
    const belts=round((r-inner)/.668)
    for(let band=0;band<belts;band++){
      const a=mix(inner,r-.19,band/belts),b=mix(inner,r-.19,(band+1)/belts)-.018
      const n=round(tau*b/.824)
      for(let i=0;i<n;i++){
        const p=(t,d)=>polar(tau*(t+.5*(band%2))/n,y+.019,d)
        face(rock(0x968878,.758+.288*rnd()),p(i,b),p(i+.974,b),p(i+.974,a),p(i,a))
      }
    }
    for(let k=0;k<4;k++)local(k*PI*.5,0,y-.924,0,()=>local(0,0,0,r-.33,()=>stair(0,.924,1.868,5)))
    around(n,()=>local(0,0,y,c,()=>bell(j===2)),PI/n)
  }
  lathe(warm,0,0,[[6.203,y],[6.186,y+.255],[5.274,y+.417],[5.058,y+.503],[4.994,y+.978],[4.827,y+1.163],[0,y+1.163]],112)
  around(64,()=>boss(pale,[[-.244,y+.811],[-.159,y+.594],[0,y+.517],[.174,y+.598],[.245,y+.811],[0,y+1.067]],4.987,.118))
  const radius=t=>4.779-.852*t-2.361*t**2.468
  let rows=23
  for(let j=0;j<rows;j++){
    const low=j/rows,hi=(j+1)/rows,n=round(tau*radius(low)/.627)
    const pt=(a,h,d=0)=>polar((a+.5*(j%2))*tau/n,y+1.15+5.93*h,radius(h)+d)
    lathe(umber,0,0,[[radius(low)-.027,y+1.15+5.93*low],[radius(hi)-.027,y+1.15+5.93*hi]],78)
    for(let i=0;i<n;i++){
      const d=rnd()*.018
      face(basalt(),pt(i,low,d),pt(i+.982,low,d),pt(i+.982,hi-.00167,d),pt(i,hi-.00167,d))
    }
  }
  lathe(brown,0,0,[[1.668,y+7.047],[1.576,y+7.267],[1.331,y+7.312],[1.291,y+7.465],[0,y+7.465]],64)
  box(grey,0,y+7.797,0,2.158,.754,2.158,2.419,2.419)
  lathe(warm,0,0,[[1.064,y+8.155],[.982,32.604],[.814,32.761],[.789,32.954],[.627,33.176],[.447,33.82],[.315,34.42],[.256,34.5],[0,34.5]],48)
  return finish()
}
