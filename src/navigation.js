import {MathUtils,Vector3,Box3,Matrix4,Quaternion} from 'three'

// A circular limit must clear the diagonals of the pagoda's octagonal
// eaves and the bells beneath them. Stay closer at the lowest door.
export function pagodaRadius(y){
 return Math.min(6.86,Math.max(4.56,7.52-.056*y),5.94+Math.max(0,y-1.8)*.48)
}

// Interpolate along the stair nosings so that a person walking straight
// through either gate rises smoothly and keeps the same eye height.
export function passageFloor(id,x,z){
 const k=MathUtils.clamp
 if(id==='lalibela')return 12*k((z-18.79)/19.025,0,1)
 if(id==='trowulan'&&Math.abs(x)<.71)return 2.48*k((5.25-Math.abs(z))/(12*.277),0,1)
 if(id==='nanmadol'){
   if(x>-.6&&x<2.76&&z>36.06)return 1.12*k((39.21-z)/3.15,0,1)
   if(Math.abs(x)<30&&Math.abs(z)<37){
     if(x>-.6&&x<2.76&&z>21.6)return 1.12+.93*k((24.2-z)/2.6,0,1)
     return Math.abs(x)<12&&z>-13&&z<=21.6?2.05:1.12
   }
 }
 return 0
}

// Slide along the exposed sides of the four stairs. Pushing outward along
// the pyramid's radius here would move a visitor several metres in one step.
export function stairEdge(p,prior,halfWidth,reach){
 for(const [a,b] of [['x','z'],['z','x']]){
   if(Math.abs(p[a])>=halfWidth||Math.abs(p[b])>=reach)continue
   if(prior&&Math.abs(prior[a])>=halfWidth&&Math.abs(prior[b])<reach){
      p[a]=Math.sign(prior[a])*halfWidth
   }else p[b]=Math.sign(p[b]||1)*reach
 }
}

// Local collision volumes for the context buildings. The spatial index is
// independent of draw calls, so a colonnade can share one mesh while the
// camera still passes between individual columns.
export function navigation(){
 const cells=new Map(),key=(i,j)=>i+4096*j
 const bucket=v=>Math.floor(v/6)
 const q=new Quaternion(),s=new Vector3(),t=new Vector3(),axis=new Vector3(),box=new Box3(),world=new Matrix4()
 const smooth=MathUtils.smoothstep
 let transform,shown=true
 function begin(x,z,yaw,level){
   transform=new Matrix4().makeRotationY(yaw).setPosition(x,level,z)
 }
 function add(geometry,m,rounded){
   if(!geometry.boundingBox)geometry.computeBoundingBox()
   const b=geometry.boundingBox
   world.multiplyMatrices(transform,m)
   world.decompose(t,q,s)
   b.getSize(axis).multiply(s)
   if(Math.max(axis.x,axis.z)<.23||axis.y<.055)return
   const c=b.getCenter(new Vector3()).applyMatrix4(world)
   box.copy(b).applyMatrix4(world)
   const high=box.max.y,low=box.min.y
   if(high<.09||high-low<.03)return
   // Inclined parts use the horizontal projection of the short cross section.
   const f=axis.set(1,0,0).applyQuaternion(q)
   const angle=Math.atan2(-f.z,f.x),a=Math.cos(angle),d=Math.sin(angle)
   const rot=new Matrix4().makeRotationY(-angle).multiply(world)
   const ext=b.clone().applyMatrix4(rot).getSize(new Vector3()).multiplyScalar(.5)
   const solid={x:c.x,z:c.z,a,d,high,low,w:ext.x,h:ext.z,rounded}
   const u=bucket(box.max.x+.75),v=bucket(box.max.z+.75)
   for(let i=bucket(box.min.x-.75);i<=u;i++)for(let j=bucket(box.min.z-.75);j<=v;j++){
     const k=key(i,j)
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).push(solid)
   }
 }
 function distance(x,z,b){
   const dx=x-b.x,dz=z-b.z
   if(b.rounded)return Math.hypot(dx/b.w,dz/b.h)*Math.min(b.w,b.h)-Math.min(b.w,b.h)
   const u=Math.abs(b.a*dx-b.d*dz)-b.w,v=Math.abs(b.d*dx+b.a*dz)-b.h
   if(u<=0||v<=0)return Math.max(u,v)
   return Math.sqrt(u*u+v*v)
 }
 function at(x,z){return cells.get(key(bucket(x),bucket(z)))}
 // Keep orbit height continuous using a smooth clearance envelope above
 // roofs. Use the requested position on each frame, not last frame's lift.
 function above(x,z,y){
   if(!shown)return y
   let h=y
   const endX=bucket(x+15),endZ=bucket(z+15)
   for(let i=bucket(x-15);i<=endX;i++)for(let j=bucket(z-15);j<=endZ;j++){
     const candidates=cells.get(key(i,j))
     if(!candidates)continue
     for(const b of candidates){
        if(b.high+1.05<=h)continue
        const gap=distance(x,z,b)
        if(gap>15)continue
        const rise=b.high+1.05-y
        h=Math.max(h,y+rise*(1-smooth(gap,.88,Math.min(15,3+.48*rise))))
     }
   }
   return h
 }
 const old=new Vector3()
 function step(p,dx,dy,dz,walk,ground,eye){
   old.copy(p)
   p.x+=dx;p.z+=dz;p.y+=dy
   let floor=ground(p.x,p.z)
   if(shown){
     const candidates=at(p.x,p.z)
     if(candidates)for(const b of candidates){
        if(b.low>p.y+.29)continue
        const gap=distance(p.x,p.z,b)
        if(gap>.32)continue
        if(walk&&b.high<=old.y-eye+.41){
           if(gap<.06)floor=Math.max(floor,b.high)
           continue
        }
        if(b.high<p.y-(walk?eye-.39:.26))continue
        if(!walk&&old.y>b.high+.24){p.y=Math.max(p.y,b.high+.28);continue}
        if(old.y<b.low-.27){p.y=Math.min(p.y,b.low-.29);continue}
        if(gap<distance(old.x,old.z,b)-1e-7){p.copy(old);return false}
     }
   }
   p.y=walk?floor+eye:Math.max(p.y,floor+.83)
   return true
 }
 function move(p,end,walk,ground,eye){
    const n=Math.max(1,Math.ceil(p.distanceTo(end)/(walk?.08:.21)))
    const dx=(end.x-p.x)/n,dy=(end.y-p.y)/n,dz=(end.z-p.z)/n
    for(let i=0;i<n;i++){
       if(!step(p,dx,dy,dz,walk,ground,eye)){
          if(dx)step(p,dx,0,0,walk,ground,eye)
          if(dz)step(p,0,0,dz,walk,ground,eye)
          if(dy&&!walk)step(p,0,dy,0,walk,ground,eye)
       }
    }
 }
 function blocked({x,y,z}){return at(x,z)?.some(b=>y>b.low-.17&&y<b.high+.17&&distance(x,z,b)<.18)}
 return {above,move,add,begin,blocked,show(v){shown=v}}
}

// Exterior clearance for the rock court and the opening at Heketa.
// Preserve the tangent component of a movement on contact with a wall.
export function wallClearance(p,old,id,walk=false){
 function stop(x,z,w,d){
   const a=p.x-x,b=p.z-z
   if(Math.abs(a)>=w||Math.abs(b)>=d)return
   if(old&&Math.abs(old.x-x)>=w||(!old||Math.abs(old.z-z)<d)&&w-Math.abs(a)<d-Math.abs(b))
     p.x=x+w*Math.sign((old?old.x-x:a)||1)
   else p.z=z+d*Math.sign((old?old.z-z:b)||1)
 }
 if(id==='tonga'){
   if(p.y<4.8){
     for(const s of [-1,1])stop(s*2,-s*(p.y-2.49)*.109,.99,2.18-.17*p.y)
     if(p.y>2.66&&Math.abs(p.z)<.59&&Math.abs(p.x)<2.6){
       if(old&&Math.abs(old.z)>.58)p.z=Math.sign(old.z)*.59
       else p.y=p.y<3.65?2.66:4.81
     }
   }
 }else if(id==='lalibela'){
   // Leave room to turn to either side between the foot of the church
   // steps (z=11.09) and the rock passage. Only constrain x once inside.
   if(walk&&p.z>=38.2)return
   if(p.z>11.72&&p.z<38.2&&Math.abs(p.x)<1.01&&p.y<(p.z>18.58?14.3:12.25)){
     p.x=MathUtils.clamp(p.x,-.71,.71)
     if(p.z<18.69&&p.z>12.02&&p.y>1.96){
       if(old&&old.y<2.12)p.y=1.94
       else p.z=old&&old.z>15?18.75:11.98
     }
     return
   }
   if(walk){
      p.x=MathUtils.clamp(p.x,-10.95,10.95)
      p.z=MathUtils.clamp(p.z,-10.95,Math.abs(p.x)<4?11.72:10.95)
   }else{
      const west=p.z>0&&Math.abs(p.x)<5
      p.y=Math.max(p.y,14.1*MathUtils.smoothstep(Math.max(Math.abs(p.x),Math.abs(p.z)),west?11.72:10.22,west?12.09:11.86))
   }
   if(p.y<13.3){
     const side=p.y<2.5?3.52:2.6,end=p.y<2.5?7.25:6.4
     stop(0,0,side,end);stop(0,0,end,side)
     if(p.y<2.5)stop(0,8.55,1.55,2.54)
   }
 }
}
