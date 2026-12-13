// Small pieces of relief in the plane of a door. The pull is a single
// swept ring. A perpendicular eye through the top of it reaches back
// into the boss so the two links remain distinct at close range.
import {sin,cos,PI,tau} from './carving.js'

export function fittings(grid,orb){
  function ring(m,x,y,z,r,t,n=44,f=10,tilt=0){
    grid(m,n,f,(u,v)=>{
      const q=r+t*cos(tau*v),dy=q*sin(tau*u),dz=t*sin(tau*v)
      return [x+q*cos(tau*u),y+cos(tilt)*dy-sin(tilt)*dz,z+sin(tilt)*dy+cos(tilt)*dz]
    },tau*r,tau*t)
  }
  function pull(m,g,x,y,z,r,level=1){
    const a=level===2?64:level?32:16,b=level===2?16:level?9:6
    const hinge=z+.414*r
    const t=.148*r
    orb(g,x,y,z,r*1.266,r*1.266,.201*r,a,b)
    if(level)ring(m,x,y,z+.14*r,r*1.134,r*.079,a,b)
    orb(m,x,y,z+.17*r,.456*r,.456*r,.209*r,a/2,b)
    grid(g,Math.floor(a*.56),b,(u,v)=>{
      const s=(.326+.122*cos(tau*v))*r
      return [x+.122*r*sin(tau*v),y+s*cos(tau*u),hinge+s*sin(tau*u)]
    },tau*r*.326,tau*r*.122)
    const tilt=.096
    ring(m,x,y-r*cos(tilt),hinge-r*sin(tilt),r,t,a,b,tilt)
  }
  // Rounded, individually convex petals, slightly furrowed at the tip.
  function rosette(m,heart,x,y,z,r,n,angle=0,fine=false){
    for(let i=0;i<n;i++){
      const a=angle+tau*i/n
      grid(m,fine?10:6,fine?8:4,(u,v)=>{
        const k=sin(PI*u)**.6,s=.086+.913*u
        const w=k*(2*v-1)*2.438/n
        const d=(.12+.32*u)*k*sin(v*PI)**.6
        return [x+r*(s*cos(a)-w*sin(a)),y+r*(s*sin(a)+w*cos(a)),z+r*(.017+d*(.733+.267*cos(4*PI*v)))]
      },r,r*4.86/n)
    }
    orb(heart,x,y,z+r*.077,r*.201,r*.201,r*.145,fine?20:10,fine?10:4)
  }
  // Shallow chased petals on a continuous gilt panel. Turn both edges
  // down into the plate and ease the centre line into a narrow groove.
  function chased(m,heart,x,y,z,r,n,angle=0,fine=false){
    const length=[0,.16,.32,.53,.71,.844,.933,.981,1]
    const profile=fine?[0,.48,.66,.71,.9,.52,.9,.71,.66,.48,0]:[0,.64,.9,.49,.9,.64,0]
    for(let i=0;i<n;i++){
      const a=angle+tau*i/n
      grid(m,length.length-1,profile.length-1,(u,v,j,k)=>{
        const t=length[j],b=sin(t*PI)**.54
        const s=.123+.867*t
        const w=(2*v-1)*b*(.48+.812*t)*2.218/n
        const height=.128*b*profile[k]-.009
        return [x+r*(s*cos(a)-w*sin(a)),y+r*(s*sin(a)+w*cos(a)),z+r*height,
           .876+.138*profile[k]+.054*b]
      },r,r*3.5/n)
    }
    const q=fine?28:16
    ring(heart,x,y,z+.029*r,.185*r,.046*r,q,6)
    orb(m,x,y,z+.028*r,.155*r,.155*r,.08*r,q,6)
  }
  return {ring,pull,rosette,chased}
}
