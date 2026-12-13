// Original relief studies for the Song facing bricks and the Timurid dome.
// Height, colour and normal are evaluated from the same die or tessera.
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
function timurid(u,v,dust,salt){
 const x=2*u-1,y=2*v-1
 const col=floor(u*11),row=floor(v*17)
 const offset=.0035*dust+.0012*salt
 const A=abs(x+offset),B=abs(y+offset)
 const d=A+.95*B
 const glass=value(col,row)
 const dx=abs(u*11-col-.5),dy=abs(v*17-row-.5)
 const grout=.5-max(dx,dy)+.023*dust+.015*salt
 const strip=abs(d-.619),vein=abs(d-.302)
 const flower=hypot(A,1.35*B)-.174-.043*cos(8*atan2(B*1.35,A))
 const beads=hypot(A-.562,1.35*B)
 const pearl=hypot(A,1.35*(B-.59))
 const star=abs(A-B*1.35)<.037&&d<.49
 let rgb=[54,155,165]
 if(strip<.154||vein<.053||flower<.044||A>.915)rgb=[29,66,103]
 if(strip<.039||vein<.018||flower<.011||star)rgb=[132,188,180]
 if(beads<.076||pearl<.06||d<.097)rgb=[184,137,67]
 if(beads<.036||pearl<.03||d<.059)rgb=[37,74,97]
 const lip=smooth((grout-.008)/.046)
 const pad=(1-4*dx**2)*(1-4*dy**2)
 const glaze=1+glass*.19+dust*.23+salt*.08+.078*pad-.13*bell((grout-.065)*29)
 const chip=smooth((.128-grout)*14)*smooth((dust+.31*salt-.356)*14)
 const h=lip*(.003+.00086*pad+.0018*glass-.0018*chip)+.00045*dust+.00012*salt
 return [rgb.map((k,i)=>lerp([108,99,82][i]*(1+.34*salt),k*glaze,lip*(1-chip))),h]
}
for(const [name,fn,w,h,W,H] of [['song',song,1536,768,.94,.46],['timurid',timurid,768,1152,1.05,1.49]]){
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
