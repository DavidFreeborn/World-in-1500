// The plate renderer and comparison use a light silhouette. Preserve
// each frame in the asset as part of the same batch. The live viewer
// can then draw the sculpture at any resolution without guessing the
// face of a building, the depth of a niche or the pitch of the stairs.
import {PI,sin,cos,tau} from './carving.js'
export function figurePlan(shop,id){
  const instances=[]
  const paint=shop.material('stone',1.74,{name:id+'-reliefs',userData:{instances}})
  const apply=shop.local
  let X=0,Y=0,Z=0,A=0
  function frame(x,y,z){
    return [X+x*cos(A)+z*sin(A),Y+y,Z+z*cos(A)-x*sin(A)]
  }
  shop.local=(angle,x,y,z,work)=>{
    const saved=[X,Y,Z,A]
    ;[X,Y,Z]=frame(x,y,z)
    A+=angle
    apply(angle,x,y,z,work)
    ;[X,Y,Z,A]=saved
  }
  shop.around=(n,fn,start=0)=>{
    for(let i=0;i<n;i++)shop.local(start+tau*i/n,0,0,0,()=>fn(i))
  }
  function place(type,pose,x,y,z,h,hex,w=h){
    const values=[...frame(x,y,z),A,h,w].map(v=>+v.toFixed(6))
    instances.push([type,pose,...values,hex])
    return paint(hex)
  }
  // At plate scale each figure occupies only a few pixels.
  function figure(type,pose,x,y,z,h,hex,roll=0){
    const m=place(type,pose,x,y,z,h,hex)
    if(roll)instances.at(-1).push(+roll.toFixed(6))
    const seated=type==='buddha'||type==='chola'
    const crossed=type==='chola'
    const tall=type==='guardian'
    const neck=seated?.588:tall?.678:.795
    const face=seated?.117:tall?.062:.067
    const waist=seated?.149:.088
    const base=seated?.287:tall?.108:.131
    const a=seated?.166:.057
    const profile=[[base,0],[base*1.16,.095],[base*.834,.173],[waist,neck*.598],
      [waist*1.417,neck*.857],[waist*1.338,neck*.919],[waist*.496,neck],
      [face,neck+face*.882],[face*.897,neck+face*1.712],[face*.571,.955],[.008,1]]
    shop.grid(m,7,profile.length-1,(u,_,i,j)=>{
      const [r,t]=profile[j]
      if(roll){
        const q=r*sin(tau*u)
        return [x+h*(q*cos(roll)-t*sin(roll)),y+h*(q*sin(roll)+t*cos(roll)),z+h*(a+r*.788*cos(tau*u))]
      }
      return [x+h*r*sin(tau*u),y+h*t,z+h*(a+r*.788*cos(tau*u))]
    },h,h)
    if(seated)for(const k of [-1,1]){
      shop.orb(m,x+h*k*.166,y+h*.117,z+h*(crossed?.196:.161),h*.183,h*.096,h*.153,6,3)
    }
  }
  return {figure,place}
}
