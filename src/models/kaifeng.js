// Octagonal Kaibao Temple pagoda. Door and bay dimensions of the first
// twelve levels follow the 1923 survey in the 1932 Yingzao Xueshe journal.
import {atelier,PI,abs,sin,cos,round} from './carving.js'

export function build({mat}){
  const {material,rnd,around,local,box,rod,orb,face,grid,lathe,rect,flower,boss,finish}=atelier(mat,1049)
  const glaze=material('tile',1.375,{roughness:.465,metalness:.147})
  const bronze=material('bronze',2,{roughness:.43,metalness:.52})
  const dark=glaze(0x3e3030),brown=glaze(0x784d3b),green=glaze(0x46695b),black=glaze(0x1c1718)
  const umber=glaze(0x5e4032),ochre=glaze(0xc48d46),edge=glaze(0x9d6547),gold=glaze(0xe4ad57)
  const brass=bronze(0xa26a3d),bell=bronze(0x544032)
  const kiln=()=>glaze([0x6c453b,0x77513f,0x64443c,0x715448,0x735044,0x49645c,0x896549,0x4d514b,0x65413b][Math.floor(rnd()*9)],.836+.272*rnd())
  const t=Math.tan(PI/8)
  const side=[4.16,4.07,3.91,3.91,3.65,3.48,3.36,3.10,2.92,2.73,2.51,2.40,2.23]
  const doorH=[1.65,1.42,1.37,1.22,1.2,1.2,1.18,1.09,.77,.93,.80,.84,.82]
  const doorW=[.48,.63,.6,.62,.64,.62,.56,.6,.58,.58,.53,.48,.48]
  const wall=[2.761,1.56,1.51,1.36,1.34,1.34,1.32,1.23,1.11,1.07,.94,.98,.967]
  const total=wall.reduce((n,h)=>n+h,0),extra=(50.09-total)/13
  // Profile lands at the next floor, after a series of flat brick ledges
  // and a shallow glazed roof continuous around the eight facets.
  function band(r,y,h,m,top=r){
    const point=(s,r,y)=>[s*r*t,y,r]
    face(m,point(-1,r,y),point(1,r,y),point(1,top,y+h),point(-1,top,y+h))
  }
  function bracket(x,y,r){
    local(0,x,y,r,()=>{
      box(umber,0,.084,.094,.242,.171,.259,.31,.273)
      box(edge,0,.194,.127,.463,.081,.194)
      box(green,0,.248,.182,.127,.165,.499,.193,.482)
      for(const k of [-1,1]){
        box(brown,k*.168,.282,.143,.119,.128,.167,.181,.21)
        box(edge,k*.133,.46,.436,.086,.091,.121,.147,.164)
      }
      box(umber,0,.369,.396,.42,.096,.199)
      box(green,0,.418,.267,.154,.134,.615)
      box(brown,0,.51,.502,.539,.085,.161)
    })
  }
  function niche(y,z,h){
    local(0,0,y,z,()=>{
      const r=.271*h
      rect(dark,0,h*.5,0,2*r+.072,h)
      for(let i=0;i<3;i++){
        const w=r*(1-i*.234)
        rect(i%2?ochre:edge,0,h*(.344+i*.176),.005+i*.004,2*w,h*(.631-i*.103))
      }
      orb(ochre,0,.592*h,.018,.175*h,.253*h,.031,12,5)
      orb(brown,0,.592*h,.034,.147*h,.223*h,.023,12,5)
      orb(gold,0,.612*h,.057,.082*h,.096*h,.039*h,9,5)
      orb(umber,0,.69*h,.047,.077*h,.058*h,.045*h,9,4)
      orb(umber,0,.738*h,.037,.031*h,.027*h,.03*h,7,4)
      orb(ochre,0,.371*h,.038,.132*h,.174*h,.063*h,10,5)
      for(const k of [-1,1]){
        rod(gold,[k*.118*h,h*.412,.056],[k*.044*h,h*.312,.127],.024,.021,6)
        orb(gold,k*.068*h,.234*h,.061,.092*h,.038*h,.056,8,4)
      }
      box(ochre,0,h*.171,.04,.416*h,.074,.137,.337*h,.158)
      flower(gold,0,h*.167,.12,.046,6)
    })
  }
  function opening(y,z,w,h,open){
    const p=.139*h
    // One working aperture and three blind ones on the cardinal faces.
    rect(dark,0,y+h*.5,z,w+.096,h)
    for(let j=0;j<4;j++){
      const l=(w+.096)*(1-.234*j),s=y+h-p+j*p/4
      box(umber,0,s+.014,z,.077+l,.075,.168)
    }
    for(const k of [-1,1]){
      box(edge,k*(.5*w+.058),y+(h-p)*.5,z,.099,h-p,.155)
      for(let j=0;j<7;j++)rect(green,k*(.5*w+.058),y+(j+.5)*(h-p)/7,z+.082,.087,(h-p)/7-.012)
    }
    rect(open?black:umber,0,y+(h-p)*.5,z+.028,w,h-p)
    if(!open){
      for(let i=0;i<3;i++)rect(green,.24*w*(i-1),y+(h-p)*.5,z+.033,.029,h-p)
      for(let j=0;j<4;j++)rect(brown,0,y+(h-p)*(j+.5)/4,z+.038,w,.031)
    }
  }
  function eaves(r,y,over,run,rise,top){
    const R=r+over,n=round(2*t*R/.183),lift=top?.231:.133
    const q=(u,v,d=0)=>{
      const z=R-run*v
      return [u*z*t,y+rise*v*(.64+.36*v)+lift*abs(u)**3*(1-v)**2+d,z]
    }
    grid(brown,20,5,(u,v)=>q(2*u-1,v),2*t*R,run)
    grid(dark,16,3,(u,v)=>q(1-2*u,v,-.106),2*t*R,run)
    for(let j=0;j<n;j++){
      const a=2*j/n-1,b=a+2/n,c=(a+b)/2
      face(umber,q(a,0,-.105),q(b,0,-.105),q(b,0),q(a,0))
      grid(kiln(),4,top?6:3,(u,v)=>{
        const p=q(c,v,.052*sin(PI*u))
        p[0]-=.064*cos(PI*u)*(1-.89*run/R*v)
        return p
      },.168,run)
      const [x,h,z]=q(c,0)
      if(j%2===0)rect(edge,x,h-.046,z+.015,.101,.078)
    }
    for(let j=0;j<4;j++)rod(green,q(1,j/4,.042),q(1,(j+1)/4,.042),.082,.07,6)
    const [x,h,z]=q(1,0)
    orb(umber,x,h+.094,z,.152,.119,.152,7,5)
    rod(bell,[x,h-.05,z],[x,h-.282,z],.014,.014,5)
    lathe(bell,x,z,[[.114,h-.425],[.098,h-.396],[.071,h-.292],[.046,h-.268],[0,h-.256]],8)
    orb(brass,x,h-.454,z,.025,.038,.025,7,4)
  }
  let y=0
  for(let i=0;i<13;i++){
    const w=side[i],r=w/(2*t),h=wall[i],shelf=i===0?0:.479,top=i===12
    const out=top?.996:.897,b=top?.806:side[i+1]/(2*t),rise=top?2.445:.662
    const roofY=y+h+extra-rise+(top?1.384:0)
    around(8,j=>{
      band(r,y,h+shelf,dark)
      const n=round(w/.484),m=round((h+shelf)/.236)
      for(let a=0;a<n;a++)for(let b=0;b<m;b++){
        const x=(a+.5-n*.5)*w/n,cy=y+(h+shelf)*(b+.5)/m
        const l=w/n-.022,k=(h+shelf)/m-.013
        rect(kiln(),x,cy,r+.003,l,k)
        rect(umber,x,cy,r+.011,l-.044,k-.032)
        rect(kiln(),x,cy,r+.019,l-.061,k-.055)
        if(abs(x)>.56){
          const s=k*.321
          boss((a+b)%2===0?edge:green,[[x+s*1.51,cy],[x,cy+s],[x-s*1.51,cy],[x,cy-s]],r+.025,.024)
          if((a+b+i)%4===0)flower(ochre,x,cy,r+.052,s*.831,5)
        }
      }
      lathe(umber,w/2,r,[[.154,y],[.168,y+.097],[.137,y+h+shelf-.123],[.178,y+h+shelf]],9)
      if(j%2===0)opening(y+shelf,r+.031,doorW[i],doorH[i],j===(i===0?0:(28-2*(i-1))%8))
      else niche(y+.105,r+.031,Math.min(h+shelf-.173,1.299))
      const platform=y+h+shelf
      band(r,platform,.123,edge,r+.23)
      band(r+.23,platform+.123,.143,green)
      band(r+.23,platform+.266,.092,brown,r+.395)
      band(r+.395,platform+.358,.161,dark,r+.42)
      const slope=roofY-platform-.722
      band(r+.42,platform+.519,slope,umber,r+out-.137)
      for(let q=0;q<3;q++){
        const s=platform+.519+slope*q/3,z=r+.421+(out-.557)*q/3
        band(z,s,.053,q%2===0?green:brown,z+.116)
        band(z+.116,s+.053,.052,q%2===0?brown:edge)
      }
      const count=round((w+.47)/.64)
      for(let a=0;a<count;a++)bracket((a+.5-count*.5)*(w+.367)/count,platform+.139,r+.139)
      band(r+out-.137,roofY-.203,.101,edge,r+out)
      eaves(r,roofY,out,r+out-b,rise,top)
      const nextY=roofY+rise
      if(top){
        face(brown,[-b*t,nextY,b],[b*t,nextY,b],[0,nextY,0])
      }else{
        band(b,nextY,.08,green,b+.203)
        band(b+.203,nextY+.08,.13,brown,b+.446)
        band(b+.446,nextY+.21,.127,edge)
        band(b+.446,nextY+.337,.073,umber,b+.506)
        band(b+.506,nextY+.41,.067,green,b)
      }
    })
    y=roofY+rise
  }
  lathe(green,0,0,[[.793,y-.012],[.793,y+.196],[.658,y+.247],[.629,y+.336],[.448,y+.477],[.366,y+.602],[.318,y+.766]],24)
  lathe(brass,0,0,[[.343,y+.737],[.56,y+.812],[.56,y+.936],[.431,y+.997],[.397,y+1.084],[.451,y+1.259],[.468,y+1.526],[.391,y+1.812],[.184,y+2.057],[.132,y+2.462],[.219,y+2.507],[.211,y+2.593],[.118,y+2.736],[.081,y+2.964],[0,55.08]],32)
  return finish()
}
