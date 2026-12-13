// Gur-e Amir. Model of the mausoleum alone, with its northern portal.
// The outer cupola has 64 individually fluted ribs with changing tile courses.
import {atelier,PI,tau,mix,sin,cos,sqrt,abs,polar,round} from './carving.js'

export function build({mat}){
  const {material,rnd,around,local,lathe,grid,box,rect,orb,boss,face,flower,finish}=atelier(mat,1404)
  const tile=material('tile',1.05,{roughness:.39,metalness:.12})
  const stone=material('stone',2),brick=material('ashlar',1.83),wood=material('wood',2)
  const cobalt=tile(0x203e68),blue=tile(0x226086),lapis=tile(0x142840),sky=tile(0x65c8c0),ivory=tile(0xeee5c9),jade=tile(0x298f92)
  const amber=tile(0xd9a258),lime=stone(0xe4ceb0),earth=brick(0xd2a876),terra=stone(0xc38f5d)
  const screen=stone(0xe4d7ba),black=stone(0x181c20),gold=material('bronze',1,{metalness:.52})(0xdca346)
  const ring=(m,r,h,y)=>lathe(m,0,0,[[r-.166,y],[r,y],[r,y+h],[r-.166,y+h]],192)
  const diamond=(m,x,y,z,a,b,h=.003)=>boss(m,[[x+a,y],[x,y+b],[x-a,y],[x,y-b]],z,h)
  function rosette(x,y,z,r){
    for(let j=0;j<8;j++){
      const a=j*PI/4
      const at=(s,t)=>[x+r*(s*cos(a)-t*sin(a)),y+r*(s*sin(a)+t*cos(a))]
      boss(j%2?jade:sky,[at(.29,0),at(.62,-.156),at(1,0),at(.62,.156)],z,.006)
      boss(ivory,[at(.438,0),at(.628,-.061),at(.893,0),at(.628,.061)],z+.009)
    }
    flower(amber,x,y,z+.006,r*.371,8)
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
    rect(cobalt,x,y+h*.5,z,2.14*w,h+.16)
    const at=(u,v,R,d)=>[x+u*R,mix(y,spring+point(u*R,R,R*1.087),v),z+d]
    for(const [i,m] of [jade,ivory,cobalt,screen,black].entries())grid(m,30,1,(a,b)=>at(2*a-1,b,r*(1.08-.057*i),.012*i+.005),w,h)
    // Diagonal perforations in a stone screen.
    const R=r*.813
    for(let row=0;row<round(h/.166);row++){
      const cy=y+.13+row*.168
      for(let j=-4;j<=4;j++){
        const cx=(j+.5*(row%2))*R*.231
        if(abs(cx)<R*.945&&cy+.113<spring+point(cx,R,R*1.073))diamond(screen,x+cx,cy,z+.069,R*.125,.094,.018)
      }
    }
    for(let k=0;k<2;k++)rosette(x+(k-.5)*1.487*w,y+h-.187*w,z+.025,w*.159)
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
    box(cobalt,dx,7.319,portal,5.374-w,11.578,.039)
    for(let i=0;i<6;i++){
      const x=5.177-i*.287
      rect([ivory,blue,sky,cobalt,jade,ivory][i],k*x,7.243,portal+.024,.079,11.17)
      for(let j=0;j<38;j++)diamond(i%2===0?sky:ivory,k*(x-.151),1.84+j*.289,portal+.036,.103,.123)
    }
    for(let j=0;j<14;j++)rosette(k*4.393,2.037+j*.769,portal+.051,.373)
    for(const x of [w+.117,5.27]){
      lathe(blue,k*x,portal,[[.131,1.51],[.121,1.711],[.091,12.937],[.127,12.997]],12)
    }
  }
  grid(cobalt,56,1,(u,v)=>[(2*u-1)*w,mix(crown((2*u-1)*w),13.111,v),portal+.02],w*2,5.58)
  grid(blue,56,4,(u,v)=>[(2*u-1)*w,crown((2*u-1)*w),mix(R,portal,v)],w*2,portal-R)
  box(earth,0,12.734,(R+portal)*.5,2*w,1.149,portal-R)
  for(const k of [-1,1]){
    rosette(k*2.651,10.983,portal+.049,.735)
    for(let i=0;i<4;i++){
      const at=(u,t)=>{
        const x=(2*u-1)*w
        return [x,crown(x)+.116*(i+t),portal+.034]
      }
      if(k===1)grid([ivory,blue,sky,ivory][i],48,1,at,2*w,.114)
    }
    for(let j=0;j<24;j++){
      const y=1.747+j*.451
      if(y>spring)break
      local(-k*PI/2,k*(w-.011),y,(portal+R)*.5,()=>{
        rect(cobalt,0,0,0,portal-R,.449)
        for(let a=-1;a<=1;a++)rosette(a*.614,0,.01,.213)
      })
    }
  }
  for(let j=0;j<35;j++)rosette((j-17)*.286,12.49,portal+.034,.137)
  for(const y of [11.98,12.857,13.029])box(y===12.857?sky:ivory,0,y,portal+.029,10.628,.073,.032)
  box(lime,0,13.36,8.41,10.873,.203,4.213)
  rect(blue,0,6.385,R+.016,2*w,12.658)
  for(const k of [-1,1])for(let j=0;j<17;j++)rosette(k*2.41,1.782+j*.463,R+.036,.218)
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
  for(const [y,h,m] of [[12.811,.184,ivory],[13.024,.498,cobalt],[13.536,.118,sky],[17.352,.039,cobalt],[17.409,.443,lime],[17.868,.039,cobalt],[18.971,.04,cobalt],[19.063,1.278,jade],[20.361,.063,ivory],[20.451,.568,jade],[21.057,.498,cobalt]])ring(m,6.884,h,y)
  around(96,i=>{
    diamond(ivory,0,13.27,6.895,.212,.148)
    diamond(i%2?sky:cobalt,0,13.27,6.907,.151,.094)
    if(i%2===0){
      rect(cobalt,0,17.632,6.894,.39,.199)
      rect(lime,0,17.632,6.903,.333,.149)
      rect(jade,0,17.632,6.915,.211,.038)
    }else{
      diamond(cobalt,0,17.632,6.894,.124,.127)
      diamond(lime,0,17.632,6.907,.088,.091)
    }
    // Dotted brick lozenges in two colours, followed by a strip of
    // turquoise panels separated by narrow pale vertical joints.
    for(let j=0;j<9;j++){
      const y=18.426+j*.119-.476,x=(4-abs(j-4))*.047
      const m=i%2?jade:cobalt
      rect(m,x,y,6.834,.036,.09)
      if(x)rect(m,-x,y,6.834,.036,.09)
      if(j===4)rect(i%2?cobalt:jade,0,y,6.834,.036,.109)
    }
    rect(lime,-.222,19.706,6.893,.023,1.294)
    for(let j=0;j<3;j++){
      const y=19.268+.427*j
      rect(cobalt,0,y,6.899,.274,.116)
      rect(cobalt,0,y,6.905,.109,.256)
      rect(amber,0,y,6.913,.077,.081)
      for(const sign of [-1,1])rect(blue,sign*.174,y+.173,6.896,.044,.048)
    }
    for(let j=0;j<27;j++){
      const y=13.725+j*.134
      const x=round(y*33)+11*i
      rect(stone(0xdbc095,.92+.113*rnd()),0,y,6.834,.444,.131)
      if(j===0||j===26)diamond(x%2===0?ivory:blue,0,y,6.846,.123,.056)
    }
  })
  // Each rib starts above a faceted pendant with a dark recessed face.
  around(64,()=>{
    box(jade,0,20.705,6.923,.433,.491,.231,.594,.494)
    diamond(cobalt,0,20.699,7.127,.169,.203)
    diamond(amber,0,20.699,7.136,.063,.079)
    box(blue,0,21.176,6.989,.486,.488,.397,.634,.513)
    for(const sign of [-1,1]){
      const x=sign*.219
      const facet=(material,...points)=>face(material,...(sign===1?points:points.reverse()))
      facet(jade,[0,20.919,7.258],[x,21.029,7.275],[x,21.356,7.275],[0,21.48,7.258])
      facet(blue,[x,21.029,7.275],[sign*.29,21.094,7.169],[sign*.29,21.32,7.169],[x,21.356,7.275])
      rect(ivory,x,21.193,7.287,.032,.319)
    }
    diamond(lapis,0,21.197,7.284,.184,.249)
    diamond(amber,0,21.197,7.294,.054,.078)
  })
  // The section rounds out below the equator and then curves up to the finial.
  const profile=t=>{
    const a=Math.max(0,(t-.265)/.735)*PI*.5
    const r=7.5*cos(a)-.316*(1-Math.min(t/.265,1))**2
    return [r,21.41+4.05*Math.min(1,t/.265)+7.872*sin(a)]
  }
  const n=132,cols=9
  around(64,()=>{
    // The flutes carry aligned lozenges with amber crosses at the heart.
    const at=(u,v)=>{
      const [r,y]=profile(v),groove=1-sqrt(Math.max(0,1-(2*u-1)**2))
      return polar(tau*(u-.5)/64,y,r*(1-.043*groove))
    }
    for(let j=0;j<n;j++)for(let a=0;a<cols;a++){
      const x=abs(a-4),y=abs(j%12-5),d=x+y
      const colour=x===4?0x236d74:d===0?0x132c48:d===1||d===5&&x===0?0xe2a452:
        d===2?0x86c7b5:d===3||d===4&&x>0&&y>0?0x243f65:d===4?0x327b89:0x54b6ac
      face(tile(colour,.87+rnd()*.213),at(a/cols,j/n),at((a+1)/cols,j/n),at((a+1)/cols,(j+1)/n),at(a/cols,(j+1)/n),a*.079,j*.114)
    }
  })
  lathe(gold,0,0,[[.25,33.283],[.299,33.351],[.096,33.439],[.161,33.572],[.057,33.727],[.042,33.91],[0,34]],24)
  return finish()
}
