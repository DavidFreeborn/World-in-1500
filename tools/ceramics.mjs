// Original relief studies for the Song facing bricks and the Timurid dome.
// Height, colour and normal are evaluated from the same die or tessera.
import {votive} from '../src/models/votive.js'
import sharp from 'sharp'
import {random} from '../src/models/masonry.js'
const rand=random(3938)
const {sin,cos,atan2,hypot,PI,min,max,abs,floor,exp}=Math
const unit=x=>max(0,min(1,x))
const smooth=x=>unit(x)**2*(3-2*unit(x))
const lerp=(a,b,t)=>a+(b-a)*t
const table=Float32Array.from({length:65536},()=>rand()-.5)
function value(x,y){return table[(x&255)+((y&255)<<8)]}
function noise(x,y){
 const i=floor(x),j=floor(y),a=smooth(x-i),b=smooth(y-j)
 return lerp(lerp(value(i,j),value(i+1,j),a),lerp(value(i,j+1),value(i+1,j+1),a),b)
}
const bell=t=>exp(-t*t)
function petals(x,y,n,start,reach,width,turn){
 const a=atan2(y,x)+turn,r=hypot(x,y)
 const phase=a-Math.round(a*n/(2*PI))*(2*PI/n)
 const q=(cos(phase)*r-start)/reach
 if(q<=0||q>=1)return 0
 const w=(sin(PI*q)**.67)*width*(.65+.52*q),t=sin(phase)*r/w
 const volume=smooth((1-abs(t))*2.4)*sin(PI*q)**.47
 return volume*(.86-.23*bell(t*7)+.14*bell((abs(t)-.58)*6))
}
function song(u,v,dust,salt){
 const id=floor(2*u)+2*floor(2*v)
 const x=4*(u*2%1-.5)+.015*dust,y=2*(v*2%1-.5)+.014*salt
 const X=abs(x),Y=abs(y)
 const edge=1-hypot(max(X-1.85,0),max(Y-.85,0))/.15
 const t=min(.15*edge,1-Y,2-X)
 const frame=.29*bell((t-.087)*30)+.14*bell((t-.165)*55)
 const count=[8,12,6,10][id]
 const r=hypot(x,y),a=atan2(y,x)
 const bead=.08*bell((r-.748)*42)*(.78+.22*cos(32*a))
 const outer=petals(x,y,count,.22,.476,.72*2/count,PI/count)
 const inner=petals(x,y,count,.115,.388,.60*2/count,0)
 const heart=.8*bell(r/.122)+.34*bell((r-.146)*30)
 const rosette=outer*.48+inner*.54+heart+bead
 // Two smaller heads grow out of an undulating stem. The scroll turns
 // back on itself in the space above and below each side flower.
 const sx=X-1.29,sy=y*(id%2===0?1:-1)
 const small=.43*petals(sx,sy,7,.065,.343,.147,.32)+.51*bell(hypot(sx,sy)/.099)
 let tendril=0
 for(const k of [-1,1]){
   const bx=sx*k+.205,by=sy*k-.431
   const d=hypot(bx,by),theta=atan2(by,bx)
   const radius=.196+.044*theta
   const line=min(abs(d-radius),abs(d-radius-.276))
   const clip=smooth((.72-Y)*10)*smooth((1.8-X)*9)*smooth((X-.65)*8)
   tendril+=clip*(.33*bell(line/.044)+.12*bell((line-.062)/.018))
 }
 const roll=smooth(t/.067)
 const relief=roll*(frame+rosette+small+tendril+.2)
 const ink=.54+.28*roll+.37*relief-.16*bell((t-.132)/.02)
 const base=[[152,103,65],[105,104,70],[121,80,53],[146,96,56]][id]
 return [base.map((k,i)=>k*(ink+.22*dust+.096*salt)+[23,32,17][i]*relief),.012*relief+.001*dust+.00035*salt]
}
// Relief in the Kaifeng niche. The mesh carries the deep section.
 // The normal map only needs the shorter wavelength cuts.
function niche(u,v,dust,salt){
 const z=votive(u,1-v),hm=votive(u-.006,1-v)+votive(u+.006,1-v)+votive(u,1-v-.003)+votive(u,1-v+.003)
 const wear=(z-.25*hm)
 const x=abs(u-.5),y=1-v
 const t=.028+y*.799,X=x*.436
 const halo=hypot(X,t-.587)
 const green=hypot(X,(t-.44)*.54)<.175&&z<.032
 const hand=X<.028&&t>.384-.18*X&&t<.452&&z>.079
 const skin=((t>.527&&t<.639&&z>.044)||hand)
 const hair=t>.606&&t<.691&&z>.038&&(!skin||t>.628+.011*bell(X/.033))
 const amber=green?(abs(halo-.106)<.009?[157,115,62]:[68,97,76]):
   skin?[172,116,63]:hair?[116,72,43]:[144,87,44]
 const lids=t-.586-6*(X-.018)**2-.079*(X-.018)
 const lips=t-.55-11*X*X+.0016*cos(340*X)
 const lines=skin?(.42*bell(lids/.0016)+.31*bell((lids-.012+17*(X-.019)**2)/.002))*bell((X-.02)/.013)+.38*bell(lips/.0014)*bell(X/.013):0
 // Dark glaze collects under the raised outlines. Retain the crisp
 // fine ridges of the die in the normal map after filtering the mesh.
 const s=.789+.26*smooth(z/.045)+.131*dust+.056*salt+.165*smooth((wear+.002)*198)-lines
 return [amber.map((c,i)=>c*s+z*[145,183,121][i]),.15*z+.445*wear+.00014*dust+.00008*salt]
}
const chalk=[209,204,173],teal=[55,138,143],blue=[39,68,101],ink=[32,49,74],saffron=[182,132,71]
function tessera(u,v,dust,salt,cols,rows,rgb,joint=1){
 const a=u*cols,b=v*rows,i=floor(a),j=floor(b)
 const x=abs(a-i-.5),y=abs(b-j-.5)
 const gap=min(.5-max(x,y),joint)+.015*dust+.02*salt
 const glass=value(i,j),lip=smooth((gap+.005)/.042)
 const crown=(1-4*x*x)*(1-4*y*y)
 const glaze=.986+.245*glass+.16*dust+.1*salt+.069*crown-.08*bell((gap-.062)*26)
 const chip=smooth((.097-gap)*19)*smooth((dust+.49*salt-.28)*19)
 const h=lip*(.0024+.0011*crown+.00154*glass-.0021*chip)+.00037*dust+.00011*salt
 return [rgb.map((c,k)=>lerp([111,101,84][k]*(1+.25*salt),c*glaze,lip*(1-chip))),h]
}
// Cut mosaic on the entrance jambs. Two rotated sets of squares
// cross at the points of the stars. Returns interlock at the corners.
function girih(u,v,dust,salt){
 const x=abs(u*2-1+.004*dust),y=abs(v*2-1+.003*salt)
 const a=max(x,y),b=min(x,y),A=(a+b)*Math.SQRT1_2,B=(a-b)*Math.SQRT1_2
 const s=min(a,A),t=max(a,A)
 const rosette=(r,theta)=>{
   const z=theta*8
   const l=r-.316-.106*cos(z)
   let c=abs(l)<.021?chalk:l<0?teal:blue
   if(r<.129)c=r<.082?saffron:ink
   else if(r<.2)c=abs(sin(z))<.28?chalk:blue
   else if(r<.356+.076*cos(z)&&cos(z)>.42)c=cos(z)>.93?chalk:ink
   return c
 }
 let c=ink
 const X=1-b,Y=1-a
 const spoke=min(abs(b-.31),abs(B-.31))
 const stripe=min(abs(t-.766),abs(s-.531),abs(a-b-.427))
 if(s<.533)c=rosette(hypot(a,b),atan2(b,a))
 else if(t<.759)c=spoke<.038?saffron:teal
 else if(spoke<.038)c=teal
 if(X+Y<.641)c=rosette(1.38*hypot(X,Y),atan2(Y,X)+PI/8)
 if(s>.456&&X+Y>.537){
    if(stripe<.063)c=ink
    if(stripe<.044)c=chalk
    if(stripe<.017)c=teal
 }
 const rim=abs(X+Y-.607)
 if(rim<.047)c=rim>.031?ink:chalk
 if(abs(s-.475)<.034)c=abs(s-.475)<.017?chalk:ink
 if(Y<.033)c=Y<.012?chalk:teal
 return tessera(u,v,dust,salt,9,9,c,11*min(abs(stripe-.043)+.001,abs(rim-.047),abs(s-.475)))
}
// Small rectangular glazed bricks run through the ornament rather
// than stopping at the edge of an applied lozenge.
function banai(u,v,dust,salt){
 const x=abs(2*u-1+.003*dust),y=abs(2*v-1+.004*salt)
 const d=x+y,r=min(d,2-d),m=min(x,y,1-x,1-y)
 const belt=min(abs(r-.68),abs(r-.41))
 let c=d<1?blue:teal
 if(r<.333)c=(m<.059)?chalk:saffron
 if(belt<.121)c=ink
 if(belt<.079)c=teal
 if(belt<.028)c=chalk
 if(r>.815)c=m<.103?blue:ink
 if(r>.904)c=m<.103?teal:chalk
 if(r<.16)c=blue
 return tessera(u,v,dust,salt,13,13,c)
}
function timurid(u,v,dust,salt){
 const x=2*u-1,y=2*v-1
 const col=floor(u*13),row=floor(v*21)
 const offset=.0035*dust+.0012*salt
 const A=abs(x+offset),B=abs(y+offset)
 const d=A+.95*B
 const glass=value(col,row)
 const dx=abs(u*13-col-.5),dy=abs(v*21-row-.5)
 const grout=.5-max(dx,dy)+.023*dust+.015*salt
 const strip=abs(d-.619),vein=abs(d-.302)
 const flower=hypot(A,1.35*B)-.174-.043*cos(8*atan2(B*1.35,A))
 const beads=hypot(A-.562,1.35*B)
 const pearl=hypot(A,1.35*(B-.59))
 const star=abs(A-B*1.35)<.037&&d<.49
 let rgb=[57,146,154]
 if(strip<.154||vein<.053||flower<.044||A>.915)rgb=[41,76,108]
 if(strip<.039||vein<.018||flower<.011||star)rgb=[116,178,174]
 if(beads<.076||pearl<.06||d<.097)rgb=[172,180,145]
 if(beads<.036||pearl<.03||d<.059)rgb=[37,74,97]
 const lip=smooth((grout-.008)/.046)
 const pad=(1-4*dx**2)*(1-4*dy**2)
 const glaze=1+glass*.31+dust*.183+salt*.109+.078*pad-.13*bell((grout-.065)*29)
 const chip=smooth((.128-grout)*14)*smooth((dust+.31*salt-.356)*14)
 const h=lip*(.003+.00086*pad+.0018*glass-.0018*chip)+.00045*dust+.00012*salt
 return [rgb.map((k,i)=>lerp([108,99,82][i]*(1+.34*salt),k*glaze,lip*(1-chip))),h]
}
for(const [name,fn,w,h,W,H] of [['votive',niche,576,1056,.436,.799],['girih',girih,1024,1024,.789,.789],['banai',banai,896,896,.724,.724],['song',song,1536,768,.94,.46],['timurid',timurid,768,1152,1.05,1.49]]){
 if(process.argv.length>2&&!process.argv.includes(name))continue
 const albedo=Buffer.alloc(w*h*3),normal=Buffer.alloc(w*h*3),height=new Float32Array(w*h)
 const byte=x=>max(0,min(255,Math.round(x)))
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=x+y*w
    const dust=noise(x/39,y/39)+.46*noise(x/13,y/13)+.29*noise(x/6,y/6)
    const grit=noise(x/2.5,y/2.5)+.21*noise(x/1.46,y/1.46)
    const [rgb,z]=fn((x+.5)/w,(y+.5)/h,dust,grit)
    height[i]=z
    for(let k=0;k<3;k++)albedo[3*i+k]=byte(rgb[k]+7*(rand()-.5))
 }
 const read=(x,y)=>height[(x+w)%w+((y+h)%h)*w]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=x+y*w
   const dx=(read(x-1,y)-read(x+1,y))*w/(2*W)
   const dy=(read(x,y+1)-read(x,y-1))*h/(2*H)
   const power=127/hypot(dx,dy,1)
   normal[3*i]=byte(128+power*dx);normal[3*i+1]=byte(128+power*dy);normal[3*i+2]=byte(128+power)
 }
 for(const [data,k] of [[albedo,name],[normal,name+'-n']]){
   await sharp(data,{raw:{width:w,height:h,channels:3}}).webp({quality:93,effort:5,smartSubsample:true}).toFile('public/textures/'+k+'.webp')
 }
}
