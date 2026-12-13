// The granite sanctuary and its two eastern halls. Local +z is east.
// Heights follow Ramachandran, fig. A.6. The individual diminishing
// courses interpolate between the lower cornice and the crown.
import {atelier,tau,PI,sin,cos,mix,abs,round} from './carving.js'

export function build({mat}){
  const {material,rnd,face,rect,grid,box,around,local,orb,rod,lathe,boss,flower,finish}=atelier(mat,1010)
  const granite=material('stone',2.37)
  const shade=granite(0x615047),dark=granite(0x42362f),light=granite(0xd9b388)
  const buff=granite(0xc49b71),umber=granite(0x946c51),rose=granite(0xb58564)
  const gold=material('gold',.84,{metalness:.73,roughness:.34})(0xe1ae50)
  const wood=material('wood',1.5),door=wood(0x553020),metal=material('bronze',.66)(0xb38e55)
  const randomStone=()=>granite([0xc29a75,0xb99170,0xca9d76,0xad8869,0xcbab85,0xc79672][Math.floor(rnd()*6)],.9+.18*rnd())
  const signs=[-1,1]
  // Flush joints with a small offset for each granite block.
  function blocks(w,h,z,x=0,y=0,dh=.47,l=1.04){
    const n=round(h/dh)||1
    rect(shade,x,y+h/2,z-.016,w,h)
    for(let i=0;i<n;i++){
      let a=-w/2
      const low=y+h*i/n+.006,high=y+h*(i+1)/n-.004
      while(a<w/2-.002){
        let b=a+l*(.62+.63*rnd())
        if(b>w/2-l*.4)b=w/2
        const d=z+.015*rnd()
        face(randomStone(),[x+a+.006,low,d],[x+b-.006,low,d],[x+b-.006,high,d],[x+a+.006,high,d],x+a,low)
        a=b
      }
    }
  }
  // Projecting plinth, intervening shadow bands and curved kapota eaves.
  function belt(w,d,levels){
    for(let i=1;i<levels.length;i++){
      const [h0,x0,c]=levels[i-1],[h,x]=levels[i]
      around(4,k=>{
        const a=(k%2?d:w)/2,b=(k%2?w:d)/2
        const p=(side,y,v)=>[side*(a+v),y,b+v]
        face(c||buff,p(-1,h0,x0),p(1,h0,x0),p(1,h,x),p(-1,h,x))
      })
    }
    const [h,x,c]=levels.at(-1)
    box(c||buff,0,h-.035,0,w+2*x,.07,d+2*x)
  }
  function base(w,d){
    belt(w,d,[[0,0,umber],[.28,0,buff],[.45,-.12,rose],[.57,-.13,shade],[.69,-.35,buff],[1.36,-.35,light],[1.46,-.15,buff],[1.59,-.11,shade],[1.76,-.48,rose],[1.9,-.46,light],[2.08,-.29,buff],[2.28,-.36,shade],[2.42,-.55,buff],[2.93,-.55,rose],[3.05,-.24,light],[3.14,-.13,buff],[3.3,-.13],[3.4,-.22]])
    around(4,i=>{
      const a=(i%2?d:w)-1.33,z=(i%2?w:d)/2
      blocks(a,.619,z-.335,0,.711,.64,1.33)
      blocks(a,.466,z-.536,0,2.439,.45,1.29)
      const n=round(a/.485)
      for(let j=0;j<n;j++){
        const x=a*((j+.5)/n-.5)
        boss(randomStone(),[[x-.198,2.91],[x-.137,2.68],[x,2.547],[x+.137,2.68],[x+.198,2.91]],z-.51,.092)
      }
    })
  }
  // Arched kudu relief with pointed finial, raised border and curled feet.
  function arch(x,y,z,r,full=false){
    const point=(u,k,d=0)=>{
      const a=(u-.5)*PI*1.34
      return [x+r*sin(a)*k,y+r*(cos(a)*k+.295*Math.exp(-12*abs(a))),z+r*d]
    }
    const n=full?19:10
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n
      face(buff,point(v,1.1),point(u,1.1),point(u,.76,.275),point(v,.76,.275))
      face(umber,point(v,.76,.275),point(u,.76,.275),point(u,.64),point(v,.64))
      face(shade,point(v,.64),point(u,.64),[x,y,z+.015])
      if(r>.9){
        face(rose,point(u,1.1),point(v,1.1),point(v,1.1,-1.423),point(u,1.1,-1.423))
        face(buff,point(v,1.1,-.038),point(u,1.1,-.038),[x,y,z-.066])
      }
    }
    boss(light,[[x-r*.225,y+r],[x,y+r*.88],[x+r*.225,y+r],[x,y+r*1.57]],z+r*.142,r*.22)
    if(full){
      flower(buff,x,y,z+.022,r*.549,7)
      for(const k of signs)orb(rose,x+k*r*.95,y-r*.45,z+r*.09,.198*r,.17*r,.19*r,7,4)
    }
  }
  function pillar(x,y,z,h,r,rich=false){
    const at=(u)=>y+h*u
    const bands=[[0,1.22,buff],[.061,1.22,light],[.086,.87,umber],[.148,.87,buff],[.17,.99,rose],[.208,.83,randomStone()],[.702,.76,light],[.723,.977,buff],[.751,.991,shade],[.779,.658,buff],[.82,1.086,rose],[.86,.794,light],[.874,1.18]]
    if(rich){
      for(let i=1;i<bands.length;i++){
        const [a,s,m]=bands[i-1],[b,t]=bands[i]
        box(m,x,at((a+b)/2),z,2*r*s,h*(b-a),r*1.66*s,2*r*t,1.66*r*t)
      }
      flower(buff,x,at(.527),z+.677*r,r*.599,8)
      for(const k of signs)rect(light,x+k*.55*r,at(.47),z+.666*r,.033,h*.38)
    }else{
      box(randomStone(),x,at(.45),z,r*1.56,h*.9,r*1.44)
      box(buff,x,at(.12),z,r*2,h*.15,r*1.82)
      box(rose,x,at(.74),z,r*1.98,h*.077,r*1.73)
    }
    box(buff,x,at(.908),z,2.22*r,.105*h,r*1.99,3.67*r,r*2.41)
    box(light,x,at(.981),z,3.97*r,.051*h,r*2.49)
  }
  // Stylised relief figures. Torso, folded sash, crown and paired arms
  // are separate volumes so their profiles survive low, raking light.
  function carving(x,y,z,h,guard=false){
    const m=randomStone(),r=h/10,n=guard?10:6
    const at=(u,v,d)=>[x+u*r,y+v*r,z+d*r]
    const ell=(m,u,v,d,w,t,b)=>orb(m,...at(u,v,d),w*r,t*r,b*r,n,guard?6:4)
    const link=(a,b,d,e)=>rod(m,at(...a),at(...b),r*d,r*e,n)
    for(const k of signs){
      const foot=k<0?-1.23:1.02
      link([foot,.51,.71],[k*.76,2.44,.52],.299,.427)
      link([k*.76,2.44,.52],[k*.43,4.16,.46],.388,.65)
      ell(buff,foot,.292,.899,.432,.24,.675)
      const raised=guard?k<0:sin(x+z*.74+y+k*2)>0
      const elbow=[k*(1.72+rnd()*.177),5.055+rnd()*.81,.754],wrist=[k*(raised?1.996:.844),raised?6.94:4.33,1.3]
      link([k*1.13,6.33,.541],elbow,.384,.308)
      link(elbow,wrist,.31,.245)
      ell(m,...wrist,.29,.38,.295)
      ell(light,k*.63,7.348,.752,.131,.28,.13)
    }
    ell(m,0,4.277,.483,1.23,.977,.726)
    link([0,4.57,.452],[0,6.33,.452],.861,1.36)
    ell(m,0,6.226,.565,1.416,.65,.775)
    ell(rose,0,4.66,.62,1.193,.242,.811)
    ell(buff,0,6.727,.612,.638,.413,.578)
    ell(m,0,7.451,.694,.683,.834,.682)
    ell(umber,0,8.241,.6,.87,.496,.828)
    link([0,8.33,.61],[0,9.356,.61],.724,.283)
    ell(light,0,9.543,.61,.325,.314,.316)
    ell(buff,.025,7.418,1.33,.143,.197,.112)
    for(const k of signs){
      ell(shade,k*.264,7.644,1.279,.154,.062,.05)
      for(let i=0;i<4;i++){
        const t=i/4
        ell(light,k*(.196+.625*t),5.726+.826*t,1.61-.267*t,.131,.118,.11)
      }
    }
    if(guard){
      for(let j=0;j<6;j++)ell(buff,0,4.053-j*.342,1.186,.247,.29,.168)
      for(const k of signs)link([k*.24,3.16,1.02],[k*1.155,4.44,.851],.096,.148)
    }
  }
  function niche(x,y,z,w,h,guard=false){
    rect(dark,x,y+h*.497,z,w*.814,h*.939)
    for(const k of signs)pillar(x+k*w*.477,y,z+.102,h,w*.072,true)
    box(rose,x,y+.176,z+.146,w,.35,.61)
    carving(x,y+.351,z+.036,h-.69,guard)
    box(light,x,y+h,z+.21,w*1.36,.238,.876)
    arch(x,y+h+.294,z+.497,w*.311,true)
  }
  function entrance(x,y,z,w,h){
    rect(dark,x,y+h/2,z,w,h)
    for(const k of signs){
      for(let j=0;j<6;j++){
        const px=x+k*w*(j+.5)/12
        rect(wood(j%2?0x583423:0x69432e),px,y+h*.497,z+.022,w/12-.021,h*.974)
        for(let q=1;q<6;q++)orb(metal,px,y+h*q/6,z+.103,.048,.048,.061,7,4)
      }
      box(door,x+k*w*.254,y+h*.501,z+.055,w*.024,h,.114)
      pillar(x+k*(w*.5+.215),y,z+.153,h,.28,true)
    }
    for(let q=1;q<6;q++)box(door,x,y+h*q/6,z+.059,w,.088,.069)
    box(rose,x,y+h+.129,z+.11,w+1.23,.297,1.076)
  }
  function stair(w,h,n,depth){
    const t=h/n
    for(let i=0;i<n;i++){
      const d=depth/n
      box(randomStone(),0,t*(i+1)/2,depth-(i+.5)*d,w,t*(i+1),d)
      box(buff,0,t*(i+1)-.039,depth-i*d,w,.075,.073)
    }
    for(const k of signs){
      const a=[k*(w*.5+.161),.47,depth],b=[a[0],h+.43,0]
      rod(buff,a,b,.231,.231,4,true)
      box(rose,a[0],.32,depth,.734,.64,.704)
      orb(light,a[0],.706,depth,.266,.259,.329,10,6)
    }
  }
  function facade(side,level){
    const y=3.4+level*5.92,z=12.46
    blocks(24.93,5.65,z,0,y,.535,1.6)
    for(let j=-2;j<=2;j++){
      const x=j*4.868
      box(randomStone(),x,y+2.544,z+.117,4.411,5.088,.27)
      if(!j&&side===0)entrance(0,y,z+.293,3.34,4.4)
      else niche(x,y+.061,z+.278,j===0?3.14:2.495,4.211)
      for(const k of signs)pillar(x+k*1.95,y,z+.292,4.824,.232,true)
    }
    for(let i=-16;i<=16;i++)box(i%2?rose:buff,i*.761,y+4.957,z+.224,.527,.265,.714,.683,.915)
    for(let i=-7;i<=7;i++)arch(i*1.694,y+5.337,z+.821,.277)
  }
  // The upper courses carry alternating corner pavilions and barrel-
  // roofed halls. Corbels, finials and small dormers break the skyline.
  function shrine(x,y,z,w,h,corner){
    const a=h*.52
    box(randomStone(),x,y+a/2,z,w*.87,a,w*.556)
    const front=z+w*.288
    rect(shade,x,y+a*.54,front,w*.474,a*.804)
    for(const k of signs)pillar(x+k*w*.32,y,front,a,w*.062)
    orb(buff,x,y+.62*a,front+.04,.092*w,.187*a,.08*w,6,4)
    box(rose,x,y+.31*a,front+.062,.231*w,.386*a,.135*w,.128*w,.108*w)
    box(buff,x,y+a,z,w,.075*h,w*.699)
    box(umber,x,y+a+.064*h,z,w*.803,.119*h,w*.593)
    const n=8,base=y+.581*h
    // Circular in section over a rectangular or square footprint.
    for(let i=0;i<n;i++){
      const p=(u,k)=>{
        const q=u*PI/n
        return [x+k*w*(corner?.417-.192*sin(q):.44),base+h*.288*sin(q),z+w*.332*cos(q)]
      }
      face(randomStone(),p(i,-1),p(i,1),p(i+1,1),p(i+1,-1))
      for(const k of signs){
        const o=[x+k*w*.328,base,z]
        if(k>0)face(buff,p(i,k),o,p(i+1,k))
        else face(buff,p(i+1,k),o,p(i,k))
      }
    }
    arch(x,base+.061*h,front+.059*w,.18*h)
    const count=corner?1:3
    for(let i=0;i<count;i++){
      const px=x+(i-(count-1)/2)*w*.29
      rod(light,[px,base+.262*h,z],[px,y+.997*h,z],h*.048,h*.013,6)
    }
  }
  function tower(){
    let y=15.24
    for(let i=0;i<13;i++){
      const f=i/13,h=(49.14-15.24)/13*(1.28-.56*i/12)
      const w=mix(25.071,8.476,f)
      box(randomStone(),0,y+h*.38,0,w,h*.76,w)
      belt(w,w,[[y,.166,rose],[y+.112*h,.169,umber],[y+.157*h,.041,buff],[y+.33*h,.041,rose],[y+.39*h,.206,buff],[y+.428*h,.386,light],[y+.487*h,.245]])
      around(4,()=>{
        const unit=w/10
        for(let i=-4;i<=4;i++){
          pillar(i*unit,y,w/2+.117,h*.37,h*.048)
          arch((i+.0)*unit,y+.412*h,w/2+.377,.103*h)
        }
        const n=w>16?7:5
        for(let j=0;j<n;j++){
          const k=j-(n-1)*.5,corner=!j||j===n-1
          shrine(k*w/n,y+h*.454,w*.5-w*.206/n,w/n*(corner?.924:abs(k)%2?.795:1.05),h*.72,corner)
        }
      })
      box(rose,0,y+h*.861,0,w-1.04,h*.278,w-1.04)
      y+=h
    }
    belt(8.52,8.52,[[49.14,.11,rose],[49.38,.24,light],[49.587,.222],[49.78,0]])
    // Eight seated bulls in pairs, facing out from the four corners.
    around(4,()=>{for(const k of signs){
      const x=k*2.368,z=3.572
      local(0,x,49.784,z,()=>{
        box(umber,0,.087,0,.714,.174,1.44)
        orb(buff,0,.478,-.045,.353,.326,.606)
        orb(light,0,.812,.305,.282,.238,.249)
        orb(buff,0,.936,.597,.199,.254,.251)
        orb(rose,0,.859,.772,.16,.116,.176)
        for(const j of signs){
          orb(light,.249*j,.331,.199,.137,.122,.369)
          rod(buff,[j*.107,1.081,.566],[j*.224,1.369,.532],.067,.016,8)
          orb(shade,j*.151,.986,.729,.038,.028,.032)
        }
      })
    }})
    const section=[[3.572,49.67],[3.462,49.949],[3.219,50.122],[3.219,51.351],[3.508,51.489],[3.701,51.569],[3.959,51.803],[4.122,52.152],[4.118,52.528],[3.916,53.182],[3.41,53.899],[2.64,54.612],[1.593,55.182],[1.241,55.384],[1.155,55.671],[.851,56.01]]
    around(8,()=>{
      const p=([r,h],k)=>[k*r*sin(PI/8),h,r*cos(PI/8)]
      for(let i=1;i<section.length;i++){
        const a=section[i-1],b=section[i]
        face(randomStone(),p(a,-1),p(a,1),p(b,1),p(b,-1))
        rod(light,p(a,-1),p(b,-1),.066,.066,6)
      }
      arch(0,52.671,3.822,1.123,true)
      box(rose,0,53.809,3.104,.556,.993,1.663,.144,1.56)
      for(const k of signs)pillar(k*.94,49.864,3.064,1.704,.144,true)
      carving(0,49.961,3.014,1.516)
    })
    lathe(gold,0,0,[[.996,56.01],[.909,56.21],[.718,56.3],[.746,56.433],[.571,56.52],[.655,56.743],[.842,57.08],[.873,57.312],[.756,57.59],[.43,57.91],[.331,58.07],[.481,58.116],[.489,58.216],[.383,58.297],[.411,58.46],[.365,58.618],[.208,58.796],[.165,59.12],[.217,59.214],[.143,59.357],[0,59.82]],48)
  }
  function hall(width,length,upper,count,end){
    base(width+.97,length+.72)
    box(shade,0,5.311,0,width,3.822,length)
    around(4,side=>{
      const w=side%2?length:width,z=(side%2?width:length)/2
      const n=side%2?count:7
      if(!side&&end){
        blocks(w,4.07,z+.035,0,3.4)
        entrance(0,3.4,z+.068,3.74,3.826)
        for(const k of signs){
          niche(k*3.91,3.47,z+.074,2.369,3.994,true)
          niche(k*7.193,3.47,z+.074,2.222,3.994)
        }
        local(0,0,0,z+.215,()=>stair(4.79,3.4,18,5.803))
      }else if(side%2){
        blocks(w,4.2,z+.047,0,3.4)
        for(let j=0;j<n;j++){
          const x=w*((j+.5)/n-.5)
          if(j===Math.floor(n/2)&&upper){
            entrance(x,3.4,z+.116,2.424,3.911)
            local(0,x,0,z+.166,()=>stair(3.2,3.4,18,6.26))
          }else{
            for(const k of signs)pillar(x+k*w*.387/n,3.44,z+.234,4.026,.19,true)
            rect(dark,x,5.726,z+.061,w*.461/n,2.15)
            for(let r=-2;r<=2;r++)box(buff,x+r*w*.089/n,5.73,z+.148,.072,2.15,.128)
            for(let i=-3;i<=3;i++)box(rose,x,5.73+i*.261,z+.199,w*.461/n,.057,.108)
          }
        }
      }
      for(let i=0;i<round(w/.758);i++)box(rose,-w/2+.413+i*.758,7.591,z+.26,.419,.35,.662,.64,.843)
      for(let i=0;i<round(w/1.46);i++)arch(-w/2+.71+i*1.46,8.134,z+.747,.277)
    })
    belt(width,length,[[7.343,.18,rose],[7.555,.204,shade],[7.767,.446,light],[7.913,.712,buff],[8.166,.726,rose],[8.389,.494,buff],[8.692,.354]])
    if(upper){
      box(rose,0,9.393,0,width*.641,1.446,length)
      belt(width*.683,length,[[9.922,.176,umber],[10.17,.492,buff],[10.626,.539],[10.94,.32]])
      around(4,i=>{
        if(i%2)for(let j=-1;j<=1;j++)shrine(j*length/3,8.697,width*.361,2.99,1.867,false)
      })
    }
    const a=upper?width*.68:width,b=length
    const rows=round(b/.936)
    for(let i=0;i<rows;i++){
      let x=-a/2
      while(x<a/2){
        const end=Math.min(a/2,x+1.103+rnd()*.69)
        if(end-x>.04)box(randomStone(),(end+x)/2,upper?10.947:8.7,b*((i+.5)/rows-.5),end-x-.023,.032+.017*rnd(),b/rows-.017)
        x=end
      }
    }
    const awning=upper?width*.51:width*.46
    for(const k of signs)for(let j=0;j<count;j++){
      const z=length*((j+.5)/count-.5)
      local(k*PI/2,k*awning,8.652,z,()=>shrine(0,0,0,2.427,1.456,j===0||j===count-1))
    }
  }
  local(0,0,0,-13.5,()=>{
    base(30.18,30.18)
    box(shade,0,9.312,0,24.86,11.824,24.86)
    for(let i=0;i<2;i++){
      const h=3.4+5.92*i
      around(4,k=>facade(k,i))
      belt(24.93,24.93,[[h+4.777,.268,rose],[h+4.997,.327,shade],[h+5.137,.637,light],[h+5.235,.807,buff],[h+5.44,.779,rose],[h+5.682,.542,buff],[h+5.92,.397]])
    }
    tower()
    local(0,0,0,18.286,()=>hall(12.94,11.72,true,3,false))
    local(0,0,0,31.919,()=>hall(18.166,15.546,false,5,true))
  })
  return finish()
}
