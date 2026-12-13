// Gur-e Amir. Model of the mausoleum alone, with its northern portal.
// The outer cupola has 64 individually fluted ribs with changing tile courses.
import {atelier,PI,tau,mix,sin,cos,sqrt,abs,polar,round} from './carving.js'

export function build({mat}){
  const {material,rnd,around,local,lathe,grid,box,rect,orb,rod,boss,face,flower,finish}=atelier(mat,1404)
  const tile=material('tile',1.05,{roughness:.39,metalness:.12})
  const stone=material('stone',2),brick=material('ashlar',1.83),wood=material('wood',2)
  const cobalt=tile(0x203e68),blue=tile(0x226086),sky=tile(0x65c8c0),ivory=tile(0xeee5c9),jade=tile(0x298f92)
  const lime=stone(0xe4ceb0),earth=brick(0xd2a876),terra=stone(0xc38f5d)
  const screen=stone(0xe4d7ba),black=stone(0x181c20),gold=material('bronze',1,{metalness:.52})(0xdca346)
  const ring=(m,r,h,y)=>lathe(m,0,0,[[r-.166,y],[r,y],[r,y+h],[r-.166,y+h]],192)
  const diamond=(m,x,y,z,a,b,h=.003)=>boss(m,[[x+a,y],[x,y+b],[x-a,y],[x,y-b]],z,h)
  // Fit the complete repeat to the masonry. Grout, bands and small
  // pieces of glaze share a continuous surface and a single normal map.
  const mosaic=material('girih',1,{roughness:.56})(0xfffdf9)
  const patterned=material('banai',1,{roughness:.52})(0xfffcf3)
  function panel(m,x,y,z,w,h,n=1,r=1){
    grid(m,1,1,(u,v)=>[x+w*(u-.5),y+h*(v-.5),z],n,r)
  }
  // Diagonal bands in the facing brickwork of the octagon.
  function weave(x,w,y,h,z){
    const n=round(w/.135),l=round(h/.129)
    for(let j=0;j<l;j++)for(let i=0;i<n;i++){
      const a=abs(((i+j+7)%30)-15),b=abs(((i-j+3006)%30)-15)
      let m
      if(a===14||b===14)m=cobalt
      else if(a===11&&b<12||b===11&&a<12)m=ivory
      else if((a===8&&b<9||b===8&&a<9)&&a+b<15)m=sky
      else if(a===4&&b<7||b===4&&a<7)m=jade
      else if(a+b<3)m=blue
      else if((a===12||b===12)&&(a+b)%2)m=jade
      if(m)rect(m,x+((i+.5)/n-.5)*w,y+h*(j+.5)/l,z,w/n*.976,h/l*.967)
    }
  }
  const point=(x,w,rise)=>rise*sqrt(Math.max(0,(1-abs(x)/w)*(1+.429*abs(x)/w)))
  function window(x,y,z,w,h){
    const r=.82*w,spring=y+h-w*.908
    panel(mosaic,x,y+h*.5,z,2.14*w,h+.16,5,7)
    const at=(u,v,R,d)=>[x+u*R,mix(y,spring+point(u*R,R,R*1.087),v),z+d]
    for(const [i,m] of [jade,ivory,cobalt,screen,black].entries())grid(m,30,1,(a,b)=>at(2*a-1,b,r*(1.08-.057*i),.012*i+.005),w,h)
    // Intersect the diagonal members with the pointed boundary.
    // Each short interval shares the exact endpoint of its neighbour.
    const R=r*.813
    const pointed=x=>spring+point(x,R,R*1.069)
    const valid=(x,h)=>abs(x)<R&&h>y&&h<pointed(x)
    for(const sign of [-1,1])for(let row=-11;row<h/.187+12;row++){
      const h0=y+row*.187
      let lo=-R,hi=R,inside=null
      for(let i=0;i<=48;i++){
        const a=R*(i/24-1)
        if(valid(a,h0+sign*a)){inside=a;break}
      }
      if(inside===null)continue
      for(const k of [-1,1]){
        let a=inside,b=k*R
        for(let j=0;j<16;j++){
          const m=(a+b)/2
          if(valid(m,h0+sign*m))a=m
          else b=m
        }
        if(k===1)hi=a;else lo=a
      }
      if(hi-lo<.023)continue
      rod(screen,[lo,h0+sign*lo,z+.059],[hi,h0+sign*hi,z+.059],sign>0?.017:.015,sign>0?.017:.015,4,true)
    }
    box(lime,x,y+.018,z+.032,2.21*w,.143,.161)
  }
  const R=8.49,S=R*Math.tan(PI/8)
  around(8,i=>{
    face(earth,[-S,0,R],[S,0,R],[S,12.782,R],[-S,12.782,R])
    face(terra,[-S,12.782,R],[S,12.782,R],[0,12.782,0])
    if(i===0)return
    for(let j=0;j<4;j++)box(stone(0x9f9887,.89+.236*rnd()),(j-1.5)*S/2,.676,R,S*.499,1.352,.154)
    for(const [y,h,m] of [[.092,.184,lime],[1.377,.153,lime],[1.533,.223,cobalt],[12.157,.39,cobalt],[12.389,.076,jade],[12.568,.226,terra],[12.738,.145,lime]]){
      box(m,0,y,R,2*S+.053,h,.117)
    }
    weave(0,2*S,1.768,10.128,R+.019)
    for(const x of [-S+.058,S-.058])box(cobalt,x,6.735,R+.033,.094,10.045,.021)
    for(let j=-12;j<=12;j++)for(const [y,s] of [[1.543,.09],[12.147,.159]]){
      diamond(j%2?sky:ivory,j*.267,y,R+.068,.103,s)
      diamond(cobalt,j*.267,y,R+.075,.067,s*.597)
    }
    if(i%2===0){
      rect(ivory,0,7.623,R+.028,3.749,6.624)
      window(0,4.452,R+.033,1.671,6.32)
    }
  })
  // Projecting portal and an actual deep pointed vault. The exterior gate
  // on the far side of the courtyard is a separate building.
  const portal=10.443,spring=7.535,w=3.421,rise=3.824
  const crown=x=>spring+point(x,w,rise)
  for(const k of [-1,1]){
    const dx=(5.37+w)*.5*k
    box(earth,dx,6.668,8.412,5.37-w,13.337,4.062)
    box(terra,dx,6.723,7,5.36-w,13.45,1.225)
    box(lime,dx,.793,portal,5.369-w,1.586,.162)
    const jamb=5.37-w
    box(blue,dx,7.319,portal-.003,jamb,11.578,.025)
    for(const sign of [-1,1]){
      const c=dx+sign*(jamb-.269)*.5
      panel(patterned,c,6.767,portal+.016,.269,10.418,1,32)
      box(ivory,dx+sign*(jamb*.5-.281),6.767,portal+.019,.024,10.418,.018)
    }
    panel(mosaic,dx,6.767,portal+.017,jamb-.585,10.418,1,8)
    panel(mosaic,dx,12.481,portal+.017,jamb,.962,2,1)
    for(const x of [w+.117,5.27]){
      lathe(blue,k*x,portal,[[.131,1.51],[.121,1.711],[.091,12.937],[.127,12.997]],12)
    }
  }
  // Unroll one half of the pointed vault by length. Without this step
  // the pieces next to the spring would stretch into vertical stripes.
  const half=[],N=72
  let length=0
  for(let i=0;i<=N;i++){
    const x=w*cos(PI*.5*i/N),y=crown(x)
    if(i)length+=Math.hypot(x-half[i-1][0],y-half[i-1][1])
    half.push([x,y,length])
  }
  const arch=Array.from({length:2*N+1},(_,i)=>{
    const target=length*(1-abs(i/N-1))
    let j=1
    while(j<N&&half[j][2]<target)j++
    const [a,b,l]=half[j-1],[p,q,t]=half[j],f=(target-l)/(t-l)
    return [(i<N?-1:1)*mix(a,p,f),mix(b,q,f)]
  })
  const depth=portal+.02-R
  // Borders turn down each jamb with no open strip along the corner.
  // Each principal rosette sits on a continuous skin of cut faience.
  const bands=[
    [0,.045,cobalt,16,.088],[.045,.059,ivory,16,.027],
    [.059,.166,patterned,49,1],[.166,.182,ivory,16,.03],
    [.182,.199,jade,16,.04],[.199,.801,mosaic,9,1],
    [.801,.818,jade,16,.04],[.818,.834,ivory,16,.03],
    [.834,.941,patterned,49,1],[.941,.955,ivory,16,.027],[.955,1,cobalt,16,.09]
  ]
  for(const [a,b,m,n,r] of bands){
    grid(m,2*N,1,(_,v,i)=>[...arch[i],R+mix(a,b,v)*depth],n,r)
    for(const k of [-1,1]){
      grid(m,1,1,(u,v)=>[k*(w-.004),mix(1.543,spring,v),R+mix(a,b,k<0?1-u:u)*depth],r,round(5.997*n/(2*length)))
    }
  }
  // Cut the spandrels out of a planar field, preserving the grid of
  // joints all the way to the pointed arch and the horizontal band.
  const data=mosaic.data,begin=data.uv.length
  grid(mosaic,2*N,1,(_,v,i)=>[arch[i][0],mix(arch[i][1],11.982,v),portal+.02],1,1)
  for(let j=begin;j<data.uv.length;j+=2){
    data.uv[j]=4.5+data.p[j*1.5]*4.5/w
    data.uv[j+1]=(data.p[j*1.5+1]-11.982)*4.5/w
  }
  panel(cobalt,0,12.547,portal+.02,2*w,1.13,1,1)
  // A narrow raised moulding with a continuous inner return. The
  // diagonal strip responds to light along both slopes of the arch.
  const order=[[0,0,cobalt],[0,.054,ivory],[.041,.076,sky],[.116,.077,blue],
    [.143,.054,patterned],[.336,.054,jade],[.358,.073,ivory],[.397,.063,cobalt],[.433,0]]
  for(let j=0;j<order.length-1;j++){
    const [a,z,m]=order[j],[b,d]=order[j+1]
    grid(m,2*N,1,(_,v,i)=>{
      const [x,y]=arch[i],s=mix(a,b,v)
      const c=spring+point(x,w+.032*s,rise+s)
      return [x,y+c-crown(x),portal+.02+mix(z,d,v)]
    },m===patterned?54:11,m===patterned?1:.1)
  }
  box(earth,0,12.734,(R+portal)*.5,2*w,1.149,portal-R)
  panel(mosaic,0,12.411,portal+.025,2*w,.878,8,1)
  for(const y of [11.98,12.857,13.029])box(y===12.857?sky:ivory,0,y,portal+.029,10.628,.073,.032)
  box(lime,0,13.36,8.41,10.873,.203,4.213)
  panel(patterned,0,6.385,R+.016,2*w,12.658,17,31)
  for(const k of [-1,1])panel(mosaic,k*2.786,6.078,R+.027,1.194,9.121,2,15)
  window(0,4.747,R+.045,1.872,5.47)
  box(black,0,2.056,R+.024,3.078,4.111,.1)
  for(const k of [-1,1]){
    box(wood(0x643822),k*.717,2.062,R+.075,1.414,3.98,.084)
    for(const h of [.735,2.077,3.405]){
      box(wood(0x472b20),k*.717,h,R+.117,1.159,1.185,.047)
      flower(wood(0x875936),k*.717,h,R+.147,.49,12)
    }
    orb(gold,.18*k,1.676,R+.17,.084,.093,.038)
  }
  box(terra,0,.078,9.386,2*w,.156,2.342)
  // Richly patterned borders frame an unlettered inscription field.
  lathe(earth,0,0,[[6.827,12.621],[6.827,21.574]],192)
  for(const [y,h,m] of [[12.811,.184,ivory],[13.024,.498,cobalt],[13.536,.118,sky],[17.352,.039,cobalt],[17.409,.443,lime],[17.868,.039,cobalt],[18.971,.04,cobalt],[19.063,1.278,jade],[20.361,.063,ivory]])ring(m,6.884,h,y)
  // Joints follow the curved drum. Keep the field reserved for the
  // monumental inscription clear rather than fabricating Kufic letters.
  const band=(m,r,y,h,n,k=1)=>{
    grid(m,384,2,(u,v)=>polar(u*tau,y+h*v,r),n,k)
  }
  band(patterned,6.899,13.036,.493,84)
  band(mosaic,6.898,17.409,.443,96)
  band(patterned,6.852,17.91,1.059,40)
  band(mosaic,6.897,19.063,1.279,32)
  around(96,()=>{
    for(let j=0;j<27;j++){
      const y=13.725+j*.134
      rect(stone(0xd3b486,.935+.129*rnd()),0,y,6.834,.444,.131)
    }
  })
  // Two tiers of small vaulted cells carry the foot of every rib.
  // Adjacent cells meet along the same meridian. Change the angle of
  // the bottom tier by half a bay to offset the two rows of niches.
  function cells(start,top,r0,r1,count,twist,m,depth){
    const angle=tau/count
    around(count,()=>{
      const at=(u,v)=>{
        const a=(u-.5)*angle
        const shell=sin(PI*u)**.77
        const vault=shell*sin(v*PI)**.79
        const y=mix(start,top,v)+.155*(top-start)*vault
        const r=mix(r0,r1,v)+depth*(.25-.97*v)*vault
        return polar(a,y,r)
      }
      grid(m,20,17,at,1,1)
    },twist)
  }
  // The thin ledges return to the brick core and close both shoulders.
  lathe(blue,0,0,[[6.81,20.392],[6.922,20.416],[6.922,20.472]],1280)
  cells(20.472,20.946,6.922,7.004,64,PI/64,patterned,.28)
  lathe(ivory,0,0,[[7.004,20.946],[7.043,20.966],[7.043,20.993]],1280)
  cells(20.993,21.404,7.043,7.197,64,0,mosaic,.25)
  lathe(blue,0,0,[[7.197,21.404],[7.204,21.446],[6.83,21.446]],1280)
  // The section rounds out below the equator and then curves up to the finial.
  const profile=t=>{
    const a=Math.max(0,(t-.265)/.735)*PI*.5
    const r=7.5*cos(a)-.316*(1-Math.min(t/.265,1))**2
    return [r,21.41+4.05*Math.min(1,t/.265)+7.872*sin(a)]
  }
  // Sample in angle around the small semicircular section. The glaze then
  // continues to the valley without being stretched by the steep sides.
  const azure=material('timurid',1,{roughness:.34,metalness:.016})
  around(64,()=>{
    const shade=azure(0xfffefa,.959+rnd()*.088)
    grid(shade,24,114,(u,v)=>{
      const [r,y]=profile(v),phi=PI*(u-.5)
      return polar(tau*.5*sin(phi)/64,y,r*(1-.043*(1-cos(phi))*Math.min(1,v*26)))
    },1,9)
  })
  lathe(gold,0,0,[[.25,33.283],[.299,33.351],[.096,33.439],[.161,33.572],[.057,33.727],[.042,33.91],[0,34]],24)
  return finish()
}
