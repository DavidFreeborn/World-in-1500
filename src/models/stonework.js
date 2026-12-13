// Relief built from tapering strokes. Units are metres. The profile is
// rolled across the cut, so even the small leaves catch raking light.
import {PI,cos,sin,mix,abs,hypot} from './carving.js'

export function relief({grid}){
  function leaf(m,x,y,z,w,h,d,angle=0,n=4,j=5,sweep=0){
    const c=cos(angle),s=sin(angle)
    grid(m,n,j,(u,v)=>{
      const q=2*u-1,t=sin(PI*v)**.687
      const U=q*w*.5*t*(1.225-.61*v)+sweep*v*v
      const V=h*v
      const ridge=(1-abs(q)**.81)*.667+.371*sin(PI*abs(q))
      return [x+c*U+s*V,y+c*V-s*U,z+d*t*ridge,.668+.414*t+.154*ridge]
    },w,h)
  }
  // A tapering stone ribbon connecting points [x, y, z, half width].
  function ribbon(m,pts,depth=.79,n=3){
    let l=0
    const path=pts.map(([x,y,z,w],i)=>{
      const a=pts[Math.max(0,i-1)],b=pts[Math.min(i+1,pts.length-1)]
      const dx=b[0]-a[0],dy=b[1]-a[1],r=hypot(dx,dy)||1
      if(i)l+=hypot(x-a[0],y-a[1],z-a[2])
      return [x,y,z,w*dy/r,-w*dx/r,w*depth]
    })
    grid(m,n,pts.length-1,(u,_,i,j)=>{
      const [x,y,z,X,Y,H]=path[j],t=u*2-1,k=sin(PI*u)
      return [x+X*t,y+Y*t,z+H*k,.775+.261*k]
    },2*pts[0][3],l)
  }
  function scroll(m,x,y,z,size,sign,angle=0,n=12){
    const pts=[]
    for(let i=0;i<=n;i++){
      const t=i/n,a=angle+PI*2.37*t,r=size*(1.042-.964*t)**.76
      pts.push([x+sign*r*cos(a),y+r*sin(a),z,size*mix(.222,.074,t)])
    }
    ribbon(m,pts,1.2)
  }
  // Revolved, elliptical sections of a shaped volume. Each station
  // defines the centre and two radii at its own height.
  function volume(m,levels,n=8){
    const circumference=Math.max(...levels.map(p=>p[3]))*2*PI
    grid(m,n,levels.length-1,(u,_,i,j)=>{
      const [x,y,z,rx,rz,col=1]=levels[j]
      return [x+rx*sin(u*2*PI),y,z+rz*cos(u*2*PI),col]
    },circumference,levels.at(-1)[1]-levels[0][1])
  }
  return {leaf,ribbon,scroll,volume}
}
