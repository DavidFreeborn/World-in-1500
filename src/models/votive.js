// Modelled face of a glazed brick. x is the distance from the middle
// of the panel and y the height above the sill, both in units of its height.
// The mesh and the die that supplies its finer relief share this section.
const {sin,cos,max,min,abs,sqrt,atan2,hypot,PI,exp}=Math
const unit=x=>min(1,max(0,x))
const ease=x=>unit(x)**2*(3-2*unit(x))
const ridge=(d,w)=>abs(d)>3*w?0:exp(-((d/w)**2))
const oval=(x,y,a,b)=>sqrt(max(0,1-(x/a)**2-(y/b)**2))
const blend=(x,y,k=.004)=>max(x,y)+.25*k*max(0,1-abs(x-y)/k)**2
function capsule(x,y,a,b,c,d,r){
 const u=c-a,v=d-b,t=unit(((x-a)*u+(y-b)*v)/(u*u+v*v))
 return oval(x-a-u*t,y-b-v*t,r,r)
}
export function votive(u,v){
 const x=(u-.5)*.436,X=abs(x),y=.028+v*.799
 // Hollow niche, outer mouldings and a pointed aureole. Use the
 // actual intersection with the top for the continuing vertical borders.
 const arch=hypot(X+.045,max(0,y-.52))
 const margin=min(.26-arch,y-.046)
 const frame=.012*ridge(margin-.016,.007)+.005*ridge(margin-.029,.0035)
 // The nimbus has a turned edge, a bead ring and flame points.
 const halo=hypot(x,y-.587),angle=atan2(y-.587,X)
 const flare=atan2(y-.44,X),tail=sin(flare)
 const r=hypot(X,(y-.44)*.54)
 const petal=.169+.009*cos(26*flare)+.018*max(0,tail)**16-r
 const beads=cos(38*angle)
 let h=frame+.008*ease(petal/.012)+.007*ridge(petal-.009,.006)+.003*ridge(petal-.02,.0035)
 h+=.006*ease((.114-halo)/.01)+.012*ridge(halo-.109,.005)+.006*ridge(halo-.095,.003)
 h+=.007*ridge(halo-.084,.004)*(.55+.45*beads)
 h+=.006*ridge(halo-.123,.012)*(.58+.42*cos(21*angle))
 // A double-edged strip is a turned-over fold, with a narrow recess
 // just below the seam. Different scales give the weight of the cloth.
 const fold=(d,w)=>ridge(d,w)-.48*ridge(d+w*1.32,.54*w)
 const t=unit((y-.128)/.373)
 const w=.071+.033*(1-t)**2+.025*ridge(y-.458,.045)
 const hem=.136+.017*(x/.121)**2-.004*sin(56*x)
 const body=oval(x,0,w,1)**.72*ease((.513-.028*(x/.092)**2-y)/.026)*ease((y-hem)/.012)
 if(body>0){
   const a=x/w
   const cowl=y-.412-.54*x-.05*a*a
   const plait=y-.341-.058*a*a-.154*x
   let robe=.05+.011*ridge(y-.448,.071)
   robe+=.013*fold(cowl,.0095)+.006*fold(cowl-.018,.004)+.004*fold(cowl+.021,.006)
   robe+=.006*fold(y-.469-.046*a*a,.006)
   const part=ease((.404-y)/.061)
   for(let i=0;i<5;i++)robe+=part*(.005-.0007*i)*fold(plait+i*.032+.009*sin(x*38+i),.008)
   robe+=.009*fold(y-hem-.016,.005)
   const fall=x+.024*t+.009*sin(y*18)
   robe+=.006*fold(fall+.042,.008)+.007*fold(fall+.027,.005)+.006*fold(fall-.049,.008)
   h=blend(h,body*robe)
 }
 // The lower edge of each hanging sleeve returns into the skirt.
 if(y>.21&&y<.51){
   const a=capsule(X,y,.079,.458,.119,.336,.036)
   const b=capsule(X,y,.107,.318,.064,.259,.035)
   const cloth=y-.297-.51*X
   h=blend(h,(.048+.006*fold(cloth-.01,.006)+.007*fold(cloth-.042,.009))*max(a,b)**.68)
   const elbow=capsule(X,y,.114,.329,.041,.392,.033)
   const cuff=X-.041+.75*(y-.39)
   h=blend(h,(.067+.016*ease((.14-X)/.117)+.01*fold(cuff-.027,.008)+.005*fold(cuff-.013,.004)+.005*fold(cuff-.061,.007))*elbow**.65)
   // The two wrists narrow into the palms. Knuckles taper towards
   // the fingertips and the short thumbs fold against the first joint.
   const wrist=capsule(X,y,.046,.383,.019,.4,.014)
   const palm=max(oval(X-.012,y-.405,.013,.019),oval(X-.01,y-.424,.011,.024))
   h=blend(h,(.073+.018*max(palm,wrist)-.0037*ridge(x,.0017))*ease(max(palm,wrist)*1.9))
   for(let j=0;j<4;j++){
     const f=capsule(X,y,.0027+j*.0055,.411-j*.002,.0024+j*.0048,.449-[.004,0,.005,.012][j],.0036)
     h=blend(h,(.073+.022*f-.001*j)*ease(f*1.52),.001)
   }
   const thumb=capsule(X,y,.022,.396,.023,.421,.005)
   h=blend(h,(.086+.012*thumb)*ease(thumb*2.3))
 }
 if(y>.459&&y<.72){
   // Under the hairline, high cheeks narrow into the chin. A shallow
   // cut between the lids and a second one at the mouth keep the eyes
   // and lips legible in the shadow cast by the eaves.
   const neck=oval(x,y-.515,.026,.052)
   h=blend(h,neck*(.063-.002*ridge(y-.512,.002)-.002*ridge(y-.518,.002)))
   const lobe=oval(X-.045,y-.564,.01,.031)
   h=blend(h,.059*lobe-.011*ridge(X-.045,.004)*ridge(y-.573,.013))
   const hair=max(oval(x,y-.618,.052,.05),oval(x,y-.659,.024,.029))
   const row=(y+.57*x*x)*121,dx=x/.008+(Math.round(row)%2)*.5
   const curls=oval(dx-Math.round(dx),row-Math.round(row),.55,.58)
   h=blend(h,hair**.79*(.076+.005*curls+.003*ridge(y-.658,.003)))
   const head=oval(x,y-.581,.046+.006*sin((y-.576)*34),.057)
   const nose=.011*oval(x,y-.578,.006,.023)+.008*oval(x,y-.566,.011,.007)
   const line=y-.586-6*(X-.018)**2-.079*(X-.018)
   const mouth=y-.55-11*X*X+.0016*cos(340*x)
   const eye=ridge(X-.02,.014)*(.004*ridge(line-.003,.0034)-.003*ridge(line,.0012)+.005*ridge(line-.012+17*(X-.019)**2,.0036))
   const lips=ridge(x,.013)*(.0038*ridge(mouth+.003,.0025)+.003*ridge(mouth-.002,.002)-.0028*ridge(mouth,.0011))
   h=blend(h,head**.69*(.084+.0032*ridge(x,.0028)*ridge(y-.605,.003))+nose+eye+lips+.004*oval(X-.022,y-.571,.017,.017))
 }
 // Double lotus throne with a solid seat under the paired feet. Each
 // staggered petal has a broad shoulder, central vein and pointed end.
 if(y<.201){
   const edge=ease((.157-X)/.015)
   const bed=ease(min(.135-y,y-.049)/.009)
   let seat=.03*bed+.036*ridge(y-.063,.006)+.039*ridge(y-.128,.006)
   for(let j=0;j<2;j++){
     const phase=x/.038+j*.5
     const p=phase-Math.round(phase),k=(y-.094)*(j?1:-1)/.032
     if(k<0||k>1)continue
     const leaf=oval(p,k-.43,.025+.57*(1-k)**.62,.562)
     seat+=leaf*(.035-.009*ridge(p,.068))*(.82+.18*sin(PI*k))
   }
   h=blend(h,edge*seat,.002)
   const foot=oval(X-.033,y-.146,.026,.018)
   h=blend(h,foot**.63*(.066+.002*sin(X*620)))
 }
 const border=ease(min(u,v,1-u,1-v)*75)
 return (h+.004)*border
}
