// Octagonal Kaibao Temple pagoda. Door and bay dimensions of the first
// twelve levels follow the 1923 survey in the 1932 Yingzao Xueshe journal.
import {votive} from './votive.js'
import {atelier,PI,abs,sin,cos,round} from './carving.js'

export function build({mat}){
  const {material,rnd,around,local,box,rod,orb,face,grid,lathe,rect,finish}=atelier(mat,1049)
  const glaze=material('tile',1.375,{roughness:.56,metalness:.04})
  const moulded=material('song',1,{roughness:.536,metalness:.012})
  const bronze=material('bronze',2,{roughness:.43,metalness:.52})
  const dark=glaze(0x3e3030),brown=glaze(0x784d3b),green=glaze(0x536153),black=glaze(0x1c1718)
  const umber=glaze(0x5e4032),ochre=glaze(0x986c42),edge=glaze(0x8b6145)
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
  const image=material('votive',1,{roughness:.55})
  function bracket(x,y,r){
    local(0,x,y,r,()=>{
      // The ceramic corbels imitate cut wood. Taper stepped ends into
      // the crosspiece and seat each bearing block on the course below.
      function arm(m,z,y,w,d,h){
        const p=[[.58,0],[.58,.19],[.67,.21],[.74,.29],[.77,.46],[.86,.46],[.88,.62],[.99,.65],[1,1]]
        for(const sign of [-1,1])for(let i=1;i<p.length;i++){
          const at=(j,a,b)=>[sign*w*p[j][0]*a,y+h*p[j][1],z+b*d]
          const j=i-1
          for(const k of [1,-1]){
            const pts=[at(j,0,k),at(j,1,k),at(i,1,k),at(i,0,k)]
            face(m,...(sign===k?pts:pts.reverse()))
          }
          const pts=[at(j,1,1),at(j,1,-1),at(i,1,-1),at(i,1,1)]
          face(m,...(sign>0?pts:pts.reverse()))
        }
        face(m,[-w,y+h,z+d],[w,y+h,z+d],[w,y+h,z-d],[-w,y+h,z-d])
      }
      box(umber,0,.075,.113,.193,.15,.254,.315,.287)
      box(edge,0,.151,.13,.318,.026,.289)
      arm(brown,.135,.164,.259,.094,.109)
      box(green,0,.245,.205,.126,.153,.513,.162,.534)
      for(const sign of [-1,1]){
        box(umber,sign*.172,.304,.128,.095,.07,.134,.142,.207)
        box(ochre,sign*.172,.34,.138,.141,.012,.196)
      }
      arm(edge,.394,.315,.251,.105,.106)
      box(green,0,.398,.256,.125,.103,.638)
      box(brown,0,.496,.499,.404,.095,.188,.504,.211)
      box(umber,0,.563,.504,.513,.047,.22)
    })
  }
  // Low-pass the displacement once per die. Narrow valleys between
  // fingers and individual hair curls survive in the matching normal map.
  const moulds=new Map()
  function dieDepth(n,r){
    if(moulds.has(n))return moulds.get(n)
    const heights=new Float32Array((n+1)*(r+1))
    for(let j=0;j<=r;j++)for(let i=0;i<=n;i++){
      let z=0
      for(const x of [-.36,0,.36])for(const y of [-.36,0,.36]){
        z+=votive((i+x)/n,(j+y)/r)
      }
      heights[j*(n+1)+i]=z/9
    }
    moulds.set(n,heights)
    return heights
  }
  function niche(y,z,h,detail){
    local(0,0,y,z,()=>{
      box(edge,0,.426*h,.009,.526*h,.846*h,.089)
      // The stepped hood runs back into the tower. A single integral
      // die replaces overlapping spheres, rods and a conical body.
      for(let j=0;j<4;j++){
        const width=.273*h*(1-j*.197)
        box(brown,0,h*(.843+j*.039),.028,2*width,.041*h,.136)
        box(edge,0,h*(.859+j*.039),.047,2*width+.017,h*.009,.119)
      }
      for(const sign of [-1,1]){
        box(umber,sign*.239*h,.436*h,.057,h*.043,h*.801,.046)
        box(ochre,sign*.241*h,.435*h,.079,h*.011,h*.787,.014)
      }
      const die=image(0xfff6e3,.965+.067*rnd())
      const n=detail?92:36,rows=detail?168:66,heights=dieDepth(n,rows)
      grid(die,n,rows,(u,v,i,j)=>[
         (u-.5)*.436*h,(.028+.799*v)*h,.052+h*heights[j*(n+1)+i]
      ],1,1)
      box(ochre,0,.026*h,.053,.557*h,.049*h,.16,.534*h,.127)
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
        const panel=moulded([0xe5d5c1,0xd5cebc,0xe6d7c9,0xbfc9bb,0xe6dece][Math.floor(rnd()*5)],.91+rnd()*.27)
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
