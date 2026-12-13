import {fittings} from './fittings.js'
// The gilt castings at Wudang imitate the construction of a timber hall.
// Heights begin at the floor of the hall, above the granite terrace.
import {atelier,PI,abs,sin,cos,round} from './carving.js'

export function build({mat}){
  const {material,rnd,around,local,face,grid,box,rod,orb,lathe,flower,rect,finish}=atelier(mat,1416)
  const {pull,chased}=fittings(grid,orb)
  const gilt=material('bronze',1,{metalness:.56,roughness:.515})
  const tile=material('bronze',.82,{metalness:.47,roughness:.64})
  const light=gilt(0xf4c466),leaf=gilt(0xe4a846),warm=gilt(0xb57832),copper=gilt(0x784622)
  const shadow=gilt(0x412b1d),bronze=tile(0xb68b42),relief=gilt(0xd4a353)
  const beam=(m,a,b,r)=>rod(m,a,b,r,r,4,true)
  function column(x,z){
    lathe(warm,x,z,[[.192,0],[.192,.043,light],[.156,.058],[.122,.107,leaf],[.125,.143],[.158,.181,light],[.158,.206],[.108,.224],[.096,2.643],[.139,2.654],[.132,2.683]],24)
    local(0,x,0,z,()=>around(14,()=>{
      orb(leaf,0,.118,.131,.032,.058,.015,6,4)
      orb(light,0,.095,.139,.016,.032,.009,5,3)
    }))
  }
  function screen(x,w,z,front,side){
    const n=front?6:side?2:4,l=w/n
    for(let j=0;j<n;j++)local(0,x+(j+.5-n/2)*l,0,z,()=>{
      box(warm,0,1.198,0,l-.003,2.17,.066)
      rect(copper,0,.578,.036,l-.055,.846)
      rect(shadow,0,1.647,.036,l-.056,.929)
      for(const k of [-1,1]){
        box(leaf,k*(l*.5-.025),1.227,.044,.018,2.084,.019)
        box(light,k*(l*.5-.043),.591,.039,.009,.778,.012)
      }
      for(const h of [.199,.972,1.142,2.149,2.224])box(leaf,0,h,.043,l-.036,.022,.021)
      for(const h of [.296,.589,.891]){
        const R=(l-.102)*(h===.589?.491:.256)
        chased(h===.589?light:leaf,warm,0,h,.036,R,h===.589?12:6,0,front)
      }
      if(front){
        for(let i=1;i<4;i++)box(warm,(l-.08)*(i-2)*.25,1.647,.046,.012,.941,.017)
        for(let i=0;i<15;i++)box(leaf,0,1.194+.065*i,.049,l-.07,.011,.013)
        if(j===2||j===3){
          pull(light,leaf,0,1.057,.046,.046,2)
          for(const k of [-1,1])for(const h of [1.019,1.1]){
            orb(leaf,k*.067,h,.039,.009,.009,.008,14,8)
          }
        }
      }else{
        rect(bronze,0,1.648,.037,l-.084,.859)
        for(let i=0;i<3;i++)chased(relief,warm,0,1.36+.288*i,.037,.087,7,PI/2)
      }
    })
  }
  function bracket(x,y,z,s){
    // Stepped bearing blocks project in two directions under each purlin.
    local(0,x,y,z,()=>{
      for(let i=0;i<3;i++){
        const h=s*.092*i,d=s*(.083+i*.115)
        box(i%2?warm:leaf,0,h,d*.39,.084*s,.092*s,d*1.66,.142*s,d*1.78)
        box(bronze,0,h+.047*s,d,(.184+i*.063)*s,.056*s,.068*s)
        for(const k of [-1,1]){
          const a=(.065+i*.031)*s*k
          box(leaf,a,h+.081*s,d,.054*s,.038*s,.059*s,.081*s,.091*s)
          beam(warm,[0,h+.034*s,d],[a,h+.054*s,d],.021*s)
        }
      }
      beam(copper,[0,0,0],[0,.342*s,.553*s],.039*s)
      box(warm,0,.321*s,.47*s,.082*s,.061*s,.21*s)
    })
  }
  box(warm,0,.082,0,4.62,.164,3.37)
  box(leaf,0,.146,0,4.65,.047,3.4)
  box(copper,0,1.261,0,4.21,2.26,2.954)
  around(4,i=>{
    const side=i%2,x=side?1.575:2.2,z=side?2.2:1.575,b=side?.565:.993
    const posts=[-x,-b,b,x]
    for(let j=0;j<3;j++){
      column(posts[j],z)
      screen((posts[j]+posts[j+1])*.5,posts[j+1]-posts[j]-.172,z,i===0&&j===1,side)
    }
    box(copper,0,2.477,z,2*x+.137,.378,.143)
    for(const y of [2.317,2.609])box(leaf,0,y,z+.06,2*x+.143,.041,.071)
    for(let j=0;j<3;j++){
      const w=posts[j+1]-posts[j]-.208,l=round(w/.185)
      for(let k=0;k<l;k++)flower(bronze,posts[j]+.104+(k+.5)*w/l,2.463,z+.077,.071,7)
    }
    const n=side?13:17
    for(let j=0;j<=n;j++){
      const u=2*j/n-1
      bracket(u*x,2.613,z,1.18)
      bracket(u*(x-.37),3.957,z-.37,1.098)
    }
  })
  box(copper,0,3.82,0,3.779,.87,2.524)
  box(leaf,0,3.883,0,3.835,.057,2.578)
  around(4,i=>{
    const x=i%2?1.262:1.889,z=i%2?1.889:1.262
    for(const k of [-1,1])for(const l of [.45,.955])box(leaf,k*l*x,3.772,z,.048,.275,.107)
    const n=i%2?14:20
    for(let j=0;j<n;j++)flower(bronze,((j+.5)*2/n-1)*(x-.089),3.731,z+.009,.063)
  })
  // The procession faces down the hip. The side-saddle immortal and
  // the phoenix turn towards their counterparts across the eaves.
  // Sections are ordered from tail to nose. Each casting has its own
  // jointed profile and rests on a curved shoe over the ridge roll.
  function beast(x,y,z,s,angle,kind,side=1){
    local(angle,x,y,z,()=>{
      const dragon=kind===1||kind>=6,bird=kind===0||kind===2
      const horse=kind===4||kind===5,lion=kind===3
      const p=(x,y,z,tint=1)=>[x*s,y*s,z*s,tint]
      function form(m,rows,N=8){
        grid(m,N,rows.length-1,(u,v,i,j)=>{
          const [z,y,w,h,x=0,tint=1]=rows[j],a=2*PI*u
          return p(x+w*cos(a),y+h*sin(a),z,tint*(.89+.125*sin(a)))
        },.247*s,.16*s)
      }
      function limb(m,rows,N=6){
        grid(m,N,rows.length-1,(u,v,i,j)=>{
          const [y,x,z,r,R=r,t=1]=rows[j],a=2*PI*u
          return p(x+r*sin(a),y,z+R*cos(a),t)
        },.098*s,.11*s)
      }
      const dot=(m,x,y,z,r,h=r,d=r)=>orb(m,x*s,y*s,z*s,r*s,h*s,d*s,7,4)
      const strand=(m,k,rows,N=5)=>form(m,rows.map(([x,y,z,r,R=r])=>[z,y,r,R,k*x]),N)
      // Hollow flanks of the saddle conceal the ends of the tile rolls.
      grid(warm,8,1,(u,v)=>p(.049*cos(u*PI),.017+.03*sin(u*PI),-.076+.152*v),.143*s,.151*s)
      box(bronze,0,.022*s,0,.093*s,.042*s,.149*s,.074*s,.137*s)
      box(leaf,0,.041*s,0,.086*s,.011*s,.144*s)
      if(kind===0){
        // The round cast end plate closes the joint on the turned hip.
        const rings=[[.089,.088,.67],[.086,.093,1],[.077,.097,1.09],[.073,.091,.76],
          [.069,.091,.74],[.066,.097,1.06],[.062,.095,.87],[.059,.094,.81],[.056,.098,.91],
          [.048,.105,1.04],[.045,.102,.97],[.038,.096,.81],[.032,.097,.92],
          [.028,.105,1.09],[.022,.104,.93],[.011,.11,1.03],[0,.111,1.03]]
        for(const size of [1,.676])grid(leaf,48,rings.length-1,(u,v,i,j)=>{
          const [r,d,g]=rings[j],a=2*PI*u
          const lobe=j>=7&&j<=12?sin(10*a+.231*j)*sin(PI*(j-7)/5):0
          const q=r+.006*lobe
          return p(1.09*q*size*cos(a),(size===1?-.159:-.035)+1.09*q*size*sin(a),d+(j===0?.005:.032)+.006*lobe,g+.15*lobe)
        },s*.513,s*.096)
      }
      if(bird){
        form(leaf,[[-.086,.085,.002,.004],[-.061,.081,.023,.02],[-.037,.078,.032,.03],[.003,.082,.035,.036],[.036,.09,.031,.038],[.058,.109,.02,.032],[.068,.119,.001,.008]],10)
        const turn=kind===0?side*.032:0
        limb(leaf,[[.073,0,.032,.023],[.118,0,.044,.022],[.142,turn*.4,.043,.014],[.16,turn,.05,.016],[.17,turn,.052,.005]],8)
        form(light,[[.028,.16,0,0,turn],[.038,.164,.016,.018,turn],[.056,.164,.018,.017,turn],[.071,.162,.014,.011,turn],[.083,.161,.009,.006,turn*1.31],[.09,.155,.002,.003,turn*1.5]],8)
        for(const k of [-1,1]){
          dot(copper,turn+k*.016,.167,.061,.0038)
          dot(leaf,turn+k*.019,.168,.061,.0017)
          // The primary feathers overlap. Raised quills turn into the
          // wing coverts and the small overlapping scales on the chest.
          for(let j=0;j<5;j++){
            const d=j*.006
            strand(j%2?warm:light,k,[[.029,.136-d*2,-.079+d,.001],[.037,.118-d*1.5,-.042,.003,.004],[.039,.109-d,-.006,.0025],[.032,.104-d,.012,.001]])
          }
          for(let j=0;j<3;j++){
            const d=.009*j
            strand(warm,k,[[.026,.109-d,.013,.001],[.032,.106-d,.024,.003],[.027,.098-d,.034,.002],[.022,.088-d,.041,.001]])
          }
          strand(leaf,k,[[.011+turn*k,.194,.009,.001],[.006+turn*k,.192,.025,.005,.008],[.006+turn*k,.181,.044,.005,.009],[.008+turn*k,.172,.055,.001]])
          for(let j=0;j<3;j++){
            const v=.015*j
            strand(j===1?light:leaf,k,[[.019,.162-v*2,-.105+.58*v,.001],[.031,.142-v*1.6,-.074,.004,.013],[.035,.119-v,-.042,.007,.015],[.034,.109-v,.004,.009,.016],[.023,.096-v,.027,.001]])
          }
          limb(warm,[[.042,k*.016,.012,.011,.028],[.05,k*.016,.003,.011,.015],[.082,k*.016,-.009,.009]])
        }
        if(kind===0){
          const k=side
          // Folded sleeves meet over a tablet. The legs hang down
          // behind one wing. Turn the entire face to the side.
          limb(leaf,[[.046,k*.042,-.007,.006,.018],[.051,k*.046,-.007,.016,.023],[.074,k*.044,-.006,.014,.024],[.105,k*.039,-.009,.016,.026],[.117,k*.031,-.011,.021,.026],[.123,k*.014,-.013,.021,.024],[.123,0,-.016,.019,.023],[.128,0,-.016,.017,.019],[.156,0,-.019,.02,.022],[.175,0,-.02,.024,.026],[.184,0,-.02,.017,.018],[.192,0,-.02,.01,.012],[.2,0,-.02,.009]],12)
          limb(warm,[[.121,0,-.017,.022,.024],[.124,0,-.017,.024,.024],[.129,0,-.017,.02,.021],[.133,0,-.017,.02,.021]],12)
          limb(light,[[.179,0,-.02,.013,.014],[.184,0,-.02,.017],[.188,0,-.02,.012,.017]],12)
          for(let j=-2;j<=2;j++){
            const d=j*.008
            limb(j%2?leaf:light,[[.048,k*.056,-.007+d,.003],[.052,k*.059,-.006+d,.0035],[.095,k*.055,-.007+d,.004],[.109,k*.053,-.008+d,.004],[.117,k*.043,-.011+d,.006,.005],[.118,k*.026,-.013+d,.002]])
          }
          limb(light,[[.185,k*.006,-.02,.004],[.19,k*.003,-.02,.012,.009],[.196,k*.002,-.02,.012,.013],[.204,0,-.02,.015,.015],[.211,0,-.019,.017,.016],[.219,0,-.018,.016,.016],[.226,0,-.018,.015,.013],[.229,0,-.018,.008,.007]],16)
          limb(warm,[[.214,0,-.018,.017,.018],[.218,0,-.018,.02,.019],[.221,0,-.018,.018,.018],[.223,0,-.018,.019,.018],[.23,0,-.021,.016],[.234,0,-.019,.013],[.238,0,-.019,.008],[.244,0,-.022,.009],[.247,0,-.022,.009],[.25,0,-.022,0]],14)
          limb(light,[[.198,.014*k,-.02,.002],[.201,.015*k,-.02,.004,.003],[.204,.017*k,-.02,.004,.003],[.207,.016*k,-.02,.003,.002],[.214,.015*k,-.02,.002]],9)
          dot(warm,.015*k,.197,-.02,.0015,.001,.004)
          for(const a of [-1,1]){
            const e=.006*a
            dot(copper,.015*k,.208,-.02+e,.0016,.0011,.0034)
            dot(light,.015*k,.209,-.02+e,.002,.0013,.0041)
            dot(leaf,-.003*k,.204,-.02+.016*a,.004,.006,.003)
            limb(leaf,[[.133,.017*k,-.02+.021*a,.009,.01],[.139,.019*k,-.02+.022*a,.015,.012],[.155,.015*k,-.02+.022*a,.019,.014],[.171,.006*k,-.02+.022*a,.013,.012],[.177,0,-.02+.02*a,.009,.009],[.18,0,-.02+.014*a,.009,.004]],9)
            limb(light,[[.14,.024*k,-.02+.021*a,.01],[.153,.03*k,-.02+.015*a,.011],[.162,.033*k,-.02+.009*a,.009],[.165,.035*k,-.02+.009*a,.011],[.167,.036*k,-.02+.008*a,.011],[.171,.036*k,-.02+.009*a,.007]],9)
            dot(light,.037*k,.171,-.02+.006*a,.006,.008,.005)
            limb(warm,[[.038,k*.048,-.006+.009*a,.003],[.043,k*.058,-.006+.009*a,.014,.008],[.048,k*.057,-.006+.009*a,.012,.008],[.051,k*.051,-.006+.009*a,.005,.006]])
          }
          box(light,.038*k*s,.173*s,-.019*s,.005*s,.043*s,.012*s,.004*s,.009*s)
        }
        return
      }
      // Folded haunches, deep chest and front paws over the shoe.
      const wide=kind>=6
      form(leaf,[[-.078,.064,.001,.003],[-.062,.071,.028,.026],[-.034,.075,.038,.032],[.003,.079,.028,.03],[.033,.088,.036,.043],[.051,.103,.023,.034],[.059,.121,.003,.01]],10)
      const h=horse?.157:lion?.147:wide?.152:.14
      limb(leaf,[[.079,0,.016,.031],[.111,0,.016,.035],[.125,0,.024,.028],[h,0,.027,horse?.017:.031],[h+.012,0,.029,.012]],9)
      for(const k of [-1,1]){
        limb(leaf,[[.042,k*.022,.044,.012,.023],[.049,k*.022,.046,.014,.024],[.056,k*.022,.033,.008,.012],[.079,k*.025,.023,.01,.015],[.103,k*.022,.023,.015,.018]])
        limb(leaf,[[.042,k*.025,-.034,.011,.02],[.051,k*.026,-.025,.013,.025],[.063,k*.028,-.038,.011,.024],[.082,k*.028,-.036,.016,.025],[.094,k*.024,-.038,.012,.018],[.1,k*.017,-.039,.003]])
      }
      strand(warm,1,[[.006,.152,-.082,.001],[.009,.134,-.078,.01,.021],[.014,.112,-.073,.012,.026],[.016,.09,-.052,.013,.016],[.011,.08,-.039,.002]])
      const r=horse?.023:wide?.049:.036
      form(light,[[-.019,h,0,0],[0,h+.003,.84*r,.029],[.028,h,r,.033],[.047,h,.9*r,.031],[.06,h-.007,.67*r,.02],[.077,h-.013,.69*r,.017],[.085,h-.009,.49*r,.011],[.088,h-.012,0,0]],10)
      form(warm,[[.038,h-.024,0,0],[.056,h-.029,.66*r,.008],[.077,h-.029,.54*r,.005],[.082,h-.029,0,0]])
      for(const k of [-1,1]){
        dot(copper,r*.847*k,h+.004,.048,.006,.005,.006)
        dot(leaf,r*.88*k,h+.005,.049,.004)
        dot(copper,k*.39*r,h-.007,.081,.0037)
        strand(leaf,k,[[r*.81,h+.052,-.008,.001],[r*.82,h+.041,.002,.006,.011],[r*.74,h+.032,.013,.012,.014],[r*.58,h+.024,.028,.011,.012],[r*.66,h+.016,.043,.006,.007],[r*.76,h+.012,.059,.002]])
        for(let i=0;i<(dragon||lion?4:2);i++){
          const y=h+.024-.015*i
          strand(i%2?leaf:warm,k,[[r*.81,y+.017,-.051+.006*i,.001],[r*.84,y+.009,-.029,.007,.009],[r*.91,y,.004,.011,.011],[r*.84,y-.001,.031,.005]])
        }
        if(dragon){
          strand(leaf,k,[[.047,h-.026,-.039,.001],[.053,h-.029,-.017,.006],[.057,h-.019,.01,.005],[.054,h-.011,.034,.005],[.036,h-.01,.06,.004],[.018,h-.008,.079,.003]])
          dot(light,.026*k,h-.022,.069,.004,.009,.004)
          strand(leaf,k,[[.013,h-.031,.043,.003],[.023,h-.029,.056,.009,.005],[.019,h-.027,.074,.006,.005],[.012,h-.024,.08,.001]])
          strand(light,k,[[r*.49,h+.022,.029,.001],[r*.84,h+.02,.039,.004],[r*.926,h+.012,.05,.006],[r*.831,h+.01,.062,.002]])
        }
      }
    })
  }
  function roof(x,z,y,run,rise,lift,top){
    around(4,i=>{
      const w=i%2?z:x,d=i%2?x:z
      const at=(u,t,offset=0)=>[u*(w-run*t),y+rise*(.255*t+.745*t*t)+lift*abs(u)**4.42*(1-t)**2+offset,d-run*t]
      grid(bronze,60,16,(u,t)=>at(2*u-1,t),w*2,run)
      grid(copper,36,5,(u,t)=>at(1-2*u,t,-.105),w*2,run)
      const n=round(2*w/.101)
      for(let j=0;j<n;j++){
        const a=2*j/n-1,b=2*(j+1)/n-1,c=(a+b)/2
        face(warm,at(a,0,-.105),at(b,0,-.105),at(b,0),at(a,0))
        const r=.037+rnd()*.009
        grid(tile(0xe1b75e,.815+rnd()*.225),6,12,(u,t)=>{
          const p=at(c,t,r*.871*sin(u*PI))
          p[0]+=r*.84*(1-t*.4)*(-cos(u*PI));return p
        },.095,run)
        const [sx,sy,sz]=at(c,0)
        orb(leaf,sx,sy-.012,sz+.003,r,r,.023,10,5)
        orb(light,sx,sy-.012,sz+.022,.017,.017,.007,8,4)
        if(j%2===0){
          const stop=top?.528:.965
          beam(warm,at(c,stop,-.119),at(c,0,-.121),.032)
          beam(leaf,at(c,0,-.121),at(c,-.009,-.121),.034)
        }
      }
      for(let j=0;j<14;j++){
        const a=j/14,b=(j+1)/14
        rod(leaf,at(1,a,.044),at(1,b,.044),.062,.062,16)
        rod(warm,at(1,a,-.071),at(1,b,-.071),.087,.087,16)
      }
      for(let j=0;j<7;j++){
        const t=(.073+j*.151)/run
        beast(...at(1,t,.091),j===6?1.18:j===0?.91:.779,PI/4,j,i%2?-1:1)
      }
    })
  }
  roof(3.61,2.985,3.151,1.94,.62,.353,false)
  roof(3.076,2.451,4.461,2.451,.651,.329,true)
  box(warm,0,5.15,0,1.476,.146,.127)
  box(light,0,5.237,0,1.616,.047,.174)
  for(const k of [-1,1]){
    beast(k*.79,5.174,0,1.52,-k*PI/2,7)
    orb(leaf,k*.871,5.311,0,.131,.138,.09)
    orb(warm,k*.945,5.444,0,.064,.096,.056)
    flower(light,k*.884,5.325,.079,.103,9)
  }
  return finish()
}
