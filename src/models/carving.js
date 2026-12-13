// Metric surfaces for the Asian studies. Each material gets one triangle
// buffer. Local +z projects out of the wall, +x runs right along it.
import * as T from 'three'
import {random} from './masonry.js'
export const {sin,cos,PI,abs,sqrt,min,max,round,atan2,hypot}=Math
export const tau=PI*2, mix=(a,b,t)=>a+(b-a)*t
export const polar=(angle,y,r)=>[sin(angle)*r,y,cos(angle)*r]
export function atelier(mat,seed){
  const parts=[],rnd=random(seed),group=new T.Group()
  let ca=1,sa=0,ox=0,oy=0,oz=0
  function local(angle,x,y,z,work){
    const c=ca,s=sa,a=ox,b=oy,d=oz
    ox+=x*c+z*s;oy+=y;oz+=z*c-x*s
    ca=c*cos(angle)-s*sin(angle);sa=c*sin(angle)+s*cos(angle)
    work()
    ca=c;sa=s;ox=a;oy=b;oz=d
  }
  function around(n,work,angle=0){
    for(let i=0;i<n;i++)local(angle+tau*i/n,0,0,0,()=>work(i))
  }
  function material(type='stone',period=2,opts={}){
    const data={mat:mat(type,0xffffff,period,opts),p:[],uv:[],colour:[],indices:[]}
    parts.push(data)
    return (hex,brightness=1)=>({data,c:new T.Color(hex).multiplyScalar(brightness)})
  }
  function add({data,c},[x,y,z,k=1],u,v){
    data.p.push(ox+ca*x+sa*z,oy+y,oz+ca*z-sa*x)
    data.uv.push(u,v);data.colour.push(c.r*k,c.g*k,c.b*k)
  }
  function face(m,a,b,c,d,u=0,v=0){
    const k=m.data.p.length/3,e=d||c
    const w=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const h=hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2])
    add(m,a,u,v);add(m,b,u+w,v);add(m,c,u+(d?w:w*.5),v+h)
    m.data.indices.push(k,k+1,k+2)
    if(d){add(m,d,u,v+h);m.data.indices.push(k,k+2,k+3)}
  }
  // Share vertices across the arris, so worn brick edges blend into
  // the face and only eight points per brick travel to the browser.
  function facedBlock(m,edge,lip,w,h,u,v){
    const start=m.data.p.length/3,idx=m.data.indices
    for(const ring of [edge,lip])for(let i=0;i<4;i++){
      const d=ring===lip?.004:0
      add(m,ring[i],u+(i===1||i===2?w-d:d),v+(i>1?h-d:d))
    }
    for(let i=0;i<4;i++){
      const a=start+i,b=start+(i+1)%4
      idx.push(a,b,b+4,a,b+4,a+4)
    }
    idx.push(start+4,start+5,start+7,start+5,start+6,start+7)
  }
  function grid(m,n,r,map,w,h,u=0,v=0){
    const idx=m.data.indices
    for(let j=0;j<=r;j++)for(let i=0;i<=n;i++){
      const k=m.data.p.length/3
      add(m,map(i/n,j/r,i,j),u+w*i/n,v+h*j/r)
      if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  function rect(m,x,y,z,w,h){
    face(m,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z])
  }
  function box(m,x,y,z,w,h,d,topW=w,topD=d){
    const y0=y-h/2,y1=y+h/2
    const rim=(y,xr,zr)=>[[x-xr,y,z+zr],[x+xr,y,z+zr],[x+xr,y,z-zr],[x-xr,y,z-zr]]
    const a=rim(y0,w/2,d/2),b=rim(y1,topW/2,topD/2)
    for(let i=0;i<4;i++)face(m,a[i],a[(i+1)%4],b[(i+1)%4],b[i])
    face(m,b[0],b[1],b[2],b[3]);face(m,a[3],a[2],a[1],a[0])
  }
  // A rod follows the vector from a to b. Rectangular rods have no
  // arbitrary roll at horizontal or vertical endpoints.
  function rod(m,a,b,r,R=r,n=8,flat=false){
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    const axis=end.clone().sub(start).normalize(),len=start.distanceTo(end)
    const ref=abs(axis.y)>.999?new T.Vector3(0,0,1):new T.Vector3(0,1,0)
    const X=ref.cross(axis).normalize(),Z=X.clone().cross(axis)
    const at=(i,j)=>{
      const angle=tau*i/n+(flat?PI/n:0)
      const size=(j?R:r)/(flat?cos(PI/n):1)
      return (j?end:start).clone().addScaledVector(X,size*sin(angle)).addScaledVector(Z,size*cos(angle)).toArray()
    }
    if(flat)for(let i=0;i<n;i++)face(m,at(i,0),at(i+1,0),at(i+1,1),at(i,1))
    else grid(m,n,1,(_,j,i)=>at(i,j),tau*r,len)
    for(let i=1;i<n-1;i++){
      if(r)face(m,at(0,0),at(i+1,0),at(i,0))
      if(R)face(m,at(0,1),at(i,1),at(i+1,1))
    }
  }
  function orb(m,x,y,z,rx,ry=rx,rz=rx,n=12,j=7){
    grid(m,n,j,(a,t)=>{
      const q=t*PI-PI/2
      return [x+rx*cos(q)*sin(a*tau),y+ry*sin(q),z+rz*cos(q)*cos(a*tau)]
    },tau*rx,PI*ry)
  }
  // Revolve piecewise [radius, height, material above] sections, splitting
  // vertices at every arris so vertical highlights stop at the mouldings.
  function lathe(m,x,z,section,n=48,a=0,b=tau){
    for(let i=0;i<section.length-1;i++){
      const [r,y,col]=section[i],[s,h]=section[i+1]
      grid(col||m,n,1,(u,v)=>{
        const d=mix(r,s,v),t=mix(a,b,u)
        return [x+d*sin(t),mix(y,h,v),z+d*cos(t)]
      },abs(b-a)*max(r,s),hypot(s-r,h-y),0,y)
    }
  }
  // Convex polygon in the plane of the wall, optionally crowned in relief.
  function boss(m,points,z,h=0){
    let x=0,y=0
    for(const p of points){x+=p[0];y+=p[1]}
    const mid=[x/points.length,y/points.length,z+h]
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length]
      face(m,[...p,z],[...q,z],mid)
    }
  }
  function flower(m,x,y,z,r,n=8,angle=0){
    for(let i=0;i<n;i++){
      const a=angle+tau*i/n
      const xy=(s,t)=>[x+r*(s*cos(a)-t*sin(a)),y+r*(s*sin(a)+t*cos(a))]
      boss(m,[xy(.12,0),xy(.59,-1.42/n),xy(1,0),xy(.59,1.42/n)],z,r*.22)
    }
    orb(m,x,y,z+r*.07,r*.21,r*.21,r*.14,7,3)
  }
  function finish(){
    for(const {p,colour,uv,indices,mat:material} of parts){
      if(!p.length)continue
      const g=new T.BufferGeometry()
      for(const [key,a,k] of [['position',p,3],['uv',uv,2],['color',colour,3]])g.setAttribute(key,new T.Float32BufferAttribute(a,k))
      g.setIndex(indices);g.computeVertexNormals()
      group.add(new T.Mesh(g,material))
      p.length=uv.length=colour.length=indices.length=0
    }
    return group
  }
  return {rnd,material,face,facedBlock,grid,rect,box,rod,orb,lathe,boss,flower,local,around,finish}
}
