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
