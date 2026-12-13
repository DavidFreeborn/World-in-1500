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
 const ox=-7.29
 // Leave a genuine recess at each opening. A continuous sloping sheet
 // would cut through the lower half of the surviving entrance beams.
 const cuts=[[6,9,0,1.29,107.78],[17,29,ox,5.22,93.73]]
 function backing(i,j,r,R,L,U){
   const cut=!j&&cuts.find(([a,b])=>i>=a&&i<b)
   if(!cut)return face([-r,L,r],[r,L,r],[R,U,R],[-R,U,R])
   const [,,x,w,z]=cut,l=x-w,h=x+w
   face([-r,L,r],[l,L,r],[l,U,R],[-R,U,R])
   face([h,L,r],[r,L,r],[R,U,R],[h,U,R])
   face([l,L,z],[h,L,z],[h,U,z],[l,U,z])
   face([l,L,r],[l,L,z],[l,U,z],[l,U,R])
   face([h,L,z],[h,L,r],[h,U,R],[h,U,z])
 }
 // A continuous dark backing behind the joints, including the top course.
 for(let j=0;j<4;j++){
   q.turn(j)
   const a=112.9,b=a-slope*levels[202]
   q.tint(0x57432f)
   if(!j)for(let i=0;i<202;i++){
     const y=levels[i],Y=levels[i+1]
     backing(i,j,a-slope*y,a-slope*Y,y,Y)
   }
   else face([-a,0,a],[a,0,a],[b,levels[202],b],[-b,levels[202],b])
 }
 const hues=[0xd7bc9a,0xe7d2b6,0xcab295,0xebd1a8,0xe5cfaa,0xe0c5a6,0xe5c59c]
 // The summit exposes the whole bed of the last course. Recess its core
 // below the upper edges and lay individual blocks across it, including
 // the centre. A coplanar square here used to hide the tops of the stones.
 function summit(R,base,H){
   const r=random(135737),under=H-.34,m=R-.13
   q.turn(0);q.tint(0x8c7358)
   face([-m,under,m],[m,under,m],[m,under,-m],[-m,under,-m])
   for(let i=0;i<4;i++){
     q.turn(i)
     face([-m,base-.133,m],[m,base-.133,m],[m,under,m],[-m,under,m])
   }
   q.turn(0)
   const n=8,sz=2*R/n
   let z=R
   for(let j=0;j<n;j++){
     const Z=j===n-1?-R:R-sz*(j+1+.33*(r()-.5))
     const count=6+Math.floor(3*r())
     let x=-R
     for(let i=0;i<count;i++){
       const X=i===count-1?R:-R+2*R*(i+1+.57*(r()-.5))/count
       const top=H-.016-.101*r()-.085*r()**6,h=X-x,w=z-Z
       const center=[x+h*(.4+.2*r()),i===0&&j===0?H:top+.011,z-w*(.4+.2*r())]
       const color=hues[Math.floor(r()*hues.length)],tone=.806+.216*r()
       // Make small, unequal losses along each joint. An occasional
       // broken corner leaves a tapered gap almost down to the bedding.
       const loss=.04+.248*r()**2
       const border=[[.06,0],[.37,0],[.72,0],[.946,0],[1,.047],[1,.438],[1,.95],[.94,1],[.51,1],[.068,1],[0,.918],[0,.503]]
       const rings=border.map(([u,v])=>{
         const a=x+.012+u*(h-.024),b=z-.012-v*(w-.024)
         const e=loss*(.33+r()**2),drop=.033+.092*r()**2
         const ix=1-2*u,iz=2*v-1
         return [[a,base-.095,b],[a+(.013+.043*r())*ix,top-drop-.3*e,b+(.011+.044*r())*iz],
           [a+ix*(.035+.623*e),top-.183*e,b+iz*(.027+.512*e)]]
       })
       for(let k=0;k<rings.length;k++){
         const [a,b,c]=rings[k],[d,e,f]=rings[(k+1)%rings.length]
         q.tint(color,tone,r()*3,r()*3)
         face(a,d,e,b,.854);face(b,e,f,c,.968)
         face(c,f,center,null,.967+.043*r())
       }
       x=X
     }
     z=Z
   }
 }
 for(let i=0;i<203;i++){
   const bottom=levels[i],top=levels[i+1],h=top-bottom
   // Core inset from a theoretical casing line. Face edges recede unevenly.
   const R=115.17-slope*bottom-(i===0?.45:1.04),rise=R-slope*h
   if(i===202){summit(R,bottom,top);break}
   for(let j=0;j<4;j++){
     q.turn(j)
     q.tint(0x947553,.89,0,0)
     const m=R-.29
     // Leave the ledge under the stone tops rather than intersecting them.
     const bed=top-.098
     backing(i,j,m,m,i?bottom-.098:0,bed)
     const lip=rise-.45
     const slot=!j&&cuts.find(([a,b])=>i>=a-1&&i<b)
     if(slot){
       const [a,b,x,w,z]=slot
       face([-m,bed,m],[x-w,bed,m],[x-w,bed,lip],[-lip,bed,lip])
       face([x+w,bed,m],[m,bed,m],[lip,bed,lip],[x+w,bed,lip])
       if(i===a-1)face([x-w,bed,m],[x+w,bed,m],[x+w,bed,z],[x-w,bed,z])
       if(i===b-1)face([x-w,bed,z],[x+w,bed,z],[x+w,bed,lip],[x-w,bed,lip])
     }else face([-m,bed,m],[m,bed,m],[lip,bed,lip],[-lip,bed,lip])
     const color=hues[Math.floor(rand()*hues.length)]
     let start=-R
     while(start<R-.01){
       const width=1.08+rand()*1.12+Math.max(0,h-.72)*.7
       const end=R-start>width+.8?start+width:R
       const mid=(start+end)*.5
       const hollow=!j && ((i>=6 && i<9 && Math.abs(mid)<1.17) ||
         (i>=17 && i<29 && Math.abs(mid+7.29)<(i<25?4.53:4.42-(i-25)*.65)+rand()*.72))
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
 // The four inclined blocks have vertical meeting faces and sloping ends.
 // Petrie, section 34, gives lengths along each edge, angles and a depth
 // of about 33 inches. The two pairs lie almost in the same vertical plane.
 // Finger-width variations in the front relief break up the exposed edges.
 q.turn(0)
 const cut=random(5539)
 function slab(P,z,depth,c,chip=.104){
   const p=P.map(([x,y])=>[ox+x,y])
   if((p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0])<0)p.reverse()
   const project=(u,v)=>{
     const lerp=(a,b,f)=>a+(b-a)*f
     return [0,1].map(j=>lerp(lerp(p[0][j],p[1][j],u),lerp(p[3][j],p[2][j],u),v))
   }
   const n=8,rows=5,points=[]
   for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
     const edge=!j||j===rows||!i||i===n
     const a=project(i/n,j/rows),dist=edge?chip*(.29+1.35*cut()**2):0
     const x=a[0]+(cut()-.5)*dist,y=a[1]+(cut()-.5)*dist
     const f=z+chip*.66*(cut()-.5)+.92*chip*Math.sin(8*x+3*y)*.44-dist
     points.push([x,y,f])
   }
   const uv=cut()*3
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
     const a=j*(n+1)+i,b=a+n+1
     q.tint(c,.9+.14*cut(),uv+i*.392,j*.421)
     face(points[a],points[a+1],points[b+1],points[b])
   }
   const border=[]
   for(let i=0;i<n;i++)border.push(i)
   for(let j=0;j<rows;j++)border.push(j*(n+1)+n)
   for(let i=n;i>0;i--)border.push(rows*(n+1)+i)
   for(let j=rows;j>0;j--)border.push(j*(n+1))
   for(let k=0;k<border.length;k++){
     const A=points[border[k]],B=points[border[(k+1)%border.length]]
     face([A[0],A[1],z-depth],[B[0],B[1],z-depth],B,A,.875)
   }
 }
 for(const s of [-1,1]){
   const r=s===1?1:.97
   slab([[s*.025,19.32],[s*2.11*r,17.59],[s*3.27*r,19.344],[s*.026,22.01]],95.259,.838,0xbe976f,.111)
   slab([[s*.026,22.081],[s*3.25*r,19.403],[s*3.77*r,21.765],[s*.025,24.884]],95.154,.838,0xdbb991,.126)
   slab([[s*.564,16.173],[s*2.678,16.163],[s*2.663,17.529],[s*.564,17.493]],98.08,4.395,0xbf9f7d,.072)
   // Broken shoulders of the forward, largely missing, pairs.
   slab([[s*2.34,17.552],[s*3.666,16.487],[s*4.24,18.412],[s*3.292,19.129]],96.315,1.51,0xcfac7c,.137)
   slab([[s*2.696,16.204],[s*4.805,16.181],[s*4.759,18.701],[s*2.705,17.068]],98.418,3.539,0xc3a077,.148)
   slab([[s*3.252,19.35],[s*4.82,18.102],[s*4.874,20.989],[s*3.77,21.701]],95.536,1.201,0xcfa879,.113)
 }
 // Partial courses continue around and above the sockets of the inclined
 // stones. Their leading edges have broken away at different depths.
 const fill=random(92893)
 for(let i=24;i<29;i++){
   const y=levels[i],h=levels[i+1]-y
   const n=i===28?5:6,w=9.3/n
   for(let j=0;j<n;j++){
     const d=.877+.425*fill()
     block(ox+w*(j-(n-1)*.5),y+.498*h,93.58+.5*d,w-.028,h*.951,d,hues[(j+i)%7],.048*(fill()-.5))
   }
 }
 slab([[-2.592,17.525],[1.923,17.541],[1.873,18.732],[-2.625,18.426]],96.766,1.99,0xdbb88d,.094)
 slab([[-1.443,17.518],[1.264,17.523],[1.213,18.05],[-1.365,18.073]],98.001,1.41,0xc3a077,.08)
 slab([[-1.466,18.427],[1.4,18.418],[.346,19.003],[-.199,19.015]],95.15,1.299,0xac8861,.079)
 // The dark reveals are set back from the jambs of both entrances.
 block(ox,16.824,96.457,1.183,1.329,.143,0x39281b)
 block(.05,8.044,107.832,1.939,1.98,.142,0x25170d)
 for(const s of [-1,1]){
   for(let i=17;i<=28;i++){
     const y=levels[i],h=levels[i+1]-y
     const x=(i<25?4.379:4.234-(i-25)*.638)+cut()*.538
     const d=113.765-slope*y-94.1
     block(ox+s*x,y+h*.47,94.04+.5*d,1.134+cut()*.67,h*.98,d,hues[i%7],cut()*.141-.07)
   }
   for(let i=0;i<7;i++){
     const y=16.242+cut()*.234
     block(ox+s*(1.574+cut()*2.817),y,98.377+cut()*2.228,.45+cut()*.551,.225+cut()*.343,.58+cut()*.39,hues[i],cut()*.677-.346)
   }
 }
 q.finish()
 for(const sign of [-1,1]){
   for(let i=0;i<5;i++){
      block(sign*(.949+rand()*.28),7.26+i*.39,108.172-i*.092,.49+rand()*.35,.55,1.407,0xa18964,rand()*.57-.28)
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
