// Central Java. The main approach, local +z, is east.
// Dimensions and counts after Borobudur dalam Data and UNESCO's
// Restoration of Borobudur, section 2.2. All lengths in metres.
import {atelier,tau,PI,mix,cos,sin,hypot,atan2,round,abs,polar} from './carving.js'

import {relief} from './stonework.js'

export function build({mat}){
  const shop=atelier(mat,825),{leaf,scroll,ribbon,volume}=relief(shop)
  const {material,rnd,face,box,rect,orb,lathe,rod,around,local,finish}=shop
  const rock=material('stone',1.83)
  const deep=rock(0x3d3936),umber=rock(0x5a5148),brown=rock(0x72624e),pale=rock(0xa69b83)
  const grey=rock(0x837f74),warm=rock(0x918271)
  const basalt=()=>rock([0x83796a,0x7a7366,0x958671,0x776b5d,0x837d6f,0x978975,0x857b69][Math.floor(rnd()*7)],.846+.24*rnd())
  const k2=[-1,1]
  // The robe crosses the chest from one shoulder. Forearms follow the
  // different positions at the knee and chest, as seen from the gallery.
  function seated(x,y,z,gesture,inside=false){
    const s=inside?1.226:1,m=basalt()
    const p=(u,v,w)=>[x+u*s,y+v*s,z+w*s]
    const ell=(u,v,w,a,b,c,n=6,j=3,col=m)=>orb(col,...p(u,v,w),s*a,s*b,s*c,n,j)
    const body=(stations,col=m,n=inside?9:6)=>volume(col,stations.map(([v,w,a,b])=>[...p(0,v,w),s*a,s*b]),n)
    body([[.082,-.003,.181,.121],[.233,-.032,.277,.171],[.387,-.041,.207,.139],
      [.633,-.036,.282,.185],[.723,-.04,.302,.146],[.792,-.052,.166,.119],
      [.814,-.059,.098,.093],[.924,-.04,.114,.115]])
    body([[.854,.009,.03,.069],[.905,-.007,.113,.124],[1.006,-.023,.151,.159],
      [1.087,-.029,.153,.163],[1.164,-.054,.132,.149],[1.224,-.059,.015,.014]])
    body([[1.089,-.056,.159,.159],[1.168,-.069,.162,.174],[1.24,-.081,.086,.088],
      [1.284,-.081,.069,.077],[1.334,-.087,0,0]],brown)
    ell(0,.992,.127,.029,.038,.037,5,2)
    for(const k of k2){
      const hand=gesture===5||gesture===4&&k>0||gesture===1&&k>0
      const e=p(k*.339,.438,.073),w=p(k*(hand?.091:.191),hand?.571:.241,.233)
      rod(m,p(k*.237,.699,-.041),e,.084*s,.065*s,4)
      rod(m,e,w,.067*s,.052*s,4)
      orb(m,...w,.057*s,.079*s,.053*s,5,2)
      ell(k*.252,.142,.034,.271,.136,.227)
      ell(k*.121,.117,.218,.246,.087,.107)
      ell(k*.153,.964,-.011,.028,.082,.032,5,2)
      ell(k*.069,1.031,.118,.037,.011,.009,5,2,umber)
      if(inside){
        ribbon(m,[[.041*k,1.074,.135],[.083*k,1.078,.124],[.119*k,1.049,.091]].map(q=>[...p(...q),.012*s]),.77)
      }
    }
    ribbon(grey,[[-.227,.438,.071],[-.069,.49,.134],[.102,.637,.14],[.179,.726,.082]].map(q=>[...p(...q),.029*s]),.66)
  }
  function pinnacle(x,y,z,r,h){
    lathe(basalt(),x,z,[[r,y],[.825*r,y+.337*h],[.62*r,y+.473*h],[.361*r,y+.502*h],[.356*r,y+.681*h],[.104*r,y+.953*h],[0,y+h]],7)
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
  // Floral sprays mark the carved surfaces in each recessed field.
  // They do not reproduce scenes of the individual story cycles.
  function panel(x,y,z,w,h){
    const stone=basalt(),t=Math.min(w,h)
    rect(umber,x,y+h/2,z+.031,w-.044,h-.112)
    rect(stone,x,y+h/2,z+.062,w-.236,h-.282)
    const variation=.87+.247*rnd()
    for(let j=-2;j<=2;j++){
      const u=j/2
      leaf(j%2?grey:warm,x+u*.067*t,y+h*.183,z+.059,t*.262,t*(.648-.147*abs(u)),.13,u*1.143*variation,2,3)
    }
    for(const k of k2){
      leaf(stone,x+k*w*.266,y+.723*h,z+.063,t*.183,.376*t,.129,k*2.817,2,3)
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
    const body=(stations,col=m)=>volume(col,stations.map(([a,b,c,d])=>[x,y+a,z+b,c,d]),12)
    const ell=(m,u,v,d,a,b,c,n=9,j=4)=>orb(m,x+u,y+v,z+d,a,b,c,n,j)
    box(m,x,y+.1235,z,.963,.247,1.33)
    body([[.21,-.167,.234,.416],[.347,-.149,.424,.491],[.618,-.139,.384,.457],
      [.889,-.051,.331,.447],[1.009,.009,.339,.347],[1.179,.109,.365,.311],[1.291,.142,.285,.243]])
    body([[1.132,.211,.174,.257],[1.26,.247,.305,.334],[1.431,.216,.374,.396],
      [1.563,.203,.341,.355],[1.727,.15,.263,.279],[1.825,.147,.141,.133],[1.846,.147,0,0]])
    ell(m,0,1.222,.51,.239,.084,.191)
    ell(deep,0,1.314,.508,.211,.079,.134)
    ell(umber,0,1.489,.584,.121,.072,.088)
    for(const k of k2){
      ell(m,.298*k,.506,-.32,.176,.261,.327)
      ell(m,.327*k,.299,-.167,.111,.095,.253)
      volume(m,[[x+.229*k,y+.312,z+.389,.114,.112],[x+.231*k,y+.481,z+.387,.109,.102],
        [x+.224*k,y+.828,z+.298,.131,.142],[x+.202*k,y+1.029,z+.177,.179,.177],
        [x+.181*k,y+1.143,z+.152,.068,.121]])
      ell(m,.239*k,.331,.437,.164,.109,.201)
      for(let j=-1;j<2;j++)ell(grey,.235*k+.086*j,.291,.568,.054,.06,.087,7,3)
      ell(m,.296*k,1.669,.182,.136,.15,.093)
      ell(grey,.11*k,1.419,.574,.15,.09,.137)
      ell(umber,.163*k,1.555,.492,.096,.09,.086)
      ell(m,.162*k,1.557,.533,.073,.064,.067)
      ell(brown,.163*k,1.553,.585,.024,.028,.019,6,3)
      rod(pale,[x+k*.144,y+1.419,z+.662],[x+k*.138,y+1.258,z+.653],.032,.004,7)
      ribbon(m,[[.025,1.518,.609],[.083,1.638,.554],[.191,1.672,.503],[.278,1.664,.403],
        [.334,1.715,.284]].map(([a,b,c])=>[x+k*a,y+b,z+c,.047]),1.24,5)
      scroll(warm,x+.266*k,y+1.414,z+.487,.114,k,.419)
      for(let j=0;j<7;j++){
        const t=j/6
        leaf(m,x+k*(.281-.184*t),y+1.552-.368*t,z+.336+.093*t,.171,.327,.131,k*(1.669+1.142*t),6,6)
      }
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
      ribbon(brown,[[k*2.061,3.143,.724,.223],[k*1.839,3.314,.771,.223],
        [k*1.402,3.635,.761,.207],[k*.74,4.14,.777,.223]],.556,5)
      for(let j=0;j<6;j++){
        const x=k*(1.861-.219*j),h=3.297+.17*j
        scroll(warm,x,h,.884,.187,k,.331,15)
        leaf(grey,x,h-.012,.893,.209,.343,.16,k*.318,6,6)
        leaf(warm,x,h+.021,.879,.169,.259,.136,PI-k*.271,4,5)
      }
      for(let j=0;j<5;j++)leaf(grey,x,1.103,.823,.216,.742,.121,k*(j-2)*.334)
    }
    // The projecting kala face on the lintel has an upper jaw only.
    // Its curls continue down the two sides of the corbel arch.
    box(brown,0,4.294,0,2.782,.4,1.769)
    for(let j=0;j<4;j++)box(basalt(),0,4.623+j*.224,0,2.456-j*.433,.235,1.546-j*.192)
    box(brown,0,3.83,.886,1.202,.557,.447,1.551,.402)
    orb(grey,0,4.083,.87,.774,.484,.201)
    orb(grey,0,3.911,1.133,.188,.228,.162)
    for(const k of k2){
      orb(umber,k*.324,4.012,1.028,.263,.209,.128)
      orb(warm,k*.322,4.004,1.133,.177,.156,.104)
      orb(brown,k*.311,4.019,1.214,.079,.076,.041)
      orb(grey,k*.129,3.832,1.157,.177,.089,.153)
      orb(umber,k*.153,3.823,1.286,.069,.036,.027,9,4)
      ribbon(grey,[[.081,4.031],[.132,4.198],[.334,4.27],[.561,4.219],[.739,4.223],[.821,4.329]].map(([u,v])=>[u*k,v,1.124,.083]),1.47,6)
      ribbon(warm,[[0,3.722],[.293,3.687],[.483,3.719],[.607,3.799],[.705,3.987]].map(([u,v])=>[u*k,v,1.077,.118]),1.181,6)
      scroll(grey,k*.739,3.983,1.063,.206,k,.636,17)
      for(let i=0;i<5;i++)leaf(grey,k*.235,4.183,.999,.244,.52,.177,k*(.038+i*.311),6,6)
      for(let j=0;j<4;j++)orb(warm,k*(.059+j*.118),3.579+.037*j/4,1.113,.061,.103,.077,8,4)
      rod(warm,[k*.504,3.726,1.118],[k*.449,3.443,1.119],.1,.016,9)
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
  // Every opening has two arrises, jambs and an inside face. Matching
  // the eight points on each perimeter keeps even the narrow stones at
  // the tips of the lozenges intact. The joints return into the shell.
  function bell(square){
    lathe(grey,0,0,[[1.886,0],[1.899,.061],[1.881,.127],[1.856,.143],
      [1.828,.211],[1.739,.293],[1.595,.361],[1.492,.377],[1.47,.443],[0,.443]],40)
    const n=16
    function course(a,b,y,h,r,s,count,col=basalt){
      for(let i=0;i<count;i++){
        const at=(t,y,r)=>polar(mix(a,b,(i+t)/count),y,r)
        face(col(),at(0,y,r),at(.988,y,r),at(.988,h,s),at(0,h,s),i*.231,y)
      }
    }
    course(0,tau,.004,.128,1.911,1.911,40)
    course(0,tau,.131,.231,1.893,1.857,40)
    course(0,tau,.234,.324,1.853,1.768,40)
    course(0,tau,.326,.374,1.766,1.555,40)
    course(0,tau,.376,.453,1.511,1.482,40)
    seated(0,.42,0,5,true)
    const cell=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
    const aperture=square?cell.map(([x,y],i)=>[x*(i%2?.546:.528),y*(i%2?.586:.564)]):
      cell.map(([x,y],i)=>[x*(i%2?.83:.423),y*(i%2?.877:.443)])
    for(let row=0;row<4;row++){
      for(let i=0;i<n;i++){
        const m=basalt(),off=.014*rnd()-.002
        const point=([x,y],scale,d,dim=1)=>{
          const t=(row+.5+.5*y*scale)/4
          const radius=1.467-.466*t-.186*t*t-.211*t**4
          return [...polar(tau*(i+.5+.5*x*scale)/n,.439+1.754*t,radius+d),dim]
        }
        const ring=(path,s,d,k)=>path.map(p=>point(p,s,d,k))
        const rings=[ring(cell,1,-.019,.537),ring(cell,.963,off,1),ring(aperture,1.087,off,1),
          ring(aperture,1,off-.024,.922),ring(aperture,.961,-.192,.669),ring(cell,1,-.192,.756)]
        for(let k=0;k<8;k++){
          const j=(k+1)%8
          for(let t=0;t<rings.length-1;t++){
            const a=rings[t],b=rings[t+1]
            face(t<3?m:t===3?brown:umber,a[k],a[j],b[j],b[k],.125*i,.337*row)
          }
        }
      }
    }
    lathe(grey,0,0,[[.405,2.171],[.612,2.179],[.621,2.207],[.593,2.264],
      [.523,2.305],[.453,2.327],[.427,2.359],[.434,2.384],[.421,2.413],[0,2.413]],32)
    course(0,tau,2.196,2.266,.638,.601,24)
    course(0,tau,2.268,2.324,.601,.462,24)
    const cap=(m,y,h,a,b)=>rod(m,[0,y,0],[0,h,0],a,b,square?8:4,true)
    cap(warm,2.379,2.448,.304,.314)
    cap(basalt(),2.444,2.643,.307,.367)
    cap(grey,2.64,2.683,.375,.391)
    cap(warm,2.681,2.72,.388,.385)
    lathe(basalt(),0,0,[[.333,2.705],[.337,2.761,grey],[.301,2.787],[.292,2.841],[.265,2.884,basalt()],
      [.239,2.988],[.188,3.187,grey],[.155,3.355],[.108,3.642],[.104,3.672],[.076,3.696],[0,3.7]],20)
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
  around(64,()=>{
    leaf(basalt(),0,y+.492,4.973,.492,.659,.201,0,8,8)
    for(const k of k2)leaf(grey,k*.207,y+.549,4.975,.213,.416,.107,k*.153,6,6)
  })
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
