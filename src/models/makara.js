// A stone discharge channel seen end on, with the rim of the snout
// following the cut in the andesite. Model coordinates point outwards
// along +Z. Section radii and centres are in metres.
import {atelier,PI,tau,cos,sin} from './carving.js'
import {relief} from './stonework.js'

function body(shop,paint,level){
 const {grid,orb,local}=shop
 const {ribbon,leaf,scroll,volume}=relief(shop)
 const far=level===0,near=level===2,n=near?48:far?10:24
 const rock=paint(0xffffff),high=paint(0xfff9f0,1.109)
 const shadow=paint(0xd0c9b9,.61),deep=paint(0x83796b,.34)
 // Follow the cross section down the throat, over the turned lip and
 // along the back of the head. No cap across the outlet.
 const courses=far?[[.08,.05,.17,0,.19],[.127,.071,.798,.01,.4],
   [.226,.138,.841,0,1],[.26,.239,.436,.048,1],[.227,.198,-.26,.039,.69]]:
  [[.082,.037,-.251,.021,.07],[.102,.051,.201,.018,.10],[.114,.065,.557,.011,.19],
   [.132,.071,.736,.006,.43],[.148,.085,.803,.004,.74],[.155,.098,.835,.006,.91],
   [.186,.124,.857,.005,1.08],[.206,.133,.841,.007,1.01],[.223,.143,.804,.008,.91],
   [.225,.15,.788,.006,.63],[.232,.17,.774,.008,.92],[.238,.173,.756,.014,1],
   [.227,.174,.714,.013,.85],[.226,.172,.631,.019,.85],[.247,.218,.475,.05,1],
   [.254,.219,.348,.054,1],[.243,.208,.206,.05,.81],[.242,.178,-.27,.042,.75]]
 grid(rock,n,courses.length-1,(u,v,i,j)=>{
   const [a,b,z,y,k]=courses[j],t=tau*u
   return [a*sin(t),y+b*cos(t),z-.066*sin(t)**2*v+.031*cos(t)*sin(v*PI),k]
 },1.29,1.91)
 const ball=(m,x,y,z,a,b,c)=>orb(m,x,y,z,a,b,c,near?26:far?6:13,near?14:far?4:8)
 // Sweep the raised trunk through a hooked profile. The saddle joins
 // the skull at the brow and a roll turns back above the lower lip.
 const trunk=far?[[.541,.12,.151],[.746,.203,.106],[.787,.389,.072],[.666,.409,.052]]:
   [[.449,.118,.142],[.557,.159,.147],[.641,.173,.141],[.706,.192,.119],[.765,.233,.106],
    [.801,.283,.096],[.817,.345,.083],[.811,.395,.077],[.784,.441,.073],[.736,.471,.068],
    [.676,.48,.064],[.625,.467,.061],[.591,.431,.057],[.582,.383,.051],[.603,.346,.049],
    [.642,.333,.049],[.669,.352,.043],[.663,.379,.029],[.64,.38,0]]
 grid(high,far?7:near?30:14,trunk.length-1,(u,v,i,j)=>{
   const [z,y,r]=trunk[j],a=trunk[Math.max(0,j-1)],b=trunk[Math.min(trunk.length-1,j+1)]
   const q=Math.atan2(b[0]-a[0],b[1]-a[1]),t=tau*u
   const cut=r*(1-.052*cos(6*t))
   return [cut*1.13*sin(t),y-cut*sin(q)*cos(t),z+cut*cos(q)*cos(t),.867-.086*cos(6*t)]
 },.53,.72)
 for(const k of [-1,1]){
   ball(rock,k*.161,.131,.462,.126,.178,.194)
   if(far)continue
   // Carved whorls continue around the side of the projecting stone.
   local(k*PI/2,.221*k,.035,.408,()=>{
     ball(rock,0,0,.002,.227,.173,.062)
     scroll(high,.029*k,-.011,.048,.133,k,-.59,near?34:15)
     for(let i=0;i<5;i++)leaf(rock,.101*k,.025+i*.026,.018,.084,.248-i*.017,.044,k*(1.98-.37*i),near?9:4,near?10:5,.034*k)
   })
   local(k*.732,k*.208,.19,.544,()=>{
     ball(shadow,0,0,0,.103,.082,.056)
     ball(high,0,0,.026,.071,.063,.051)
     ball(rock,0,.005,.069,.041,.041,.021)
     ball(shadow,0,.005,.088,.016,.017,.006)
     for(const r of [1,-1])ribbon(rock,Array.from({length:near?21:11},(_,i)=>{
       const q=i/(near?20:10)
       return [k*(q-.5)*.196,r*sin(q*PI)*.068+.021*q,.027,.012+sin(q*PI)*.011]
     }),1.09,near?8:4)
     ball(rock,k*.034,.094,-.022,.121,.093,.066)
     scroll(high,k*.054,.096,.016,.094,k,-.55,near?36:16)
     ribbon(high,[[-.116*k,.017,.026,.024],[-.047*k,.079,.041,.035],[.027*k,.112,.021,.021],[.066*k,.12,.002,.006]],1.2,6)
   })
   volume(high,[[.102*k,.026,.854,.002,.001],[.124*k,.061,.845,.016,.022],
     [.133*k,.101,.816,.032,.053],[.144*k,.147,.752,.032,.063],[.161*k,.158,.693,.008,.017]],near?21:10)
   ball(high,k*.068,.151,.774,.05,.039,.057)
   ball(shadow,k*.069,.156,.822,.023,.017,.013)
   if(near){
     for(let i=0;i<4;i++)ball(rock,(.015+i*.028)*k,.075-i*.002,.813-.003*i,.016,.028-i*.003,.022)
     for(let i=0;i<3;i++)leaf(high,k*(.071+.038*i),.255,.437-i*.033,.103,.185,.066,k*(.47+.17*i),8,9)
   }
 }
}

export function outletProxy(shop,paint){
 body(shop,paint,0)
}
export function outletGeometry(level){
 const shop=atelier(()=>null,448)
 body(shop,shop.material(),level)
 const g=shop.finish().children[0].geometry
 g.computeBoundingSphere()
 return g
}
