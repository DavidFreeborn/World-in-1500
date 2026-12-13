// The belfry stands between the two towers. Their open screens,
// the glazing behind them and the belfry louvres use separate planes.
import {PI,tau,sin,cos,sqrt,mix,max,min} from './carving.js'

export function westBays(shop,stone){
  const {box,lathe,grid,face,rod,rnd}=shop
  const {rock,rose,pale,edge,grey,glass,timber,archGlass,crocket}=stone
  const signs=[-1,1],iron=rock(0x423636)
  const select=()=>rock([0xc0866d,0xc0856b,0xa86d5b,0xc59076,0xb47a66][Math.floor(rnd()*5)],.88+rnd()*.183)
  const hollow=[[-1,-1],[-1,-.23],[-.71,.08],[-.43,.037],[-.255,.405],[0,.464],[.255,.405],[.43,.037],[.71,.08],[1,-.23],[1,-1],[-1,-1]]
  const round=[[-1,-1],[-1,-.1],[0,.551],[1,-.1],[1,-1],[-1,-1]]
  // Sweep the section along the centreline. Project each side along
  // the true perpendicular, keeping the last interval at the cusp.
  function course(m,fn,n,w,d=w,shape=round,cusp=false){
    const path=Array.from({length:n+1},(_,i)=>{
      const t=i/n,[x,y,z]=fn(t),a=fn(t-.0001),b=fn(t+.0001)
      const dx=b[0]-a[0],dy=i===n&&cusp?0:b[1]-a[1],s=w/Math.hypot(dx,dy)
      return [x,y,z,-dy*s,dx*s]
    })
    const [[x,y],[X,Y]]= [path[0],path[n]]
    grid(m,n,shape.length-1,(u,v,i,j)=>{
      const [x,y,z,dx,dy]=path[i],[q,h]=shape[j]
      return [x+dx*q,y+dy*q,z+d*h,.91+h*.14]
    },Math.hypot(X-x,Y-y)||n*.09,3.97*w)
  }
  function arch(m,x,y,z,r,h,t,d=t,shape=round,n=11){
    // Begin at each impost and finish on the same axis.
    for(const k of signs)course(m,v=>[x+k*r*(sqrt(max(0,4-3*v*v))-1),y+v*h,z],n,t,d,shape,true)
  }
  // Cut the foil directly into the ring rather than setting a second
  // disc over the stone. Its extreme radii bear on neighbouring ribs.
  function eye(x,y,z,r,t,n){
    const a=sin(PI/n),d=(r-t*1.54)/(1+a)
    course(pale,u=>[x+r*cos(tau*u),y+r*sin(tau*u),z],n*8,t,t*1.77)
    course(pale,u=>{
      const b=tau*(u-Math.round(n*u)/n),q=d*(cos(b)+sqrt(max(0,a*a-sin(b)**2)))
      return [x+q*sin(tau*u),y+q*cos(tau*u),z+.006]
    },n*8,.72*t,1.26*t)
  }
  function staff(x,b,y,z,r,m=pale,depth=1.29*r){
    course(m,t=>[x,mix(b,y,t),z],1,r,depth,hollow)
    const q=min(.136,r)
    lathe(select(),x,z,[[1.51*q,b-.038],[1.51*q,b+q*.891],[1.23*q,b+q],[1.01*q,b+1.91*q]],8)
    lathe(pale,x,z,[[q,y-2.22*q],[1.24*q,y-2.09*q],[1.06*q,y-1.86*q],[1.08*q,y-1.55*q],
      [1.471*q,y-.711*q],[1.593*q,y-.64*q],[1.478*q,y-.19*q],[.925*q,y+.244*q]],8)
  }
  function lancet(x,y,z,r,h,t){
    arch(pale,x,y,z,r,h,t,1.5*t,round,9)
    for(const k of signs)course(pale,u=>[
      x+k*r*(.995-.393*u*u),y+h*(.055+.255*u+.087*sin(u*PI)),z-.014],6,t*.639,t)
    arch(edge,x,y+h*.31,z-.014,r*.605,h*.437,t*.586,t,round,7)
  }
  function finial(x,y,z,r,H){
    const profile=[[0,-.005],[1,0],[1.03,.062],[.721,.105],[.68,.244],[1,.299],[.968,.338],
      [.866,.363],[.176,.875],[.414,.894],[.43,.941],[.066,1]]
    lathe(select(),x,z,profile.map(([a,b])=>[a*r,y+b*H]),8,PI/8,PI/8+tau)
    if(H>1.42)for(let i=0;i<6;i++)for(const k of signs){
      crocket(pale,x+k*r*(.733-.092*i),y+H*(.381+i*.078),z,k,r*(.301-.021*i))
    }
  }
  function hood(x,y,z,r,H,t,ornate){
    for(const k of signs){
      const f=u=>[x+k*r*(1-u),y+H*u,z]
      course(select(),f,1,t,t*1.39,hollow)
      if(ornate)for(let i=1;i<=9;i++)crocket(select(),...f(i/10),k,t*.824)
    }
    finial(x,y+H-.1,z,t*1.18,t*7.36)
  }
  function openings(x,b,y,z,r,H,n,louvres){
    const w=2*r/n,span=y-b
    const tall=louvres?1.244:1
    const head=H*tall*(n===3?.408:n===2?.491:.329)
    archGlass(glass,x,b,y,z,r,H,32)
    // The shadow of the deep reveals falls across the bars behind the stonework.
    // Each louvre stops at the jamb. There are no projecting tie ends.
    const thickness=louvres?.111:.077
    const line=y+head*.109
    if(louvres){
      const step=span/10
      for(let j=0;j<10;j++){
        const h=mix(b,y,(j+.5)/10),m=timber(0x664739,.47+rnd()*.342)
        box(m,x,h,z+.099,2*r-.031,.168,.191)
        for(let i=0;i<n;i++){
          const X=x+(i+.5-n/2)*w,d=w*.5-.069
          face(m,[X-d,h-.004,z+.186],[X+d,h-.004,z+.186],[X+d,h+.4*step,z+.067],[X-d,h+.4*step,z+.067])
        }
      }
    }else{
      for(let j=1;j<=7;j++){
        const h=mix(b,line,j/7)
        box(iron,x,h,z+.119,r*2.023,.043,.121)
      }
      for(let i=0;i<n;i++){
        const X=x+(i+.5-n/2)*w
        box(iron,X,(line+b)*.5,z+.115,.033,line-b,.042)
      }
    }
    const Z=z+.284
    // Both sides of every arch have a complete return to the wall.
    arch(grey,x,y,Z-.067,r+.033,H+.045,.131,.335,hollow,17)
    arch(select(),x,y,Z+.118,r+.19,H+.241,.116,.509,hollow,17)
    for(const k of signs){
      staff(x+k*(r+.111),b,y,Z+.071,.173,pale,.445)
      staff(x+k*(r+.253),b,y,Z+.152,.08,rose,.549)
    }
    const depth=Z+.018
    for(let j=0;j<n;j++){
      const X=x+(j+.5-n*.5)*w,T=head*(j===1&&n===3?1.047:.963)
      lancet(X,y,depth,w*.494,T,thickness)
      if(j>0)staff(X-.5*w,b,y,depth,thickness,select(),.177)
    }
    if(n===2){
      eye(x,y+H*.601,depth,r*.477,.084,4)
    }else if(n===3){
      for(const k of signs)eye(x+k*w*.5,y+H*.492,depth,.403*w,.078,3)
      eye(x,y+H*.73,depth,.375*w,.08,3)
    }else{
      const half=H*.643
      for(const k of signs){
        arch(rose,x+k*r*.5,y,depth+.062,r*.5,half,.129,.177,hollow)
        eye(x+k*r*.5,y+half*.634,depth,w*.378,.09,4)
      }
      eye(x,y+H*.709,depth,r*.301,.11,5)
    }
    box(pale,x,b-.12,Z,2*r+.752,.263,.778)
    box(rose,x,b-.269,Z,2*r+.673,.086,.63)
    // Cap the two outer uprights before they turn into the triangular hood.
    const rise=louvres?3.658:n===3?2.722:2.211
    const shoulder=y+H+.344-rise*.638,D=Z+.298
    for(const k of signs){
      const X=x+k*(r+.305)
      staff(X,b-.089,shoulder,D-.06,.123,select(),.316)
      finial(X,shoulder-.057,D-.067,.19,louvres?2.283:1.553)
    }
    hood(x,shoulder,D,r+.308,rise,.138,louvres)
    // Recess the head against the tympanum and put a small eye in its gable.
    const cy=shoulder+rise*.631
    eye(x,cy,D-.049,min(.387,(r+.308)*.238),.061,3)
  }
  function band(x,y,z,w){
    for(const [h,t,d] of [[-.202,.152,.272],[-.074,.114,.55],[.023,.098,.633],[.111,.083,.711]]){
      box(h<0?rose:pale,x,y+h,(49+z+d*.52)*.5,w,t,z-49+d*.52+.064)
    }
  }
  // In front of the two lower windows a six-bay stone screen rises
  // from a continuous sill to a gallery. Solid returns stop at the wall.
  function tower(x){
    const r=5.194,b=21.46,y=35.64,z=50.334,step=2*r/6
    openings(x,21.47,30.788,49.036,2.133,4.047,2,false)
    band(x,b-.088,z,10.694)
    for(let j=0;j<=6;j++){
      const X=x+(j-3)*step
      staff(X,b,y,z,.117,select(),.253)
      if(j!==6){
        const U=X+.5*step
        lancet(U,y,z,step*.494,1.021,.099)
        hood(U,y+.167,z+.033,step*.497,1.497,.097,false)
      }
      finial(X,y-.029,z,.148,1.63)
      box(rose,X,37.241,49.611,.183,.269,1.642)
    }
    band(x,37.414,z,10.691)
    const W=10.282/7
    for(let j=-3;j<=3;j++){
      const X=x+W*j
      staff(X-W/2,37.441,38.449,z,.059)
      eye(X,37.969,z,.472,.074,4)
      for(const k of signs)rod(pale,[X+k*.322,37.942,z],[X+k*(W/2),37.945,z],.06,.063,6)
    }
    staff(x+W*3.5,37.441,38.449,z,.059)
    band(x,38.494,z,10.649)
    for(let j=-3;j<=3;j++){
      const X=x+W*j
      staff(X-.5*W,38.633,40.913,z-.163,.089)
      lancet(X,40.913,z-.163,W*.489,.992,.086)
      hood(X,41.017,z-.118,W*.493,1.398,.079,false)
    }
    staff(x+W*3.5,38.633,40.913,z-.163,.089)
    band(x,42.89,z-.108,10.672)
    for(const k of signs)openings(x+3.454*k,43.383,57.294,49.036,1.081,2.954,2,false)
    openings(x,43.383,57.854,49.036,1.539,3.264,3,false)
    for(const k of signs)for(const q of [1.944,4.943]){
      staff(x+q*k,43.229,58.251,49.869,.167,pale,.931)
      finial(x+q*k,58.229,49.859,.271,q>2?3.987:4.94)
    }
  }
  for(const k of signs){
    tower(k*16.36)
    openings(k*3.746,43.351,56.233,49.036,2.874,4.073,4,true)
  }
  for(let j=-1;j<=1;j++){
    const X=j*7.49,y=57.274
    staff(X,43.197,y,49.859,.249,select(),.911)
    finial(X,y-.058,49.798,.44,6.031)
  }
}
