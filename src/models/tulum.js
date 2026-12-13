import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {random,quarry} from './masonry.js'

// Structure 16, after the plans of Lothrop and Marquina. The west facade
// faces +Z. The south stair climbs from the right in the elevation.
export function build({mat}){
 const root=new T.Group(),rand=random(4027)
 const chalk=0xeee3c8,ivory=0xffebca,base=0xc9b898,dust=0xded1ad
 const iron=0x9f503c,red=0xbf7454,blue=0x487978,sky=0x75afab,ink=0x393432,gold=0xceab77
 const plaster=c=>mat('plaster',c,1.36)
 function add(p,g,c,x,y,z){
   const m=new T.Mesh(g,plaster(c))
   m.position.set(x,y,z);p.add(m);return m
 }
 function box(x,y,z,w,h,d,c=chalk,r=0,p=root){
   const g=r?new RoundedBoxGeometry(w,h,d,3,Math.min(r,w*.48,h*.48,d*.48)):new T.BoxGeometry(w,h,d)
   if(r){
     const uv=g.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.max(w,d),uv.getY(i)*Math.max(h,d))
   }
   return add(p,g,c,x,y,z)
 }
 function oval(p,x,y,z,w,h,d,c,a=0){
   const g=new T.SphereGeometry(1,w>.18?28:14,w>.18?20:10)
   const aPos=g.attributes.position
   for(let i=0;i<aPos.count;i++){
     let X=aPos.getX(i),Y=aPos.getY(i),Z=aPos.getZ(i)
     const k=.99+.026*Math.sin(14*X+17*Y+12*Z)
     aPos.setXYZ(i,X*k,Y*k,Z*k)
   }
   g.scale(w*.5,h*.5,d*.5)
   const m=add(p,g,c,x,y,z)
   m.rotation.z=a
   return m
 }
 const walls=quarry(root,plaster(0xffffff))
 // Walls have two distinct slopes on the upper temple. The upper part flares
 // outwards. Use a single continuous face at each change in slope.
 function tier(w,d,y,W,D,Y,x,z,c,opening=0){
   walls.tint(c,1,.3,1.2)
   const a=[[-1,1],[1,1],[1,-1],[-1,-1]]
   const lo=a.map(([u,v])=>[x+u*w/2,y,z+v*d/2]),hi=a.map(([u,v])=>[x+u*W/2,Y,z+v*D/2])
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     if(!i&&opening){
       for(const s of [-1,1]){
         const end=x+s*opening/2
         const A=[end,y,lo[0][2]],B=[end,Y,hi[0][2]]
         const C=[end,y,z+d/2-.88],E=[end,Y,z+d/2-.88]
         const k=s===1?1:0
         if(k){walls.face(A,lo[k],hi[k],B);walls.face(C,A,B,E)}
         else{walls.face(lo[k],A,B,hi[k]);walls.face(A,C,E,B)}
       }
     }else walls.face(lo[i],lo[j],hi[j],hi[i])
   }
   if(!opening)walls.face(...hi)
 }
 // A low plastered platform and the rear buttress with a small stepped
 // extension at its foot.
 box(.01,.175,0,9.15,.39,5.52,base,.055)
 box(0,.36,0,9.18,.09,5.56,dust,.025)
 box(-.78,1.42,-3.3,6.98,2.9,1.42,dust,.052)
 box(-.78,.32,-5.79,5.21,.68,3.81,base,.053)
 box(-.78,.69,-5.79,5.24,.1,3.83,dust,.027)
 for(let i=0;i<6;i++)box(-3.52-.265*i,.065*(6-i),-5.8,.31,.13*(6-i),3.15,dust,.025)
 // Gallery, blind north wall, three apertures on the south. Four round
 // columns flank the five openings. The lintel is set back from the bands.
 box(0,1.06,-2.41,8.68,1.36,.47)
 box(-4.16,1.08,.02,.43,1.43,4.91)
 for(const s of [-1,1])box(s*3.635,1.07,2.342,1.42,1.38,.58,chalk,.025)
 for(const z of [-1.98,-.7,.55,1.93])box(4.15,1.05,z,.49,1.31,.51,dust,.032)
 for(const x of [-1.97,-.72,.72,1.97]){
   const cylinder=new T.CylinderGeometry(.201,.228,1.157,35,9)
   const a=cylinder.attributes.position,uv=cylinder.attributes.uv
   for(let i=0;i<a.count;i++){
     const X=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.016*Math.sin(8*y+X*22+z*5)
     a.setXYZ(i,X*k,y,z*k);uv.setXY(i,uv.getX(i)*1.38+x,uv.getY(i)*1.16)
   }
   cylinder.computeVertexNormals()
   add(root,cylinder,ivory,x,.981,2.338)
   box(x,1.56,2.344,.632,.13,.596,dust,.021)
   box(x,1.625,2.344,.634,.035,.61,red,.009)
 }
 box(0,1.684,2.342,6.42,.173,.62,ivory,.021)
 box(4.147,1.716,.02,.55,.24,4.86,chalk,.021)
 // Original shrine. Wall and cornice heights from Fernández et al.
 for(const s of [-1,1])box(1.53*s,1.05,-.48,1.82,1.31,3.49,ink)
 box(0,1.43,-2.02,4.86,2.07,.4,ink)
 box(0,.99,1.077,.232,1.18,.41,dust,.018)
 box(0,1.627,1.088,1.296,.197,.41,blue)
 box(0,1.997,-.48,4.875,.61,3.49,ink)
 box(0,1.774,-.48,4.97,.14,3.57,sky)
 box(0,2.219,-.48,4.97,.13,3.57,sky)
 // The two chevron bands are a recognisable part of the original mural.
 // Keep the field dark instead of substituting newly invented writing.
 for(const y of [1.776,2.221]){
   for(let i=-18;i<=18;i++){
     const x=i*.13
     if(i%6===0){
       oval(root,x,y,1.316,.107,.111,.018,blue)
       oval(root,x,y,1.325,.066,.065,.011,chalk)
     }else for(const s of [-1,1]){
       box(x,y+s*.027,1.313,.09,.026,.013,ink).rotation.z=s*(x<0?1:-1)*.664
     }
   }
 }
 for(const s of [-1,1]){
   for(const y of [.49,.56,1.06,1.56,1.629,1.89,2.105])
     box(s*1.529,y,1.274,1.758,.024,.018,sky)
   for(const x of [.682,2.322,2.393])box(x*s,1.064,1.278,.022,1.22,.017,blue)
   // Corbel the hidden ceilings over the passages.
   for(let i=0;i<5;i++){
     box(s*(4.09-i*.096),1.808+i*.145,0,.64,.158,4.55,dust)
     box(s*(2.385+i*.094),2.333+i*.093,-.454,.41,.12,3.5,base)
   }
 }
 box(0,2.315,2.065,7.91,.473,.78,dust)
 box(0,2.715,0,8.69,.551,5.124,dust,.01)
 // Divide both bands at each of the niches, leaving real recesses.
 function band(y,h,d,c,broken=true){
   const z=2.55+d
   if(!broken)box(0,y,z,8.83+2*d,h,.302,c,.021)
   else for(const [l,r] of [[-4.385-d,-2.946],[-2.107,-.404],[.404,2.107],[2.946,4.385+d]])
     box((l+r)*.5,y,z,r-l,h,.378,c,.016)
   for(const s of [-1,1])box((4.188+d)*s,y,0,.404,h,5.157+.98*d,c,.016)
   box(.02,y,-2.477-d,8.73+2*d,h,.313,c,.017)
 }
 band(1.897,.278,-.024,dust,false)
 band(2.039,.122,.093,ivory)
 band(2.115,.046,.063,iron)
 band(2.252,.285,-.029,chalk)
 band(2.439,.132,.104,ivory)
 band(2.534,.055,.074,red)
 band(2.727,.388,.009,chalk)
 band(2.938,.087,.103,base,false)
 box(0,2.994,.01,9.055,.107,5.486,chalk,.022)
 // South stair. The two low ribs continue beneath its treads.
 for(const z of [-.87,.58])box(5.25,.374,z,1.63,.74,.399,base,.016)
 for(let i=0;i<10;i++){
   const top=.284*(i+1)+.2
   const x=6.856-i*.257
   box(x,top*.5-.01,-.12,.273,top+.018,1.93,dust,.009)
   box(x+.012,top-.043,-.12,.298,.088,1.97,ivory,.013)
 }
 box(5.68,.106,-.12,2.976,.233,2.137,base,.024)
 // Elevated temple. A deep doorway opens into a shadowed vaulted room.
 tier(6.02,3.75,3.032,5.63,3.49,3.713,.101,-.254,dust,1.167)
 tier(5.63,3.49,3.713,5.89,3.66,4.53,.101,-.254,chalk,1.167)
 box(.101,3.789,-1.115,4.156,1.539,.098,0x746249)
 for(const s of [-1,1]){
   box(.101+s*.64,3.794,1.577,.146,1.54,.253,ivory,.019)
   box(.101+s*1.38,3.77,-.452,.674,1.53,2.718,base)
   box(.101+s*.559,3.805,1.561,.036,1.54,.287,iron,.008)
 }
 box(.101,4.566,1.617,2.009,.175,.356,ivory,.019)
 box(.101,4.636,1.742,2.017,.061,.123,red,.01)
 box(.101,4.88,-.254,5.904,.717,3.66,dust,.017)
 tier(5.84,3.68,4.765,6.049,3.835,6.034,.101,-.254,chalk)
 for(const y of [4.809,5.423]){
   box(.101,y,-.254,6.24,.154,4.14,ivory,.025)
   box(.101,y-.099,-.254,6.134,.046,4.012,iron,.008)
 }
 box(.101,6.026,-.254,6.079,.09,3.893,dust,.013)
 // Deep-set top field, with the extent of surviving decoration left open.
 box(.089,5.443,1.832,.783,1.029,.167,base,.019)
 for(const s of [-1,1])box(.089+s*.427,5.443,1.857,.117,1.061,.302,chalk,.02)
 box(.089,5.99,1.86,.948,.1,.312,chalk,.014)
 function rosette(x,y,z,s){
   for(let j=0;j<6;j++){
     const a=j*Math.PI/3
     oval(root,x+s*Math.sin(a),y+s*Math.cos(a),z,s,s*1.38,s*.86,dust,-a)
   }
   oval(root,x,y,z+.017,s*1.12,s*1.12,s,red)
 }
 for(const y of [2.05,2.444])for(const s of [-1,1]){
   for(let i=0;i<5;i++)rosette(s*(.578+i*.339),y,2.845,.051)
   rosette(s*3.151,y,2.848,.064)
 }
 function roll(p,x,y,z,r,t,c,a=Math.PI*2,b=0){
   const m=add(p,new T.TorusGeometry(r,t,6,16,a),c,x,y,z)
   m.rotation.z=b
 }
 // The corner is the bridge of the nose. Each eye sits squarely on a
 // different elevation, with separate scrolls at either cheek.
 for(const s of [-1,1]){
   const g=new T.Group();root.add(g)
   g.position.set(s*4.328,2.295,2.639);g.rotation.y=s*.7854
   box(0,-.392,-.103,.615,.632,.671,dust,.081,g)
   box(0,-.465,.234,.58,.157,.099,red,.04,g)
   box(0,-.496,.285,.465,.051,.043,0x563e32,.018,g)
   box(0,-.579,.224,.551,.143,.171,dust,.049,g)
   box(0,.012,.071,.231,.623,.32,gold,.077,g)
   box(0,-.162,.254,.281,.215,.229,dust,.057,g)
   for(const h of [-1,1]){
     oval(g,.184*h,-.183,.242,.177,.155,.155,red)
     oval(g,.126*h,-.216,.322,.078,.052,.064,0x754630)
     const cheek=new T.Group();g.add(cheek)
     cheek.rotation.y=h*.7854
     cheek.position.z=.117
     const m=cheek
     oval(m,h*.435,-.04,.059,.486,.224,.148,gold)
     roll(m,.445*h,.053,.118,.159,.044,dust,Math.PI*1.075,Math.PI*.968)
     for(const [w,height,d,c,b] of [[.302,.183,.071,red,.104],[.244,.137,.113,ivory,.104],[.237,.015,.157,0x664432,.021]])
       oval(m,h*.437,.058,d,w,height,b,c,h*.068)
     for(const [x,y,r] of [[.22,.065,.041],[.668,-.119,.039],[.786,.039,.069],[.856,-.096,.031]]){
       roll(m,h*x,y,.076,r,.023,dust)
       oval(m,h*x,y,.067,r*1.3,r*1.3,.032,red)
     }
     for(const [y,c] of [[.184,red],[.227,dust],[.544,gold]])
       box(h*.442,y,.055,.976,.061,.141,c,.021,m)
     for(let j=0;j<7;j++){
       const l=.177+j*.103
       box(h*l,.393,.046,.089,.226+rand()*.058,.115,j%3?dust:gold,.03,m).rotation.z=h*.17
     }
     oval(m,h*.538,.38,.112,.27,.27,.16,gold)
     roll(m,h*.538,.38,.183,.108,.023,dust)
     const x=h*.586
     box(x,-.433,-.044,.344,.317,.336,gold,.064,m)
     roll(m,x,-.42,.112,.116,.032,dust)
     roll(m,x,-.42,.119,.062,.016,red)
   }
   box(0,.387,.109,.213,.373,.149,dust,.041,g)
   box(0,.376,.192,.12,.22,.054,red,.016,g)
   roll(g,0,.386,.199,.05,.019,gold)
 }
 // Niche reliefs. The central figure descends head first. The flanking
 // reliefs preserve only the general disposition of the surviving stucco.
 for(const x of [-2.53,0,2.53]){
   const g=new T.Group();root.add(g)
   g.position.set(x,2.467,2.605)
   box(x,2.467,2.559,.827,.883,.076,0x997258)
   if(!x){
     g.rotation.z=Math.PI
     g.position.y=2.482
   }
   for(const s of [-1,1]){
     box(x+s*.418,2.467,2.791,.064,.874,.337,dust,.016)
     if(x){
       box(.112*s,-.147,.097,.077,.293,.147,gold,.018,g).rotation.z=s*.155
       box(.128*s,-.141,.173,.046,.272,.057,dust,.014,g).rotation.z=s*.155
       box(.061*s,-.348,.038,.11,.146,.155,base,.036,g)
       box(.147*s,.078,.025,.058,.413,.077,red,.016,g).rotation.z=s*.24
       for(let j=0;j<7;j++)oval(g,s*(.016+j*.029),.317,.049,.045,.203-.006*j,.087,j%3?gold:dust,-s*j*.147)
     }else{
       // Flexed knees high above the torso. Forearms turn inward below it.
       oval(g,s*.119,-.168,.085,.128,.328,.103,dust,s*.5)
       oval(g,s*.108,-.305,.083,.108,.24,.071,red,-s*.81)
       oval(g,s*.032,-.407,.109,.067,.082,.072,dust,s*.41)
       oval(g,s*.208,.031,.165,.11,.236,.102,dust,s*.9)
       oval(g,s*.193,.121,.182,.1,.211,.099,dust,-s*1.19)
       for(let j=0;j<5;j++)oval(g,s*(.152+j*.04),.288-j*.038,.032,.071,.214,.063,j%3?dust:gold,-s*j*.32)
     }
   }
   box(0,-.091,.076,.234,x?.423:.195,.155,dust,.049,g)
   box(0,-.026,.169,.379,.064,.099,base,.022,g)
   roll(g,0,-.044,.206,.039,.014,gold)
   box(0,.122,.112,.196,.236,.16,dust,.05,g)
   for(const [y,w,c] of [[.23,.233,base],[.267,.268,dust],[.303,.221,gold]])
     box(0,y,.096,w,.043,.217,c,.014,g)
   for(const s of [-1,1]){
     oval(g,.047*s,.144,.193,.05,.021,.013,0x704e39)
     box(s*.04,.17,.193,.089,.019,.038,gold,.009,g).rotation.z=s*.085
     roll(g,s*.105,.086,.139,.031,.009,gold)
   }
   box(0,.117,.211,.032,.077,.053,dust,.012,g)
   oval(g,0,.063,.19,.071,.016,.032,iron)
 }
 walls.finish()
 return root
}
