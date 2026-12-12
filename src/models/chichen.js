import * as T from 'three'
import {random,quarry} from './masonry.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// El Castillo. See research/chichen.md. The weathering and disposition of
// individual stones are illustrative. Front is the principal, north stair.
export function build({mat}){
 const root=new T.Group(), rand=random(1520)
 const wall=quarry(root,mat('ashlar',0xffffff,4.6))
 const skin=quarry(root,mat('stone',0xffffff,1.47))
 const lime=0xdfd2b4,bright=0xefe2be,old=0xc2b59a,stained=0xbbb096
 function part(parent,geo,m,x,y,z){
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o
 }
 function box(parent,x,y,z,w,h,d,c=lime,round=0){
   return part(parent,round?new RoundedBoxGeometry(w,h,d,1,round):new T.BoxGeometry(w,h,d),mat('stone',c,round?.98:1.6),x,y,z)
 }
 // Tapered course around all four faces, including its exposed upper ledge.
 function course(q,y,top,r,t,col,ledge=0,cap=col){
   for(let i=0;i<4;i++){
     q.turn(i)
     q.tint(col,.93+rand()*.08,rand()*5,rand()*4)
     q.face([-r,y,r],[r,y,r],[t,top,t],[-t,top,t])
     if(ledge>0){
       q.tint(cap,.96,0,0)
       q.face([-t,top,t],[t,top,t],[t-ledge,top,t-ledge],[-t+ledge,top,t-ledge])
     }
   }
 }
 const rise=24/9,r0=27.75
 const bottom=i=>r0-2.29*i
 // Shallow inset panels in the battered face, lintel bands and weathered aprons.
 for(let i=0;i<9;i++){
   const y=i*rise,r=bottom(i),crown=r-.66
   course(wall,y,y+2.39,r,crown,stained)
   for(let j=0;j<4;j++){
     skin.turn(j);wall.turn(j)
     const z=t=>r-.66*(t/2.39)
     for(const sign of [1,-1]){
       const a=4.56,b=r-1.22,n=i===8?2:3
       for(let k=0;k<n;k++){
         const x0=sign*(a+k*(b-a)/n),x1=sign*(a+(k+1)*(b-a)/n-.22)
         const l=Math.min(x0,x1),right=Math.max(x0,x1)
         function panel(left,end,h0,h1){
           const z0=z(h0)+.085,z1=z(h1)+.085
           wall.tint(lime,.826+rand()*.057,rand()*5,rand()*4)
           wall.face([left,h0+y,z0],[end,h0+y,z0],[end,h1+y,z1],[left,h1+y,z1])
           skin.tint(old)
           skin.face([left,h1+y,z1],[end,h1+y,z1],[end,h1+y,z1-.1],[left,h1+y,z1-.1])
           skin.face([left,h0+y,z0-.1],[left,h0+y,z0],[left,h1+y,z1],[left,h1+y,z1-.1])
           skin.face([end,h0+y,z0],[end,h0+y,z0-.1],[end,h1+y,z1-.1],[end,h1+y,z1])
         }
         panel(l,right,.07,.47)
         panel(l,right,2,2.365)
         panel(l,l+.31,.47,2)
         panel(right-.31,right,.47,2)
       }
     }
   }
   course(skin,y+2.385,y+2.465,crown+.02,crown+.105,lime)
   course(wall,y+2.464,y+rise,crown+.105,crown+.1,old,i===8?crown+.1:1.8,bright)
 }
 // Four flights. Joint depths remain small compared with the riser. Treads
 // turn back into the face, avoiding gaps between individual battered tiers.
 const step=24/91,foot=32.05,head=9.22,run=(foot-head)/91,half=3.33,outer=4.54
 for(let j=0;j<4;j++){
   wall.turn(j);skin.turn(j)
   for(let s=0;s<91;s++){
     const z=foot-run*s,y=s*step,t=y+step,end=z-run
     wall.tint(stained,.75)
     wall.face([-half,y,z-.018],[half,y,z-.018],[half,t,z-.018],[-half,t,z-.018])
     wall.face([-half,t-.018,z],[half,t-.018,z],[half,t-.018,end-.02],[-half,t-.018,end-.02])
     const n=5+Math.floor(rand()*4)
     let a=-half
     for(let k=0;k<n;k++){
       const b=k===n-1?half:-half+(k+1+rand()*.46-.23)*2*half/n
       const zz=z+rand()*.024,tt=t-rand()*.017,cc=rand()*.024+.009
       skin.tint(rand()<.27?old:lime,.76+rand()*.29,rand()*1.5,rand())
       skin.face([a,y,zz],[b-.007,y,zz],[b-.007,tt-cc,zz],[a,tt-cc,zz])
       skin.face([a,tt-cc,zz],[b-.007,tt-cc,zz],[b-.007,tt,zz-cc],[a,tt,zz-cc])
       skin.face([a,tt,zz-cc],[b-.007,tt,zz-cc],[b-.007,tt,end-.023],[a,tt,end-.023])
       a=b
     }
   }
   for(const sign of [-1,1]){
     const l=sign===1?half:-outer,r=l+outer-half
     for(let k=0;k<32;k++){
       const t=k/32,v=(k+1)/32
       const y=t*24+.44,yy=v*24+.44,z=foot-t*(foot-head),zz=foot-v*(foot-head)
       const top=rand()*.015
       skin.tint(k%4===2?old:lime,.88+rand()*.14,rand()*3,rand())
       skin.face([l,y+top,z],[r,y+top,z],[r,yy+top,zz],[l,yy+top,zz])
       wall.tint(old,.9+rand()*.12,rand()*4,0)
       const near=Math.max(0,y-6.7),far=Math.max(0,yy-6.7)
       wall.face([l,near,z],[l,y,z],[l,yy,zz],[l,far,zz])
       wall.face([r,near,z],[r,far,zz],[r,yy,zz],[r,y,z])
       if(!k)skin.face([l,0,z],[r,0,z],[r,.45,z],[l,.45,z])
     }
     // landing where the stone balustrade meets the temple platform
     const side=new T.Group()
     side.rotation.y=j*Math.PI/2;root.add(side)
     box(side,sign*3.939,24.19,8.67,1.207,.4,1.12,old)
   }
 }
 wall.finish();skin.finish()
 const nearStone=mat('stone',lime,1.1)
 function carvedHead(x,y,z,scale,atFoot){
   const parent=new T.Group();root.add(parent)
   parent.position.set(x,y,z);parent.scale.setScalar(scale)
   function lump(w,h,d,X,Y,Z,colour){
      const o=part(parent,new T.SphereGeometry(1,14,9),mat('stone',colour,.7),X,Y,Z)
      o.scale.set(w,h,d)
      return o
   }
   // Separate jaw, recurved snout, cheek spirals, eyes, teeth and cleft tongue.
   box(parent,0,.11,.49,.676,.221,1.03,old,.087)
   const m=box(parent,0,.52,.495,.694,.327,.892,old,.087);m.rotation.x=-.25
   box(parent,0,.204,.361,.626,.188,.274,stained,.041)
   box(parent,0,.758,.774,.613,.128,.274,lime,.045).rotation.x=-.15
   box(parent,0,.168,.864,.544,.117,.354,stained,.025)
   const lip=box(parent,0,.386,.567,.709,.099,.816,lime,.036);lip.rotation.x=-.244
   box(parent,0,.141,1.157,.376,.15,.437,old,.06)
   for(const s of [-1,1]){
      lump(.069,.165,.195,.326*s,.53,.38,stained)
      lump(.052,.087,.103,.373*s,.532,.373,lime)
      lump(.078,.061,.095,.225*s,.726,.894,old)
      lump(.037,.021,.022,.221*s,.747,.975,0x655141)
      lump(.027,.046,.06,.399*s,.546,.394,0x725f49)
      lump(.018,.032,.036,.413*s,.561,.394,0x493a2b)
      const brow=box(parent,.361*s,.655,.36,.092,.065,.34,lime,.028)
      brow.rotation.x=.32
      for(let k=0;k<5;k++){
         const band=box(parent,s*.348,.577,.01-k*.099,.11,.39,.071,old,.022)
         band.rotation.x=.26
      }
      for(let k=0;k<3;k++)box(parent,.225*s,.301+k*.029,.49+k*.075,.104,.088,.082,lime,.021)
      const p=new T.Mesh(new T.TorusGeometry(.103,.028,5,17),nearStone)
      p.rotation.y=Math.PI/2;p.position.set(s*.335,.24,.26);parent.add(p)
      const fang=part(parent,new T.CylinderGeometry(.061,.016,.226,7),nearStone,s*.22,.363,.866)
      fang.rotation.x=.21
      if(atFoot)box(parent,s*.24,.2,-.16,.25,.376,.56,old,.042)
   }
 }
 for(const s of [-1,1])carvedHead(3.935*s,0,31.81,1.74,true)
 // The stepped temple plinth and door reveals. The north portico is deeper
 // than the single doorways of the three remaining faces.
 box(root,0,24.04,0,13.5,.10,12.39,old)
 box(root,0,24.12,0,13.34,.106,12.19,bright)
 for(let i=0;i<4;i++){
   const side=new T.Group()
   root.add(side);side.rotation.y=i*Math.PI/2
   const w=i%2?5.9:6.5,z=i%2?6.5:5.9,hole=i===0?2.99:1.115
   for(const sign of [-1,1]){
     const x=(w+hole)/2
     box(side,x*sign,25.58,z-.61,w-hole,2.85,1.18,stained)
     // Individual facing stones
     for(let row=0;row<6;row++){
       let start=hole
       const y0=24.17+row*.47
       while(start<w){
         const end=w-start<1.31?w:Math.min(w,start+.539+rand()*.502)
         const d=rand()*.046
         box(side,(start+end)*sign/2,y0+.235,z+.009+(row===0?.075:0)+d,
           end-start-.009,.461,.17,rand()<.21?old:lime)
         start=end
       }
     }
     box(side,(hole+.135)*sign,25.56,z-.45,.275,2.78,1.18,old)
   }
   if(i>0)box(side,0,25.5,z-2.9,5,2.84,.38,0x5d5143)
   box(side,0,27.121,z-.35,hole*2+.8,.307,1.13,0x63503b)
 }
 box(root,0,25.64,1.5,9.3,2.92,.73,0x82715c)
 box(root,0,25.62,1.93,2.34,2.87,.11,0x423a2e)
 for(const sign of [-1,1]){
   const x=1.025*sign
   for(let k=0;k<4;k++){
     part(root,new T.CylinderGeometry(.35,.35,.619,28),mat('stone',k===1?old:lime,.85),x,24.48+k*.625,5.41)
     for(let n=0;n<4;n++){
       const band=new T.Mesh(new T.TorusGeometry(.349,.012,4,26),nearStone)
       band.rotation.x=Math.PI/2;band.position.set(x,24.305+k*.625+n*.123,5.41);root.add(band)
     }
   }
   carvedHead(x,24.17,5.617,1,false)
   box(root,x,26.715,5.81,.778,.561,1.377,old,.112)
   for(let k=0;k<4;k++){
     const stone=box(root,x,26.819+k*.224,6.22+Math.sin(k*.45)*.424,.68-.051*k,.339,.47,lime,.082)
     stone.rotation.x=.28
   }
   for(let n=-2;n<3;n++)box(root,x+n*.101,27.647,6.65,.095,.46,.34,old,.025)
 }
 box(root,0,27.406,0,13.565,.52,12.312,old)
 box(root,0,27.706,0,13.821,.133,12.494,lime)
 box(root,0,28.441,0,13.238,1.349,11.926,stained)
 for(let i=0;i<4;i++){
   const side=new T.Group();side.rotation.y=i*Math.PI/2;root.add(side)
   const w=i%2?5.99:6.643,z=i%2?6.61:5.942
   for(let k=0;k<18;k++){
      const x=-w+(k+.5)*w/9
      for(let row=0;row<3;row++){
        box(side,x,28.002+row*.446,z+.021+rand()*.022,w/9-.011,.443,.105,rand()<.322?old:lime)
      }
      const edge=box(side,x*1.076,29.754,z+.375,w/9*1.076-.01,.511,.505,rand()<.6?old:lime)
      edge.rotation.x=.23
   }
   // Recess in the centre of the upper frieze
   box(side,0,28.384,z+.123,1.32,1.145,.119,old)
   for(const s of [-1,1]){
      box(side,s*.473,28.383,z+.207,.173,.939,.165,bright)
      box(side,0,28.377+s*.491,z+.224,1.117,.133,.18,bright)
   }
 }
 box(root,0,29.167,0,13.74,.167,12.311,bright)
 box(root,0,29.352,0,13.548,.216,12.263,old)
 box(root,0,29.686,0,13.912,.516,12.714,stained)
 return root
}
