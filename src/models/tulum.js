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
 // The earlier shrine is hollow. Its piers turn around the corners
 // behind the colonnade. The coloured surfaces belong to the plaster
 // covering the masonry, including the long south gallery wall.
 const art=atelier(mat,416),stucco=art.material('plaster',1.53)
 for(const s of [-1,1]){
   box(s*1.53,1.05,1.029,1.82,1.31,.433,dust,.024)
   box(s*2.22,1.05,-.489,.438,1.31,3.425,dust,.023)
   box(s*.639,1.017,1.055,.09,1.235,.465,chalk,.011)
 }
 box(0,1.25,-2.019,4.86,1.72,.405,dust,.017)
 box(0,1.94,-.227,4.051,.055,2.846,dust,.015)
 box(0,.99,1.077,.232,1.18,.41,0xd4d2b0,.018)
 box(0,1.627,1.088,1.296,.197,.41,0xb5c5b0,.022)
 box(0,1.997,-.48,4.875,.61,3.466,dust,.018)
 for(const y of [1.774,2.219])box(0,y,-.48,4.97,.139,3.57,0xe3ddbc,.015)
 // Pérez, Bíró and Boucher, figs 2 and 3. The drawing is continuous
 // with the plaster. Nested bands of paint never sit on separate cards.
 const {sin,cos,abs,hypot,atan2,PI,min,max}=Math
 const edge=(x,w)=>Math.min(1,Math.max(0,(w+.005-abs(x))/.01))
 const pigments=[0xfff3cd,0x50999e,0x9bc6ba,0x494640,0xe1c89e].map(c=>new T.Color(c))
 const hash=(a,b)=>{
   let h=(Math.imul(a,701311)^Math.imul(b,2158741))>>>0
   h=Math.imul(h^(h>>>16),0x7feb352d)
   return (h^(h>>>15))/2147483648
 }
 function noise(x,y){
   const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
   return (1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1))
 }
 const tile=(x,p)=>x-p*Math.floor(x/p+.5)
 const clamp=x=>min(1,max(0,x))
 function paint(m,start,i,p,q,blueGrey,A){
   const at=3*(start+i),a=m.data.colour
   const wear=clamp((A+.492)*2.1)
   for(const [j,k] of ['r','g','b'].entries()){
     const pigment=blueGrey[k]*(1-p-q)+pigments[3][k]*p+pigments[0][k]*q
     a[at+j]=pigment*(1-.947*wear)+pigments[4][k]*(.947*wear)
   }
 }
 function bandWall(L,R,z,y,Y,border=false,side=false){
   const w=R-L,h=Y-y,cols=Math.ceil(w*(side?123:162)),rows=Math.ceil(h*159)
   const m=stucco(0xffffff),start=m.data.p.length/3
   const unit=side?.735:.627
   gridCoat()
   function gridCoat(){
     art.grid(m,cols,rows,(u,v)=>{
       const x=L+w*u,t=y+h*v
       const warp=.0036*sin(8.1*x+13.51*t)+.0016*sin(43.1*x+78.8*t)
       const margin=Math.min(w*Math.min(u,1-u),h*Math.min(v,1-v))
       return [x,t,z+warp-.032*max(0,1-margin/.02)**2]
     },w,h)
   }
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const u=i/cols,v=j/rows,x=L+u*w,t=y+v*h
     const A=noise(4.83*x,5.327*t)*.53+.268*noise(15.77*x,16.73*t)
     const B=.179*noise(47.54*x,59.781*t)+.115*noise(137.78*x+94.36*t,157.6*t)
     const age=A+B+.023*Math.abs(x)-.365
     const X=x+.002*A+.0034*B,Y=(v-.5)*h+.005*B
     let black=0,white=0,blueGrey=pigments[border?2:1]
     if(border){
       const a=tile(X,.666),b=tile(a,.111)
       const c=edge(b+Math.sign(a)*abs(Y)*.72,.017)
       const r=hypot(a,Y),f=r+.009*cos(atan2(Y,a)*6)
       white=abs(a)<.082?max(edge(f,.049),edge(r,.021)):edge(c-.43,.245)
       black=abs(a)<.082?max(edge(f-.049,.008),edge(r-.023,.008)):c
       if(abs(Y)>.051)black=edge(abs(Y)-.057,.006)
     }else{
       const size=h>.5?h/3:h
       const u=tile(X,unit),v=tile(Y,size)
       const distance=min(w*min(i/cols,1-i/cols),h*min(j/rows,1-j/rows))
       const dx=tile(X-.035,.391),dy=tile(Y-size*.5,size)
       const a=.023*sin(PI*dx/.098)
       const rope=min(abs(dy-a),abs(dy+a))
       const edgeBand=abs(distance-.053)
       const motif=hypot(u*1.016,v)+.023*cos(atan2(v,u)*8)
       const scroll=hypot(abs(u)-.216,v-.011)
       if(abs(dy)<.06){
         if(rope<.009)white=1
         black=edge(rope-.012,.004)
       }else if(!side||Math.abs(Y)<.291){
         // Outlines and whorls in the registers suggest the surviving
         // decoration without inventing figures or a sequence of texts.
         const sweep=v-.045*cos(12.07*u)-.025*sin(32*u)
         const edgeOfPetal=abs(motif-.091)
         black=max(edge(scroll-.046,.007),edge(edgeOfPetal,.006),edge(hypot(u,v)-.037,.006))
         white=max(edge(sweep,.011)*edge(abs(u)-.156,.073),edge(edgeOfPetal,.023),
            edge(scroll-.044,.016),edge(hypot(u,v),.026))
       }
       if(edgeBand<.037){
         black=max(edge(edgeBand-.022,.007),edge(edgeBand-.003,.006))
         white=edge(edgeBand,.022)
       }
       if(distance<.018){white=0;black=0;blueGrey=pigments[2]}
     }
     paint(m,start,j*(cols+1)+i,black,white*(1-black),blueGrey,age+(side?.091:0))
   }
 }
 for(const s of [-1,1]){
   bandWall(s*1.531-.895,s*1.531+.895,1.257,.402,1.705)
   art.local(s*PI/2,2.452*s,0,-.449,()=>bandWall(-1.694,1.694,0,.412,1.704,false,true))
   // Corbel the hidden ceilings over the passages.
   for(let i=0;i<5;i++){
     box(s*(4.09-i*.096),1.808+i*.145,0,.64,.158,4.55,dust)
     box(s*(2.385+i*.094),2.333+i*.093,-.454,.41,.12,3.5,base)
   }
 }
 bandWall(-2.431,2.431,1.266,1.833,2.163)
 for(const y of [1.774,2.219])bandWall(-2.482,2.482,1.317,y-.069,y+.069,true)
 box(0,2.315,2.065,7.91,.473,.78,dust)
 box(0,2.715,0,8.69,.551,5.124,dust,.01)
 // Divide both bands at each of the niches, leaving real recesses.
 function band(y,h,d,c,broken=true){
   const z=2.55+d
   if(!broken)box(0,y,z,8.83+2*d,h,.302,c,.021)
   else for(const [l,r] of [[-4.188,-2.946],[-2.107,-.404],[.404,2.107],[2.946,4.188]])
     box((l+r)*.5,y,z,r-l,h,.378,c,.016)
   for(const s of [-1,1])box((4.188+d)*s,y,broken?-.156:0,.404,h,5.157+.98*d-(broken?.312:0),c,.016)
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
   const slab=stucco(0xdec9aa),first=slab.data.p.length
   const {line,boss,ring,stamp,carve}=relief(art.grid,slab,0,0,0,2.12,1.234,176,113,.083,6.23*side)
   for(const h of [-1,1]){
     const trail=(x,y,r,start,n,b,w)=>{
       const pts=[]
       for(let i=0;i<32;i++){
         const a=start+i*n/31,t=r*(1-.78*i/31)
         pts.push([h*(x+t*Math.cos(a)),y+t*1.51*Math.sin(a)])
       }
       line(pts,w,b,.047)
     }
     boss(h*.235,.286,.214,.176,.109,.033,0,5)
     for(let i=0;i<6;i++){
       const p=.141+i*.031,x=.149+.061*i
       // Gently divide each rib down the centre.
       line([[h*(p+.002),.213,.34],[h*(p*.5+x*.5),.321,.83],[h*x,.382-.013*i,.32]],.006,.161,.018)
       line([[h*p,.203,.67],[h*(p*.5+x*.5),.323,.84],[h*x,.394-.013*i,.962]],.025,.126,.045)
     }
     line([[h*.11,.181],[h*.138,.232],[h*.27,.213],[h*.312,.185]],.044,.12,.062)
     trail(.104,.322,.057,-1.765,6.436,.121,.019)
     trail(.39,.256,.071,-2.02,5.423,.117,.023)
     // Hooded lid and lower scroll. The shallow cuts pick up daylight
     // across the broken edge of the band.
     boss(.214*h,.021,.113,.102,.073,.048,0,2.27)
     stamp(.213*h,.026,.078,.069,[[1,.091,.64],[.937,.149],[.863,.156],
       [.74,.151],[.629,.129,.63],[.49,.128,.696],[.34,.145],[0,.154]],.083*h,2.46,1,36)
     line([[.09*h,.032,.46],[.136*h,.084],[.192*h,.091],[.262*h,.083],[.342*h,.051,.53]],.015,.122,.056)
     line([[.143*h,.016,.35],[.173*h,-.016],[.227*h,-.031],[.272*h,-.011,.41]],.013,.126,.028)
     line([[.163*h,.055,.41],[.219*h,.067],[.263*h,.049,.33]],.007,.146,.018)
     // The margins of the broad side bands turn into scrolls.
     line([[.362*h,.126],[.428*h,.088],[.437*h,-.053],[.397*h,-.116]],.023,.091,.047)
     trail(.386,.007,.044,1.194,-5.46,.106,.012)
     line([[.354*h,-.128,.42],[.373*h,-.182],[.361*h,-.262],[.34*h,-.305,.58]],.02,.097,.051)
     trail(.124,-.018,.045,1.69,-5.7,.111,.012)
     trail(.305,-.016,.041,1.676,5.338,.115,.012)
     boss(.181*h,-.251,.18,.135,.087,.043,0,3.63)
     line([[.028*h,-.251],[.132*h,-.194],[.23*h,-.207],[.312*h,-.251]],.019,.119,.046)
     trail(.251,-.277,.076,-2.55,6.735,.121,.019)
     trail(.153,-.283,.036,.361,-4.85,.114,.011)
     line([[.099*h,-.338,.29],[.143*h,-.381],[.222*h,-.408],[.301*h,-.393,.41]],.018,.103,.031)
     line([[.101*h,-.22,.71],[.154*h,-.24],[.181*h,-.277,.314]],.012,.127,.027)
     line([[.165*h,-.319],[.229*h,-.361],[.32*h,-.343]],.016,.116,.038)
   }
   for(const y of [-.135,.147])line([[-.476,y],[-.138,y],[0,y+.016],[.14,y],[.476,y]],.032,.133,.047)
   // The central projection has lost its forward end. Keep the hard
   // break between the two surviving halves, clear of the lower scroll.
   boss(0,-.226,.106,.188,.109,.057,0,4.6)
   boss(0,.018,.067,.279,.087,.093,0,4.96)
   for(const h of [-1,1]){
     boss(.039*h,-.056,.049,.076,.112,.129,.224*h,3.14)
     stamp(.046*h,-.068,.022,.03,[[1,.19],[.961,.247],[.811,.252],[.63,.243,.71],[0,.242,.53]],.309*h,2.3)
     line([[.006*h,-.084,.38],[.032*h,-.045],[.066*h,-.038],[.086*h,-.092,.52]],.014,.213,.043)
     line([[.029*h,-.017],[.024*h,.056],[.034*h,.146],[.04*h,.206,.422]],.012,.174,.031)
     line([[.002*h,-.13,.61],[.029*h,-.174],[.076*h,-.186,.37]],.014,.17,.041)
     line([[.001*h,-.262],[.017*h,-.254],[.057*h,-.269],[.092*h,-.307,.43]],.018,.165,.041)
     line([[.018*h,-.206,.54],[.053*h,-.213],[.093*h,-.263,.62]],.014,.153,.042)
     line([[.001*h,-.318],[.049*h,-.313],[.092*h,-.308,.35]],.018,.163,.044)
     line([[.09*h,-.273,.79],[.102*h,-.321],[.074*h,-.362,.57]],.013,.147,.036)
   }
   stamp(0,-.292,.073,.027,[[1,.138],[.962,.179,.88],[.78,.175,.66],[0,.174,.43]],0,2.64)
   line([[-.074,-.346,.41],[0,-.376],[.077,-.346,.43]],.021,.147,.036)
   carve(.0055,-.159)
   const {p,colour}=slab.data
   // Isolated remnants of blue, yellow ochre and black survive
   // alongside the red bands on the outside of the building.
   for(let i=first;i<p.length;i+=3){
     const u=side*p[i],y=p[i+1],depth=p[i+2]
     const stain=.29*sin(31*y+26*u)+.27*cos(183*y-64*u)+.31*sin(92*y-92*u+side)
     const loss=max(0,.5*stain+.17*cos(32*u+18*y)+.35*sin(5*u+6*y+side)-.27)
     const d=(depth>.074?.074+(depth-.074)*(.836-.396*loss):depth)+stain*.0043-loss*.034
     const edge=Math.hypot(u,.12)
     const wx=(1+u/edge)*.5,wz=1-wx
     p[i]=side*(4.431+(u-edge)*.5+d*wx)
     p[i+1]=2.338+y
     p[i+2]=2.768-(u+edge)*.5+d*wz
     const band=Math.max(0,1-Math.abs(Math.abs(y)-.172)*31)
     const paint=band*(.76+.21*Math.sin(19*u+7*y))+.657*Math.max(0,stain+.362*Math.sin(43*y+28*u))
     colour[i+1]*=1-.537*paint;colour[i+2]*=1-.72*paint
     const f=Math.sin(17*u-8*y)+.38*Math.cos(38*u+28*y)+.27*sin(92*u-122*y)
     const under=depth<.167?Math.min(.92,Math.max(0,.85*f-.386)):0
     const blue=under*Math.exp(-(((Math.abs(y)-.326)/.087)**2))
     const ochre=under*Math.exp(-(((y+.053)/.147)**2))
     const black=under*Math.exp(-(((Math.abs(y)-.123)/.026)**2))
     colour[i]*=1-.814*blue-.148*ochre-.75*black
     colour[i+1]*=1-.448*blue-.298*ochre-.719*black
     colour[i+2]*=1-.186*blue-.707*ochre-.68*black
     slab.data.uv[i*2/3]=u+depth*.34;slab.data.uv[1+i*2/3]=y+depth*.46
   }
 }
 // The west niches preserve only portions of the painted stucco.
 for(const x of [-2.53,0,2.53]){
   box(x,2.467,2.559,.827,.883,.076,0xb69b77)
   for(const s of [-1,1])box(x+s*.418,2.467,2.791,.064,.874,.337,dust,.016)
   const slab=stucco(0xe4ceab),first=slab.data.p.length
   const {line,boss,ring,stamp,carve}=relief(art.grid,slab,x,2.466,2.598,.784,.866,161,162,.015,5.373*x)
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
       ring(s*.113,.032,.014,.023,.165,.034,.006)
       for(let j=0;j<4;j++){
         const p=.302-.044*j
         line([[s*(p-.022),.243-.021*j,.27],[s*p,.265-.018*j],[s*(p+.031),.269-.018*j,.47]],.006,.082,.023)
         line([[s*(.078+j*.021),-.273],[s*(.101+j*.024),-.296,.41]],.009,.144,.033)
       }
       for(let j=0;j<2;j++)line([[s*(.147+.023*j),-.115],[s*(.159+.019*j),-.149],[s*(.165+.022*j),-.173]],.009,.19,.023)
       line([[s*.008,-.029],[s*.049,-.059],[s*.089,-.04]],.009,.19,.021)
       line([[s*.125,.136,.7],[s*.149,.013,1.27],[s*.238,-.081,.521]],.022,.069,.067)
       for(let j=0;j<4;j++)line([[s*.084,.112+j*.069,.65],[s*(.232+.017*j),.118+j*.076]],.035,.018,.047)
     }
     boss(0,-.086,.135,.189,.091,.1,0,2.44)
     for(let j=0;j<4;j++)line([[-.133,-.051-.021*j],[0,-.074-.021*j],[.133,-.051-.021*j]],.011,.173,.037)
     for(let j=0;j<3;j++)line([[-.148,-.213-.017*j],[0,-.211-.02*j],[.148,-.213-.017*j]],.009,.164,.038)
     ring(0,-.105,.036,.036,.196,.042,.009)
     boss(0,-.105,.016,.019,.207,.028)
     boss(.005*dir,.062,.089,.115,.127,.102,0,2.74)
     for(let j=0;j<3;j++)line([[-.126,.159+.019*j],[0,.177+.016*j],[.126,.159+.019*j]],.011,.138,.059)
     for(const s of [-1,1]){
       line([[s*.009,.081],[s*.042,.092],[s*.072,.076]],.009,.218,.023)
       stamp(s*.043,.064,.029,.015,[[1,.149],[.983,.226],[.76,.231],[.675,.227,.62],[.41,.23,.55],[0,.232]],s*.048,1.321)
       line([[s*.067,.052],[s*.056,.02]],.009,.178,.028)
       line([[s*.072,.138,.42],[s*.059,.124],[s*.027,.126],[s*.002,.108,.33]],.012,.194,.045)
       line([[s*.015,.051,.41],[s*.041,.042],[s*.069,.047,.41]],.004,.226,.015)
       line([[s*.016,.027,.52],[s*.02,.019],[s*.034,.015,.27]],.008,.229,.021)
       line([[s*.082,.051,.74],[s*.063,.015],[s*.039,-.019,.63]],.011,.206,.028)
       for(let j=0;j<5;j++){
         const a=s*(.028+j*.024)
         stamp(a,.192-.015*j*.21,.011,.009,[[1,.153],[.673,.207],[0,.216]],0,2,1,12)
       }
       for(let i=0;i<5;i++){
         const a=s*(.024+i*.022)
         stamp(a,-.084+Math.abs(a)*.192,.012,.011,[[1,.16],[.883,.216],[0,.22]],0,2,1,12)
       }
     }
     line([[0,.092,.64],[.004*dir,.026,1]],.018,.213,.041)
     line([[-.036,.006,.42],[-.015,.01],[.003,.008],[.017,.01],[.034,.006,.43]],.006,.223,.019)
     line([[-.033,.003,.45],[-.01,-.005],[.014,-.005],[.032,.004,.43]],.005,.222,.016)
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
       stamp(s*.043,-.183,.029,.015,[[1,.149],[.983,.226],[.76,.231],[.675,.227,.62],[.41,.23,.55],[0,.232]],s*.048,1.321)
       for(let i=0;i<5;i++){
         const a=1.25*(.079+.157*i)
         line([[s*.073,-.216],[s*.273*Math.sin(a),-.22-.195*Math.cos(a)]],.018,.091,.072)
       }
     }
     line([[0,-.213],[0,-.155]],.016,.213,.036)
     line([[-.029,-.134],[0,-.128],[.032,-.136]],.008,.208,.031)
     for(let i=0;i<3;i++)line([[-.13,-.243-i*.014],[0,-.263-i*.017],[.13,-.243-i*.014]],.009,.172,.052)
   }
   carve(.0048,-.012)
   // Traces of red remain across ridged plaster. Break up these washes
   // where the upper surface is lost, particularly at the lower corners.
   const {p,colour}=slab.data
   for(let j=first;j<p.length;j+=3){
     const u=(p[j]-x)/.784,v=(p[j+1]-2.466)/.866,d=p[j+2]-2.598
     slab.data.uv[j*2/3]=u*.86+d*.49;slab.data.uv[1+j*2/3]=v*.856+d*.32
     p[j+2]-=.045*Math.max(0,d-.043)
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
