// The stair terminals and the heads under the two temple columns are
// separate sculptures. +Z runs along the carved stone towards the nose.
import {atelier,PI,tau,sin,cos,mix,abs} from './carving.js'
import {relief} from './relief.js'
const signed=(t,e)=>Math.sign(t)*abs(t)**e
const bell=t=>Math.exp(-t*t)
export function serpent(mat,foot,seed){
 const {material,grid,finish}=atelier(mat,seed)
 const lime=material('stone',1.29,{side:2})
 const cut=lime(foot?0xa89b84:0xbba88a)
 const main=lime(foot?0xc5bba1:0xd3c3a9)
 const patina=(x,y,z,t=1)=>{
   const d=.38*sin(66*x+59*y+97*z+seed)+.31*cos(159*y+173*z-95*x)+.29*sin(194*x+131*y-152*z+seed)
   const p=(foot?.0039:.0024)*d
   return [x+p*.66,Math.max(0,y+p),z+p*.41,t*(.953+.104*d)]
 }
 // Loft flat-faced courses with independent chisel bevels on upper and
 // lower arrises. The closing face of the muzzle is broad and inclined.
 function jaw(sections,carve,m=main){
   const rows=sections.length-1
   grid(m,108,rows*5,(u,v)=>{
     const t=v*rows,k=Math.min(rows-1,Math.floor(t))
     const [z,low,high,half,r]=sections[k].map((x,i)=>mix(x,sections[k+1][i],t-k))
     const c=cos(tau*u),s=sin(tau*u),d=Math.max(abs(c),abs(s))
     const h=(high-low)/2
     let x=half*c/d,y=h*s/d
     const X=Math.max(0,abs(x)-half+r),Y=Math.max(0,abs(y)-h+r)
     if(X&&Y){
       const scale=r/Math.hypot(X,Y)
       x+=Math.sign(x)*X*(scale-1);y+=Math.sign(y)*Y*(scale-1)
     }
     return carve(x,low+h+y,z,half,u)
   },2.23,1.37)
 }
 const zTip=foot?1.021:.913
 const offset=foot?.108:0
 const profile=[
   [-.313,.129,.664,.312,.032],[-.141,.135,.677,.331,.033],
   [.016,.157,.679,.334,.032],[.206,.173,.695,.337,.03],
   [.307,.201,.692,.338,.032],[.377,.252,.686,.338,.035],
   [.464,.318,.679,.336,.037],[.584,.372,.69,.332,.039],
   [.691+offset*.32,.414,.714,.331,.036],[.745+offset*.71,.434,.745,.334,.033],
   [zTip-.121,.459,.791,.335,.041],[zTip-.056,.484,.794,.333,.046],
   [zTip-.013,.51,.769,.315,.035],[zTip,.534,.736,.298,.023],
   [zTip+.007,.56,.714,.258,.024],[zTip+.009,.621,.649,.063,.009],
   [zTip+.009,.635,.635,0,0]]
 jaw(profile,(x,y,z,w,angle)=>{
   const eye=Math.hypot((z-.364)/.142,(y-.505)/.096)
   const a=abs(x),cavity=bell((a-.33)/.061)*bell(eye*.98)
   const nostril=Math.hypot((a-.193)/.068,(y-.642)/.047)
   const f=bell((z-zTip)/.055)*bell(nostril)
   return patina(x-Math.sign(x)*.037*cavity,y,z-.055*f,1-.498*cavity-.686*f-.17*Math.max(0,-sin(tau*angle)))
 })
 const tip=foot?1.032:.841,h=foot?.231:.162
 jaw([[-.288,0,.189,.306,.025],[-.11,0,.225,.329,.021],[.179,0,.222,.327,.019],
   [.312,0,h+.012,.327,.022],[tip-.173,0,h,.327,.019],
   [tip-.071,.002,h+.009,.32,.029],[tip-.022,.021,h+.002,.318,.031],
   [tip,.041,h-.015,.289,.019],[tip+.014,.052,h-.036,.134,.021],
   [tip+.014,h*.5,h*.5,0,0]],(x,y,z)=>patina(x,y,z,.923))
 // The projecting fragment on the upper columns is a single slab with a
 // median notch, an ogee edge and an incised line separating the forks.
 const L=foot?.224:.507
 grid(main,104,42,(u,v)=>{
   const a=u*tau,w=foot?.239:.214
   const x=w*(.944+.071*v)*signed(cos(a),.34)
   const f=bell(x/.03),t=sin(a)
   const k=1-.225*v**10
   const y=.102+.089*k*signed(t,.376)-.022*f*Math.max(0,t)-.006*v
   const z=tip-.11+L*v-(.066*f+.021*abs(x/w)**6)*v**7
   return patina(x,y,z,.887-.327*f+.053*v)
 },1.16,L)
 grid(main,104,8,(u,v)=>{
   const a=u*tau,w=foot?.239:.214
   const x=w*1.015*signed(cos(a),.34)*(1-v),t=sin(a)
   const f=bell(x/.03)
   const y=.096+.089*.775*signed(t,.376)*(1-v)-.022*f*Math.max(0,t)*(1-v)
   return patina(x,y,tip-.11+L-.066*f-.021*abs(x/w)**6,.922-.298*f)
 },1.16,.167)
 for(const s of [-1,1]){
   // Turn the relief plane along each cheek. The undercut around the eye
   // sits inside a raised eyebrow leading to the scroll at the jaw.
   const sideGrid=(m,n,r,fn,...uv)=>grid(m,n,r,(u,v,i,j)=>{
     const [z,y,x,k]=s>0?fn(1-u,v,n-i,j):fn(u,v,i,j)
     const flatten=Math.max(0,x-.323)
     const edge=bell((z-.2)/.168)*bell((y-.25)/.169)
     const worn=(foot?.0036:.0015)*sin(47*z-28*y)*cos(75*z+41*y)
     return patina(s*(x-flatten*(.227-.147*edge)+worn),y,z,k)
   },...uv)
   const {stamp,line}=relief(sideGrid,main,0,0,0,1,1,98,92,.279,seed)
   stamp(.365,.525,.126,.086,[[1.22,.277],[1.156,.344],[1.086,.352],[.936,.354],
     [.814,.338,.721],[.743,.31,.45],[.676,.309,.526],[.591,.343,.881],[.54,.348],
     [.386,.369],[.233,.376,.985],[0,.379,.982]],.126,2.62,1,46)
   line([[.138,.385,.57],[.184,.522,.794],[.264,.607],[.406,.628],[.503,.59],[.567,.533,.52]],.035,.334,.041)
   line([[.139,.153],[.063,.226],[.072,.312],[.168,.398],[.416,.449],[.592,.468],[zTip-.155,.526],[zTip-.098,.586,.36]],.026,.326,.034)
   line([[.337,.267,.18],[.448,.33],[.594,.395],[zTip-.153,.465],[zTip-.087,.502,.49]],.016,.327,.029)
   // Straight flats on the face of the coil, with a deeper channel on
   // its inside. Carry its outer rim directly into the rising cheek.
   stamp(.18,.253,.173,.179,[[1.095,.224],[1.045,.334],[.972,.36],[.815,.362],
        [.669,.35,.889],[.33,.351,.84],[0,.34,.75]],0,2.12,.992,44)
   const coil=Array.from({length:62},(_,i)=>{
     const t=i/61,a=2.33+t*PI*2.312,r=.17-.149*t
     return [.18+r*cos(a),.249+r*sin(a),1.04-.317*t]
   })
   line(coil,.034,.362,.035)
   // Rows of pointed feather and scale incisions. Reduce their relief
   // near the ends where a stone edge would be particularly vulnerable.
   function plume(z,y,dx,dy,r,t){
     const len=Math.hypot(dx,dy)
     stamp(z,y,len,r,[[1,.306],[.967,.333,.631],[.851,.336,.941],[.673,.339,.971],[0,.342,1.019]],Math.atan2(dy,dx),1.71,t,15)
   }
   for(let k=0;k<(foot?5:4);k++)for(let j=0;j<(foot?6:4);j++){
     plume(.391+j*.098+(k%2)*.037,.035+.041*k,.053,.003,.019,.942+.058*sin(seed+j*2+k*5))
   }
   for(let j=0;j<7;j++)for(let k=0;k<3;k++)plume(-.073+k*.066,.35+j*.046,.05,-.012,.024,.961)
   for(let j=0;j<4;j++)plume(.521+j*.044,.597+.022*(j-2),.044,.019,.021,.984)
   // Only the upper pair retain a few worn teeth set along the lip.
   if(!foot)for(let j=0;j<5;j++){
     const z=.751-j*.073,upper=.335+.397*(z-.373),length=j?.078:.147
     grid(main,20,10,(u,v)=>{
       const a=u*tau,d=(j?.034:.052)*(1-.229*v-.771*v**9)
       return patina(s*.254+d*signed(cos(a),.64),upper-v*length,z+.717*d*signed(sin(a),.662)-.012*v*v,.802)
     },.27,length)
   }
   const front=relief(grid,main,0,0,zTip,1,1,42,36,-.071,seed)
   front.stamp(.193*s,.642,.073,.059,[[1.07,-.077,.767],[1,-.009],[.866,-.009],[.727,-.016],
     [.602,-.028,.861],[.509,-.048,.494],[0,-.059,.453]],s*.246,2.03,.952,38)
 }
 return finish()
}
