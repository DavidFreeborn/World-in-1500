import {ShapeUtils,Vector2,BufferGeometry,Float32BufferAttribute,Mesh} from 'three'
import {fittings} from './fittings.js'
// Pelkhor Chode, Gyantse. +z faces the principal approach.
// First-storey plan after Ricca and Lo Bue, reproduced by Shengnan Dong.
import {atelier,PI,tau,abs,round,cos,sin,mix,atan2,hypot,polar} from './carving.js'

export function build({mat}){
  const {material,rnd,face,grid,box,rect,boss,flower,orb,lathe,rod,local,around,finish}=atelier(mat,1431)
  const {pull,rosette}=fittings(grid,orb)
  const plaster=material('plaster',3.67),wood=material('wood',1.26),stone=material('stone',1.72)
  const metal=material('gold',1.1,{roughness:.37,metalness:.67})
  const gilt=metal(0xe6b55d),patina=metal(0xa26f38),edge=metal(0xf3cb6c)
  const white=plaster(0xf7f0da),cream=plaster(0xe7dcc6),ash=plaster(0xc7b59b),red=plaster(0x9a3627)
  const black=wood(0x302326),pine=wood(0x603d2d),clay=wood(0xa54f32),earth=wood(0x743629)
  const teal=wood(0x276465),lapis=wood(0x324f74),ochre=wood(0xe8ad4e),vermilion=wood(0xab3a23)
  const paving=stone(0xb89d80),soot=plaster(0x221a23)
  const signs=[-1,1]
  const grey=()=>stone([0xb69f86,0xb8a88d,0xbca790,0xaea18f,0xab947a][Math.floor(5*rnd())],.906+.195*rnd())
  const wash=()=>plaster(0xf7efdb,.893+.115*rnd())

  // The profile of each fascia follows the turns of the plan. Offsetting
  // the corner coordinates together produces continuous mitred eaves.
  function segment(r,j,d){
    const a=.309*r+d,b=.756*r+d,c=r+d
    return [[-a,c],[a,c],[a,b],[b,b],[b,a],[c,a]][j]
  }
  function shell(r,profile,top){
    around(4,()=>{
      for(let j=0;j<5;j++){
        const p=(i,[h,d])=>{
          const [x,z]=segment(r,i,d)
          return [x,h,z]
        }
        for(let i=1;i<profile.length;i++){
          const a=profile[i-1],b=profile[i]
          face(a[2],p(j,a),p(j+1,a),p(j+1,b),p(j,b),r+j*.74,a[0])
        }
        const end=profile.at(-1)
        face(top,p(j,end),p(j+1,end),[0,end[0],0])
      }
    })
  }
  function pavingCourse(r,next,h){
    const d=.708
    const inside=(x,z,r)=>Math.max(abs(x),abs(z))<r&&
      (Math.min(abs(x),abs(z))<=.309*r||Math.max(abs(x),abs(z))<=.756*r)
    const m=Math.ceil(r/d)
    for(let i=-m;i<m;i++)for(let j=-m;j<m;j++){
      const x=(i+.5)*d,z=(j+.5)*d
      if(next?inside(x,z,next-.152):x*x+z*z<91)continue
      const corners=[[x-.348,z+.348],[x+.348,z+.348],[x+.348,z-.348],[x-.348,z-.348]]
      if(!corners.every(([x,z])=>inside(x,z,r)))continue
      const height=h+.01+.008*rnd()
      face(stone(0xc2ad91,.914+.106*rnd()),...corners.map(([x,z])=>[x,height,z]))
    }
  }
  function walls(r,fn){
    around(4,side=>{
      for(let j=0;j<5;j++){
        const [x,z]=segment(r,j,0),[a,b]=segment(r,j+1,0)
        local(atan2(z-b,a-x),(x+a)*.5,0,(z+b)*.5,()=>fn(hypot(a-x,b-z),j,side))
      }
    })
  }
  function fret(m,x,y,z,r){
    const xy=(a,b)=>[x+a*r,y+b*r]
    boss(m,[xy(-1,0),xy(0,-1),xy(1,0),xy(0,1)],z,r*.231)
    boss(teal,[xy(-.51,0),xy(0,-.51),xy(.51,0),xy(0,.51)],z+r*.18,r*.142)
  }
  function gate(w,h,principal){
    // Deep black surrounds taper towards the lintel. Door leaves sit
    // behind three orders of painted timber and brass fittings.
    const a=w*.5
    const p=(k,v)=>[k*w*(.884-.135*v),h*v,.024]
    face(soot,p(-1,0),p(1,0),p(1,1),p(-1,1))
    rect(black,0,h*.454,.045,w*1.09,h*.89)
    for(const k of signs){
      for(let j=0;j<4;j++){
        const x=k*(j+.5)*a*.25
        rect(wood(j%2?0x753e28:0x603321,.9+.18*rnd()),x,h*.444,.059,a*.244,h*.869)
        for(const y of [.139,.451,.771]){
          box(ochre,x,y*h,.101,.029,.029,.021)
        }
      }
      for(const y of [.139,.451,.771])box(earth,k*w*.25,h*y,.076,a,.077,.032)
      box(black,k*.019,.44*h,.081,.027,h*.881,.038)
      box(ochre,k*(a+.039),h*.45,.078,.058,h*.904,.062)
      box(vermilion,k*(a+.114),h*.451,.067,.093,h*.909,.104)
      box(teal,k*(a+.193),h*.451,.063,.045,h*.921,.133)
      box(black,k*(a+.111),.118,.088,.256,.236,.156)
      for(let j=0;j<7;j++)fret(ochre,k*(a+.108),(.179+.103*j)*h,.117,.034)
      const x=k*w*.146,y=h*.445
      pull(gilt,patina,x,y,principal?.113:.096,.06,principal?1:0)
      if(principal){
        for(const Y of [.139,.451,.771]){
          for(let i=0;i<4;i++){
            const X=k*(i+.5)*a*.25
            orb(gilt,X,Y*h,.12,.023,.023,.019,10,5)
          }
          box(patina,k*a*.508,Y*h,.1,a*.961,.046,.021)
        }
        box(ochre,k*(a+.049),.48*h,.14,.039,h*.763,.024)
      }
    }
    box(clay,0,h*.887,.071,w+.5,.103,.149)
    box(teal,0,h*.943,.107,w+.581,.128,.231)
    box(ochre,0,h*.971,.13,w+.705,.036,.307)
    box(pine,0,h*1.024,.148,w+.817,.12,.386)
    for(let j=-4;j<=4;j++)fret(ochre,(w+.476)*j/9,h*.943,.221,.052)
    if(principal){
      for(const k of signs){
        const x=k*(a+.368)
        box(lapis,x,h*.464,.133,.218,h*.924,.225)
        for(let j=0;j<4;j++)rosette(ochre,gilt,x,h*(.179+.188*j),.249,.094,6)
        for(const d of [0,.799,.888])box(clay,x,h*(d+.044),.112,.362,.127,.363)
        box(teal,x,h*.966,.128,.318,.154,.475,.568,.596)
      }
      for(let i=-5;i<=5;i++){
        const x=i*(w+1.17)/11
        box(i%2?lapis:teal,x,h*1.055,.262,.142,.144,.577)
        fret(gilt,x,h*1.054,.549,.065)
      }
      box(vermilion,0,h*1.106,.288,w+1.633,.103,.816)
      box(ochre,0,h*1.137,.31,w+1.72,.06,.837)
    }
    box(grey(),0,.058,.178,w+.429,.116,.498)
  }
  function stair(n,w,h,len){
    for(let j=0;j<n;j++){
      const up=h*(j+1)/n,z=len*(1-(j+.5)/n)
      box(grey(),0,up/2,z,w,up,len/n)
      box(paving,0,up-.037,z+len/n*.5,w+.035,.079,.059)
    }
    for(const k of signs){
      const x=k*(w*.5+.255)
      for(let j=0;j<n;j++){
        const d=h*(j+1)/n+.271
        box(wash(),x,d/2,len*(1-(j+.5)/n),.518,d,len/n+.007)
      }
      rod(ash,[x,.576,len+.061],[x,h+.576,.02],.28,.28,4,true)
      box(cream,x,.49,len,.694,.98,.696)
      box(white,x,1.037,len,.794,.118,.822)
      box(cream,x,1.112,len,.674,.059,.68,.626,.631)
      box(red,x,1.149,len,.613,.064,.622,.595,.604)
      lathe(ash,x,len,[[.23,1.173],[.242,1.184],[.231,1.197],[.202,1.215],[.188,1.243],[.177,1.251],[.001,1.253]],48)
      // Slightly uneven limewashed finial, rounded into a short foot.
      grid(white,56,30,(u,v)=>{
        const a=u*tau,b=v*PI-PI*.5
        const d=.22*cos(b)*(1+.006*sin(5*a+2*b)+.004*cos(9*a-b))
        return [x+d*sin(a),1.376+.223*sin(b),len+d*cos(a)]
      },1.409,.702)
    }
  }
  shell(27.57,[[0,0,ash],[.251,0,white],[.35,-.079,cream],[2.329,-.29,ash],[2.415,-.21,white],[2.513,-.131,red],[2.627,-.124,white],[2.742,-.013,cream],[2.861,-.013]],paving)
  pavingCourse(27.57,24.774,2.861)
  walls(27.57,(w,j,side)=>{
    for(let i=0;i<6;i++){
      let a=-w*.5+.201
      while(a<w*.5-.262){
        const b=Math.min(w*.5-.196,a+.643+.644*rnd())
        const z=.007+.012*rnd()-.079-.0351*i,y=.355+i*.328
        face(wash(),[a,y,z],[b-.006,y,z],[b-.006,y+.323,z-.035],[a,y+.323,z-.035],a,y)
        a=b
      }
    }
    if(!j)local(0,0,0,-.394,()=>stair(15,side===0?5.31:4.41,2.861,4.615))
  })

  // The four exterior paths. The first three stages have broad central
  // portals, with smaller chapel doors on the recessed faces.
  let y=2.861
  const rings=[[24.774,3.521],[21.233,3.401],[17.668,3.298],[14.231,3.17]]
  for(const [level,[r,h]] of rings.entries()){
    const roof=y+h
    const profile=[[y,0,ash],[y+.126,0,white],[y+.247,-.017,cream],[roof-1.236,-.128,red],
      [roof-.919,-.15,earth],[roof-.862,-.063,black],[roof-.761,-.049,ochre],[roof-.73,.063,vermilion],
      [roof-.641,.069,pine],[roof-.59,.292,lapis],[roof-.441,.322,ochre],[roof-.389,.411,clay],
      [roof-.239,.446,black],[roof-.177,.529,white],[roof-.046,.537,cream],[roof,.453]]
    shell(r,profile,paving)
    pavingCourse(r,rings[level+1]?.[0],roof)
    walls(r,(w,j)=>{
      const n=round(w/.335)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5),d=.457
        if(i%2===0)box(black,x,roof-.673,.023,.138,.146,d)
        box(i%2?teal:lapis,x,roof-.536,.188,.17,.122,.503)
        box(ochre,x,roof-.532,.443,.091,.067,.029)
        box(i%3?pine:earth,x,roof-.301,.334,.213,.139,.364)
        if(i%3===1)fret(ochre,x,roof-.296,.519,.061)
      }
      // Slabs around the parapet break up the long runs of plaster.
      const count=round(w/.735)
      for(let i=0;i<count;i++){
        const x=w*((i+.5)/count-.5)
        box(grey(),x,roof+.022,.261,w/count-.011,.051,.449)
      }
      for(let j=0;j<count;j++){
        const x=w*((j+.5)/count-.5)
        box(earth,x,roof-1.041,-.109,w/count-.012,.248,.093)
        fret(ochre,x,roof-1.041,-.058,.098)
      }
      const doors=j===0?(level===3?1:3):j===2||j===3?(level<2?2:1):1
      for(let k=0;k<doors;k++){
        const x=w*((k+.5)/doors-.5)
        const principal=!j&&k===Math.floor(doors/2)
        const doorWidth=principal?1.69:(j===1||j===4?1.024:1.216)
        const doorHeight=h*(principal?.656:.622)
        local(0,x,y,-.003,()=>gate(doorWidth,doorHeight,principal))
      }
    })
    y=roof
  }
  // The four large entrances in the cylindrical drum are bracketed by
  // painted columns and a rising, flame-shaped surround.
  const drum=y
  lathe(cream,0,0,[[10.03,y],[10.12,y+.186,ash],[10.171,y+.303,red],[10.06,y+.47,white],[9.968,y+4.146,red],[9.985,y+4.417,black],[10.071,y+4.686,teal],[10.28,y+4.87,clay],[10.62,y+5.26,ochre],[10.69,y+5.336,red],[10.746,y+5.495,white],[10.61,y+5.668,cream],[10.04,y+5.91],[0,y+5.91]],156)
  around(4,()=>{
    // Set the flat threshold beyond the fullest roll of the drum
    // (10.171 m) and return both jambs into the curved plaster surface.
    local(0,0,drum,10.194,()=>{
      box(white,0,1.51,-.302,3.833,3.02,.642,3.408,.642)
      gate(2.154,2.606,true)
      box(earth,0,3.034,.058,4.226,.074,1.462)
      box(ochre,0,3.089,.068,4.317,.041,1.476)
      box(teal,0,3.119,.058,4.305,.022,1.461)
      // A compact stepped surround under the projecting timber eaves.
      // Arched borders join at the centre, with matching strip lengths
      // and a single timber bed carrying the polychrome ornament.
      const base=3.118,top=4.19
      const lintel=[[0,top],[.217,4.079],[.581,3.995],[.867,3.949],
        [.988,3.849],[1.044,3.738],[1.084,3.612],[1.17,3.481],
        [1.292,3.387],[1.452,3.343],[1.597,3.298],[1.816,base]]
      const band=[[.0,.129,teal],[.055,.149,gilt],[.081,.158,lapis],
        [.131,.156,ochre],[.171,.198,vermilion],[.212,.193,teal],[.26,.127]]
      for(const k of signs){
        const P=(j,i)=>{
          const [x,y]=lintel[j],[d,z]=band[i]
          return [k*x*(1-d*.97),base+(y-base)*(1-d),z]
        }
        for(let j=0;j<lintel.length-1;j++){
          const l=k>0?j+1:j,r=k>0?j:j+1
          const L=P(l,0),R=P(r,0),C=P(l,6),D=P(r,6)
          const back=([x,y])=>[x,y,-.655]
          // L is the outboard point on the right. Faces share
          // the same coordinates at the ridge and at the eaves.
          face(earth,C,D,[D[0],base,.127],[C[0],base,.127])
          face(clay,R,L,back(L),back(R))
          for(let i=0;i<6;i++)face(band[i][2],P(l,i),P(r,i),P(r,i+1),P(l,i+1))
        }
        for(const [x,y,r] of [[.543,3.409,.149],[.382,3.665,.061],
          [.746,3.241,.063],[.318,3.228,.055]]){
          orb(lapis,x*k,y,.126,r*1.17,r*1.17,.032,12,5)
          flower(gilt,x*k,y,.151,r,8)
        }
        for(let i=2;i<=8;i++){
          const [x,y,z]=P(i,3)
          orb(gilt,x,y,z,.028,.035,.032,8,4)
        }
      }
      orb(teal,0,3.495,.121,.334,.335,.048,24,7)
      rosette(ochre,gilt,0,3.495,.16,.295,12)
    })
    for(const k of signs)local(k*.542,0,drum,0,()=>{
      const z=10.028
      box(soot,0,2.273,z-.051,1.024,1.244,.161)
      for(let u=-2;u<=2;u++)box(earth,u*.181,2.266,z+.064,.052,1.198,.067)
      for(const s of signs)box(teal,0,2.273+s*.607,z+.095,1.155,.087,.182)
    })
  })
  // Painted timber outriggers under the principal circular cornice.
  around(156,i=>local(0,0,drum,10.058,()=>{
    box(black,0,4.359,.018,.224,.148,.408)
    box(vermilion,0,4.505,.126,.149,.21,.577,.244,.697)
    box(i%2?lapis:teal,0,4.644,.242,.327,.094,.648)
    box(ochre,0,4.718,.267,.301,.072,.756)
    box(earth,0,4.874,.314,.197,.243,.824,.341,.982)
    box(lapis,0,5.043,.424,.312,.126,.803)
    box(teal,0,5.196,.514,.293,.157,.718)
    fret(ochre,0,5.192,.871,.112)
    fret(ochre,0,4.65,.564,.083)
    if(i%3===0)flower(gilt,0,4.876,.765,.098,6)
  }))
  y+=5.91
  // Divide one flat plaster face into adjoining regions of colour. Every
  // outline is shared by the pigment inside it and the field around it.
  // No overlapping decals or raised discs, even at grazing angles.
  const H=y,half=5.305
  const paint=new BufferGeometry(),pos=[],uv=[],col=[],idx=[]
  function area(m,path,holes=[]){
    const offset=pos.length/3
    for(const [x,v] of [path,...holes].flat()){
      pos.push(x,v,0)
      uv.push(x,v)
      col.push(m.c.r,m.c.g,m.c.b)
    }
    const vectors=loop=>loop.map(([x,y])=>new Vector2(x,y))
    for(const tri of ShapeUtils.triangulateShape(vectors(path),holes.map(vectors)))
      for(const i of tri)idx.push(i+offset)
  }
  const oval=(x,y,w,h,n=72)=>Array.from({length:n},(_,i)=>{
    const a=tau*i/n
    return [x+w*cos(a),y+h*sin(a)]
  })
  const mark=oval(0,2.534,.205,.213),outlines=[mark]
  area(red,mark)
  for(const k of signs){
    const ribbon=(a,b,u=0,v=1)=>{
      const points=[]
      for(let i=0;i<=72;i++){
        const q=mix(u,v,i/72)
        points.push([k*(.436+4.137*q),a(q)])
      }
      for(let i=72;i>=0;i--){
        const q=mix(u,v,i/72)
        points.push([k*(.436+4.137*q),b(q)])
      }
      return points
    }
    const upper=q=>1.58+.642*sin(q*PI)+.244*q
    const lower=q=>1.56-.367*sin(q*PI)+.244*q
    const border=ribbon(q=>lower(q)-.048,q=>upper(q)+.075)
    const eye=ribbon(q=>lower(q)+.061,q=>upper(q)-.025,.024,.976)
    const brow=ribbon(q=>2.417+.529*sin(q*PI)-.091*q,q=>2.451+.73*sin(q*PI)-.076*q)
    const stripe=ribbon(q=>lower(q)-.126,q=>lower(q)-.078)
    const iris=oval(k*2.19,1.808,.432,.427)
    const pupil=oval(k*2.19,1.839,.302,.32)
    const dot=oval(k*2.09,1.975,.069,.067,36)
    outlines.push(border,brow,stripe)
    area(soot,border,[eye])
    area(soot,brow)
    area(red,stripe)
    area(white,eye,[iris])
    area(earth,iris,[pupil])
    area(soot,pupil,[dot])
    area(white,dot)
  }
  area(white,[[-half,0],[half,0],[half,3.66],[-half,3.66]],outlines)
  for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['color',col,3]])
    paint.setAttribute(name,new Float32BufferAttribute(data,size))
  paint.setIndex(idx)
  paint.computeVertexNormals()
  around(4,()=>local(0,0,H,half,()=>{
    box(red,0,.266,0,10.76,.456,.141)
    box(ochre,0,.508,.076,10.86,.068,.166)
    for(let i=-11;i<=11;i++)box(earth,i*.451,3.304,.185,.267,.203,.511)
  }))
  for(const [h,w,m] of [[3.37,10.99,red],[3.498,11.426,black],[3.632,11.751,ochre],[3.769,11.94,clay]])box(m,0,H+h,0,w,.144,w)
  box(red,0,H+3.972,0,11.901,.295,11.901,10.054,10.054)
  y=H+4.116
  // Broad copper spire with thirteen stepped annular mouldings.
  const start=y,step=(31.98-start)/13
  const base=t=>mix(4.713,1.456,t/13)
  for(let i=0;i<13;i++){
    const a=base(i),b=base(i+1)
    lathe(gilt,0,0,[[a,y,patina],[a+.068,y+step*.079,edge],[a+.096,y+step*.182,gilt],[a+.042,y+step*.286,patina],[a-.061,y+step*.361,gilt],[b,y+step]],124)
    around(56,j=>{
      const q=tau/56,n=2
      grid(metal(0xe0aa53,.957+.085*rnd()),n,1,(u,v)=>polar((u-.5)*q*.968,y+step*(.394+.582*v),mix(a-.072,b+.007,v)+.018),q*a,step*.6)
    })
    y+=step
  }
  lathe(gilt,0,0,[[1.461,31.98],[1.419,32.102],[1.79,32.144,patina],[2.507,32.222],[2.67,32.314,edge],[2.736,32.48],[2.447,32.654],[1.295,32.958],[.64,33.062],[.466,33.194],[.603,33.395],[.549,33.625],[.225,33.964],[.261,34.26],[.116,34.568],[0,35]],96)
  around(64,()=>{
    rod(edge,[0,32.544,2.619],[0,33.064,.64],.027,.023,6)
    rod(patina,[0,32.424,2.636],[0,31.981,2.65],.013,.013,5)
    lathe(gilt,0,2.65,[[.093,31.91],[.069,31.99],[.053,32.087],[0,32.126]],8)
  })
  const root=finish()
  for(let i=0;i<4;i++){
    const wall=new Mesh(paint,white.data.mat)
    wall.rotation.y=i*PI/2
    wall.position.set(half*sin(wall.rotation.y),H,half*cos(wall.rotation.y))
    root.add(wall)
  }
  return root
}
