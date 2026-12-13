import * as T from 'three'
import {random,quarry} from './masonry.js'

// A roof hypothesis after Carazas Aedo and Rivero Olmos. The south
// entrance is +Z. The 92.2 by 25.4 m dimensions refer to the walls.
export function build({mat}){
 const root=new T.Group(),rand=random(15829)
 const q=quarry(root,mat('stone',0xffffff,2.26))
 const mud=quarry(root,mat('plaster',0xffffff,1.88))
 const straw=quarry(root,mat('wood',0xffffff,1.91))
 const volcanic=[0x756660,0x92847b,0x80726a,0x837975,0x887d76,0x877468,0x746960]
 const stalks=[0xc59b55,0xddb36a,0xb68c50,0xcda968,0xd4ad66,0xc79f57,0xc49b5d]
 const pick=a=>a[Math.floor(rand()*a.length)]
 const earth=0xc08553,ash=0x72645b,brick=0xad4e32,clay=0xd39563
 function mesh(g,x,y,z,k,c){
   const o=new T.Mesh(g,mat(k,c,2.26))
   o.position.set(x,y,z);root.add(o)
   return o
 }
 const box=(x,y,z,w,h,d,c=ash,k='stone')=>mesh(new T.BoxGeometry(w,h,d),x,y,z,k,c)
 function beam(a,b,r,c=0x926039,n=9){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().lerp(B,.5)
   const g=new T.CylinderGeometry(r*.94,r,A.distanceTo(B),n)
   const uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6.245*r,uv.getY(i)*A.distanceTo(B))
   mesh(g,...mid.toArray(),'wood',c).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())
 }
 // Cross-sections for tapering jambs, the gable and the spine. The same
 // outlines generate the faces and their cut stone veneer.
 function prism(p,l,r,L,R,y,Y,z,Z,c){
   const a=[[l,y,z],[r,y,z],[R,Y,z],[L,Y,z]],b=a.map(([x,h])=>[x,h,Z])
   p.tint(c,1,rand(),rand())
   p.face(...a)
   p.face(...b.reverse());b.reverse()
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     p.face(b[i],b[j],a[j],a[i],i===2?1:.79)
   }
 }
 function masonry(l,r,L,R,y,Y,z,n){
   if(r-l<.2)return
   const mix=(a,b,t)=>a+t*(b-a)
   let low=y
   for(let j=0;j<n;j++){
     const high=j===n-1?Y:y+(j+1+.175*(rand()-.5))*(Y-y)/n
     const a=(low-y)/(Y-y),b=(high-y)/(Y-y)
     const u=mix(l,L,a),U=mix(l,L,b),v=mix(r,R,a),V=mix(r,R,b)
     const count=Math.max(1,Math.round((v-u)/(.68+.34*rand())))
     let x=u,X=U
     for(let i=0;i<count;i++){
       const f=i===count-1?1:(i+1+.52*(rand()-.5))/count
       const s=mix(u,v,f),S=mix(U,V,i===count-1?f:f+.21*(rand()-.5)/count)
       const d=.022+.016*rand(),t=z+.049+.022*rand()
       const back=[[x,low,z],[s,low,z],[S,high,z],[X,high,z]]
       const front=[[x+d,low+d,t],[s-d,low+d,t],[S-d,high-d,t],[X+d,high-d,t]]
       q.tint(pick(volcanic),.95+.115*rand(),3*rand(),3*rand())
       q.face(...front)
       for(let k=0;k<4;k++){
         const k1=(k+1)%4
         q.face(back[k],back[k1],front[k1],front[k],k===2?.944:.745)
       }
       x=s;X=S
     }
     low=high
   }
 }
 function faced(l,r,L,R,y,Y,z,Z,n){
   prism(q,l,r,L,R,y,Y,z,Z,ash)
   masonry(l,r,L,R,y,Y,z-.005,n)
 }
 // Three zones across each half of the gable. The entrance narrows twice,
 // first at the outer return, then at the inner jamb. The upper windows
 // open fully through the adobe.
 for(const side of [0,2]){
   q.turn(side);mud.turn(side)
   const sign=side===0?1:-1
   for(const s of [-1,1]){
     const x=6.21*s
     const left=s===1?0:-12.68,right=s===1?12.68:0
     for(const [w,W,z,Z,h] of [[1.856,1.58,46.065,45.548,3],[1.366,1.103,45.548,44.31,2.82]]){
       faced(left,x-w,left,x-W,0,h,z,Z,6)
       faced(x+w,right,x+W,right,0,h,z,Z,6)
       if(h<3)prism(q,x-W,x+W,x-W,x+W,h,3,z,Z,ash)
     }
     faced(x-2.12,x+2.12,x-2.12,x+2.12,3,3.411,46.068,44.32,1)
     for(const a of [-1,1]){
       const start=a===1?1.434:1.9
       const X=x+a*start
       prism(q,X-.104,X+.104,X-.104,X+.104,2.998,3.391,46.107,45.78,0x8c7970)
     }
     if(!side)box(s*12.08,1.5,0,1.104,3,88.64)
     // A restrained stepped red border, taking its colour and motif from
     // the excavation account. Its exact shape and position are unknown.
     for(let i=0;i<10;i++){
       const h=3.241+i*.19,u=12.2-.253*i
       const a=s*(u-.465),b=s*u
       prism(mud,Math.min(a,b),Math.max(a,b),Math.min(a,b),Math.max(a,b),h,h+.191,46.087,46.032,brick)
     }
     const X=3.495*s
     const l=s===1?0:-8.91,r=s===1?8.91:0,L=s===1?0:-6.37,R=s===1?6.37:0
     prism(mud,l,X-.654,L,X-.491,5.672,7.619,46.046,44.31,earth)
     prism(mud,X+.654,r,X+.491,R,5.672,7.619,46.046,44.31,earth)
     prism(mud,X-.78,X+.78,X-.78,X+.78,5.524,5.673,46.075,44.255,brick)
     prism(mud,X-.76,X+.76,X-.76,X+.76,7.616,7.843,46.075,44.255,brick)
     for(const k of [-1,1]){
       const u=X+k*.728,v=X+k*.572
       prism(mud,u-.075,u+.075,v-.075,v+.075,5.67,7.62,46.078,46.027,brick)
     }
     for(let i=0;i<4;i++){
       const w=4.675-.566*i,h=8.497+.432*i
       const a=s*(w-.98),b=s*w
       prism(mud,Math.min(a,b),Math.max(a,b),Math.min(a,b),Math.max(a,b),h,h+.433,46.078,46.022,brick)
     }
     for(const x of [2.931,9.371,10.814]){
       beam([s*x,2.813,45.986*sign],[s*x,2.813,46.279*sign],.099,0x886046)
     }
   }
   prism(mud,-12.413,12.413,-8.91,8.91,2.999,5.672,46.046,44.31,earth)
   prism(mud,-6.37,6.37,-.14,.14,7.619,12.544,46.046,44.31,earth)
   prism(mud,-9.66,9.66,-9.66,9.66,4.965,5.215,46.074,46.01,brick)
   prism(mud,-9.423,9.423,-9.423,9.423,5.314,5.378,46.073,46.012,brick)
 }
 for(const side of [1,3]){
   q.turn(side)
   masonry(-44.334,44.334,-44.334,44.334,0,3,12.618,7)
   // The central wall faces each row of columns. Openings are centred
   // between them, with small windows in the broad piers.
   mud.turn(side)
   for(let i=-5;i<=5;i++){
     const u=i*8.29
     const l=i===-5?-44.34:u-3.055,r=i===5?44.34:u+3.055
     const L=i===-5?l:l-.131,R=i===5?r:r+.131
     faced(l,r,L,R,0,.962,.798,-.006,2)
     faced(L,u-.419,L-.047,u-.334,.962,1.969,.797,-.006,2)
     faced(u+.419,R,u+.334,R+.047,.962,1.969,.797,-.006,2)
     faced(L-.047,R+.047,L-.099,R+.099,1.969,2.801,.795,-.006,2)
     prism(mud,L-.099,R+.099,L-.255,R+.255,2.8,6.21,.783,-.008,clay)
   }
   for(let i=0;i<10;i++){
     const x=(i-4.5)*8.29
     for(const [y,Y,w,W] of [[6.603,7.691,.456,.385],[8.987,10.972,.819,.681]]){
       prism(mud,x-4.148,x-w,x-4.148,x-W,y,Y,.664,-.02,earth)
       prism(mud,x+w,x+4.148,x+W,x+4.148,y,Y,.664,-.02,earth)
     }
     if(side===1)box(0,6.086,x,1.593,.286,2.081,0x76523a,'wood')
   }
   for(const s of [-1,1])prism(mud,42.878*s-1.451,42.878*s+1.451,42.878*s-1.451,42.878*s+1.451,6.194,11.04,.664,-.01,clay)
   for(const [y,Y] of [[6.19,6.604],[7.69,8.989],[10.971,12.526]]){
     prism(mud,-44.33,44.33,-44.33,44.33,y,Y,y<8?.655:.596,-.006,earth)
   }
   prism(mud,-44.33,44.33,-44.33,44.33,8.031,8.297,.689,.644,brick)
   prism(mud,-44.33,44.33,-44.33,44.33,8.458,8.553,.69,.644,brick)
 }
 box(0,.018,0,24.95,.058,91.947,0xaf8662,'plaster')
 q.finish();mud.finish()
 // Stone drums carry narrower shafts of sun-dried brick. Two roof frames
 // per intercolumniation follow the second proposal in figure 99.
 const pitch=.773,alpha=Math.atan(pitch),height=x=>12.547-Math.abs(x)*pitch
 for(const s of [-1,1]){
   const x=s*6.202
   for(let j=-5;j<=5;j++){
     const z=8.29*j
     for(let i=0;i<6;i++){
       const n=7+(i%2)
       for(let k=0;k<n;k++){
         const u=i*.387+2*Math.PI*k/n
         const a=2*Math.PI/n-.008,r=.856-i*.017
         const g=new T.CylinderGeometry(r-.017,r,.495,6,1,false,u,a)
         mesh(g,x,.25+i*.5,z,'stone',pick(volcanic))
       }
     }
     const h=height(x)-.135
     const g=new T.CylinderGeometry(.592,.75,h-3,30)
     mesh(g,x,(h+3)/2,z,'plaster',earth)
     mesh(new T.CylinderGeometry(.612,.618,.217,30),x,6.834,z,'plaster',brick)
   }
   beam([x,height(x)-.15,-46.01],[x,height(x)-.15,46.01],.179)
   for(let i=-11;i<=11;i++){
     const z=4.145*i
     beam([0,12.65,z],[13.952*s,1.89,z],.136)
     if(i%2===0)beam([.2*s,6.549,z],[x,6.549,z],.116)
   }
   for(let i=0;i<=12;i++){
     const u=.317+1.085*i
     beam([u*s,height(u)+.241,-46.998],[u*s,height(u)+.241,46.998],.083)
   }
   const run=13.924
   box(s*run/2,height(run/2)+.443,0,run/Math.cos(alpha),.304,94.046,0x866037,'wood').rotation.z=-s*alpha
   // Each clump of straw lies over the heads of the next course. The
   // offset ridges continue down to rough tips at the eaves. The bundle
   // widths and the positions of the cut ends vary along the roof.
   const pt=(u,z,h)=>[s*u,height(u)+h,z]
   function sheet(a,b,c,d,t){
     if(s===1)straw.face(a,d,c,b,t)
     else straw.face(a,b,c,d,t)
   }
   for(let row=0;row<17;row++){
     const a=run*row/17,b=a+run/17
     const n=280
     let z=-47.055
     for(let j=0;j<n;j++){
       const end=j===n-1?47.055:-47.055+(j+1+.42*(rand()-.5))*94.11/n
       const col=pick(stalks),m=.697+.052*rand()+.024*Math.sin(z*3)
       let P,Q,F
       for(let i=0;i<=7;i++){
         const w=z+(end-z)*i/7
         const u=b+.143+rand()*(row===16?.218:.086)
         const h=m+.039*Math.sin(i*Math.PI/7)+.022*rand()
         const p=pt(a-.068,w,.552),e=pt(u,w,h),f=pt(u,w,row===16?.26+rand()*.135:.554)
         if(i){
           straw.tint(col,.74+.36*rand(),rand(),rand())
           sheet(P,Q,e,p,1)
           sheet(Q,F,f,e,.643)
         }
         if(j===0&&i===0||j===n-1&&i===7){
           straw.tint(col,.926,rand(),rand())
           const d=pt(a-.064,w,.278)
           if(j===0)sheet(p,d,f,e,.827)
           else sheet(p,e,f,d,.827)
         }
         P=p;Q=e;F=f
       }
       z=end
     }
   }
   straw.finish()
 }
 // Bound ridge. Short sections keep the crest from reading as a single
 // machined cylinder at close range.
 for(let i=0;i<191;i++){
   const a=-47.06+i*94.12/191
   beam([0,13.15,a],[0,13.15,a+.515],.296+.034*rand(),pick(stalks),12)
   if(i%3===0)beam([0,13.15,a+.047],[0,13.15,a+.121],.349,0x9e743c,14)
 }
 return root
}
