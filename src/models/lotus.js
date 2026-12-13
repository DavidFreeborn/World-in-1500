// Rolled borders, curls and leaf veins on the diminishing Khmer
// towers. Each motif follows the underlying surface all the way to
// its margin, even as the entire carving leans back into the tower.
import {atelier,tau,PI,sin,cos,abs,mix,min,max} from './carving.js'
export const towerRadii=[.892,.838,.767,.671,.564,.463,.336,.161]
const q=t=>t*t
function point(index,a,t,depth=0){
  const upper=index>=4
  const extent=upper?1.109:.943,ratio=towerRadii[index+1]/towerRadii[index]
  const k=min(1,t*extent)
  const waist=.925+.112*sin(PI*t)**.5-.338*t
  const f=waist*max(0,1-t**1.887)**.69
  const flare=1+.047*cos(4*a)+.028*cos(8*a)+.019*cos(t*PI*5.1)
  const w=upper?.205:.162,d=upper?.27:.224
  const crown=f*(flare+.029*cos(a*12)*sin(t*PI))
  const x=sin(a)*(w*crown+depth)
  const z=cos(a)*(d*crown+depth)+mix(1,ratio,k)*(1.17+.086*sin(PI*t))+(upper?.012:.051)*t-1.17
  return [x,t*extent,z,.925+.039*cos(a*6)+depth*2.19]
}
export function lotusStudy(shop,m,index,r,y,h){
  shop.grid(m,8,7,(u,t)=>{
    const [x,b,z]=point(index,u*tau,t)
    return [x*r,y+b*h,(z+1.17)*r]
  },1.14*r,h)
}
export function lotusGeometry(index,level){
  const shop=atelier(()=>null,index),tone=shop.material()
  const high=level===2,far=level===0
  const weather=tone(0xffffff,.89),stone=tone(0xffffff),light=tone(0xfff9ef,1.086),recess=tone(0xe1dacb,.823)
  const at=(u,t,d=0)=>point(index,(u-.5)*tau,t,d)
  const U=high?48:far?10:24,V=high?32:far?9:16
  shop.grid(weather,U,V,(u,v)=>at(u,v),1.245,1)
  shop.grid(recess,U,1,(u,v)=>{
    const [x,y,z]=at(u,0)
    return [x*v,y,z*v]
  },1.26,.24)
  if(!far){
    // Each strip is mapped onto the bud in azimuth and elevation.
    // The rounded edge of the carving sinks into the host stone.
    function strip(mat,width,depth,points,cols=high?6:3){
      const n=points.length-1
      const scan=points.map(([a,t,f=1],i)=>{
        const prev=points[max(0,i-1)],next=points[min(n,i+1)]
        const x=.215*(next[0]-prev[0]),y=next[1]-prev[1]
        const scale=f*width/(Math.hypot(x,y)||1)
        return [a,t,y*scale/.215,-x*scale,depth*f]
      })
      shop.grid(mat,cols,n,(u,v,i,j)=>{
        const [a,t,X,Y,d]=scan[j],k=2*u-1
        return point(index,a+X*k,min(.999,max(0,t+Y*k)),d*sin(PI*u)**.751*max(0,sin(PI*v))**.343-.011)
      },2*width,.15*n)
    }
    const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
    function leaf(a,b,slope,length,w,d){
      const n=high?12:6
      shop.grid(stone,high?10:4,n,(u,v)=>{
        const k=2*u-1,F=sin(PI*v)**.67
        const x=a+slope*v*(1.24-.24*v)+w*k*F*(1.14-.36*v)
        const t=b+length*v
        const ridges=.879-.852*abs(k)**.652+.304*q(sin(PI*k))
        return point(index,x,t,d*F*ridges-.011)
      },w*.36,length)
    }
    for(const k of [-1,1]){
      strip(stone,.021,.034,path(high?32:13,t=>[k*(.106+.94*(1-t)**.814+.162*sin(PI*3*t)),.078+.873*t,1-.54*t]))
      strip(light,.012,.03,path(high?32:13,t=>[k*(.829*(1-t)**.741+.133*sin(PI*3*t)),.083+.837*t,.984-.49*t]))
      strip(stone,.02,.03,path(high?18:8,t=>[k*(1.84-.446*t),.095+.812*t,1-.376*t]))
      for(let i=0;i<4;i++){
        const s=i/4
        leaf(k*(1.164-.597*s),.071+.172*i,k*(.431+.124*s),.25-.054*s,.334,.061-.019*s)
      }
      strip(stone,.016,.037,path(high?24:12,t=>{
        const a=t*PI*2.178+.419,r=(1.063-.967*t)**.693
        return [k*(.48+.443*r*cos(a)),.253+.118*r*sin(a),1-.327*t]
      }))
      if(high){
        for(let i=0;i<6;i++){
          const t=i/6
          strip(light,.007,.029,path(13,u=>[k*(.041+(.415-.11*t)*u),.304+.069*t+.381*t+.044*sin(PI*u),.93-.11*u]))
        }
        for(let i=0;i<4;i++){
          const u=i*.163
          strip(light,.008,.021,path(12,t=>[k*(1.213-.392*u+.416*t),u+.134+t*.126,.83-.39*t]))
        }
        strip(light,.011,.036,path(20,t=>[k*(.094+.511*(1-t)**.822),.369+.464*t,1-.418*t]))
        strip(stone,.015,.021,path(13,t=>[k*(2.27-.449*t),.178+.638*t,1-.479*t]))
      }
    }
    // Nested spear-shaped central motif. The side sections are broader
    // than the ridge, which narrows to a point behind the terminal.
    leaf(0,.263,0,.586,.464,.042)
    for(let i=0;i<3;i++){
      const b=.318+.121*i
      for(const k of [-1,1])leaf(k*.062,b,k*.369,.19,.188,.071)
    }
    strip(light,.024,.066,path(high?28:9,t=>[0,.111+.791*t,.51+.68*sin(t*PI)]))
    for(const [a,k] of [[.012,.029],[.061,.034],[.101,.027]]){
      shop.grid(a===.061?stone:weather,U,high?6:3,(u,t)=>at(u,a+.041*t,k*sin(t*PI)-.004),1.22,.05)
    }
  }
  const g=shop.finish().children[0].geometry
  g.computeBoundingSphere()
  return g
}

// Floral studies for the sloping fields above the larger doorways.
// XY are measured in units of the rise. Hold the petals circular at
// each roof pitch by compensating for the width of the instance.
export function tympanumGeometry(pitch,level){
  const shop=atelier(()=>null,pitch),tone=shop.material()
  const light=tone(0xfff9ea,1.082),rock=tone(0xffffff,.94),tan=tone(0xf7efe1,.903)
  const shade=tone(0xf2e5d7,.731)
  const high=level===2,far=level===0,W=pitch*.01
  const centre=.421
  const n=high?15:far?3:7
  function oval(m,x,y,z,r,d,N=high?18:9){
    shop.orb(m,x/W,y,z/W,r/W,r,d/W,N,Math.ceil(N*.62))
  }
  function ring(m,x,y,z,R,r,N=high?64:24){
    shop.grid(m,N,high?10:5,(u,v)=>{
      const b=v*tau,a=u*tau,h=R+r*cos(b)
      return [(x+h*cos(a))/W,y+h*sin(a),(z+r*sin(b))/W]
    },tau*R,tau*r)
  }
  // The rounded midrib, the pair of incised lines at its foot and
  // the raised edges are all cut in the same continuous stone leaf.
  function petal(m,x,y,w,length,a,depth,sweep=0,base=0,count=n){
    const c=cos(a),s=sin(a)
    shop.grid(m,count,Math.round(1.24*count),(u,t)=>{
      const k=2*u-1,U=abs(k)
      const f=max(0,sin(PI*t))**.746
      const width=w*f*(1.13-.304*t)
      const l=t*length*(1-.082*q(k)*f)
      const X=k*width+sweep*t*t*(1.307-.307*t)
      const edge=.74*max(0,1-k*k)**.447
      const ridge=.252*Math.exp(-q(7.65*k))-.119*Math.exp(-q(10.3*(U-.218)))+.161*Math.exp(-q(9.479*(U-.774)))
      const d=base+depth*(edge+ridge)*f*(1.087-.077*t)-.004
      return [(x+c*X+s*l)/W,y+c*l-s*X,d/W,.74+.214*edge+.681*ridge+.142*f]
    },w*2,length)
  }
  // Continuous rounded volutes with a narrowing return, an undercut
  // and a small bud in the eye of the spiral.
  function coil(x,y,r,k,angle,base=0){
    const N=high?65:far?11:26
    const path=t=>{
      const a=angle+2.577*PI*t,R=r*(1.019-.983*t)**.846
      return [x+k*R*cos(a),y+R*sin(a)]
    }
    shop.grid(rock,high?14:far?4:7,N,(u,v)=>{
      const [X,Y]=path(v),[A,B]=path(v-.001)
      const len=Math.hypot(X-A,Y-B)
      const a=u*tau,t=r*(.181-.106*v),fold=1+.15*cos(a*4)
      const w=t*sin(a)*fold
      return [(X+w*(Y-B)/len)/W,Y-w*(X-A)/len,(base+t*(.748+cos(a)*fold))/W,.886+.117*cos(a*4)+.156*cos(a)]
    },.085,3.69*r)
    if(!far)oval(light,x,y,base+.011,r*.144,.018)
  }
  for(let i=0;i<9;i++){
    const a=tau*i/9
    if(!far)petal(tan,0,centre,.079,.291,a+.356,.052,.023,0,high?13:5)
    petal(rock,0,centre,.086,.319+.006*cos(i*2.166),a,.075,.018,0,high?22:n)
    if(high)petal(light,.082*sin(a),centre+.082*cos(a),.035,.162,a+.122,.042,.007,.036,12)
  }
  oval(rock,0,centre,.044,.089,.055,high?40:10)
  if(!far){
    ring(shade,0,centre,.062,.11,.013)
    ring(light,0,centre,.072,.086,.012)
    for(let i=0;i<(high?18:9);i++){
      const a=tau*i/(high?18:9)
      oval(tan,.097*sin(a),centre+.097*cos(a),.079,.015,.015,high?11:6)
    }
    ring(tan,0,centre,.094,.049,.011)
    oval(light,0,centre,.099,.033,.023)
  }
  for(const k of [-1,1]){
    const b=.259*W*k
    for(let i=0;i<(far?3:6);i++){
      const t=i/(far?2:5)
      petal(i%2?tan:rock,b,.048,.056,.308-.099*t,k*(-.901+2.307*t),.052,k*(.062-.07*t))
    }
    coil(.237*W*k,.248,.123,k,-.808,.026)
    coil(.472*W*k,.092,.103,k,.219,.048)
    if(!far){
      for(let j=0;j<5;j++){
        const t=j/4
        petal(rock,k*(.416-.018*t)*W,.041,.043,.159-.038*t,k*(.364-t*1.54),.057,-k*.033)
      }
      for(let i=0;i<5;i++){
        const t=i/4
        petal(rock,k*(.209-.102*t)*W,.291+.278*t,.042,.113+.06*t,k*(.281-.678*t),.043,k*.031)
      }
      petal(tan,.024*k,.683,.049,.208,k*.317,.042,-k*.031)
      coil(.089*W*k,.669,.054,k,-.359)
      if(high){
        for(let i=0;i<5;i++){
          const t=i/4
          petal(tan,k*(.218-.06*t)*W,.12+.117*t,.026,.105,k*(-1.038+.614*t),.029,-k*.021,.012,10)
        }
        for(let i=0;i<8;i++){
          const t=i/7
          petal(light,k*(.269+t*.137)*W,.087,.026,.078-.017*t,k*.653,.033,-k*.016,.014,10)
        }
        coil(.142*W*k,.089,.065,k,1.418)
        coil(.355*W*k,.163,.059,k,-1.982)
      }
    }
  }
  const g=shop.finish().children[0].geometry
  g.computeBoundingSphere()
  return g
}
