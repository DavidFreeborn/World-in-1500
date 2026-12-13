// Separate sculpture on the north balustrades and on the bases of the
// upper columns. Local +z follows the jaw out from the stair or the shaft.
import {atelier,PI,tau,sin,cos,mix,abs} from './carving.js'
const signed=(t,e)=>Math.sign(t)*abs(t)**e
const bell=t=>Math.exp(-t*t)
export function serpent(mat,foot,seed){
 const {material,grid,finish}=atelier(mat,seed)
 const lime=material('stone',1.47,{side:2})
 const cut=lime(0xb3a58b),tooth=lime(0xd4c9ae)
 const main=lime(foot?0xc7bda8:0xd9cab1)
 const rough=(x,y,z,t=1)=>{
   const d=sin(19*x+23*y+27*z+seed)+.6*cos(59*y+39*z-45*x)+.47*sin(74*x+61*y-52*z+seed)
   const p=(foot?.0068:.0037)*d
   return [x+p*.69,Math.max(0,y+p),z+p*.48,t*(.975+.055*d)]
 }
 // Loft a sequence of sections from back to front. The upper and lower
 // boundaries of the section follow the arch of the mouth independently.
 function jaw(sections,carve,m=main){
   const rows=sections.length-1
   grid(m,124,rows*8,(u,v)=>{
     const t=v*rows,k=Math.min(rows-1,Math.floor(t))
     const a=sections[k],b=sections[k+1]
     const [z,low,high,half,exponent]=a.map((x,i)=>mix(x,b[i],t-k))
     const x=half*signed(cos(tau*u),exponent)
     const y=mix(low,high,(1+signed(sin(tau*u),exponent))*.5)
     return carve(x,y,z,half,u)
   },2.23,1.47)
 }
 const profile=foot?[
   [-.315,.098,.672,.319,.48],[-.146,.113,.693,.344,.43],[.037,.131,.678,.355,.453],
   [.183,.153,.687,.359,.45],[.301,.179,.706,.348,.47],[.413,.248,.718,.351,.472],
   [.553,.32,.729,.343,.517],[.714,.37,.766,.339,.574],[.845,.414,.783,.331,.543],
   [.947,.463,.778,.315,.561],[1.004,.495,.736,.292,.57],[1.039,.541,.697,.236,.641],
   [1.05,.613,.618,.003,.66]
 ]:[
   [-.181,.154,.649,.305,.51],[-.047,.137,.68,.328,.46],[.056,.123,.683,.348,.455],
   [.183,.145,.703,.354,.446],[.302,.183,.721,.353,.434],[.389,.243,.73,.349,.491],
   [.524,.327,.735,.344,.489],[.718,.392,.776,.337,.524],[.81,.416,.797,.33,.533],
   [.884,.443,.796,.302,.526],[.926,.48,.766,.274,.568],[.947,.521,.685,.229,.59],
   [.956,.606,.611,.001,.6]]
 jaw(profile,(x,y,z,w,angle)=>{
   const a=abs(x),sign=Math.sign(x)
   // Eye in a sinuous recessed socket below a heavy overhanging brow.
   const height=.502+.082*(z-.366)+.02*cos((z-.414)*15)
   const h=y-height,b=(z-.35)/.153
   const socket=Math.hypot(b,h/.088)
   const lid=.041*bell((socket-1.19)/.197)-.069*bell(socket/.86)
   const eye=.063*bell((socket-.469)/.205)-.017*bell(socket/.227)
   const brow=.019*bell((h-.117)/.044)*bell(b*.618)
   const lip=.019*bell((y-.266-.415*(z-.356))/.043)*bell((z-.635)/.416)
   const line=.015*bell((y-.318-.418*(z-.349))/.015)*bell((z-.641)/.33)
   const feather=foot?0:.011*cos((z+.273*y)*92)*bell((z+.063)/.131)
   const d=bell((a-.347)/.124)*(lid+eye+brow+lip-line+feather)
   const hole=Math.hypot((a-.203)/.076,(y-.653)/.049)
   const nostril=(foot?1:.82)*bell((z-(foot?1.01:.903))/.106)
   const groove=-.044*bell(hole/.855)+.013*bell((hole-1.135)/.334)
   const rolls=.024*bell((z-.098)/.132)*bell((y-.38)/.166)
   const fade=.617*nostril*bell(hole)+(.309*bell(socket*.951)+.372*bell(socket/.35))*bell((a-.347)/.123)
   return rough(x+sign*(d+rolls),y,z+groove*nostril,1-fade-.222*Math.max(0,-sin(tau*angle)))
 })
 jaw([[-.222,0,.182,.295,.43],[-.067,0,.217,.344,.389],[.109,0,.234,.354,.386],
      [.276,0,.193,.351,.422],[.417,0,.156,.337,.48],[.677,0,.146,.33,.445],
      [.81,0,.159,.323,.426],[.867,.008,.157,.291,.393],[.893,.034,.132,.256,.559],
      [.9,.089,.091,.003,.609]],
   (x,y,z)=>rough(x,y,z,.862+.12*bell((y-.133)/.038)))
 // Two subtly diverging halves of a tongue, flaring toward the broken
 // forward edge. The shape is more worn at the base of the stair.
 const size=foot?.921:1
 for(const s of [-1,1]){
   grid(cut,36,33,(u,v)=>{
     const end=Math.sqrt(Math.max(0,1-Math.max(0,1-(1-v)*12)**2))
     const a=u*tau,w=(.087+.028*v)*end
     const x=s*(.084+.041*v*v)+w*signed(cos(a),.48)
     const y=.131+.01*cos(9*v)+.081*end*signed(sin(a),.488)
     const z=.716+v*.56*size-.059*bell(x/.043)*v**8-.017*abs(cos(a))*end*v**5
     return rough(x,y,z,.793+.125*v)
   },.607,.56)
   // A broad spiral on the cheek is part of the carved block. Its
   // inward-turning ridge projects only a few centimetres from the side.
   // The coil rises from a continuous disc that joins both jaws.
   grid(main,72,13,(u,v)=>{
     const a=s*tau*u,r=v*.181
     const x=.347+.022*(1-v)-.119*v**7
     return rough(s*x,.253+r*sin(a),.187+r*cos(a),.925)
   },1.137,.22)
   grid(main,104,11,(f,v)=>{
     const u=s<0?1-f:f
     const t=-.37+u*PI*2.596,r=.166-.146*u
     const width=.04*(.72+.28*sin(u*PI))
     const q=r+width*(2*v-1)
     const z=.189+q*cos(t),y=.242+q*sin(t)
     return rough(s*(.302+.091*sin(PI*v)**.664),y,z,.854+.164*sin(PI*v))
   },.805,.093)
   // The teeth belong to the overhanging lip. The exposed ends are
   // blunt and unequal, with heavier losses on the lower pair of heads.
   for(let j=0;j<4;j++){
     const z=(foot?.835:.791)-j*.106,upper=.307+.41*(z-.337)
     const length=!j?(foot?.208:.224):.115-j*.004
     grid(tooth,19,13,(u,v)=>{
       const a=u*tau,h=upper-v*length
       const width=(j?.052:.063)*(1-.34*v-.66*v**9)
       return rough(s*.216+width*cos(a),h,z+width*sin(a)-.029*v*v,.726+.233*v)
     },.35,length)
   }
 }
 return finish()
}
