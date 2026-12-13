// Stupa 1. All dimensions in metres. The stair axis is local +z.
// Elevations from Marshall, Monuments of Sanchi I, pp. 29–38.
import {atelier,tau,PI,abs,mix,sqrt,sin,cos,polar,round,atan2,hypot} from './carving.js'

export const profile={
  height:16.46,terrace:4.7244,radius:18.3,crown:5.79,
  at(y){
    return sqrt(this.radius**2-(this.radius**2-this.crown**2)*(y/this.height)**2)
  }
}

export function build({mat}){
  const {material,rnd,face,grid,box,rod,orb,lathe,around,local,flower,finish}=atelier(mat,1819)
  const stone=material('stone',1.467),plaster=material('plaster',3.12)
  const grey=stone(0x786256),deep=stone(0x695149),buff=stone(0xc6a27e),pink=stone(0xb48e71),pale=stone(0xcebaa1)
  const dressed=()=>stone([0xad8f73,0xc19c7b,0xbb9884,0xbb9272,0xc3987a,0xa88775][Math.floor(6*rnd())],.877+.233*rnd())
  const rubble=()=>stone([0x987961,0x715f5a,0x806d64,0x957a6f,0x887266,0x755f57][Math.floor(6*rnd())],.824+.284*rnd())
  const {height:H,terrace:B,crown:topR}=profile
  const dome=y=>profile.at(y)
  const T=dome(B)+1.753,F=T+B*.2,G=F+2.9
  // Rough, horizontal sandstone courses interrupted by remnants of render.
  function stonework(y0,y1,rad){
    let y=y0
    while(y<y1){
      const next=Math.min(y1,y+.094+.142*rnd())
      const n=round(tau*rad(y)/(.303+.154*rnd())),start=tau*rnd()
      const P=(u,h,r=0)=>polar(start+tau*u/n,h,rad(h)+r)
      grid(deep,144,1,(u,v)=>P(u*n,mix(y,next,v),-.017),tau*rad(y),next-y)
      let a=0
      for(let j=0;j<n;j++){
        const b=j===n-1?n:j+.73+rnd()*.54
        const r=rnd()*.032,ang=start+(a+b)*PI/n
        const patches=sin(9*ang+y*.242)+.57*cos(17*ang-y*.683)+.414*sin(y*1.74+ang*5)+.418*cos(4.33*y-ang*16)
        const plastered=y>B+.175&&patches>1.47+rnd()*.148
        const d=plastered?.058:r
        const a0=a+.007,b0=b-.007
        const h0=y+.004,h1=next-.003
        const p=P(a0,h0,d),q=P(b0,h0,d),s=P(b0,h1,d),l=P(a0,h1,d)
        face(plastered?plaster(0xc8ae91,.954+.082*rnd()):rubble(),p,q,s,l)
        face(grey,l,s,P(b0,next,-.019),P(a0,next,-.019))
        a=b
      }
      y=next
    }
  }
  stonework(.007,B,y=>F-.2*y)
  stonework(B,H,dome)
  lathe(pink,0,0,[[T,B],[dome(B)-.032,B],[dome(B)-.032,B-.025]],196)
  lathe(grey,0,0,[[topR,H],[0,H]],128)
  function segment(a,b,work){
    const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz)
    local(atan2(-dz,dx),.5*(a[0]+b[0]),(a[1]+b[1])*.5,.5*(a[2]+b[2]),()=>work(len,b[1]-a[1]))
  }
  // Each upright has broad bevels. Crossbars are oval in section, their
  // narrow ends tenoned into the posts in the original construction.
  function rail(a,b,s=1,slope=false,post=true){
    segment(a,b,(len,dy)=>{
      const small=s<.53,bar=small?.721:2.537*s,cap=small?.269:.684*s
      const m=small?buff:dressed(),x=-len/2,y=-dy/2
      if(post){
        const w=small?.237:.443*s,d=small?.205:.405*s
        box(m,x,y+bar/2,0,w,bar,d*.813)
        box(m,x,y+bar/2,0,w*.812,bar,d)
        for(const k of [-1,1])for(const j of [-1,1]){
          const p=[x+k*w*.5,y,j*d*.405],q=[x+k*w*.405,y,j*d*.5]
          const top=v=>[v[0],v[1]+bar,v[2]]
          if(k*j===1)face(m,q,p,top(p),top(q))
          else face(m,p,q,top(q),top(p))
        }
        if(small)flower(pink,x,y+bar*.5,.11,.099,8)
      }
      const count=slope?2:3
      for(let i=0;i<count;i++){
        const z=small?.057:.139*s,ry=bar/(2*count+2)
        const center=bar*(i+1)/(count+1)
        grid(small?buff:dressed(),10,1,(u,v)=>[mix(x,-x,v),center+mix(y,-y,v)+ry*sin(-tau*u),z*cos(tau*u)],tau*ry,len)
      }
      const r=small?.099:.232*s,lower=bar+.008,half=cap*.553
      const stoneCap=dressed()
      const p=(u,v)=>[mix(x,-x,v),lower+mix(y,-y,v)+half+.449*cap*sin(u),-r*cos(u)]
      grid(stoneCap,8,1,(u,v)=>p(u*PI,v),r*PI,len)
      for(const k of [-1,1]){
        const p=(x,y)=>[k*x,bar+k*y,k*r]
        const upper=v=>[v[0],v[1]+half+.009,v[2]]
        face(stoneCap,p(x,y),p(-x,-y),upper(p(-x,-y)),upper(p(x,y)))
      }
      face(stoneCap,[x,bar+y,-r],[-x,bar-y,-r],[-x,bar-y,r],[x,bar+y,r])
    })
  }
  // Northern quadrants are circular. The southern approach widens out
  // another five feet to make room for the projecting double stair.
  const ground=(a,y=0)=>[G*sin(a),y,G*cos(a)+1.524*Math.max(0,cos(a))**2]
  const gap=.057
  for(let i=0;i<4;i++){
    const a=i*PI/2+gap,b=(i+1)*PI/2-gap
    for(let j=0;j<29;j++)rail(ground(mix(a,b,j/29)),ground(mix(a,b,(j+1)/29)))
    const p=ground(b)
    local(b,...p,()=>{
      box(dressed(),0,1.2685,0,.443,2.537,.405)
      box(dressed(),0,2.864,0,.475,.672,.46)
    })
  }
  for(let j=0;j<132;j++){
    const a=tau*j/132,b=tau*(j+.996)/132
    face(dressed(),ground(a,.015),ground(b,.015),polar(b,.015,F-.025),polar(a,.015,F-.025))
  }
  const land=.071,length=25*.4318/(F+1.112),outer=F+2.254
  for(let i=0;i<138;i++){
    const a=mix(land,tau-land,i/138),b=mix(land,tau-land,(i+1)/138)
    rail(polar(a,B,T-.129),polar(b,B,T-.129),.393)
  }
  lathe(grey,0,0,[[outer,0],[outer,B],[T-.042,B]],12,-land,land)
  for(let j=0;j<4;j++)rail(polar(mix(-land,land,j/4),B,outer),polar(mix(-land,land,(j+1)/4),B,outer),.393)
  for(const k of [-1,1]){
    for(let j=0;j<25;j++){
      const a=k*(land+j*length/25),b=a+k*length/25
      const h=B*(25-j)/25
      lathe(rubble(),0,0,[[outer,0],[outer,h-.112,pink],[outer,h,dressed()],[T-.004,h],[T-.004,h-.066]],4,Math.min(a,b),Math.max(a,b))
      const low=Math.min(a,b),high=Math.max(a,b)
      const end=k>0?high:low
      const p=(r,y)=>polar(end,y,r)
      const inner=F-.2*h
      if(k>0)face(pink,p(outer,0),p(inner,0),p(inner,h),p(outer,h))
      else face(pink,p(inner,0),p(outer,0),p(outer,h),p(inner,h))
    }
    for(let j=0;j<15;j++){
      const p=i=>polar(k*(land+i*length/15),B*(1-i/15)+.109,outer-.055)
      const a=p(j),b=p(j+1)
      rod(grey,a,b,.142,.142,4,true)
      rail(k>0?a:b,k>0?b:a,.398,true)
    }
  }
  // Harmika. The coping fixes the eight-post layout on each side.
  const W=6.553
  around(4,()=>{
    for(let j=0;j<7;j++)rail([(j/7-.5)*W,H,W*.5],[((j+1)/7-.5)*W,H,W*.5],.86)
  })
  lathe(pale,0,0,[[.768,H],[.768,H+.772],[.852,H+.812],[.852,H+.894],[.733,H+1.142],[.31,H+1.306],[0,H+1.306]],36)
  // Animal capitals above each pair of gate posts.
  function carving(x,y,z,type){
    local(0,x,y,z,()=>around(4,()=>{
      orb(pink,0,.339,.242,.248,.257,.324,8,5)
      for(const k of [-1,1]){
        rod(buff,[.12*k,.036,.32],[.154*k,.34,.287],.065,.088,7)
        orb(buff,.133*k,.051,.369,.08,.055,.108,7,4)
      }
      if(type===1||type===2){
        for(const k of [-1,1]){
          orb(buff,.172*k,.479,.465,.103,.161,.037,8,5)
          rod(pale,[.071*k,.359,.548],[.114*k,.289,.741],.037,.006,6)
        }
        orb(buff,0,.466,.477,.185,.19,.18,10,6)
        let prev=[0,.449,.61]
        for(let j=1;j<=9;j++){
          const u=j/9,p=[0,.431-.365*sin(u*1.947),.616+.134*u**3]
          rod(pink,prev,p,.088-.052*(u-.11),.088-.052*u,7)
          prev=p
        }
      }else if(type===0){
        orb(pink,0,.469,.398,.215,.22,.197,10,6)
        orb(buff,0,.498,.524,.161,.166,.135,9,5)
        for(const k of [-1,1])orb(buff,.119*k,.63,.518,.067,.069,.036,8,4)
        orb(pale,0,.428,.623,.109,.067,.063,8,5)
        orb(grey,0,.462,.682,.039,.023,.016,7,4)
      }else{
        orb(buff,0,.507,.435,.129,.136,.113,9,6)
        for(const k of [-1,1]){
          rod(pink,[k*.135,.302,.378],[k*.244,.404,.403],.074,.054,7)
          rod(buff,[k*.244,.404,.403],[k*.218,.676,.35],.054,.061,7)
        }
      }
    }))
  }
  function wheel(x,y,z,r,n){
    for(let j=0;j<n;j++){
      const P=a=>[x+r*sin(a*tau/n),y+r*cos(a*tau/n),z]
      rod(buff,P(j),P(j+1),.053,.053,6)
      rod(pink,P(j),[x,y,z],.023,.047,5)
    }
    orb(buff,x,y,z,.117,.117,.128,10,5)
    flower(pink,x,y,z+.134,.092)
  }
  function gate(i){
    for(const k of [-1,1]){
      const x=k*1.432
      box(pink,x,2.179,0,.745,4.358,.693)
      for(const y of [.12,.354,4.147,4.374])box(buff,x,y,0,.898,.154,.826)
      local(0,x,0,0,()=>around(4,j=>{
        const z=j%2?.38:.356
        for(let a=0;a<6;a++){
          const y=.756+a*.592
          box(grey,0,y,z,.617,.525,.025)
          box(dressed(),0,y,z+.026,.56,.464,.038)
          flower(buff,0,y,z+.047,.202,(a+j+i)%2?8:6)
        }
      }))
      box(pink,x,4.502,0,1.074,.166,.953)
      carving(x,4.566,0,i)
      box(buff,x,5.282,0,1.176,.168,1.026)
      for(let j=0;j<2;j++){
        const y=6.349+j*1.301
        box(pink,x,y,0,.753,.726,.675)
        for(const a of [-1,1])local(a===1?0:PI,x,y,0,()=>flower(buff,0,0,.346,.313,12))
      }
    }
    for(let j=0;j<3;j++){
      const half=3.465-j*.16,y=5.694+1.301*j
      const rise=x=>.189*(1-(x/half)**2)
      for(let a=0;a<16;a++){
        const x0=(a/8-1)*half,x1=x0+half/8
        const P=(x,h,z)=>[x,y+rise(x)+h,z]
        for(const k of [-1,1]){
          const x=k*x0,b=k*x1,z=k*.287
          face(dressed(),P(x,-.335,z),P(b,-.335,z),P(b,.335,z),P(x,.335,z))
          face(buff,P(x,.335*k,.287),P(b,.335*k,.287),P(b,.335*k,-.287),P(x,.335*k,-.287))
        }
      }
      for(const k of [-1,1]){
        orb(pink,k*half,y,0,.361,.352,.287,14,8)
        local(k===1?0:PI,0,0,0,()=>{
          for(let a=-7;a<=7;a++){
            const x=a*(half-.32)/7
            for(const s of [-1,1])box(buff,x,y+rise(x)+s*.268,.303,(half-.317)/7,.061,.062)
            flower(buff,x,y+rise(x),.301,.186,7+(a+7+i)%3)
          }
          for(const s of [-1,1]){
            let last
            for(let n=0;n<=26;n++){
              const a=n*3.423*PI/26,r=.292*(1-.812*n/26)
              const p=[s*(half+r*cos(a)),y+r*sin(a),.263]
              if(last)rod(buff,last,p,.043,.043,5)
              last=p
            }
          }
        })
      }
      if(j<2)for(const x of [-.567,0,.567])box(dressed(),x,y+.824,0,.231,.688,.441)
    }
    box(pink,0,8.927,0,.684,.266,.482)
    wheel(0,9.642,0,.651,16)
    for(const k of [-1,1]){
      box(buff,k*1.801,8.875,0,.742,.205,.539)
      wheel(k*1.801,9.232,0,.291,10)
    }
  }
  around(4,i=>{
    const z=G+(i===0?1.524:0),p=(x,d)=>[x,0,z+d]
    // Offset fences make each entrance turn twice before the lower path.
    for(let j=0;j<3;j++){
      rail(p(-1.316+j*1.194,2.236),p(-1.316+(j+1)*1.194,2.236))
      rail(p(1.316+j*1.094,4.317),p(1.316+(j+1)*1.094,4.317))
    }
    for(let j=0;j<2;j++){
      rail(p(-1.316,j*1.118),p(-1.316,(j+1)*1.118))
      rail(p(4.598,4.317-j*1.04),p(4.598,4.317-(j+1)*1.04))
    }
    for(const [x,d] of [[2.266,2.236],[4.598,2.237]]){
      const m=dressed()
      box(m,x,1.2685,z+d,.443,2.537,.405)
      box(m,x,2.864,z+d,.475,.672,.46)
    }
    local(0,0,0,z+4.317,()=>gate(i))
  })
  return finish()
}
