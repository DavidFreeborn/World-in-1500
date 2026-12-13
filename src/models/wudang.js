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
  // Low animal silhouettes on the hips, ending in a larger ridge ornament.
  function beast(x,y,z,s,k){
    local(k*.785,x,y,z,()=>{
      box(warm,0,.022*s,0,.09*s,.046*s,.133*s)
      orb(leaf,0,.091*s,-.015*s,.05*s,.071*s,.063*s,12,8)
      orb(light,0,.146*s,.034*s,.045*s,.047*s,.049*s,12,7)
      orb(warm,0,.145*s,.075*s,.037*s,.02*s,.033*s,12,7)
      rod(light,[0,.066*s,-.049*s],[0,.151*s,-.096*s],.028*s,.009*s,6)
      for(const a of [-1,1])rod(warm,[a*.024*s,.176*s,.034*s],[a*.041*s,.211*s,.014*s],.016*s,.002,5)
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
        orb(leaf,sx,sy-.012,sz+.003,r,r,.023,14,8)
        orb(light,sx,sy-.012,sz+.022,.017,.017,.007,10,5)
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
        beast(...at(1,t,.097),j===6?1.032:j===0?.887:.568,1)
      }
    })
  }
  roof(3.61,2.985,3.151,1.94,.62,.353,false)
  roof(3.076,2.451,4.461,2.451,.651,.329,true)
  box(warm,0,5.15,0,1.476,.146,.127)
  box(light,0,5.237,0,1.616,.047,.174)
  for(const k of [-1,1]){
    beast(k*.839,5.104,0,1.81,k)
    orb(leaf,k*.871,5.311,0,.131,.138,.09)
    orb(warm,k*.945,5.444,0,.064,.096,.056)
    flower(light,k*.884,5.325,.079,.103,9)
  }
  return finish()
}
