import * as T from 'three'
import {levels} from '../data/courses.js'
import {random,quarry} from './masonry.js'
// Profile from Petrie's NE course levels. Block divisions, chips, displaced stones
// and the local disturbance around both north-face openings are illustrative.
export function build({mat}){
 const group=new T.Group(), rand=random(2589),wear=random(4080)
 const stone=mat('stone',0xffffff,2.18)
 const q=quarry(group,stone),{face}=q
 const slope=115.17/146.59
 // A continuous dark backing behind the joints, including the top course.
 for(let j=0;j<4;j++){
   q.turn(j)
   const a=112.9,b=a-slope*levels.at(-1)
   q.tint(0x57432f)
   face([-a,0,a],[a,0,a],[b,levels.at(-1),b],[-b,levels.at(-1),b])
 }
 const hues=[0xd7bc9a,0xe7d2b6,0xcab295,0xebd1a8,0xe5cfaa,0xe0c5a6,0xe5c59c]
 for(let i=0;i<203;i++){
   const bottom=levels[i],top=levels[i+1],h=top-bottom
   // Core inset from a theoretical casing line. Face edges recede unevenly.
   const R=115.17-slope*bottom-(i===0?.45:1.04),rise=R-slope*h
   for(let j=0;j<4;j++){
     q.turn(j)
     q.tint(0x947553,.89,0,0)
     const m=R-.29
     face([-m,bottom,m],[m,bottom,m],[m,top,m],[-m,top,m])
     const lip=i===202?0:rise-.45
     face([-m,top,m],[m,top,m],[lip,top,lip],[-lip,top,lip])
     const color=hues[Math.floor(rand()*hues.length)]
     let start=-R
     while(start<R-.01){
       const width=1.08+rand()*1.12+Math.max(0,h-.72)*.7
       const end=R-start>width+.8?start+width:R
       const mid=(start+end)*.5
       const hollow=!j && ((i>=6 && i<9 && Math.abs(mid)<1.17) ||
         (i>=17 && i<28 && Math.abs(mid+7.29)<(i<23?4.53:4.12-(i-23)*.56)+rand()*.72))
       if(!hollow){
         const edge=i<9||rand()<Math.max(.03,(27-i)*.043)
         const r=R-.015-rand()**3*.24
         const y=bottom+rand()*.013
         const z=top-rand()*.037
         const l=start+.005+rand()*.013,x=end-.005-rand()*.014
         const chip=edge?.03+rand()**2*.247:.006+rand()*.072
         const cut=edge?.063+rand()*.174:.019+rand()*.054
         const A=[l,y,r],B=[x,y,r+rand()*.067]
         const C=[x-rand()*.038,z-chip*.7,r-cut*.36],D=[l+rand()*.04,z-chip,r-rand()*.04]
         const E=[x-cut*.25,z,r-cut],F=[l+cut*.16,z,r-cut*1.16]
         const back=rise-.48
         const rearRight=[Math.min(x,R-.01),z,back],rearLeft=[Math.max(l,-R+.01),z,back]
         q.tint(rand()<.68?color:hues[Math.floor(rand()*hues.length)],.78+rand()*.34,rand()*2,rand()*2)
         if(edge){
           const c=[mid,z-chip*.65-rand()*.082,r+.014]
           const d=[mid-.18,z+.006,r-cut*1.25]
           const e=[mid,y+rand()*.04,r+.03]
           if(i<2||rand()<(19-i)*.052){
             const left=[l+.059*rand(),y+h*.45,r+.065*rand()]
             const right=[x-.05*rand(),y+h*.59,r+.069*rand()]
             const belly=[mid+.19*(rand()-.5),y+h*.51,r+.028+rand()*.062]
             C[0]-=rand()**2*.124;D[0]+=rand()**2*.132
             A[0]+=rand()**2*.057;B[0]-=rand()**2*.061
             A[1]+=rand()**2*.082;B[1]+=rand()**2*.08
             const weathered=i<6||i<18&&Math.abs(mid)<23
             const damage=wear()**1.67
             c[1]-=wear()*.103*damage
             C[1]-=.167*damage;D[1]-=.14*wear()
             right[2]+=(.5-wear())*.09;left[2]+=(.5-wear())*.09
             belly[2]+=(wear()-.33)*.091
             A[0]+=wear()**3*.12;B[0]-=wear()**3*.12
             if(weathered){
               q.patch([A,e,B,left,belly,right,D,c,C],Array.from({length:9},()=>wear()*.177-.11))
             }else{
               face(A,e,belly,left);face(e,B,right,belly)
               face(left,belly,c,D);face(belly,right,C,c)
             }
             face([l,y,back],A,left,[l,left[1],back],.76)
             face([l,left[1],back],left,D,rearLeft,.8)
             face(B,[x,y,back],[x,right[1],back],right,.79)
             face(right,[x,right[1],back],rearRight,C,.84)
           }else{
             face(A,e,c,D);face(e,B,C,c)
             face([l,y,back],A,D,rearLeft,.79)
             face(B,[x,y,back],rearRight,C,.83)
           }
           face(D,c,d,F);face(c,C,E,d)
           face(F,d,[mid,z,back],rearLeft);face(d,E,rearRight,[mid,z,back])
         }else{
           face(A,B,C,D)
           face(D,C,E,F)
           face(F,E,rearRight,rearLeft)
         }
       }
       start=end
     }
   }
   if(i%22===21)q.finish()
 }
 q.finish()
 function block(x,y,z,w,h,d,col,roll=0){
   const stone=new T.Mesh(new T.BoxGeometry(w,h,d),mat('stone',col,2.3))
   stone.rotation.z=roll;stone.position.set(x,y,z);group.add(stone)
 }
 // Paired relieving beams in the recessed head of the old entrance.
 const ox=-7.29
 for(let k=0;k<2;k++)for(const s of [-1,1]){
    block(ox+s*1.92,19.31+k*1.29,99.42-k*.85,4.46,1.13,2.85,0xe9c495,-s*.47)
 }
 for(const s of [-1,1]){
   block(ox+s*2.9,17.18,100.37,3.28,2.14,2.42,0xc79b6a)
   block(ox+s*2.85,16.09,101.22,3.34,.52,2.56,0xe8c397)
 }
 block(ox,17.53,100.98,1.5,1.5,.35,0x372519)
 block(.05,8.04,108.5,1.86,1.97,.33,0x22180f)
 for(const sign of [-1,1]){
   for(let i=0;i<5;i++){
      block(sign*(.91+rand()*.28),7.26+i*.39,108.83-i*.18,.49+rand()*.35,.55,.74,0xa18964,rand()*.57-.28)
   }
   for(let i=0;i<4;i++){
     block(ox+sign*(3.93-.33*i),19.3+.78*i,99.13-.52*i,1.13+rand()*.43,.85,1.34,0xb9a17d,rand()*.35-.14)
   }
 }
 // Low, discontinuous scatter at the foot. No claim to a 1500 debris survey.
 for(let i=0;i<440;i++){
   const j=i%4,theta=j*Math.PI/2
   const x=rand()*229-114,z=114.5+rand()**3*3.3
   const size=.16+(rand()**2)*.92
   const chunk=new T.Mesh(new T.DodecahedronGeometry(size,size>.37?1:0),mat('stone',hues[i%7]))
   const p=chunk.geometry.attributes.position
   // A continuous cut shared by neighbouring facets. The upper limit
   // exposes a flatter fracture plane on the larger fragments.
   const phase=i*2.399963
   for(let k=0;k<p.count;k++){
     const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
     const f=.92+.12*Math.sin(phase+x*9+y*3+z*6)+.075*Math.sin(x*26-y*15+z*21)
     const cut=size*(.58+.17*Math.cos(phase))+.18*x-.24*z
     p.setXYZ(k,f*x,Math.min(cut,y*f),z*f)
   }
   chunk.geometry.computeVertexNormals()
   chunk.position.set(x*Math.cos(theta)+z*Math.sin(theta),-.04,z*Math.cos(theta)-x*Math.sin(theta))
   chunk.scale.set(.83,.47,.67);chunk.rotation.set(rand(),rand(),rand()*.7);group.add(chunk)
 }
 return group
}
