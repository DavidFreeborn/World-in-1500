// A separate interpretive layer based on the exterior repair accounts
// of 1660, 1666 and 1673. Only the three entrances are illustrated.
import {atelier,PI,mix,sin,cos,sqrt,max} from './carving.js'

export function build({mat}){
 const {material,local,grid,finish}=atelier(mat,1673)
 const paint=material('fresco',1,{roughness:.96})(0xffffff)
 function field(x,w,bottom,top,image,mask=(x,t)=>mix(bottom,top,t),segments=1){
   const [left,y,width,height]=image
   const uv=paint.data.uv,start=uv.length
   grid(paint,segments,1,(u,v)=>{
     const a=x+(u-.5)*w
     return [a,mask(a,v),.034]
   },1,1)
   for(let i=0;i<=(segments+1)*2-1;i++){
     const u=i%(segments+1)/segments
     const v=(mask(x+(u-.5)*w,i>segments?1:0)-bottom)/(top-bottom)
     uv[start+2*i]=(left+width*u)/2048
     uv[start+2*i+1]=1-(y+height*(1-v))/2048
   }
 }
 // Roll the painted foliage around the actual convex profiles. Seat
 // both edges of each strip in the stone at the neighbouring quirk.
 function border(){
   const pattern=(n,r,map,count=1)=>grid(paint,n,r,map,count*234/2048,232/2048,1280/2048,1-1952/2048)
   const curve=[[.106,-.039],[.12,-.019],[.126,.016],[.143,.064],[.173,.1],
     [.21,.122],[.25,.129],[.29,.124],[.333,.1],[.368,.058],[.381,.014],[.381,-.018]]
   for(let i=0;i<4;i++){
     const R=.993+.392*i,D=-.784+.314*i
     const count=Math.round((R+.25)*PI/.488)
     for(let j=0;j<count;j++)pattern(12,curve.length-1,(u,v,b,a)=>{
       const [s,d]=curve[curve.length-1-a],t=PI*(u+j)/count
       return [(R+s)*cos(t),3.97+(R+s)*sin(t),D+d]
     })
     for(const k of [-1,1])for(let j=0;j<3;j++){
       const lo=j===0?1.604:2.638+.485*(j-1),h=j===0?.462:.485
       pattern(16,1,(u,v)=>{
         const a=(u-.5)*PI,q=u===0||u===1?.111:.125
         return [k*(R+.249)+q*sin(a),lo+v*h,D+q*cos(a)]
       })
     }
   }
 }
 function portal(south){
   border()
   // Trim to the actual outer roll. The lowest strips terminate either
   // side of the jambs. No overdraw on the door leaves.
   const low=2.282,high=7.54,rad=2.516
   const image=[14,950,1250,949]
   const u=x=>(x/7.04+.5)*image[2]+14
   const arch=(x,v)=>mix(3.97+sqrt(max(0,rad*rad-x*x)),high,v)
   field(0,2*rad,low,high,[u(-rad),950,u(rad)-u(-rad),949],arch,240)
   for(const k of [-1,1]){
     const from=k<0?-3.52:rad,to=k<0?-rad:3.52
     field(.5*(from+to),to-from,low,high,[u(from),950,u(to)-u(from),949])
   }
   if(!south)return
   // Six bishops occupy the blank arcades on either side of the light.
   const step=(8.5-1.83)/7,r=step*.327
   for(let i=0;i<6;i++){
     const x=(i-3+(i>=3?1:0))*step
     const arch=(X,t)=>mix(7.533,11.08+sqrt(max(0,r*r-(X-x)**2)),t)
     field(x,.831,7.533,11.08+r,[1280+124*i,1060,119,608],arch,44)
   }
   field(0,7.04,12.376,17.556,[14,14,1250,920],
     (x,v)=>mix(12.376,15.217+2.339*sqrt(max(0,1-(x/3.52)**2)),v),132)
 }
 local(0,4.25,0,12.75,()=>portal(true))
 local(PI,4.25,0,-12.75,()=>portal(false))
 local(-PI/2,-17,0,0,()=>{
   // Peter and Alexei, flanking the western approach.
   for(const k of [-1,1])field(3.041*k,.958,2.139,6.629,[k<0?1280:1640,16,350,1024])
 })
 return finish()
}
