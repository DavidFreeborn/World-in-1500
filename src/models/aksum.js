import * as T from 'three'
import {workshop,tau} from './workshop.js'
export function build({mat}){
 const {root,box,frame,cylinder,group,mesh,rock}=workshop(mat,1906)
 const face=0xb9a58d,lit=0xcbb7a3,shade=0x716055
 // A continuous core under low-relief carving. Scale every point of the
 // relief with its height at the end so that the edges taper together.
 box(root,0,9.555,0,2.49,19.11,1.032,face)
 // Carry the rounded outline through the full thickness of the stone.
 // A single bored blank takes both shallow recessed fields, keeping
 // their rims and sockets integral with the face of the crown.
 const crown=new T.Shape()
 crown.moveTo(-1.232,0)
 crown.lineTo(1.232,0)
 crown.lineTo(1.232,.511)
 for(let j=1;j<=96;j++){
   const a=Math.PI*j/96
   crown.lineTo(1.232*Math.cos(a),.511+.956*Math.sin(a))
 }
 crown.closePath()
 const yc=19.795,scale=1/(1-.224*yc/20.57)
 const opening=new T.Path()
 opening.absellipse(0,yc-19.09,.414*scale,.414,0,tau,true)
 crown.holes.push(opening)
 mesh(root,new T.ExtrudeGeometry(crown,{steps:1,depth:1.006,curveSegments:48,
   bevelSize:.013,bevelThickness:.013,bevelSegments:4}),rock(face),0,19.09,-.503)
 for(const side of [-1,1]){
   const back=side<0
   const g=group(root,back?tau*.5:0)
   const ring=(x,y,section,c,n=96)=>{
     const points=section.map(p=>new T.Vector2(...p))
     const b=mesh(g,new T.LatheGeometry(points,n),rock(c),x,y,0)
     b.scale.x=scale
     b.rotation.x=tau/4
   }
   ring(0,yc,[[.433,.503],[.411,.505],[.397,.498],[.389,.485],[.374,.476],[.361,.466]],0xbba891)
   const field=new T.Shape()
   field.absellipse(0,0,.37*scale,.37,0,tau,false)
   if(!back)for(let i=0;i<7;i++){
     const x=.274*scale*Math.sin(tau*i/7),y=.274*Math.cos(tau*i/7)
     const hole=new T.Path()
     hole.absellipse(x,y,.031*scale,.031,0,tau,true)
     field.holes.push(hole)
     ring(x,y+yc,[[.033,.475],[.027,.462],[.023,.448],[.021,.419],[0,.414]],0x5d5046,20)
   }
   mesh(g,new T.ShapeGeometry(field,48),rock(back?0xb7a590:0xa1907b),0,yc,.471)
 }
 function boss(g,x,y,z,r,d,c=lit){
   const b=cylinder(g,x,y,z,r,d,rock(c),32,r*.92)
   b.rotation.x=tau/4
 }
 for(const k of [-1,0,1]){
   const g=group(root,k*tau/4)
   const w=k?1.139:2.608,z=k?1.241:.516
   for(let sign of [-1,1])box(g,sign*(w*.5-.066),9.57,z,.124,19.08,.084,face)
   function lintel(y,h,studs){
     box(g,0,y,z,w,h,.096,lit)
     for(let sign of [-1,1])box(g,0,y+sign*(h*.5-.026),z+.039,w,.05,.05,face)
     if(studs)for(let i=0;i<studs;i++)boss(g,((i+.5)/studs-.5)*(w-.156),y,z+.057,.073,.049)
   }
   for(let y of [.2,.49,3.35,3.66])lintel(y,.243,y===.49||y===3.35?(k?3:8):0)
   if(!k){
     // A door cut into the same monolith, with no open passage.
     frame(g,0,1.901,z+.03,1.73,2.51,.19,.109,lit)
     frame(g,0,1.9,z+.012,1.33,2.11,.071,.059,shade)
     box(g,0,1.9,z+.015,1.17,1.95,.038,0x98816b)
     for(let x of [-.97,.97])for(let y of [.84,2.983])box(g,x,y,z+.061,.367,.34,.103,lit)
     box(g,.424,1.83,z+.048,.23,.44,.08,lit)
     boss(g,.43,1.84,z+.096,.057,.064,shade)
   }
   for(let i=0;i<9;i++){
     const y=3.84+(i+.5)*1.689
     lintel(y+.64,.26,k?3:8)
     lintel(y+.423,.107)
     const n=k?1:3
     for(let j=0;j<n;j++){
       const x=(j-(n-1)/2)*.77
       const pane=k?.674:.619
       frame(g,x,y-.176,z+.039,pane,1.054,.099,.087,lit)
       box(g,x,y-.177,z+.013,pane-.21,.841,.041,shade)
       for(let sign of [-1,1]){
         box(g,x+sign*.106,y-.18,z+.042,.038,.839,.041,face)
         for(let y0 of [y+.275,y-.62])box(g,x+sign*pane*.456,y0,z+.073,.145,.14,.06,lit)
       }
       box(g,x,y-.13,z+.047,pane-.152,.078,.048,face)
     }
   }
   lintel(19.027,.194)
 }
 root.updateMatrixWorld(true)
 root.traverse(m=>{
   if(!m.isMesh)return
   const geo=m.geometry=m.geometry.clone().applyMatrix4(m.matrixWorld)
   const v=geo.attributes.position
   for(let i=0;i<v.count;i++){
     const x=v.getX(i),z=v.getZ(i),y=v.getY(i),t=y/20.57
     const wear=.0016*(Math.sin(x*86+z*4)+Math.cos(y*74+x*139))
     v.setXYZ(i,x*(1-.224*t)+wear,y,z*(1-.154*t)+wear)
   }
   m.matrixAutoUpdate=false;m.matrix.copy(m.parent.matrixWorld).invert()
 })
 return root
}
