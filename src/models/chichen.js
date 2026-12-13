import * as T from 'three'
import {random,quarry} from './masonry.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// El Castillo. See research/chichen.md. The weathering and disposition of
// individual stones are illustrative. Front is the principal, north stair.
export function build({mat}){
 const root=new T.Group(), rand=random(1520)
 const wall=quarry(root,mat('ashlar',0xffffff,4.6))
 const skin=quarry(root,mat('stone',0xffffff,1.47))
 const lime=0xe3dbc5,bright=0xefe6ce,old=0xc8bfa8,stained=0xc8c0ae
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
     const radius=1.04
     function rim(d,h,i){
        const a=i*Math.PI/14,k=d-radius
        if(d<radius)return [0,h,0]
        if(i<0)return [-k,h,d]
        return [k+radius*Math.sin(a),h,k+radius*Math.cos(a)]
     }
     for(let i=-1;i<7;i++){
        q.tint(col,.915+rand()*.078,rand()*5,rand()*4)
        q.face(rim(r,y,i),rim(r,y,i+1),rim(t,top,i+1),rim(t,top,i))
        if(ledge>0){
           q.tint(cap,.96,0,0)
           q.face(rim(t,top,i),rim(t,top,i+1),rim(t-ledge,top,i+1),rim(t-ledge,top,i))
        }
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
 const stucco=mat('plaster',0xe2d3b8,1.28)
 const chalk=mat('plaster',0xeee2ce,1.18)
 function carvedHead(x,y,z,scale,atFoot){
   const parent=new T.Group();root.add(parent)
   parent.position.set(x,y,z);parent.scale.setScalar(scale)
   function lump(w,h,d,X,Y,Z,colour){
      const o=part(parent,new T.SphereGeometry(1,14,9),mat('stone',colour,.7),X,Y,Z)
      o.scale.set(w,h,d)
      return o
   }
   // Separate jaw, recurved snout, cheek spirals, eyes, teeth and tongue.
   box(parent,0,.11,.49,.676,.221,1.03,old,.087)
   const m=box(parent,0,.52,.495,.694,.327,.892,old,.087);m.rotation.x=-.25
   box(parent,0,.204,.361,.626,.188,.274,stained,.041)
   box(parent,0,.758,.774,.613,.128,.274,lime,.045).rotation.x=-.15
   box(parent,0,.168,.864,.544,.117,.354,stained,.025)
   const lip=box(parent,0,.386,.567,.709,.099,.816,lime,.036);lip.rotation.x=-.244
   box(parent,0,.141,1.094,.377,.152,.308,old,.043)
   for(const s of [-1,1]){
      const tip=box(parent,s*.093,.136,1.238,.178,.137,.258,lime,.045)
      tip.rotation.y=s*.087
      tip.rotation.x=.066
      lump(.069,.165,.195,.326*s,.53,.38,stained)
      lump(.052,.087,.103,.373*s,.532,.373,lime)
      lump(.078,.061,.095,.225*s,.726,.894,old)
      const rim=part(parent,new T.TorusGeometry(.053,.016,6,14),nearStone,.224*s,.724,.962)
      rim.rotation.x=-.244
      rim.scale.y=.816
      lump(.039,.032,.022,.224*s,.724,.968,0x655141)
      lump(.027,.046,.06,.399*s,.546,.394,0x725f49)
      lump(.018,.032,.036,.413*s,.561,.394,0x493a2b)
      const brow=box(parent,.361*s,.655,.36,.092,.065,.34,lime,.028)
      brow.rotation.x=.32
      for(let k=0;k<5;k++){
         const band=box(parent,s*.348,.577,.01-k*.099,.11,.39,.071,old,.022)
         band.rotation.x=.26
      }
      for(let k=0;k<3;k++)box(parent,.225*s,.301+k*.029,.49+k*.075,.104,.088,.082,lime,.021)
      const curl=[]
      for(let n=0;n<=24;n++){
        const a=.355*n-.956,r=.153-.0052*n
        curl.push(new T.Vector3(s*.349,.26+r*Math.cos(a),.252+r*Math.sin(a)))
      }
      part(parent,new T.TubeGeometry(new T.CatmullRomCurve3(curl),26,.023,6),nearStone,0,0,0)
      const fang=part(parent,new T.CylinderGeometry(.056,.013,.253,8),chalk,s*.22,.363,.866)
      fang.rotation.x=.246
      fang.rotation.z=s*.061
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
     box(side,(hole+.135)*sign,25.56,z-.45,.275,2.78,1.18,old).material=stucco
     const jamb=(hole+.17)*sign
     box(side,jamb,25.56,z+.14,.33,2.76,.096,old).material=chalk
     for(const u of [-1,1])box(side,jamb+.13*u,25.56,z+.201,.029,2.75,.026,old)
     for(let j=0;j<8;j++)box(side,jamb,24.28+j*.353,z+.204,.26,.026,.03,lime)
   }
   if(i>0)box(side,0,25.5,z-2.9,5,2.84,.38,0x5d5143)
   box(side,0,27.121,z-.35,hole*2+.8,.307,1.13,0x63503b).material=mat('wood',0x6a4934,1.87)
 }
 box(root,0,25.64,1.5,9.3,2.92,.73,0x82715c)
 box(root,0,25.62,1.93,2.34,2.87,.11,0x423a2e)
 for(const sign of [-1,1]){
   const x=1.025*sign
   for(let k=0;k<4;k++){
     part(root,new T.CylinderGeometry(.35,.35,.619,28),k===1?stucco:chalk,x,24.48+k*.625,5.41)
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
   // Overlapping scales on the rattle and the feathers that bridge its join
   // to the plumed tip. See McAvoy et al., figs. 5–6. The two capitals share
   // the reconstruction of the more complete western column.
   for(const s of [-1,1]){
     for(let j=0;j<3;j++){
       const f=box(root,x+s*(.354-j*.025),26.889+j*.21,6.222+j*.143,.076,.179,.514,lime,.033)
       f.rotation.x=-.493
       const o=part(root,new T.TorusGeometry(.067,.017,6,14),nearStone,x+s*(.389-j*.025),26.863+j*.21,6.269+j*.143)
       o.rotation.y=Math.PI/2
     }
   }
   for(let n=-2;n<=2;n++){
     const y=27.605-.027*Math.abs(n),u=x+n*.112
     box(root,u,y,6.622,.129,.521,.352,old,.032).rotation.z=-n*.082
     const quill=box(root,u,y+.049,6.801,.105,.453,.094,lime,.043)
     quill.rotation.z=-n*.091
     box(root,u,y+.041,6.849,.018,.376,.014,old,.005).rotation.z=-n*.091
   }
   for(let n=-1;n<=1;n++){
     const short=box(root,x+n*.152,27.424,6.841,.142,.258,.074,bright,.033)
     short.rotation.z=-n*.289
     short.rotation.x=-.203
   }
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
   // Curled stone crest ornaments. Five across each side follows the
   // elevation in González de la Mata et al., fig. 4. Survival is unknown.
   for(let j=-2;j<=2;j++){
     const x=j*w*.444
     const edge=box(side,x,30.065,z+.091,.87,.218,.5,stained,.024)
     box(side,x,30.24,z+.098,.706,.226,.42,old,.038)
     part(side,new T.CylinderGeometry(.359,.359,.39,24),stucco,x,30.5,z+.1).rotation.x=Math.PI/2
     const pts=[]
     for(let k=0;k<=29;k++){
       const a=k*.31,r=.306-k*.009
       pts.push(new T.Vector3(x+Math.cos(a)*r,30.5+Math.sin(a)*r,z+.316))
     }
     part(side,new T.TubeGeometry(new T.CatmullRomCurve3(pts),33,.039,5),nearStone,0,0,0)
   }
   // Recess in the centre of the upper frieze
   box(side,0,28.384,z+.123,1.32,1.145,.119,old)
   // Stylised relief above each portal. No claim of an exact copy.
   box(side,0,28.406,z+.226,.751,.68,.135,old,.048)
   for(const f of [-1,1]){
      box(side,f*.211,28.51,z+.337,.264,.17,.12,stained,.03)
      part(side,new T.TorusGeometry(.101,.037,7,17),nearStone,f*.207,28.529,z+.402)
      box(side,f*.201,28.695,z+.357,.322,.069,.125,bright).rotation.z=f*.16
      for(let k=0;k<4;k++)box(side,(k-1.5)*.116,28.156+f*.042,z+.334,.096,.072,.107,bright)
   }
   const nose=new T.CatmullRomCurve3([new T.Vector3(0,28.52,z+.32),new T.Vector3(0,28.432,z+.5),new T.Vector3(0,28.24,z+.552),new T.Vector3(0,28.183,z+.693)])
   part(side,new T.TubeGeometry(nose,12,.086,9),nearStone,0,0,0)
   for(const s of [-1,1]){
      box(side,s*.473,28.383,z+.207,.173,.939,.165,bright)
      box(side,0,28.377+s*.491,z+.224,1.117,.133,.18,bright)
   }
 }
 box(root,0,29.167,0,13.74,.167,12.311,bright)
 box(root,0,29.352,0,13.548,.216,12.263,old)
 box(root,0,29.686,0,13.912,.516,12.714,stained)
 // Match the extents of the temple roof in the published survey.
 for(const child of root.children){
   const bounds=new T.Box3().setFromObject(child)
   if(bounds.min.y<23.96||Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z),Math.abs(bounds.min.x),Math.abs(bounds.max.x))>8.2)continue
   child.position.x*=1.028;child.scale.x*=1.028
   child.position.z*=1.029;child.scale.z*=1.029
 }
 return root
}
