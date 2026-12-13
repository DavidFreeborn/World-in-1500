// Octagonal Kaibao Temple pagoda. Door and bay dimensions of the first
// twelve levels follow the 1923 survey in the 1932 Yingzao Xueshe journal.
import {atelier,PI,abs,sin,cos,round} from './carving.js'

export function build({mat}){
  const {material,rnd,around,local,box,rod,orb,face,grid,lathe,rect,boss,finish}=atelier(mat,1049)
  const glaze=material('tile',1.375,{roughness:.32,metalness:.04})
  const moulded=material('song',1,{roughness:.434,metalness:.012})
  const bronze=material('bronze',2,{roughness:.43,metalness:.52})
  const dark=glaze(0x3e3030),brown=glaze(0x784d3b),green=glaze(0x46695b),black=glaze(0x1c1718)
  const umber=glaze(0x5e4032),ochre=glaze(0xc48d46),edge=glaze(0x9d6547),gold=glaze(0xe4ad57)
  const brass=bronze(0xa26a3d),bell=bronze(0x544032)
  const kiln=()=>glaze([0x6c453b,0x77513f,0x64443c,0x715448,0x735044,0x49645c,0x896549,0x4d514b,0x65413b][Math.floor(rnd()*9)],1.04+.282*rnd())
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
  function niche(y,z,h,detail){
    local(0,0,y,z,()=>{
      // The panel steps in under the glazed hood. Its sill clears the
      // projecting ledge, which hides the first courses of every upper floor.
      const r=.29*h
      const arch=(m,w,base,spring,depth,rise)=>{
        grid(m,12,1,(u,v)=>{
          const a=PI*u
          return [-w*h*cos(a),h*(base+v*(spring-base+rise*sin(a))),depth]
        },w*h*2,h)
      }
      box(edge,0,.367*h,.01,2*r,.733*h,.093)
      for(let j=0;j<4;j++){
        const width=r*(1-j*.202)
        box(ochre,0,h*(.758+j*.059),.011,2*width,h*.062,.091)
        box(umber,0,h*(.792+j*.059),.051,2*width,h*.014,.063)
      }
      for(const s of [-1,1]){
        box(ochre,s*.238*h,.376*h,.068,h*.058,h*.711,.049)
        box(gold,s*.243*h,.38*h,.092,h*.016,h*.637,.017)
      }
      arch(ochre,.222,.032,.585,.071,.221)
      arch(gold,.184,.074,.573,.078,.196)
      arch(umber,.165,.078,.573,.088,.172)
      const body=detail?24:15
      orb(ochre,0,.578*h,.092,.129*h,.137*h,.024*h,body,9)
      orb(edge,0,.578*h,.105,.114*h,.122*h,.019*h,body,4)
      // Standing figure. The profile widens again towards the hem.
      lathe(ochre,0,.126,[[.111*h,.126*h],[.109*h,.161*h],[.075*h,.323*h],[.107*h,.439*h],[.059*h,.488*h],[.045*h,.519*h]],body)
      orb(umber,0,.607*h,.143,.063*h,.058*h,.061*h,body,4)
      orb(umber,0,.657*h,.148,.029*h,.025*h,.031*h,7,3)
      orb(gold,0,.565*h,.166,.055*h,.067*h,.055*h,body,detail?14:8)
      for(const s of [-1,1]){
        const arm=[s*.117*h,.302*h,.189]
        rod(ochre,[s*.084*h,.434*h,.143],arm,.039*h,.044*h,6)
        rod(gold,arm,[s*.022*h,.37*h,.126+.106*h],.028*h,.016*h,6)
        if(detail){
          orb(gold,s*.054*h,.551*h,.163,.011*h,.029*h,.013*h,11,6)
          rod(umber,[s*.009*h,.571*h,.166+.054*h],[s*.034*h,.566*h,.166+.043*h],.004,.003,4)
          orb(gold,s*.02*h,.373*h,.126+.112*h,.018*h,.022*h,.019*h,6,3)
          for(let i=0;i<2;i++){
            const k=i*.038
            rod(gold,[s*(.09-k)*h,.145*h,.126+(.065+k)*h],[s*(.055-k)*h,.313*h,.126+(.056+k*.6)*h],.009,.004,5)
          }
        }
      }
      if(detail){
        for(let i=0;i<5;i++){
          const height=(.404+.026*i)*h
          grid(ochre,24,4,(u,v)=>{
            const theta=PI*(u-.5),d=.080*h*sin(theta),b=.008*h*sin(v*PI)
            return [d,height-.081*h*cos(theta)+.018*h*v,.126+(.068*h+b)*cos(theta)]
          },.15*h,.026*h)
        }
        orb(ochre,0,.552*h,.166+.054*h,.009*h,.017*h,.009*h,12,7)
        rod(edge,[-.014*h,.532*h,.166+.046*h],[.014*h,.532*h,.166+.046*h],.003,.003,5)
        for(let i=-4;i<=4;i++){
          const a=i*PI/8
          orb(gold,.137*h*sin(a),(.575+.147*cos(a))*h,.106,.011*h,.011*h,.012*h,5,3)
        }
      }
      box(ochre,0,.089*h,.131,.329*h,.077*h,.221,.232*h,.181)
      for(let i=-2;i<=2;i++){
        const x=i*h*.061
        boss(gold,[[x+.03*h,.09*h],[x,.133*h],[x-.03*h,.09*h],[x,.064*h]],.239,.016)
      }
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
    grid(brown,n,top?5:3,(u,v)=>q(2*u-1,v),2*t*R,run)
    grid(dark,n,1,(u,v)=>q(1-2*u,v,-.106),2*t*R,run)
    // Match the fascia to the upturned corners all the way to the hip.
    grid(edge,n,1,(u,v)=>v?q(2*u-1,0,-.106):[(2*u-1)*(R-.137)*t,y-.203,R-.137],2*t*R,.134)
    for(let j=0;j<n;j++){
      const a=2*j/n-1,b=a+2/n,c=(a+b)/2
      face(umber,q(a,0,-.106),q(b,0,-.106),q(b,0),q(a,0))
      grid(kiln(),3,top?6:3,(u,v)=>{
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
        const l=w/n-.008,k=(h+shelf)/m-.007
        const die=abs(x)<.51?0:Math.floor(rnd()*4)
        const panel=moulded([0xe5d5c1,0xe6e8d2,0xffe8cf,0xb3d9d4,0xe6dece][Math.floor(rnd()*5)],.91+rnd()*.27)
        const u=(die%2)*.5+.001,v=Math.floor(die/2)*.5+.001
        // Sloped arrises carry the glaze back to the joint. The moulded
        // face clears the rear wall and sits behind the aperture frames.
        grid(panel,4,4,(a,t)=>{
          const roll=Math.min(1,Math.min(a,1-a,t,1-t)*4)
          const bulge=16*a*t*(1-a)*(1-t)
          return [x+l*(a-.5),cy+k*(t-.5),r+.002+.008*roll+.004*bulge,.68+.32*roll]
        },.498,.498,u,v)
      }
      lathe(umber,w/2,r,[[.154,y],[.168,y+.097],[.137,y+h+shelf-.123],[.178,y+h+shelf]],9)
      if(j%2===0)opening(y+shelf,r+.031,doorW[i],doorH[i],j===(i===0?0:(28-2*(i-1))%8))
      else niche(y+shelf+.019,r+.031,Math.min(h-.037,1.444),i<3)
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
