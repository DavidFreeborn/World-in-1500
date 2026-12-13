// Bajang Ratu. A brick gate with a passage through the tower, open at both ends.
import {atelier,PI,cos,sin,round} from './carving.js'
export function build({mat}){
  const {rnd,material,box,rect,rod,orb,flower,boss,local,around,finish}=atelier(mat,1340)
  const stone=material('stone',1.75), brick=()=>stone([0xbb7750,0xa55439,0xa4543b,0xa55f47,0xad6847,0xc47348,0x98553b,0xb17558][Math.floor(rnd()*8)],.9+rnd()*.14)
  const edge=stone(0xb66a45),earth=stone(0x864430),deep=stone(0x5c3429),ash=stone(0x605753),rust=stone(0x98472e),carve=stone(0xc67950)
  // Bonding varies from courses of headers to alternating stretchers.
  function bond(w,y,h,z){
    const rows=Math.max(1,round(h/.081))
    rect(earth,0,y+h/2,z+.001,w,h)
    for(let i=0;i<rows;i++){
      let x=-w/2
      while(x<w/2-.0001){
        let l=rnd()<.28?.183:.349
        if(x===-w/2&&i%2)l*=.58
        if(x+l>w/2-.105)l=w/2-x
        rect(brick(),x+l/2,y+(i+.5)*h/rows,z+.003+rnd()*.004,l-.004,h/rows-.003)
        x+=l
      }
    }
  }
  function masonry(x,y,z,w,h,d){
    box(earth,x,y+h*.5,z,w,h,d)
    local(0,x,y,z,()=>around(4,i=>bond(i%2?d:w,0,h,(i%2?w:d)*.5)))
  }
  function scroll(x,y,z,r,k){
    let prev
    for(let j=0;j<=24;j++){
      const t=j/24,a=t*2.3*PI,s=r*(1-.82*t),p=[x+k*s*cos(a),y+s*sin(a),z+.04*t]
      if(prev)rod(carve,prev,p,r*.143,r*.151,8)
      prev=p
    }
  }
  function mask(x,y,z,s){
    local(0,x,y,z,()=>{
      orb(earth,0,0,0,.58*s,.21*s,.15*s)
      orb(edge,0,.108*s,0,.38*s,.19*s,.16*s)
      for(const k of [-1,1]){
        orb(deep,.189*s*k,.036*s,.134*s,.109*s,.079*s,.041*s)
        orb(carve,.189*s*k,.043*s,.159*s,.076*s,.06*s,.035*s)
        rod(rust,[.035*s*k,.11*s,.16*s],[.329*s*k,.181*s,.11*s],.049*s,.035*s)
        orb(rust,.055*s*k,-.052*s,.18*s,.08*s,.067*s,.064*s)
        for(let j=0;j<4;j++)box(carve,k*s*(j+.5)*.063,-.143*s,.149*s,.054*s,.078*s,.033*s)
        scroll(k*.44*s,.021*s,.106*s,.152*s,k)
        scroll(k*.75*s,.06*s,.014*s,.167*s,-k)
        const tip=[[.79*s*k,-.09*s],[1.06*s*k,.19*s],[.62*s*k,.075*s]]
        boss(edge,k===1?tip:tip.reverse(),.02*s,.12*s)
      }
      flower(carve,0,.209*s,.142*s,s*.148)
    })
  }
  // The two flanking walls rise to curved shoulders. The stepped cuts on
  // their broken outer ends vary on either side of the central stair.
  for(const k of [-1,1])local(k<0?PI:0,0,0,0,()=>{
    masonry(3.61,0,0,4.28,.335,2.28)
    masonry(3.59,.345,0,3.93,2.48,2.03)
    for(let j=0;j<5;j++)box(j%2?edge:rust,3.55,2.86+.105*j,0,3.78-.08*j,.107,2.23-.061*j)
    for(let j=0;j<15;j++){
      const u=j/15,w=1.42-.99*Math.sqrt(u)
      box(brick(),2.14+w*.5,3.37+j*.091,0,w,.092,1.95-.52*u)
    }
    const end=k>0?4:11
    for(let j=0;j<end;j++)box(brick(),5.08,3.167+j*.112,0,1.23-.038*j,.113,1.65-.04*j)
    if(k<0)box(edge,5.08,4.422,0,.97,.212,1.351,.76,1.122)
    around(2,side=>{
      const sign=side?-1:1
      for(const x of [3.24,4.59]){
        const w=x===3.24?.95:.82
        box(earth,sign*x,1.645,1.038,w+.13,1.958,.052)
        rect(brick(),sign*x,1.645,1.073,w,1.808)
        for(let j=0;j<5;j++)flower(edge,sign*x,1.008+j*.297,1.077,.118,6,j*.46)
      }
      for(let j=0;j<9;j++)box(brick(),sign*3.76,1.63+j*.127,1.24,.921-j*.074,.132,.56-.031*j)
      masonry(sign*3.76,.295,1.23,.77,1.285,.5)
      for(let j=0;j<5;j++)box(brick(),sign*3.76,1.54+j*.08,1.23,.85-j*.07,.082,.616-j*.055)
    })
    // jamb with multiple returns
    masonry(1.415,0,0,1.43,6.27,3.01)
    masonry(1.39,.01,0,.998,5.808,3.617)
    for(let i=0;i<6;i++){
      const w=1.355-.047*i
      box(i%2?edge:rust,.708+w*.5,6.281+.091*i,0,w,.093,3.61+.044*i)
    }
  })
  masonry(0,6.253,0,2.819,.694,3.61)
  box(ash,0,6.249,0,1.86,.21,3.89)
  box(ash,0,2.39,0,1.42,.18,3.975)
  for(let j=0;j<4;j++)box(ash,0,6.122,-1.45+j*.96,1.415,.14,.211)
  around(2,()=>{
    for(let j=0;j<12;j++){
      const top=2.48*(j+1)/12,z=5.25-(j+.5)*.277
      box(earth,0,top*.5-.059,z,1.414,top-.115,.279)
      box(stone(0x988775,.9+rnd()*.25),0,top-.067,z,1.418,.137,.296)
    }
    for(const k of [-1,1]){
      // Staggered setbacks to either side of each flight.
      for(let i=0;i<36;i++){
        const u=Math.max(0,(i-3)/32),r=1.063+.96*(1-u**.8),z=5.25-u*3.33
        box(brick(),k*(r+.705)*.5,.054+.102*i,(z+1.41)*.5,r-.705,.104,z-1.41)
        const a=2.78-.97*u,b=1.69-.502*u
        box(brick(),k*(a+b)*.5,.05+i*.105,(z+1.45)*.5-.33,a-b,.105,z-2.11)
      }
      masonry(k*1.43,.33,3.22,.99,1.78,1.207)
      for(let i=0;i<6;i++)box(brick(),1.435*k,2.07+i*.085,3.223,1.132-i*.06,.086,1.272-i*.064)
      masonry(1.015*k,3.41,1.778,.519,2.75,.297)
      for(const a of [.719,1.264])box(edge,a*k,4.856,1.969,.078,2.6,.119)
      for(let j=0;j<7;j++)scroll(k*(1.023+.042*cos(j*PI)),3.768+.307*j,1.943,.13,k*(-1)**j)
      for(let i=0;i<9;i++)box(brick(),1.688*k,3.508+i*.118,1.63,.518-i*.027,.12,.454-i*.023)
    }
    mask(0,6.9,2.003,1.22)
    for(const k of [-1,1])for(let i=0;i<5;i++)flower(edge,k*(1.08+i*.187),6.958,2.004,.081)
  })
  // Shouldered cornice under the tall corbelled superstructure.
  for(let i=0;i<10;i++){
    const w=3.996+i*.158
    box(i%3===0?earth:edge,0,6.82+i*.103,0,w,.104,w*.923,w+.145,w*.923+.12)
  }
  const tiers=[7.8,9.024,10.213,11.236,12.075,12.846,13.547,14.19,14.763,15.286,15.728]
  for(let i=0;i<tiers.length-1;i++){
    const y=tiers[i],h=tiers[i+1]-y,w=4.87*(1-i*.074),d=w*.904
    masonry(0,y,0,w,h*.65,d)
    for(let j=0;j<4;j++){
      const p=[.972,.942,.889,.91][j]
      box([edge,earth,edge,rust][j],0,y+h*(.672+.094*j),0,w*p,h*.097,d*p)
    }
    around(4,side=>{
      const l=(side%2?d:w),z=(side%2?w:d)*.5
      if(i<6){
        if((i+side)%3===0)mask(0,y+.332*h,z+.04,h*.656)
        else if((i+side)%3===1){
          for(let j=-1;j<=1;j++){
            const x=l*.137*j
            box(earth,x,y+h*.355,z,.43*h,.43*h,.093,.27*h,.101)
            box(edge,x,y+h*.532,z,.532*h,.089*h,.124)
            flower(carve,x,y+.307*h,z+.053,.139*h,5)
          }
        }else{
          for(let j=-1;j<=1;j++)flower(carve,l*.092*j,y+.291*h,z+.01,h*(j===0?.29:.14),j===0?12:5)
        }
        for(const k of [-1,1]){
          const a=l*.365
          box(rust,k*a,y+.331*h,z,l*.145,h*.532,.15)
          box(edge,k*a,y+.616*h,z,l*.167,h*.083,.192)
          flower(carve,k*a,y+.333*h,z+.08,h*.209)
          for(let j=0;j<3;j++)box(brick(),k*l*(.184+j*.026),y+.345*h,z+.062,.039,.228*h,.064)
        }
      }else for(let j=0;j<5;j++)flower(edge,l*(j-2)*.167,y+.319*h,z+.01,.096)
    })
  }
  masonry(0,15.728,0,1.584,.772,1.466)
  return finish()
}
