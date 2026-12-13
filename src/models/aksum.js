import * as T from 'three'
import {workshop,tau} from './workshop.js'
export function build({mat}){
 const {root,box,frame,cylinder,group,panel,rock,rand}=workshop(mat,1906)
 const face=0xb9a58d,lit=0xcbb7a3,shade=0x716055
 // A continuous core under low-relief carving. Scale every point of the
 // relief with its height at the end so that the edges taper together.
 box(root,0,9.555,0,2.49,19.11,1.032,face)
 const curve=[[1.245,0]]
 for(let j=0;j<=64;j++)curve.push([1.245*Math.cos(Math.PI*j/64),.5+.96*Math.sin(Math.PI*j/64)])
 panel(root,0,19.09,-.516,[...curve,[-1.245,0]],1.032,face,.014)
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
 boss(root,0,19.77,-.524,.46,.028,face)
 boss(root,0,19.77,.53,.394,.04,shade)
 for(let i=0;i<7;i++)boss(root,.27*Math.sin(tau*i/7),19.77+.27*Math.cos(tau*i/7),.554,.032,.014,0x312725)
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
