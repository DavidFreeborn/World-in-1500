import {seat} from './terrace.js'
import * as T from 'three'
import {random} from './models/masonry.js'

// A separately dated interpretation of the excavated fourth-terrace plan.
// Dimensions in metres. Keep it out of the 1500 silhouette and comparison.
export async function summit({own,texture}){
 const [reed,bump,daub,grain]=await Promise.all([texture('meadow'),texture('meadow',true),texture('rough_plaster_03'),texture('wood')])
 const rand=random(15421),group=new T.Group()
 group.position.fromArray(seat)
 group.visible=false
 const add=(geometry,m)=>{
    const obj=new T.Mesh(own(geometry),m)
    obj.castShadow=obj.receiveShadow=true
    group.add(obj)
    return obj
 }
 function batch(material){
   const p=[],uv=[],col=[],index=[]
   return {
     quad(a,b,c,d,u,v,tint,light=1,x=0,y=0){
       const j=p.length/3
       for(const q of [a,b,c,d])p.push(...q)
       uv.push(x,y,x+u,y,x+u,y+v,x,y+v)
       index.push(j,j+1,j+2,j,j+2,j+3)
       for(const f of [.72,.72,light,light])col.push(tint*f,tint*f,tint*f)
     },
     finish(){
       const g=new T.BufferGeometry()
       for(const [key,size,arr] of [['position',3,p],['uv',2,uv],['color',3,col]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
       g.setIndex(index)
       g.computeVertexNormals()
       add(g,own(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1,...material})))
     }
   }
 }
 const wall=batch({map:daub,color:0xffe8cc,normalMap:await texture('rough_plaster_03',true)})
 function plaster(a,b,c,d,bottom,top){
   const length=Math.hypot(c-a,d-b),n=Math.ceil(length*2)
   const point=(k,y,t)=>[a+(c-a)*k/n+t*(d-b)/length,y,b+(d-b)*k/n-t*(c-a)/length]
   let offset=0
   for(let i=0;i<n;i++){
     const f=i===n-1?0:(rand()-.5)*.045
     wall.quad(point(i,bottom,offset),point(i+1,bottom,f),point(i+1,top,f),point(i,top,offset),length/n/2,(top-bottom)/2,.93+rand()*.09,.65,i*length/n/2)
     offset=f
   }
 }
 plaster(-15,6,-1,6,-1.3,4.14)
 plaster(1,6,15,6,-1.3,4.14)
 plaster(-1,6,1,6,2.49,4.14)
 plaster(15,-6,-15,-6,-1.3,4.14)
 for(const s of [-1,1])plaster(15*s,6,15*s,-6,-1.3,4.14)
 wall.finish()
 const floor=add(new T.BoxGeometry(29.97,.82,11.99),own(new T.MeshStandardMaterial({color:0x805e3c,roughness:1})))
 floor.position.y=-.39
 const dark=own(new T.MeshLambertMaterial({color:0x1b1109}))
 add(new T.BoxGeometry(29.4,3.8,10.5),dark).position.y=1.88
 const posts=[],q=new T.Quaternion(),axis=new T.Vector3(0,1,0)
 function post(a,b,r,tint){
    const u=new T.Vector3(...a),v=new T.Vector3(...b),length=u.distanceTo(v)
    const mid=u.clone().lerp(v,.5)
    q.setFromUnitVectors(axis,v.sub(u).normalize())
    posts.push([new T.Matrix4().compose(mid,q,new T.Vector3(r,length,r)),new T.Color(tint).multiplyScalar(.77+.46*rand())])
 }
 for(const s of [-1,1]){
   for(let i=-15;i<=15;i++){
     if(s===1&&!i)continue
     const x=i+(rand()-.5)*.11
     post([x,-.9,6*s],[x+rand()*.095,4.21,6.09*s],.091+rand()*.051,0x835a38)
     post([x,4.27,6*s],[x,3.22,7.24*s],.07,0x76522e)
   }
   for(let i=-5;i<=5;i++)post([s*15,-.86,i],[s*15.06,4.25,i+.08],.11,0x835a38)
   for(const y of [.32,3.43]){
     if(s===1&&y<1){
       for(const k of [-1,1])post([15.28*k,y,6.14],[1.04*k,y,6.14],.075,0x654024)
     }else post([-15.3,y,6.14*s],[15.3,y,6.14*s],.075,0x654024)
     post([15.12*s,y,-6.22],[15.12*s,y,6.22],.075,0x654024)
   }
   post([s*1.05,-.18,6.15],[s*1.05,2.61,6.15],.123,0x70482a)
 }
 post([-1.27,2.53,6.17],[1.27,2.53,6.17],.138,0x8b5f33)
 for(const k of [-1,1])for(let i=-2;i<=2;i++){
   const y=2.52+i*.034
   post([k*.9,y-.025,6.282],[k*1.2,y+.021,6.282],.019,0xc6995a)
 }
 post([0,-1,12],[.03,8.67,12.02],.295,0x84522c)
 // Incomplete screen on three sides. Its height and construction are inferred.
 for(let i=-92;i<=92;i++){
   const x=i*.186,h=1.8+rand()*.29
   post([x,-1.72,-8.6],[x+.045*rand(),h,-8.6+rand()*.082],.089+rand()*.031,0x906841)
   if(Math.abs(i)<75)for(const s of [-1,1]){
     const z=i*.105-.7
     post([s*17.2,-1.82,z],[s*(17.21+rand()*.09),h,z+.04*rand()],.054+rand()*.022,0x926a46)
   }
 }
 for(const y of [.48,1.52]){
   post([-17.36,y,-8.43],[17.36,y,-8.43],.048,0x624127)
   for(const s of [-1,1])post([17.07*s,y,-8.65],[17.07*s,y,7.23],.048,0x624127)
 }
 // Overlap bundles on four sloping planes. Unequal tips break the eaves.
 const roof=batch({color:0xbca489,map:reed,normalMap:bump,normalScale:new T.Vector2(1.25,1.25)})
 const ends=batch({color:0xba945e,map:reed})
 for(const s of [-1,1])for(const hip of [false,true]){
   const tip=8.65,half=hip?7.31:16.48,n=hip?97:218
   function edge(u,t,y){
      const rise=3.16+7.21*t+y+.072*Math.sin(7*u)+.046*Math.sin(13*u+.7*t)
      return hip?[s*(16.48-(16.48-tip)*t),rise,u*7.31*(1-t)]:[u*(16.48-(16.48-tip)*t),rise,s*7.31*(1-t)]
   }
   for(let j=0;j<11;j++){
     const l=j/11,h=Math.min(1,(j+1.65)/11)
     for(let i=0;i<n;i++){
       const a=2*i/n-1,b=2*(i+1)/n-1,w=.035*rand(),weight=.83+.27*rand()
       const lo=l-(j?.023:.007)*rand(),low=j?.154:.22
       const x=edge(a,lo,low+w),z=edge(b,lo,low+w)
       roof.quad(x,z,edge(b,h,.13),edge(a,h,.13),.18,.55,weight,1.04,rand(),rand())
       ends.quad(edge(a,lo,.032),edge(b,lo,.032),z,x,.16,.16,weight,1,rand(),rand())
       {
         for(let k=0;k<(j?3:9);k++){
           const u=a+rand()*(b-a)
           const t=lo-.003-rand()*.017
           ends.quad(edge(u,t,low+.024),edge(u+.0006,t,low+.036),edge(u+.0006,lo+.071,.19),edge(u,lo+.071,.195),.016,.46,weight)
         }
       }
     }
   }
 }
 roof.finish()
 ends.finish()
 for(let i=-2;i<=2;i++)post([-8.97,10.47-.06*Math.abs(i),.11*i],[8.96,10.48-.06*Math.abs(i),.11*i],.123,0x926438)
 for(let i=-8;i<=8;i++)for(const s of [-1,1])post([i,10.08,.64*s],[i,10.84,-.25*s],.049,0x533c2b)
 const wood=own(new T.MeshStandardMaterial({map:grain,roughness:1}))
 const timbers=own(new T.InstancedMesh(own(new T.CylinderGeometry(.88,1,1,22)),wood,posts.length))
 posts.forEach(([matrix,color],i)=>{timbers.setMatrixAt(i,matrix);timbers.setColorAt(i,color)})
 timbers.castShadow=timbers.receiveShadow=true
 group.add(timbers)
 return group
}
