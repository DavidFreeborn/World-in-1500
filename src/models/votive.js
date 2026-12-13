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
 const a=atan2(y-.497,X),r=hypot(X,(y-.497)*.61)
 const peak=.136+.022*max(0,sin(a))**18
 const mandorla=peak-r+.004*sin(28*a)
 let h=frame+.006*ease(mandorla/.012)+.009*ridge(mandorla-.006,.006)+.004*ridge(mandorla-.017,.0027)
 const halo=hypot(x,y-.589)
 h+=.005*ease((.105-halo)/.01)+.01*ridge(halo-.104,.005)+.004*ridge(halo-.092,.003)
 h+=.005*ridge(halo-.118,.004)*(.55+.45*cos(36*atan2(y-.589,x)))
 // Robe drawn over the left shoulder. Curved edges at the hem,
 // pleats opening across the shins and nested folds over the chest.
 const t=unit((y-.124)/.414)
 const w=.077+.042*(1-t)**2+.024*ridge(y-.473,.056)
 const taper=ease((.538-y)/.054)*ease((y-.116-.012*(1-(x/w)**2))/.009)
 const body=oval(x,0,w,1)*taper
 const fall=y-.13+.035*(x/.11)**2+.012*sin(26*x)
 const pleat=x/w+.184*sin(14*y+1.7*x)-.31*t
 const drape=y+.052*(x/.11)**2-.36*x
 const hem=sin(74*fall)+.36*cos(151*fall)
 const chest=sin(146*drape)+.26*cos(292*drape)
 const skirt=(sin(16*pleat)+.29*cos(32*pleat))*(1-ease((y-.23)/.115))
 let robe=body*(.056+.011*ridge(y-.427,.071)+.0036*(.68*hem+.79*skirt+(chest-.68*hem)*ease((y-.268)/.062)))
 robe+=body*.008*ridge(drape-.494,.007)
 h=blend(h,robe)
 // The two cuffs curve inwards towards the folded hands.
 if(y>.245&&y<.542){
    const sleeve=capsule(X,y,.082,.464,.11,.335,.035)
    const returnArm=capsule(X,y,.108,.338,.026,.395,.029)
    h=blend(h,sleeve*(.055+.002*cos(y*156+X*87)))
    h=blend(h,(.063+.024*ease((.14-X)/.117)+.0026*sin(208*(X-.37*y)))*returnArm)
    const palm=capsule(X,y,.013,.395,.008,.417,.012)
    const fingers=capsule(X,y,.008,.416,.005,.448,.0089)
    const thumb=capsule(X,y,.018,.409,.02,.429,.0041)
    const hand=max(palm,fingers,thumb)
    h=blend(h,(.084+.02*hand+.0019*sin(1180*X))*ease(hand*2.1))
 }
 // Head, ear lobes and ushnisha. All features are cut into a single
 // continuous surface, including the negative lines below lids and lips.
 if(y>.472&&y<.716){
    h=blend(h,.057*oval(x,y-.523,.029,.058))
    const lobe=oval(X-.046,y-.568,.009,.027)
    h=blend(h,.057*lobe+.003*ridge(lobe-.72,.14))
    const hair=max(oval(x,y-.617,.052,.046),oval(x,y-.663,.022,.024))
    const curls=cos(688*y)*cos(677*x+1.38*sin(348*y))
    h=blend(h,hair*(.075+.0031*curls))
    const head=oval(x,y-.585,.046+.005*sin((y-.572)*39),.061)
    const nose=.012*oval(x,y-.578,.007,.021)+.008*oval(x,y-.567,.01,.007)
    const eyelid=y-.587-3*(X-.018)**2-.055*(X-.018)
    const mouth=y-.551-9*X*X
    const eye=ridge(X-.02,.013)*(.003*ridge(eyelid-.004,.0036)-.0035*ridge(eyelid,.0014)+.004*ridge(eyelid-.012,.004))
    const lips=ridge(x,.012)*(.004*ridge(mouth+.0005,.0046)-.0032*ridge(mouth,.0012))
    const brow=.0026*oval(x,y-.605,.003,.0035)
    h=blend(h,.083*head**.68+nose+eye+lips+brow+.004*oval(X-.022,y-.571,.016,.014))
 }
 // Paired feet and two staggered rings of lotus petals.
 let seat=0
 if(y<.187){
   h=blend(h,.051*oval(X-.034,y-.133,.031,.012))
   const edge=ease((.156-X)/.013)
   for(let j=0;j<2;j++){
     const phase=(x/.038)+j*.5
     const p=phase-Math.round(phase),k=(y-.065-.031*j)/.032
     seat+=.044*oval(p,k-.5,.5*sin(PI*unit(k))**.59+.00001,.65)*edge
   }
   seat+=edge*(.036*ridge(y-.129,.005)+.035*ridge(y-.06,.006))
 }
 const border=ease(min(u,v,1-u,1-v)*75)
 return (max(seat,h)+.004)*border
}
