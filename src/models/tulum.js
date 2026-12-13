import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {atelier} from './carving.js'
import {relief} from './relief.js'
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
 const art=atelier(mat,416),stucco=art.material('plaster',1.53)
 // Each rosette is modelled into the plaster. Its petals taper back
 // into the moulding, with slight losses around the raised centre.
 function rosette(x,y,z,s){
   const phase=rand()*2,scale=.81+.18*rand()
   const m=stucco(rand()>.24?0xe3cfad:0xc7ac86)
   art.grid(m,42,11,(u,t)=>{
     const a=-u*Math.PI*2
     const petal=.617+.383*Math.cos(a*6+phase)
     const r=t*s*(1.036+.38*petal+.093*Math.sin(a*5+phase))
     const z1=.024*Math.sin(Math.PI*t)**.712*(.461+petal) +.054*Math.exp(-31*t*t)
     return [x+r*Math.cos(a),y+r*Math.sin(a),z+z1*scale-.015*t*t,.816+.179*petal]
   },.36,.076)
 }
 for(const y of [2.05,2.444])for(const s of [-1,1]){
   for(let i=0;i<5;i++)rosette(s*(.578+i*.339),y,2.84,.051)
   rosette(s*3.151,y,2.84,.064)
 }
 // The two eyes of a corner mask lie on perpendicular faces. Turn one
 // carved surface around the battered corner, following the mouldings.
 for(const side of [-1,1]){
   const slab=stucco(0xdfc7a2)
   const {line,boss,ring,carve}=relief(art.grid,slab,0,0,0,2.12,1.234,258,158,.027,6.23*side)
   for(const h of [-1,1]){
     const trail=(x,y,r,start,n,b,w)=>{
       const pts=[]
       for(let i=0;i<32;i++){
         const a=start+i*n/31,t=r*(1-.78*i/31)
         pts.push([h*(x+t*Math.cos(a)),y+t*1.51*Math.sin(a)])
       }
       line(pts,w,b,.047)
     }
     boss(h*.235,.286,.214,.176,.061,.044,0,5)
     for(let i=0;i<6;i++){
       const p=.164+i*.031,x=.154+.071*i
       line([[h*p,.203,.635],[h*(p*.33+x*.67),.371],[h*x,.405-.013*i,.93]],.027,.098,.053)
     }
     line([[h*.11,.181],[h*.138,.232],[h*.27,.213],[h*.312,.185]],.044,.12,.062)
     trail(.104,.322,.057,-1.765,6.436,.108,.023)
     trail(.39,.256,.071,-2.02,5.423,.102,.025)
     // Hooded lid and lower scroll. The shallow cuts pick up daylight
     // across the broken edge of the band.
     boss(.214*h,.021,.108,.072,.071,.039,0,2)
     ring(.212*h,.023,.068,.063,.111,.057,.013)
     boss(.214*h,.025,.043,.037,.121,.048)
     line([[.096*h,.047],[.141*h,.071],[.233*h,.073],[.301*h,.092]],.019,.126,.052)
     trail(.128,-.031,.061,1.69,-5.7,.107,.015)
     trail(.309,-.037,.058,1.676,5.338,.095,.018)
     boss(.181*h,-.251,.18,.135,.087,.043,0,3.63)
     line([[.028*h,-.251],[.132*h,-.194],[.23*h,-.207],[.312*h,-.251]],.019,.119,.046)
     trail(.251,-.277,.076,-2.55,6.735,.121,.019)
     line([[.165*h,-.319],[.229*h,-.361],[.32*h,-.343]],.016,.116,.038)
   }
   for(const y of [-.135,.147])line([[-.476,y],[-.138,y],[0,y+.016],[.14,y],[.476,y]],.032,.133,.047)
   boss(0,-.216,.111,.203,.122,.185,0,3.84)
   line([[0,.168,.692],[0,.007,.677],[0,-.071,1]],.054,.175,.167)
   boss(0,-.091,.094,.079,.231,.145,0,2.45)
   for(const h of [-1,1])ring(h*.046,-.114,.021,.018,.293,.09,.011)
   line([[-.097,-.272],[0,-.251],[.097,-.272]],.026,.263,.081)
   line([[-.087,-.309],[0,-.321],[.087,-.309]],.027,.236,.072)
   const first=slab.data.p.length
   carve(.011,-.159)
   const {p,colour}=slab.data
   for(let i=first;i<p.length;i+=3){
     const u=side*p[i],y=p[i+1],d=p[i+2]
     const edge=Math.hypot(u,.12)
     const wx=(1+u/edge)*.5,wz=1-wx
     p[i]=side*(4.431+(u-edge)*.5+d*wx)
     p[i+1]=2.338+y
     p[i+2]=2.768-(u+edge)*.5+d*wz
     const band=Math.max(0,1-Math.abs(Math.abs(y)-.172)*37)
     const paint=band*(.68+.25*Math.sin(19*u+7*y))+.236*Math.max(0,Math.sin(43*y+28*u))
     colour[i+1]*=1-.54*paint;colour[i+2]*=1-.71*paint
   }
 }
 // The west niches preserve only portions of the painted stucco.
 for(const x of [-2.53,0,2.53]){
   box(x,2.467,2.559,.827,.883,.076,0xb69b77)
   for(const s of [-1,1])box(x+s*.418,2.467,2.791,.064,.874,.337,dust,.016)
   const slab=stucco(0xe4ceab)
   const {line,boss,ring,carve}=relief(art.grid,slab,x,2.466,2.598,.784,.866,198,214,.015,5.373*x)
   if(x){
     const dir=x>0?1:-1
     // The wide feather fan is still discernible above one side figure.
     for(let j=-3;j<=3;j++){
       const i=j*dir
       line([[i*.024,.144,.418],[i*.053,.276,.85],[i*.074,.402-.013*Math.abs(i),1.25]],.042,.063,.079)
       line([[i*.02,.144],[i*.07,.398-.011*Math.abs(i)]],.006,.139,.015)
     }
     for(const s of [-1,1]){
       line([[s*.076,-.218],[s*.226,-.297],[s*.211,-.376],[s*.038,-.351]],.061,.054,.117)
       line([[s*.184,-.367,.84],[s*.082,-.352,.987],[s*.008,-.333,.694]],.041,.165,.053)
       for(let j=0;j<4;j++)line([[s*(.008+.011*j),-.319],[s*(.017+.011*j),-.352]],.005,.21,.014)
       line([[s*.115,-.039],[s*.214,-.142],[s*.104,-.208,.724]],.052,.072,.096)
       line([[s*.206,-.146],[s*.119,-.173],[s*.047,-.156,.612]],.04,.14,.061)
       for(let j=0;j<3;j++)line([[s*.063,-.141-.014*j],[s*.017,-.129-.016*j]],.006,.197,.017)
       ring(s*.104,.039,.031,.039,.123,.056,.013)
       line([[s*.125,.136,.7],[s*.149,.013,1.27],[s*.238,-.081,.521]],.022,.069,.067)
       for(let j=0;j<4;j++)boss(s*(.232+.021*j),.128+j*.078,.063,.043,.018,.056,s*.334)
     }
     boss(0,-.086,.135,.189,.091,.1,0,2.44)
     for(let j=0;j<4;j++)line([[-.133,-.051-.021*j],[0,-.074-.021*j],[.133,-.051-.021*j]],.011,.173,.037)
     for(let j=0;j<3;j++)line([[-.148,-.213-.017*j],[0,-.211-.02*j],[.148,-.213-.017*j]],.009,.164,.038)
     ring(0,-.105,.036,.036,.196,.042,.009)
     boss(0,-.105,.016,.019,.207,.028)
     boss(.005*dir,.062,.089,.115,.127,.102,0,2.74)
     for(let j=0;j<3;j++)line([[-.126,.159+.019*j],[0,.177+.016*j],[.126,.159+.019*j]],.011,.138,.059)
     for(const s of [-1,1]){
       line([[s*.008,.081],[s*.042,.09],[s*.071,.081]],.008,.205,.025)
       line([[s*.024,.068],[s*.058,.065]],.006,.219,.014)
       line([[s*.067,.052],[s*.056,.02]],.009,.178,.028)
     }
     line([[0,.092,.64],[.004*dir,.026,1]],.018,.213,.041)
     line([[-.031,.007],[0,.01],[.035,.005]],.006,.202,.016)
     line([[-.024,-.004],[0,-.001],[.022,-.005]],.006,.196,.015)
   }else{
     for(const s of [-1,1]){
       // Raised heels, bent knees and lateral wings. Only traces of
       // these survive, so the body and hands are deliberately shallow.
       line([[s*.039,.137],[s*.134,.282],[s*.183,.315]],.059,.101,.093)
       line([[s*.164,.297],[s*.137,.363],[s*.044,.421,.519]],.039,.139,.07)
       line([[s*.116,.363],[s*.183,.332]],.011,.207,.034)
       for(let j=0;j<7;j++){
         const x=.235+.028*j,y=.181-.045*j
         line([[s*.083,.074,.291],[s*(x-.099),y,.932],[s*x,y+.046,.673]],.039,.067,.09)
         line([[s*.125,.061,.65],[s*x,y+.048,.58]],.009,.132,.035)
       }
       line([[s*.137,-.082],[s*.219,-.132],[s*.278,-.235,.75]],.06,.089,.082)
       line([[s*.281,-.228],[s*.197,-.271],[s*.127,-.243]],.037,.146,.051)
       ring(s*.116,-.201,.034,.029,.133,.057,.013)
       for(let i=0;i<4;i++)line([[s*.146,-.256+i*.009],[s*.097,-.272+i*.012]],.006,.192,.021)
     }
     boss(0,.032,.132,.183,.093,.096,0,2.31)
     for(let i=0;i<4;i++){
       line([[-.139,.097+i*.023],[0,.101+i*.021],[.139,.097+i*.023]],.01,.159,.052)
       line([[-.127,-.089+i*.017],[0,-.045+i*.012],[.127,-.089+i*.017]],.009,.166,.039)
     }
     ring(0,.124,.035,.034,.19,.051,.012)
     boss(0,-.177,.101,.127,.114,.11,0,2.84)
     for(const s of [-1,1]){
       line([[s*.017,-.203],[s*.058,-.21],[s*.078,-.191]],.01,.216,.031)
       line([[s*.02,-.183],[s*.062,-.18]],.007,.213,.016)
       for(let i=0;i<5;i++){
         const a=1.25*(.079+.157*i)
         line([[s*.073,-.216],[s*.273*Math.sin(a),-.22-.195*Math.cos(a)]],.018,.091,.072)
       }
     }
     line([[0,-.213],[0,-.155]],.016,.213,.036)
     line([[-.029,-.134],[0,-.128],[.032,-.136]],.008,.208,.031)
     for(let i=0;i<3;i++)line([[-.13,-.243-i*.014],[0,-.263-i*.017],[.13,-.243-i*.014]],.009,.172,.052)
   }
   const first=slab.data.p.length
   carve(.0048,-.012)
   // Traces of red remain across ridged plaster. Break up these washes
   // where the upper surface is lost, particularly at the lower corners.
   const {p,colour}=slab.data
   for(let j=first;j<p.length;j+=3){
     const u=(p[j]-x)/.784,v=(p[j+1]-2.466)/.866,d=p[j+2]-2.598
     const stroke=x?Math.min(Math.abs(v-.334),Math.abs(v-.167),Math.abs(v+.214)):
       Math.min(Math.abs(v-.136),Math.abs(v+.252),Math.abs(.21-Math.abs(u))*.533)
     const mottled=.65*Math.sin(p[j]*57+v*41)+.32*Math.sin(37*u-29*v)+.33*Math.sin(v*92-87*u)
     const paint=d<.062?0:Math.exp(-((stroke/.02)**2))*Math.min(.89,Math.max(0,.49+.529*mottled))
     colour[j]*=1-.235*paint
     colour[j+1]*=1-.766*paint
     colour[j+2]*=1-.795*paint
   }
 }
 root.add(art.finish())
 walls.finish()
 return root
}
