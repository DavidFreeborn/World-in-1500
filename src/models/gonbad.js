// Gonbad-e Qabus. Each bay consists of a cylindrical panel between the
// returning faces of two right-angled buttresses. All three batter together.
import {atelier,PI,mix,sin,cos,sqrt,abs,polar,tau,round} from './carving.js'

export function build({mat}){
  const {material,rnd,around,grid,face,facedBlock,lathe,box,finish}=atelier(mat,397)
  const silk=material('stone',3.2),arch=silk(0x945c31),buff=silk(0xd59b5e)
  const earth=silk(0xb88958),mortar=silk(0xa3774d),shadow=silk(0x3e261e)
  const plank=material('wood',1.8),cypress=plank(0x875535),iron=material('bronze',1)(0x554137)
  const H=36.14,roof=15.93,A=PI/10,r=7.413,tip=8.5
  const shrink=y=>mix(1,7.729/tip,y/H)
  const offset=(tip-sqrt(2*r*r-tip*tip))*.5
  const ang=A-Math.asin(offset/r)
  function brick(y){
    const stain=.044*(sin(y*.67)+sin(y*1.21))+Math.min(.05,y*.03)
    return silk([0xc89d75,0xd4ab81,0xc39671,0xd0a075,0xc59d7a,0xc19a78][Math.floor(rnd()*6)],.927+rnd()*.132+stain)
  }
  function stack(get,low,high,len,n,course,colour=brick){
    const p=(t,y,dr=0)=>get(t,y,dr)
    grid(mortar,n,1,(u,v)=>p(u,mix(low,high,v),-.008),len,high-low)
    const m=round((high-low)/course)
    for(let i=0;i<m;i++){
      const y=mix(low,high,i/m)+.002,h=mix(low,high,(i+1)/m)-.002
      let a=0
      while(a<.9999){
        let b=a+((i%2&&a===0)||rnd()<.115?.176:.355)*(.868+.264*rnd())/len
        if(b>1-.137/len)b=1
        const u=a+.0016/len,v=b-.0016/len,d=rnd()*.007
        const m=colour(y)
        const pad=.002+.005*rnd()
        const vertices=[[u,y],[v,y],[v,h],[u,h]]
        const inner=vertices.map(([s,t])=>p(s,t,-.009))
        const lip=vertices.map(([s,t])=>{
          const chip=rnd()**6*.014
          return p(s+(s===u?1:-1)*(pad+chip)/len,t+(t===y?1:-1)*(pad+chip),d+.0014*rnd())
        })
        facedBlock(m,inner,lip,(v-u)*len,h-y,a*len,y)
        a=b
      }
    }
  }
  const arc=(u,y,d)=>polar(mix(-ang,ang,u),y,r*shrink(y)+d)
  const length=2*r*ang
  around(10,i=>{
    // Adjacent faces meet without an intervening flat at the tip.
    for(const k of [-1,1]){
      const [sx,,sz]=polar(k*ang,0,r),[tx,,tz]=polar(k*A,0,tip)
      const flank=(u,y,d)=>{
        const t=k===1?u:1-u
        return [mix(sx,tx,t)*shrink(y),y,mix(sz,tz,t)*shrink(y)+d]
      }
      stack(flank,0,H-.451,offset*sqrt(2),1,.117)
    }
    if(i!==0)stack(arc,0,6.32,length,12,.104)
    stack(arc,7.36,31.764,length*.966,12,.113)
    stack(arc,32.806,H-.451,length*.926,12,.112)
    // Reserved panels for the two repetitions of the foundation inscription.
    for(const y of [6.32,31.764]){
      grid(earth,16,1,(u,t)=>arc(u,y+t*1.043,-.021),length,1.043)
      for(const j of [0,1]){
        const h=y+j*.921
        grid(arch,16,1,(u,t)=>arc(u,h+t*.123,.017),length,.123)
        grid(buff,16,1,(u,t)=>arc(u,h+.036+t*.058,.039),length,.058)
        grid(arch,16,1,(u,t)=>arc(j===0?.031*u:.969+.031*u,y+1.043*t,.014),.072,1.043)
      }
    }
  })
  // Two real arched openings, one inside the other. The side niches are
  // formed from overlapping pointed cells below the outer vault.
  function doorway(w,h,rise,depth,rear,outer){
    const R=r+.002
    const apex=x=>h-rise+rise*sqrt(Math.max(0,1-abs(x/w)**1.42))
    const reveal=(x,y)=>outer?sqrt((R*shrink(y))**2-x*x):depth
    const reach=outer?r*sin(ang):1.111
    for(const k of [-1,1]){
      // Ruled spandrel. Both edges use the same stations as the
      // corresponding soffits, including the vertical tangent at the jamb.
      // The back arch used to approximate the outer one with eight chords.
      const n=32,across=14
      grid(earth,n,across,(u,v)=>{
        const t=k>0?u:1-u
        const a=t*PI/2,lo=w*sin(a),hi=reach*sin(a)
        const top=outer?6.32:4.688+1.008*sqrt(Math.max(0,1-sin(a)**1.42))
        const x=mix(lo,hi,v),y=mix(apex(lo),top,v)
        return [k*x,y,reveal(x,y)]
      },reach,1.43)
      // Share the diagonal edge vertex for vertex, including after quantisation.
      grid(earth,across,10,(u,v)=>{
        const x=mix(w,reach,k>0?u:1-u)
        const y=mix(-.01,mix(h-rise,outer?6.32:4.688,(x-w)/(reach-w)),v)
        return [k*x,y,reveal(x,y)]
      },reach-w,h-rise)
      const front=(x,y)=>[k*x,y,reveal(x,y)]
      const ys=h-rise
      const quad=(m,a,b,c,d)=>k>0?face(m,a,b,c,d):face(m,d,c,b,a)
      quad(arch,front(w,.01),front(w,ys),[k*w,ys,rear],[k*w,.01,rear])
      for(let j=0;j<n;j++){
        const a=j*PI/(2*n),b=(j+1)*PI/(2*n)
        const xa=w*sin(a),xb=w*sin(b),ya=apex(xa),yb=apex(xb)
        quad(arch,[k*xa,ya,rear],[k*xb,yb,rear],front(xb,yb),front(xa,ya))
        const pt=(v,t)=>{
          const x=(w+.156*t)*sin(v),y=apex(w*sin(v))+.161*t*cos(v)
          return [k*x,y,reveal(x,y)+.018]
        }
        quad(brick(ya),pt(a,0),pt(b-.003,0),pt(b-.003,1),pt(a,1))
      }
      for(let i=0;i<36;i++){
        const h0=i*ys/36,h1=(i+1)*ys/36-.006
        const trim=(x,y)=>[k*x,y,reveal(x,y)+.016]
        quad(brick(h0),trim(w,h0),trim(w+.14,h0),trim(w+.14,h1),trim(w,h1))
      }
    }
  }
  doorway(1.111,5.696,1.008,0,6.462,true)
  doorway(.785,4.396,.819,6.462,5.88,false)
  for(const k of [-1,1])for(let j=0;j<3;j++){
    const cx=k*(.91-.276*j),y=4.037+j*.319
    for(let i=0;i<9;i++){
      const p=t=>[cx+.231*cos(t),y+.281*sin(t),6.476+.397*sin(t)]
      face(buff,p(i*PI/9),p((i+1)*PI/9),[cx,y+.899,6.469])
      face(arch,p((i+1)*PI/9),p(i*PI/9),[cx,y+.507,6.429])
    }
  }
  box(shadow,0,2.265,5.828,1.639,4.47,.104)
  for(let j=0;j<12;j++){
    const x=(j-5.5)*.128,h=3.268+.82*sqrt(1-abs(x/.785)**1.42)
    box(plank(0x77462a,.79+rnd()*.24),x,.31+h*.5,5.891,.125,h,.045)
  }
  for(const k of [-1,1]){
    for(const y of [.61,2.34,3.44])box(cypress,.389*k,y,5.933,.762,.116,.042)
    for(const y of [.786,3.192])box(iron,.629*k,y,5.943,.29,.049,.036)
  }
  for(let j=0;j<2;j++)box(earth,0,.098+j*.179,7.146-.17*j,2.295,.18,2.718-.368*j)
  lathe(earth,0,0,[[6.632,H-.672],[6.882,H-.616,arch],[7.067,H-.493],[7.722,H-.451],[7.767,H-.371,buff],[7.819,H-.329],[7.922,H-.217],[7.985,H-.177,arch],[8.041,H-.105,buff],[8.073,H],[8.037,H]],140)
  // The cone has one opening in the east. The entrance faces south.
  const surface=(angle,y,d=0)=>polar(angle,y,8.037*(1-(y-H)/roof)+d)
  const width=.065,azimuth=-PI/2
  function cone(from,to,y,top){
    const len=(to-from)*8.037*(1-((top+y)*.5-H)/roof)
    stack((u,h,d)=>surface(mix(from,to,u),h,d),y,top,len,Math.max(5,round(len/.44)),.177,()=>silk(0xbf8040,.921+rnd()*.128))
  }
  const lo=H+3.14,hi=lo+1.85
  cone(-PI,PI,H,lo)
  cone(azimuth+width,azimuth+tau-width,lo,hi)
  for(let j=0;j<12;j++)cone(-PI,PI,mix(hi,H+roof,j/12),mix(hi,H+roof,(j+1)/12))
  lathe(earth,0,0,[[.065,H+roof-.104],[0,H+roof]],18)
  grid(shadow,6,1,(u,v)=>surface(azimuth+(2*u-1)*width,mix(lo,hi,v),-.472),1.83,2)
  for(const k of [-1,1]){
    const a=azimuth+k*width,y=k<0?lo:hi
    grid(arch,4,1,(u,v)=>surface(a,mix(lo,hi,v),k>0?-.475+.475*u:-u*.475),.475,2)
    grid(earth,8,1,(u,v)=>surface(azimuth+width*(u*2-1),y,k>0?-.475*(1-v):-.475*v),1.83,.475)
  }
  return finish()
}
