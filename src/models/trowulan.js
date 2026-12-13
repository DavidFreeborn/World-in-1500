// Bajang Ratu. A brick gate with a passage through the tower, open at both ends.
import {atelier,PI,cos,sin,round} from './carving.js'
import {relief} from './stonework.js'

export function build({mat}){
  const shop=atelier(mat,1340),{leaf,ribbon}=relief(shop)
  const {rnd,material,box,rect,orb,grid,local,around,finish}=shop
  const stone=material('stone',1.75), brick=()=>stone([0xaf7357,0xad6248,0xa8634c,0xa6654b,0xad6847,0xb16f4b,0xa75f49,0xb17558][Math.floor(rnd()*8)],.9+rnd()*.14)
  const edge=stone(0xb66a45),earth=stone(0x864430),deep=stone(0x5c3429),ash=stone(0x605753),rust=stone(0x98472e),carve=stone(0xc67950)
  // Relief in the brick itself. A shallow, scalloped bed carries the
  // folded petals, the rolled collar and the stippled heart together.
  function flower(m,x,y,z,r,n=8,angle=0){
    const cut=r>.126
    const lobes=2*PI/n
    const base=z-.006
    const polar=(a,d,h,k=1)=>[x+r*d*cos(a),y+r*d*sin(a),base+r*h,k]
    grid(m,n*6,3,(u,v)=>{
      const a=angle+2*PI*u
      return polar(a,(.981+.053*cos(n*(a-angle)))*(1-v),-.052+.14*Math.min(1,3*v),.69+.28*Math.min(1,v*3))
    },6.2*r,r)
    for(let j=0;j<n;j++){
      const a=angle+j*lobes
      grid(m,cut?8:6,cut?10:6,(u,v)=>{
        const t=1-u*2,w=sin(PI*v)**.59
        const d=.135+.859*v-.083*t*t*w
        const b=a+lobes*(.44*t*w+.065*sin(PI*v))
        const vein=Math.exp(-t*t*38)
        const roll=.37*sin(PI*u)+.15*sin(PI*3*u)**2
        return polar(b,d,.053+w*(.111+.28*roll-.071*vein)*sin(PI*u)**.47,.73+.33*w+.16*roll-.117*vein)
      },lobes*r*.69,.88*r)
    }
    const knots=[[.24,.067],[.23,.169],[.188,.194],[.161,.153],[.113,.229],[0,.251]]
    grid(m,24,5,(u,v,i,j)=>polar(u*2*PI,...knots[j]),r*1.48,r*.332)
  }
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
    const pts=[]
    for(let j=0;j<=36;j++){
      const t=j/36,a=t*2.514*PI,s=r*(1-.821*t)
      pts.push([x+k*s*cos(a),y+s*sin(a),z-.011+r*.073*t,r*(.257-.171*t)])
    }
    ribbon(carve,pts,1.381,8)
    for(let j=-2;j<=2;j++){
      leaf(edge,x+k*.91*r,y,z-.011,r*.497,r*.986,.056,k*(j*.53),7,8)
      leaf(carve,x-k*.78*r,y,z-.009,r*.466,r*.939,.052,k*(PI+j*.416),7,8)
    }
  }
  // The same gesture runs from a full crown on the portal to the
  // smaller heads high on the roof. All elements are rounded in relief,
  // including the corners of the teeth and the bends of the foliage.
  function mask(x,y,z,s,portal=false){
    local(0,x,y,z,()=>{
      const N=portal?28:15,R=portal?14:8
      const p=(a,b,c)=>[s*a,s*b,s*c]
      const dome=(m,x,y,z,w,h,d,n=N,j=R)=>orb(m,...p(x,y,z),s*w,s*h,s*d,n,j)
      // Bed the edge of every petal and scroll in the same brick.
      // The steep return is part of the carving, visible in profile.
      function petal(m,x,y,z,w,h,d,a,b=0){
        const c=cos(a),sn=sin(a)
        grid(m,portal?8:6,portal?8:5,(u,v,i,j)=>{
          const k=Math.abs(2*u-1),t=sin(PI*v)**.688
          const X=(2*u-1)*w*.5*t*(1.34-.67*v)+b*v*v,Y=h*v
          const fillet=.82*(1-k**.67)+.32*sin(PI*k)-.127*sin(3*PI*k)
          const Z=u===0||u===1||v===0||v===1?-.024:z+d*t*fillet
          return [...p(x+c*X+sn*Y,y+c*Y-sn*X,Z),.623+.46*t+.177*fillet]
        },w*s,h*s)
      }
      function cut(m,pts,d,n){
        const count=pts.length
        let l=0
        const section=pts.map(([x,y,z,w],i)=>{
          const a=pts[Math.max(0,i-1)],b=pts[Math.min(count-1,i+1)]
          const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1
          if(i)l+=Math.hypot(x-a[0],y-a[1],z-a[2])
          return [x,y,z,w*dy/len,-w*dx/len,w*d]
        })
        grid(m,n,count+1,(u,v,i,j)=>{
          const [x,y,z,X,Y,H]=section[Math.max(0,Math.min(j-1,count-1))]
          const rim=i===0||i===n||j===0||j>count
          const t=2*u-1,k=sin(PI*u),q=t*(1.39-.39*t*t)
          return [x+X*q,y+Y*q,rim?-.025*s:z+H*(k-.18*sin(3*PI*u)),rim?.61:.686+.357*k]
        },pts[0][3]*2,l)
      }
      // The width and thickness roll continuously around the catmull
      // spline. Every carved edge returns behind the adjoining brick.
      function roll(m,pts,d=.89,n=portal?8:4){
        const nodes=[]
        const steps=portal?5:3
        for(let i=0;i<pts.length-1;i++){
          const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],e=pts[Math.min(pts.length-1,i+2)]
          for(let j=0;j<steps;j++){
            const t=j/steps
            nodes.push(b.map((v,k)=>s*(v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-e[k]+t*(3*(v-c[k])+e[k]-a[k]))))))
          }
        }
        nodes.push(pts.at(-1).map(v=>s*v))
        cut(m,nodes,d,n)
      }
      function curl(m,x,y,z,r,k,start=0){
        const pts=[]
        for(let i=0;i<=25;i++){
          const t=i/25,angle=start+2.43*PI*t,a=r*(1.061-.992*t)**.81
          pts.push([x+k*a*cos(angle),y+a*sin(angle),z+r*.128*sin(PI*t),r*(.204-.124*t)])
        }
        cut(m,pts.map(q=>q.map(v=>v*s)),1.376,portal?8:4)
      }
      function tooth(x,y,z,w,h,k,fang=false){
        // Rounded corners on the block teeth, a turned tip on a fang.
        const exp=(v,t)=>Math.sign(v)*Math.abs(v)**t
        grid(carve,portal?20:9,portal?10:5,(u,t)=>{
          const a=u*PI*2
          const q=fang?(.064+.898*t**.771):Math.min(1,Math.sqrt(6*t))
          const b=fang?.91:.568
          return p(x+w*q*exp(sin(a),b)-(fang?.028*k*(1-t)**2:0),y-h*(1-t),z+w*q*exp(cos(a),b)+.007*sin(PI*t))
        },w*6*s,h*s)
      }
      dome(rust,0,-.004,-.017,.489,.258,.169)
      if(portal)for(const k of [-1,1])dome(rust,.89*k,.004,-.021,.594,.21,.081)
      dome(edge,0,.112,.031,.362,.213,.133)
      dome(deep,0,-.126,.104,.293,.105,.083)
      for(const k of [-1,1]){
        const strip=(m,rows,q)=>roll(m,rows.map(([a,b,c,w])=>[a*k,b,c,w]),q)
        // The eyes sit behind a continuous overhanging ridge.
        dome(rust,.339*k,.011,.003,.156,.144,.127)
        if(!portal)dome(edge,.525*k,.021,-.031,.221,.17,.086)
        dome(earth,.163*k,.023,.148,.143,.114,.069)
        dome(carve,.161*k,.022,.179,.101,.092,.068)
        dome(rust,.151*k,.018,.234,.046,.048,.018)
        dome(edge,.151*k,.018,.244,.024,.029,.013)
        {
          for(let j=0;j<2;j++)grid(j?edge:carve,portal?32:22,portal?7:5,(u,v)=>{
            const w=(j?.067:.082)+.007*cos(v*PI*2)
            return p(.161*k+w*cos(u*PI*2),.026+w*.879*sin(u*PI*2),.21+j*.02+.012*sin(v*PI*2))
          },.532*s,.051*s)
        }
        strip(carve,[[.022,-.002,.183,.014],[.052,.083,.201,.032],[.161,.119,.199,.041],
          [.254,.087,.186,.035],[.285,.023,.153,.02],[.268,-.024,.159,.009]],1.022)
        strip(edge,[[.071,-.034,.186,.005],[.149,-.068,.193,.019],[.227,-.043,.188,.021],[.288,.007,.14,.006]])
        strip(rust,[[.024,.111,.146,.024],[.114,.161,.148,.046],[.211,.164,.144,.042],
          [.296,.111,.141,.043],[.372,.111,.123,.041],[.421,.162,.074,.013]])
        strip(carve,[[.009,.12,.17,.013],[.111,.191,.147,.031],[.209,.21,.131,.042],
          [.331,.185,.116,.039],[.425,.21,.081,.03],[.471,.257,.027,.003]])
        curl(carve,.354*k,.019,.141,.107,k,-.48)
        // Incised nostrils, rolled lip and two separate rows of teeth.
        dome(edge,.066*k,-.052,.218,.079,.048,.053)
        dome(deep,.066*k,-.064,.255,.037,.019,.022)
        strip(carve,[[.022,-.077,.263,.01],[.037,-.045,.263,.013],[.077,-.037,.258,.015],[.121,-.064,.239,.004]])
        strip(carve,[[0,-.102,.194,.022],[.088,-.101,.193,.026],[.166,-.102,.192,.023],
          [.257,-.078,.177,.028],[.304,-.042,.136,.019]])
        strip(edge,[[0,-.222,.115,.031],[.139,-.22,.118,.035],[.231,-.199,.116,.037],[.293,-.121,.116,.026],[.328,-.091,.114,.008]])
        for(let i=0;i<3;i++){
          tooth(k*(.031+i*.055),-.101,.195,.026,.044+.005*i,k)
          tooth(k*(.027+i*.048),-.177,.161,.022,.041,k)
        }
        tooth(k*.202,-.091,.185,.035,.119,k,true)
        // Crown and lateral locks return over the raised brow.
        for(let i=0;i<6;i++){
          const t=i/5
          petal(i%2?edge:carve,k*(.029+.193*t),.169,.109-.041*t,.096,.204-.043*t,.063,k*(.12+.861*t),.034*k)
        }
        for(let i=0;i<4;i++){
          petal(carve,.292*k,-.033,.088,.124,.182,.067,k*(1.787+.384*i))
        }
        if(portal){
          for(let i=0;i<8;i++){
            const t=i/7
            dome(carve,k*(.041+.249*t),.162+.064*sin(PI*t),.146-.043*t,.014,.016,.037,8,4)
          }
          // Crowned serpent forms, one to each side, amid the long
          // coils of foliage carved across the face of the lintel.
          strip(edge,[[.327,-.114,.034,.023],[.469,-.126,.068,.064],[.554,-.058,.081,.057],
            [.544,.043,.067,.049],[.518,.094,.065,.051],[.549,.14,.059,.061]])
          strip(carve,[[.407,-.159,.118,.008],[.519,-.132,.12,.024],[.586,-.048,.112,.019],
            [.581,.046,.107,.021],[.606,.112,.083,.005]])
          dome(edge,.531*k,.131,.088,.091,.054,.074)
          dome(carve,.482*k,.12,.136,.054,.029,.041)
          strip(carve,[[.398,.083,.119,.004],[.483,.076,.133,.014],[.521,.103,.137,.015],[.541,.139,.114,.003]])
          dome(deep,.522*k,.146,.157,.014,.009,.009)
          for(let j=-1;j<2;j++)petal(carve,.556*k,.155,.072,.086,.131-.016*Math.abs(j),.057,k*(.331+j*.332))
          for(let i=0;i<4;i++){
            const a=.692+i*.227,b=i%2?.011:.083
            curl(i%2?edge:carve,a*k,b,.066,.137,k*(i%2?-1:1),.496)
            curl(i%2?carve:edge,a*k,b,.087,.087,k*(i%2?-1:1),-.35)
            for(let j=0;j<9;j++){
              const t=.596+j*.337
              dome(edge,(a+.095*cos(t))*k,b+.081*sin(t),.048,.009,.01,.069,8,4)
            }
            for(const j of [-1,1])curl(carve,(a+.104)*k,b+j*.082,.081,.049,j*k,-.23)
            for(let j=0;j<3;j++){
              const q=j/2
              petal(j%2?edge:carve,(a-.049)*k,b+.069,.037,.093,.147,.058,k*(-1.02+1.957*q),.021*k)
              petal(j%2?carve:edge,(a+.021)*k,b-.061,.029,.081,.132,.051,k*(2.12+1.927*q),-.032*k)
            }
          }
          strip(carve,[[.382,.197,.041,.014],[.641,.219,.041,.025],[.814,.168,.045,.021],[1.114,.211,.059,.021],[1.409,.174,.033,.023],[1.466,.128,.027,.005]])
          for(let j=0;j<4;j++){
            strip(edge,[[.44,.001*j,.123,.006],[.499,.021*j,.142,.009],[.571,.015*j,.121,.011],[.607,.011*j,.093,.003]])
          }
          strip(edge,[[.388,-.169,.046,.016],[.633,-.193,.043,.027],[.921,-.138,.066,.024],[1.141,-.192,.052,.02],[1.38,-.147,.049,.003]])
        }else{
          curl(carve,.576*k,.019,.036,.141,k,-.713)
          petal(edge,.46*k,.047,.02,.155,.231,.064,k*.711)
        }
      }
      dome(edge,0,.021,.183,.066,.13,.067)
      for(const k of [-1,1]){
        for(let j=0;j<4;j++){
          const v=j*.013
          roll(carve,[[.212,-.044-v,.177,.004],[.243,-.018-v,.181,.007],[.278,-.009-v,.174,.01],[.326,-.046-v,.148,.006]].map(([a,b,c,d])=>[k*a,b,c,d]))
        }
        for(let j=0;j<3;j++){
          const v=j*.009
          roll(edge,[[.026,.196+v,.154,.004],[.129,.225+v,.137,.009],[.214,.238+v,.113,.007],[.296,.216+v,.076,.003]].map(([a,b,c,d])=>[k*a,b,c,d]))
        }
      }
      dome(carve,0,-.032,.218,.058,.049,.064)
      for(let j=-2;j<=2;j++)petal(edge,0,.119,.17,.098,.207,.058,.484*j)
      dome(rust,0,.149,.206,.046,.061,.029)
      dome(carve,0,.149,.226,.029,.041,.018)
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
      for(let j=0;j<7;j++)scroll(k*(1.023+.035*cos(j*PI)),3.768+.307*j,1.936,.131,k*(-1)**j)
      for(let i=0;i<9;i++)box(brick(),1.688*k,3.508+i*.118,1.63,.518-i*.027,.12,.454-i*.023)
    }
    box(earth,0,6.925,1.981,3.815,.761,.668)
    for(let j=0;j<5;j++)box(brick(),0,6.579+j*.088,2.113,3.896-j*.04,.091,.421)
    for(const h of [6.613,7.289])box(edge,0,h,2.105,3.883,.051,.507)
    mask(0,6.967,2.321,1.258,true)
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
        if((i+side)%3===0)mask(0,y+.332*h,z-.006,h*.656)
        else if((i+side)%3===1){
          for(let j=-1;j<=1;j++){
            const x=l*.137*j
            box(earth,x,y+h*.355,z,.43*h,.43*h,.093,.27*h,.101)
            box(edge,x,y+h*.532,z,.532*h,.089*h,.124)
            flower(carve,x,y+.307*h,z+.05,.139*h,5)
          }
        }else{
          for(let j=-1;j<=1;j++)flower(carve,l*.092*j,y+.291*h,z+.007,h*(j===0?.29:.14),j===0?12:5)
        }
        for(const k of [-1,1]){
          const a=l*.365
          box(rust,k*a,y+.331*h,z,l*.145,h*.532,.15)
          box(edge,k*a,y+.616*h,z,l*.167,h*.083,.192)
          flower(carve,k*a,y+.333*h,z+.076,h*.209)
          for(let j=0;j<3;j++)box(brick(),k*l*(.184+j*.026),y+.345*h,z+.026,.039,.228*h,.081)
        }
      }else for(let j=0;j<5;j++)flower(edge,l*(j-2)*.167,y+.319*h,z+.006,.096)
    })
  }
  masonry(0,15.728,0,1.584,.772,1.466)
  return finish()
}
